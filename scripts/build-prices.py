"""Build data.js for Sali from the real price files Israeli chains publish by law.

Runs every morning in .github/workflows/prices.yml. Standard library only.

What it does:
  1. For each chain, read its stores file and pick up to STORES_PER_CITY stores in each of Sali's cities.
  2. Download the latest PriceFull file of each picked store.
  3. Choose ~10 popular products per category that most chains sell (same barcode).
  4. Keep 30 days of history (the cheapest price per chain per day), taken from the previous data.js.
  5. Write data.js in exactly the shape the site already reads (window.SALI = {...}).

If a chain fails (site down, blocked, changed format) the others still work.
A chain that fails is tried again a few minutes later, because the public price portal drops out now and then.
A chain that did not publish its stores file today uses the branches from the last time it did.
If fewer than MIN_CHAINS chains work even then, the old data.js is kept untouched, and the run only counts
as failed when that data is older than MAX_AGE_DAYS.
"""
import gzip
import http.cookiejar
import io
import json
import re
import ssl
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from datetime import date, datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "data.js"
GEO_CACHE = ROOT / "scripts" / "geo-cache.json"

STORES_PER_CITY = 2
PER_CATEGORY = 10
MIN_CHAINS = 2
RETRY_WAITS = [180, 420, 600]  # seconds to wait before each new try of the chains that failed
RETRY_UNTIL = 35 * 60  # no new tries after this long, the job itself stops at 60 minutes
MAX_AGE_DAYS = 3
KNOWN_STORES = "_stores"  # key in geo-cache.json
HISTORY_DAYS = 30
UA = "Sali price comparison (github.com/NoyaAdivi/sali)"

# chain id (the barcode prefix the law assigns), display name, pastel color, where its files live
CHAINS = [
    {"id": "7290027600007", "name": "שופרסל", "color": "#E57C8A", "source": "shufersal"},
    {"id": "7290058140886", "name": "רמי לוי", "color": "#7FA7E0", "source": "cerberus", "user": "RamiLevi"},
    {"id": "7290803800003", "name": "יוחננוף", "color": "#E9A92B", "source": "cerberus", "user": "yohananof"},
    {"id": "7290103152017", "name": "אושר עד", "color": "#3FB984", "source": "cerberus", "user": "osherad"},
    {"id": "7290873255550", "name": "טיב טעם", "color": "#B08AE0", "source": "cerberus", "user": "TivTaam"},
]

# Sali's cities (the names the site shows) with a rough center, used when an address can't be geocoded
CITIES = {
    "תל אביב": (32.0853, 34.7818), "ירושלים": (31.7683, 35.2137), "חיפה": (32.7940, 34.9896),
    "ראשון לציון": (31.9730, 34.7925), "פתח תקווה": (32.0840, 34.8878), "אשדוד": (31.8044, 34.6553),
    "נתניה": (32.3215, 34.8532), "באר שבע": (31.2518, 34.7913), "בני ברק": (32.0807, 34.8338),
    "חולון": (32.0158, 34.7874), "רמת גן": (32.0684, 34.8248), "רחובות": (31.8928, 34.8113),
    "בת ים": (32.0231, 34.7503), "הרצליה": (32.1663, 34.8436), "כפר סבא": (32.1782, 34.9076),
    "מודיעין": (31.8980, 35.0104), "רעננה": (32.1848, 34.8713), "גבעתיים": (32.0722, 34.8100),
}
CITY_ALIASES = {"תא": "תל אביב", "תל אביב יפו": "תל אביב", "תל אביביפו": "תל אביב", "פתח תקוה": "פתח תקווה",
                "מודיעין מכבים רעות": "מודיעין", "מודיעיןמכביםרעות": "מודיעין", "ראשלצ": "ראשון לציון",
                "ראשון": "ראשון לציון", "קריית אונו": None}

