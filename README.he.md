<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/readme/banner-he.svg" width="100%" alt="Sali: הסל שלך בסופר הכי זול שקרוב אלייך"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="Read in English"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/לאתר_החי-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="לאתר החי"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/התחלה_מהירה-FFD5C9?style=for-the-badge&logo=nodedotjs&logoColor=A8483A" alt="התחלה מהירה"></a>
  <a href="https://github.com/NoyaAdivi/sali/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/הורדת_ZIP-D9F3E7?style=for-the-badge&logo=github&logoColor=1F7350" alt="הורדת ZIP"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/איך_זה_עובד-DAD5FF?style=for-the-badge&logo=databricks&logoColor=5548C8" alt="איך זה עובד"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/sali?color=DAD5FF&labelColor=5548C8" alt="License"></a>
  <a href="https://github.com/NoyaAdivi/sali/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/sali/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="Tests"></a>
  <a href="https://github.com/NoyaAdivi/sali/actions/workflows/update-prices.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/sali/update-prices.yml?branch=main&label=עדכון%20מחירים%20יומי&labelColor=A8483A&color=FFD5C9" alt="Daily price update"></a>
  <a href="https://github.com/NoyaAdivi/sali/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/sali?color=FFD5C9&labelColor=A8483A" alt="Last commit"></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/cost-%240-FBD5E0?labelColor=A03A5C" alt="Cost: $0"></a>
</p>

<h3 align="center">בונים רשימת קניות פעם אחת, ורואים באיזה סופר קרוב היא הכי זולה.</h3>

<p align="center">
  לפי חוק שקיפות המחירים, רשתות השיווק בישראל מחויבות לפרסם כל יום את המחיר של כל מוצר בכל סניף.<br>
  Sali מוריד את הקבצים, מנקה אותם, שומר אותם במסד נתונים והופך אותם ל<b>תשובה אחת: איפה הסל שלך הכי זול</b>,<br>
  וגם מתריע כשמוצר שאת קונה יורד במחיר.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#how-it-works"><b>🏷️ נתונים אמיתיים</b></a><br><sub>חוק שקיפות המחירים</sub></td>
    <td align="center" width="25%"><a href="#how-it-works"><b>⏰ כל יום</b></a><br><sub>משימה מתוזמנת ב-GitHub Actions</sub></td>
    <td align="center" width="25%"><a href="#highlights"><b>✂️ פיצול לשני סופרים</b></a><br><sub>כשעצירה נוספת שווה את זה</sub></td>
    <td align="center" width="25%"><a href="#tech-stack"><b>💸 ₪0</b></a><br><sub>בלי שרת ובלי מנוי</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/images/home.jpg" width="100%" alt="דף הבית של Sali עם ירידות המחיר של השבוע"></a>
</p>

<a name="highlights"></a>
<p align="center"><a href="#see-it-in-action"><img src="docs/readme/highlights-he.svg" width="100%" alt="מה יש בפנים"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🧺 רשימת קניות</b></p>
      <ul>
        <li><b>חיפוש</b> לפי שם או ברקוד, ודפדוף לפי מחלקה</li>
        <li><b>כמויות</b> ביחידות, או בקילו לפירות וירקות</li>
        <li><b>🔗 שיתוף</b> הרשימה בקישור</li>
        <li>נשמרת במכשיר שלך, בלי הרשמה</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>⚖️ השוואה</b></p>
      <ul>
        <li><b>📍 המיקום שלך</b> או כל עיר, ברדיוס מ-3 ק"מ ועד כל הארץ</li>
        <li><b>🏆 הסניף הכי זול</b> וכמה חוסכים</li>
        <li><b>✂️ הפיצול הכי משתלם</b> בין שני סופרים, מבדיקה של כל זוג</li>
        <li>פירוט לכל מוצר, ומה חסר בכל סניף</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🔔 התראות מחיר</b></p>
      <ul>
        <li><b>מעקב</b> אחרי כל מוצר בלחיצה אחת</li>
        <li><b>מחיר יעד:</b> התראה כשהמחיר יורד מתחת לסכום שבחרת</li>
        <li><b>התראות בדפדפן</b> אם מאשרים</li>
        <li><b>📈 גרף 30 יום</b> לכל רשת, וירידות המחיר של השבוע</li>
      </ul>
    </td>
  </tr>
</table>

<a name="see-it-in-action"></a>
<p align="center"><a href="#how-it-works"><img src="docs/readme/screens-he.svg" width="100%" alt="איך זה נראה"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/#/compare"><img src="docs/images/sali-screens.jpg" width="100%" alt="השוואת סניפים במצב בהיר, גרף מחירים במצב כהה ותצוגת מובייל"></a>
</p>

<p align="center">
  <b>🧺 רשימה</b> · <b>⚖️ השוואה</b> · <b>✂️ פיצול</b> · <b>📈 היסטוריית מחירים</b> · <b>🔔 התראות</b> · <b>🌙 מצב כהה</b> · <b>♿ תפריט נגישות</b> · <b>🇮🇱 / 🇬🇧</b>
</p>

<a name="how-it-works"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-he.svg" width="100%" alt="איך זה עובד"></a></p>

```mermaid
flowchart LR
  A([⏰ GitHub Actions<br/>every morning]) --> B[Chain portals<br/>Shufersal · Cerberus]
  B -->|Stores + PriceFull<br/>gzip · zip · UTF-16| C[Parser<br/>tag aliases, cleanup]
  C --> D[(SQLite<br/>prices · history · runs)]
  D --> E[Export<br/>100 JSON shards]
  E --> F([🌐 GitHub Pages])
  F --> G([⚛️ React app<br/>basket math in the browser])
  style A fill:#ECE8FF,stroke:#6F60F0,color:#2C2668
  style B fill:#FFE6DE,stroke:#E36E57,color:#2C2668
  style C fill:#FFE6DE,stroke:#E36E57,color:#2C2668
  style D fill:#FFF0C4,stroke:#B98A1E,color:#5C4410
  style E fill:#D9F5E7,stroke:#1F7350,color:#1F4D38
  style F fill:#DAD5FF,stroke:#5548C8,color:#2C2668
  style G fill:#FBD5E0,stroke:#A03A5C,color:#5C1F33
```

<p align="center"><sub>כל רשת קוראת לתגיות ה-XML קצת אחרת (Item או Product, ItemName או ItemNm, אותיות גדולות או קטנות), ולכן הפענוח מתאים תגיות בלי תלות ברישיות ועם שמות חלופיים, ומדלג על קודים פנימיים שאי אפשר להשוות.<br>המחירים מחולקים ל-100 רסיסים לפי ברקוד, כך שהשוואת סל מורידה רק את הקבצים שהיא צריכה.</sub></p>

<details>
<summary><b>🧠 ההשוואה, צעד אחרי צעד</b></summary>
<br>

1. הסניפים ברדיוס נמצאים לפי מרחק haversine ממך (או מהעיר שבחרת).
2. הסל מתומחר בכל אחד מהם. סניפים שיש בהם את כל המוצרים מדורגים ראשונים, ואחריהם לפי מחיר.
3. לפיצול, הסניפים המובילים נבדקים בזוגות, וכל מוצר הולך לסניף הזול מבין השניים. הפיצול מוצג רק כשהוא חוסך יותר מ-3 ₪, כדי שהעצירה הנוספת תהיה שווה.

הכל נמצא ב-[`src/lib/compare.ts`](src/lib/compare.ts), פונקציות טהורות עם בדיקות משלהן.
</details>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-he.svg" width="100%" alt="טכנולוגיות"></a></p>

<p align="center"><b>צד לקוח</b><br>
<a href="https://react.dev"><img src="https://img.shields.io/badge/React_19-DAD5FF?style=for-the-badge&logo=react&logoColor=5548C8" alt="React"></a>
<a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-DAD5FF?style=for-the-badge&logo=typescript&logoColor=5548C8" alt="TypeScript"></a>
<a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-DAD5FF?style=for-the-badge&logo=vite&logoColor=5548C8" alt="Vite"></a>
</p>

<p align="center"><b>עיבוד נתונים</b><br>
<a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js_24-FBD5E0?style=for-the-badge&logo=nodedotjs&logoColor=A03A5C" alt="Node.js"></a>
<a href="https://nodejs.org/api/sqlite.html"><img src="https://img.shields.io/badge/SQLite-FBD5E0?style=for-the-badge&logo=sqlite&logoColor=A03A5C" alt="SQLite"></a>
<a href="https://nodejs.org/api/zlib.html"><img src="https://img.shields.io/badge/zlib-FBD5E0?style=for-the-badge&logo=files&logoColor=A03A5C" alt="zlib"></a>
</p>