# category: words in the product name (a word counts when a word of the name starts with it; first match wins)
CATEGORIES = [
    ("baby", ["חיתולים", "חיתול", "מטרנה", "סימילאק", "נוטרילון", "מגבונים", "מוצץ"]),
    ("home", ["נייר טואלט", "מגבות נייר", "אקונומיקה", "נוזל כלים", "סבון כלים", "אבקת כביסה", "ג'ל כביסה", "מרכך כביסה", "שקיות אשפה", "נייר אפיה", "רדיד", "מטליות", "ספוג"]),
    ("frozen", ["קפוא", "קפואה", "קפואים", "גלידה", "בצק עלים"]),
    ("meat", ["חזה עוף", "שניצל", "פסטרמה", "נקניק", "נקניקיות", "קבב", "המבורגר", "כרעיים", "פרגית", "בשר טחון"]),
    ("dairy", ["חלב", "גבינה", "גבינת", "יוגורט", "קוטג'", "קוטג", "שמנת", "חמאה", "לבן", "מעדן", "ביצים", "לבנה"]),
    ("bakery", ["לחם", "פיתות", "פיתה", "לחמניות", "חלה", "טורטיה"]),
    ("drinks", ["מים מינרלים", "קולה", "מיץ", "סודה", "נביעות", "שוופס", "פריגת", "תפוזינה"]),
    ("snacks", ["ביסלי", "במבה", "צ'יפס", "תפוצ'יפס", "שוקולד", "עוגיות", "וופל", "ופל", "חטיף", "בייגלה", "דובונים"]),
    ("produce", ["עגבניות", "תפוחי אדמה", "גזר", "חסה", "בצל", "מלפפונים", "מלפפון"]),
    ("pantry", ["אורז", "פסטה", "ספגטי", "קמח", "סוכר", "שמן", "טונה", "רסק", "קפה", "תה", "מלח", "קטשופ", "טחינה", "חומוס", "פתיתים", "קורנפלקס", "דבש", "ריבה", "ריבת"]),
]
# toiletries and cosmetics share words with food ("מלפפון", "חלב", "דבש"), so they never go into food categories
NOT_FOOD = ["סבון", "שמפו", "מרכך", "ג'ל רחצה", "תחליב", "קרם", "דאודורנט", "משחת", "מסכה", "סרום", "אל סבון", "בושם", "ליפסטיק", "קצף"]

CTX = ssl.create_default_context()
CTX_LOOSE = ssl.create_default_context()
CTX_LOOSE.check_hostname = False
CTX_LOOSE.verify_mode = ssl.CERT_NONE  # only used for the public price portal when its certificate chain is broken


def log(*a):
    print(*a, flush=True)


def get_url(url, data=None, opener=None, timeout=90, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
            op = opener or urllib.request.build_opener(urllib.request.HTTPSHandler(context=CTX))
            with op.open(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(3 * (i + 1))
    raise last


def unpack(raw):
    """Price files come as gzip, zip or plain XML."""
    if raw[:2] == b"\x1f\x8b":
        return gzip.decompress(raw)
    if raw[:2] == b"PK":
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            return z.read(z.namelist()[0])
    return raw


def xml_root(raw):
    data = unpack(raw)
    if data[:2] in (b"\xff\xfe", b"\xfe\xff"):
        data = data.decode("utf-16").encode("utf-8")
    data = re.sub(rb"^\s*<\?xml[^>]*encoding=[\"']utf-16[\"'][^>]*\?>", b'<?xml version="1.0"?>', data)
    return ET.fromstring(data.lstrip(b"\xef\xbb\xbf").strip())


def local(tag):
    return tag.rsplit("}", 1)[-1].lower()


def fields(el):
    return {local(c.tag): (c.text or "").strip() for c in el}


# official settlement codes (CBS) that some chains write instead of the city name
CITY_CODES = {"5000": "תל אביב", "3000": "ירושלים", "4000": "חיפה", "8300": "ראשון לציון", "7900": "פתח תקווה",
              "70": "אשדוד", "7400": "נתניה", "9000": "באר שבע", "6100": "בני ברק", "6600": "חולון", "8600": "רמת גן",
              "8400": "רחובות", "6200": "בת ים", "6400": "הרצליה", "6900": "כפר סבא", "1200": "מודיעין",
              "8700": "רעננה", "6300": "גבעתיים"}


def norm_city(s):
    s = (s or "").strip()
    if s.lstrip("0").isdigit():
        return CITY_CODES.get(s.lstrip("0"))
    s = re.sub(r"[\"'׳״\-–.,()]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    key = s.replace(" ", "")
    for alias, real in CITY_ALIASES.items():
        if s == alias or key == alias.replace(" ", ""):
            return real
    for city in CITIES:
        if s == city or key == city.replace(" ", "") or s.startswith(city + " "):
            return city
    return None


def city_in_text(text):
    """Some files leave City empty and put the city inside the address or the branch name."""
    t = re.sub(r"[\"'׳״\-–.,()]", " ", text or "")
    t = " " + re.sub(r"\s+", " ", t) + " "
    for city in sorted(CITIES, key=len, reverse=True):
        if f" {city} " in t:
            return city
    for alias, real in CITY_ALIASES.items():
        if real and f" {alias} " in t:
            return real
    return None


# ---------------------------------------------------------------- sources
class NoStoresFile(RuntimeError):
    """The portal answers, but the chain has no stores file there right now."""


class Shufersal:
    BASE = "https://prices.shufersal.co.il/FileObject/UpdateCategory"

    def __init__(self, chain):
        self.chain = chain

    def _links(self, cat, store=0):
        html = get_url(f"{self.BASE}?catID={cat}&storeId={store}&page=1").decode("utf-8", "replace")
        return [h.replace("&amp;", "&") for h in re.findall(r'href="(https://[^"]+\.(?:gz|xml|zip)[^"]*)"', html)]

    def stores(self):
        links = self._links(5)
        if not links:
            raise NoStoresFile("no stores file")
        return parse_stores(get_url(links[0]))

    def price_full(self, store_id):
        links = [l for l in self._links(2, int(store_id)) if "PriceFull" in l]
        if not links:
            raise RuntimeError(f"no PriceFull for store {store_id}")
        return get_url(links[0])  # newest first


class Cerberus:
    BASE = "https://url.publishedprices.co.il"

    def __init__(self, chain):
        self.chain = chain
        self.jar = http.cookiejar.CookieJar()
        self.ctx = CTX
        self.files = None

    def _opener(self):
        return urllib.request.build_opener(urllib.request.HTTPSHandler(context=self.ctx), urllib.request.HTTPCookieProcessor(self.jar))

    def _get(self, path, data=None):
        try:
            return get_url(self.BASE + path, data=data, opener=self._opener())
        except ssl.SSLError:
            log("  certificate problem on the public portal, retrying without verification")
            self.ctx = CTX_LOOSE
            return get_url(self.BASE + path, data=data, opener=self._opener())

    @staticmethod
    def _csrf(html):
        m = re.search(r'name="csrftoken"\s+content="([^"]+)"', html) or re.search(r'id="csrftoken"[^>]*value="([^"]+)"', html)
        return m.group(1) if m else ""

    def _login(self):
        token = self._csrf(self._get("/login").decode("utf-8", "replace"))
        body = urllib.parse.urlencode({"r": "", "username": self.chain["user"], "password": "", "Submit": "Sign in", "csrftoken": token}).encode()
        self._get("/login/user", data=body)
        token = self._csrf(self._get("/file").decode("utf-8", "replace"))
        form = {"sEcho": "1", "iColumns": "5", "sColumns": ",,,,", "iDisplayStart": "0", "iDisplayLength": "100000",
                "sSearch": "", "bRegex": "false", "iSortingCols": "0", "cd": "/", "csrftoken": token}
        for i in range(5):
            form[f"mDataProp_{i}"] = str(i)
        data = json.loads(self._get("/file/json/dir", data=urllib.parse.urlencode(form).encode()).decode("utf-8"))
        self.files = [f["fname"] for f in data.get("aaData", []) if f.get("fname")]
        if not self.files:
            raise RuntimeError("empty file list")

    def _latest(self, pattern):
        if self.files is None:
            self._login()
        names = sorted((f for f in self.files if re.match(pattern, f, re.I)), reverse=True)
        if not names:
            raise RuntimeError(f"no file like {pattern}")
        return self._get("/file/d/" + urllib.parse.quote(names[0]))

    def stores(self):
        if self.files is None:
            self._login()
        pattern = r"^Stores" + self.chain["id"]
        if not any(re.match(pattern, f, re.I) for f in self.files):
            raise NoStoresFile("no stores file")
        return parse_stores(self._latest(pattern))

    def price_full(self, store_id):
        """File names differ between chains: PriceFull<chain>-<store>-<date>, sometimes with a sub-chain
        (PriceFull<chain>-<sub>-<store>-<date>). The store is the last number before the date."""
        if self.files is None:
            self._login()
        mine = []
        for f in self.files:
            m = re.match(rf"^PriceFull{self.chain['id']}-(.+?)-(\d{{8,14}})", f, re.I)
            if m and int(m.group(1).split("-")[-1]) == int(store_id):
                mine.append((m.group(2), f))
        if not mine:
            if not getattr(self, "_shown", False):
                self._shown = True
                log("  file names here look like: " + ", ".join([f for f in self.files if f.lower().startswith("pricefull")][:3] or self.files[:3]))
            raise RuntimeError(f"no PriceFull for store {store_id}")
        return self._get("/file/d/" + urllib.parse.quote(max(mine)[1]))


def parse_stores(raw):
    out = []
    for el in xml_root(raw).iter():
        if local(el.tag) != "store":
            continue
        f = fields(el)
        sid = f.get("storeid")
        if not sid or not sid.isdigit():
            continue
        out.append({"id": int(sid), "name": f.get("storename", ""), "address": f.get("address", "") or f.get("storeaddress", ""),
                    "city": f.get("city", "") or f.get("cityname", "") or f.get("storecity", "")})
    return out


def parse_prices(raw):
    items = {}
    for el in xml_root(raw).iter():
        if local(el.tag) not in ("item", "product"):
            continue
        f = fields(el)
        code = f.get("itemcode", "")
        try:
            price = float(f.get("itemprice") or 0)
        except ValueError:
            continue
        if not code.isdigit() or len(code) < 8 or price <= 0 or f.get("bisweighted", "0") == "1":
            continue
        qty = f.get("quantity", "").rstrip("0").rstrip(".")
        unit = f.get("unitqty") or f.get("unitofmeasure") or ""
        items[code] = {
            "price": round(price, 2),
            "name": re.sub(r"\s+", " ", f.get("itemname") or f.get("itemnm") or "").strip(),
            "maker": (f.get("manufacturername") or f.get("manufacturename") or "").strip(),
            "size": f"{qty} {unit}".strip() if qty and qty not in ("0", "") else "",
        }
    return items


# ---------------------------------------------------------------- geocoding (OpenStreetMap Nominatim, cached)
def load_geo():
    try:
        return json.loads(GEO_CACHE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def geocode(geo, address, city, budget):
    key = f"{address}|{city}"
    if key in geo:
        return geo[key]
    if budget[0] <= 0 or not address:
        return None
    budget[0] -= 1
    q = urllib.parse.urlencode({"q": f"{address}, {city}, ישראל", "format": "json", "limit": 1, "countrycodes": "il"})
    try:
        res = json.loads(get_url("https://nominatim.openstreetmap.org/search?" + q, tries=1, timeout=30))
        geo[key] = [round(float(res[0]["lat"]), 5), round(float(res[0]["lon"]), 5)] if res else None
    except Exception:  # noqa: BLE001
        geo[key] = None
    time.sleep(1.1)  # Nominatim allows one request per second
    return geo[key]


# ---------------------------------------------------------------- previous data (for history)
def load_previous():
    try:
        txt = DATA_JS.read_text(encoding="utf-8")
        return json.loads(txt[txt.index("{"): txt.rstrip().rstrip(";").rindex("}") + 1])
    except (OSError, ValueError):
        return None


def data_age_days():
    try:
        made = datetime.fromisoformat(load_previous()["meta"]["generatedAt"].replace("Z", "+00:00"))
        return (datetime.now(timezone.utc) - made).total_seconds() / 86400
    except (TypeError, KeyError, ValueError):
        return None


def category(name):
    clean = re.sub(r"[^\w'׳\s]", " ", name)
    tokens = clean.split()
    text = " " + " ".join(tokens) + " "
    def has(w):
        return f" {w} " in text if " " in w else any(t == w or (t.startswith(w) and len(t) - len(w) <= 2) for t in tokens)
    toiletry = any(has(w) for w in NOT_FOOD)
    for cat, words in CATEGORIES:
        if toiletry and cat not in ("home", "baby"):
            continue
        if any(has(w) for w in words):
            return cat
    return None


# ---------------------------------------------------------------- main
def main():
    today = date.today().isoformat()
    geo = load_geo()
    known = geo.setdefault(KNOWN_STORES, {})  # chain id -> its branches, kept next to the addresses
    budget = [250]  # new addresses to geocode per run
    stores_out, store_prices = [], {}

    def load_chain(ch):
        src = Shufersal(ch) if ch["source"] == "shufersal" else Cerberus(ch)
        log(f"== {ch['name']}")
        try:
            all_stores = src.stores()
        except NoStoresFile:
            all_stores = known.get(ch["id"], [])
            log(f"  no stores file today, using {len(all_stores)} branches from last time")
        except Exception as e:  # noqa: BLE001
            log(f"  skipped, stores file failed: {e}")
            return False
        picked, per_city = [], {}
        log("  sample: " + " | ".join(f"{s['city']!r} / {s['address']!r}" for s in all_stores[:4]))
        for s in all_stores:
            city = norm_city(s["city"]) or city_in_text(s["address"]) or city_in_text(s["name"])
            if city and per_city.get(city, 0) < STORES_PER_CITY:
                per_city[city] = per_city.get(city, 0) + 1
                picked.append((s, city))
        log(f"  {len(all_stores)} stores, {len(picked)} picked in {len(per_city)} cities")
        if picked:
            known[ch["id"]] = [{"id": s["id"], "name": s["name"], "address": s["address"], "city": city} for s, city in picked]
        got = 0
        for s, city in picked:
            try:
                prices = parse_prices(src.price_full(s["id"]))
            except Exception as e:  # noqa: BLE001
                log(f"  store {s['id']} failed: {e}")
                continue
            if len(prices) < 200:
                log(f"  store {s['id']} has only {len(prices)} items, skipped")
                continue
            key = f"{ch['id']}:{s['id']}"
            lat, lng = geocode(geo, s["address"], city, budget) or CITIES[city]
            stores_out.append({"k": key, "c": ch["id"], "n": f"{ch['name']} {s['name']}".strip(), "a": s["address"], "city": city, "lat": lat, "lng": lng})
            store_prices[key] = prices
            got += 1
        log(f"  {got} stores with prices")
        return got > 0

    started = time.monotonic()
    todo = [ch for ch in CHAINS if not load_chain(ch)]
    for wait in RETRY_WAITS:
        if not todo or time.monotonic() - started + wait > RETRY_UNTIL:
            break
        log(f"{len(todo)} chains failed, trying them again in {wait // 60} minutes")
        time.sleep(wait)
        todo = [ch for ch in todo if not load_chain(ch)]
    chains_ok = [ch for ch in CHAINS if ch not in todo]

    if len(chains_ok) < MIN_CHAINS:
        msg = f"only {len(chains_ok)} chains worked, keeping the old data.js"
        age = data_age_days()
        if age is None or age > MAX_AGE_DAYS:
            sys.exit(msg)
        log(f"::warning::{msg} ({age:.1f} days old)")
        return

    # ---- choose products: sold by the most chains, ~PER_CATEGORY per category
    info, chains_of, stores_of = {}, {}, {}
    for key, prices in store_prices.items():
        cid = key.split(":")[0]
        for code, it in prices.items():
            chains_of.setdefault(code, set()).add(cid)
            stores_of[code] = stores_of.get(code, 0) + 1
            if code not in info or (cid == "7290027600007" and it["name"]):  # Shufersal names are the cleanest
                info[code] = it
    need = min(3, len(chains_ok))
    by_cat = {}
    for code, it in info.items():
        if len(chains_of[code]) < need or not it["name"]:
            continue
        cat = category(it["name"])
        if cat:
            by_cat.setdefault(cat, []).append(code)
    chosen = []
    for cat, codes in by_cat.items():
        codes.sort(key=lambda c: (-len(chains_of[c]), -stores_of[c], c))
        chosen += [(c, cat) for c in codes[:PER_CATEGORY]]
    log(f"chosen {len(chosen)} products: " + ", ".join(f"{k} {min(len(v), PER_CATEGORY)}" for k, v in by_cat.items()))

    # ---- history: keep the previous real days (not the demo ones)
    prev = load_previous()
    prev_real = prev if prev and not prev.get("meta", {}).get("demo") else None
    days = [d for d in (prev_real["meta"]["days"] if prev_real else []) if d != today][-(HISTORY_DAYS - 1):] + [today]
    off = len(days) - 1  # index of today

    catalog, prices_out, drops = [], {}, []
    for code, cat in chosen:
        it = info[code]
        s_map = {k: p[code]["price"] for k, p in store_prices.items() if code in p}
        mins = {}
        for k, v in s_map.items():
            cid = k.split(":")[0]
            mins[cid] = min(v, mins.get(cid, v))
        h = {}
        old_h = (prev_real or {}).get("prices", {}).get(code, {}).get("h", {})
        old_days = (prev_real or {}).get("meta", {}).get("days", [])
        for cid in mins:
            old = dict(zip(old_days, old_h.get(cid, [])))
            series = [old.get(d) for d in days[:off]] + [mins[cid]]
            # fill gaps with the next known price so the chart has no holes
            for i in range(len(series) - 2, -1, -1):
                if series[i] is None:
                    series[i] = series[i + 1]
            h[cid] = series
        lo, hi = min(mins.values()), max(mins.values())
        catalog.append({"c": code, "n": it["name"], "m": it["maker"], "s": it["size"], "w": False, "cat": cat, "lo": lo, "hi": hi, "nc": len(mins)})
        prices_out[code] = {"s": s_map, "h": h}
        if off >= 1:
            week = max(0, off - 7)
            before = min(v[week] for v in h.values())
            if lo <= before * 0.95:
                drops.append({"code": code, "from": round(before, 2), "to": lo})
    drops.sort(key=lambda d: d["to"] / d["from"])

    used = {k for p in prices_out.values() for k in p["s"]}
    data = {
        "meta": {"generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"), "demo": False, "days": days,
                 "chains": [{"id": c["id"], "name": c["name"], "color": c["color"]} for c in chains_ok]},
        "catalog": catalog,
        "stores": [s for s in stores_out if s["k"] in used],
        "drops": drops[:12],
        "prices": prices_out,
    }
    header = "/* Sali price data: real prices from the files Israeli chains publish by law (price transparency regulations). Built daily by scripts/build-prices.py */\n"
    DATA_JS.write_text(header + "window.SALI=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    GEO_CACHE.write_text(json.dumps(geo, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
    log(f"saved data.js: {len(chains_ok)} chains, {len(data['stores'])} stores, {len(catalog)} products, {len(days)} days, {DATA_JS.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