<p align="center"><b>אוטומציה</b><br>
<a href="https://docs.github.com/actions"><img src="https://img.shields.io/badge/GitHub_Actions_cron-D9F3E7?style=for-the-badge&logo=githubactions&logoColor=1F7350" alt="GitHub Actions"></a>
<a href="https://pages.github.com"><img src="https://img.shields.io/badge/GitHub_Pages-D9F3E7?style=for-the-badge&logo=githubpages&logoColor=1F7350" alt="GitHub Pages"></a>
<a href="https://nodejs.org/api/test.html"><img src="https://img.shields.io/badge/node:test-D9F3E7?style=for-the-badge&logo=checkmarx&logoColor=1F7350" alt="node:test"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-he.svg" width="100%" alt="הרצה מקומית"></a></p>

1. מתקינים [Node.js 24](https://nodejs.org) (גם 22.13 ומעלה עובד).
2. מתקינים ומריצים:
   ```bash
   npm install
   npm run dev
   ```
   האתר נפתח ב-`http://localhost:5180` עם נתוני ההדגמה מ-[`public/data`](public/data).
3. מורידים מחירים אמיתיים למסד הנתונים שלך:
   ```bash
   npm run data:live
   ```

> [!NOTE]
> עד שהמשימה היומית מורידה קבצים אמיתיים, האתר מציג **נתוני הדגמה**: חמש רשתות בדיוניות עם 30 ימי מחירים, בפורמט הקבצים האמיתי ודרך אותו מסלול בדיוק (`npm run data:demo` בונה אותם מחדש).

> [!TIP]
> כל הגדרה של העיבוד היא משתנה סביבה ב-[`pipeline/config.ts`](pipeline/config.ts): אילו רשתות (`SALI_CHAINS`), כמה סניפים לכל רשת (`SALI_MAX_STORES`), ימי היסטוריה ועוד.

<details>
<summary><b>🧪 בדיקות</b></summary>

```bash
npm test
```
13 בדיקות: פענוח ה-XML (gzip, zip, UTF-16, שמות תגיות חלופיים), ניקוי סניפים ומחלקות, בחירת קבצים, חישובי הסל, והרצה מקצה לקצה מקבצים גולמיים דרך SQLite ועד רסיסי JSON.
</details>

<details>
<summary><b>📂 מבנה הפרויקט</b></summary>

```
├── pipeline/
│   ├── sources/        chain portals: Shufersal, Cerberus (Rami Levy, Osher Ad, Yohananof...), local folder
│   ├── parse.ts        gzip/zip/UTF-16 decoding and tolerant XML parsing
│   ├── db.ts           SQLite schema, upserts in transactions, daily history
│   ├── ingest.ts       scheduled job step 1: download and load
│   ├── export.ts       scheduled job step 2: JSON catalog, shards and price drops
│   └── demo.ts         fictional chains in the real file format
├── src/
│   ├── lib/compare.ts  ranking, savings and the two-store split
│   ├── lib/state.tsx   list, location, watch list and alerts
│   ├── pages/          home, list, compare, product, alerts, about, accessibility
│   └── components/     header, draggable accessibility menu, chart
├── tests/              node:test suites
└── .github/workflows/  tests and the daily price update
```
</details>

<a name="privacy"></a>
<details>
<summary><b>🔒 פרטיות</b></summary>
<br>
הרשימה, המיקום וההתראות נשמרים רק בדפדפן שלך. אין חשבון ואין שרת שאוסף מידע. המחירים מגיעים מהרשתות ועלולים להשתנות במהלך היום, המחיר בקופה הוא הקובע.
</details>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-he.svg" width="100%" alt="נבנה על ידי נויה עדיווי"></a></p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/sali"><img src="https://img.shields.io/badge/כוכב_ל-Sali-FFD5C9?style=for-the-badge&logo=github&logoColor=A8483A" alt="כוכב ל-Sali"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-DAD5FF?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzU1NDhDOCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/תיק_עבודות-D9F3E7?style=for-the-badge&logo=githubpages&logoColor=1F7350" alt="תיק עבודות"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/עוד_פרויקטים-FBD5E0?style=for-the-badge&logo=github&logoColor=A03A5C" alt="עוד פרויקטים"></a>
</p>

</div>
