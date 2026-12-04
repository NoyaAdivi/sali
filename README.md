<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/readme/banner-en.svg" width="100%" alt="Sali: your basket at the cheapest supermarket near you"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/Try_the_live_site-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="Try the live site"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Quick_start-FFD5C9?style=for-the-badge&logo=nodedotjs&logoColor=A8483A" alt="Quick start"></a>
  <a href="https://github.com/NoyaAdivi/sali/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/Download_ZIP-D9F3E7?style=for-the-badge&logo=github&logoColor=1F7350" alt="Download ZIP"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/How_it_works-DAD5FF?style=for-the-badge&logo=databricks&logoColor=5548C8" alt="How it works"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/sali?color=DAD5FF&labelColor=5548C8" alt="License"></a>
  <a href="https://github.com/NoyaAdivi/sali/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/sali/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="Tests"></a>
  <a href="https://github.com/NoyaAdivi/sali/actions/workflows/update-prices.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/sali/update-prices.yml?branch=main&label=daily%20prices&labelColor=A8483A&color=FFD5C9" alt="Daily price update"></a>
  <a href="https://github.com/NoyaAdivi/sali/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/sali?color=FFD5C9&labelColor=A8483A" alt="Last commit"></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/cost-%240-FBD5E0?labelColor=A03A5C" alt="Cost: $0"></a>
</p>

<h3 align="center">Build your shopping list once. See which supermarket near you sells it cheapest.</h3>

<p align="center">
  By Israeli law, supermarket chains must publish the price of every product in every store, every day.<br>
  Sali downloads those files, cleans them, stores them in a database and turns them into <b>one answer: where your basket is cheapest</b>,<br>
  plus an alert when something you buy gets cheaper.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#how-it-works"><b>🏷️ Real data</b></a><br><sub>the price transparency law</sub></td>
    <td align="center" width="25%"><a href="#how-it-works"><b>⏰ Every day</b></a><br><sub>a scheduled GitHub Action</sub></td>
    <td align="center" width="25%"><a href="#highlights"><b>✂️ 2-store split</b></a><br><sub>when a second stop pays off</sub></td>
    <td align="center" width="25%"><a href="#tech-stack"><b>💸 $0</b></a><br><sub>no server, no subscription</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/images/home.jpg" width="100%" alt="Sali home page with this week's price drops"></a>
</p>

<a name="highlights"></a>
<p align="center"><a href="#see-it-in-action"><img src="docs/readme/highlights-en.svg" width="100%" alt="Highlights"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🧺 Shopping list</b></p>
      <ul>
        <li><b>Search</b> by name or barcode, browse by aisle</li>
        <li><b>Quantities</b> in units or kilos for weighed produce</li>
        <li><b>🔗 Share</b> the list as a link</li>
        <li>Saved on your device, no account</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>⚖️ Compare</b></p>
      <ul>
        <li><b>📍 Your location</b> or any city, radius from 3 km to the whole country</li>
        <li><b>🏆 Cheapest store</b> with how much you save</li>
        <li><b>✂️ Best split</b> between two stores, found by checking every pair</li>
        <li>Per-item breakdown and missing items per store</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🔔 Price alerts</b></p>
      <ul>
        <li><b>Watch</b> any product with one tap</li>
        <li><b>Target price:</b> alert below an amount you choose</li>
        <li><b>Browser notifications</b> when you allow them</li>
        <li><b>📈 30-day chart</b> per chain and weekly drops</li>
      </ul>
    </td>
  </tr>
</table>

<a name="see-it-in-action"></a>
<p align="center"><a href="#how-it-works"><img src="docs/readme/screens-en.svg" width="100%" alt="See it in action"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/#/compare"><img src="docs/images/sali-screens.jpg" width="100%" alt="Store comparison in light mode, a product price chart in dark mode and the mobile view"></a>
</p>

<p align="center">
  <b>🧺 List</b> · <b>⚖️ Compare</b> · <b>✂️ Split</b> · <b>📈 Price history</b> · <b>🔔 Alerts</b> · <b>🌙 Dark mode</b> · <b>♿ Accessibility menu</b> · <b>🇬🇧 / 🇮🇱</b>
</p>

<a name="how-it-works"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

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

<p align="center"><sub>Each chain names its XML tags a little differently (Item or Product, ItemName or ItemNm, upper or lower case), so the parser matches tags case-insensitively with known aliases and skips internal store codes that cannot be compared.<br>Prices are split into 100 shards by barcode, so comparing a basket downloads only the few files it needs.</sub></p>

<details>
<summary><b>🧠 The comparison, step by step</b></summary>
<br>

1. Stores within the radius are found with the haversine distance from you (or from the city you picked).
2. The basket is priced in every one of them. Stores that have every item rank first, then the cheapest.
3. For the split, the top stores are checked in pairs, and each item goes to the cheaper store of the pair. A split is shown only when it saves more than ₪3, so it is worth the extra stop.

All of it lives in [`src/lib/compare.ts`](src/lib/compare.ts), pure functions with their own tests.
</details>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech Stack"></a></p>

<p align="center"><b>Front end</b><br>
<a href="https://react.dev"><img src="https://img.shields.io/badge/React_19-DAD5FF?style=for-the-badge&logo=react&logoColor=5548C8" alt="React"></a>
<a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-DAD5FF?style=for-the-badge&logo=typescript&logoColor=5548C8" alt="TypeScript"></a>
<a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-DAD5FF?style=for-the-badge&logo=vite&logoColor=5548C8" alt="Vite"></a>
</p>

<p align="center"><b>Data pipeline</b><br>
<a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js_24-FBD5E0?style=for-the-badge&logo=nodedotjs&logoColor=A03A5C" alt="Node.js"></a>
<a href="https://nodejs.org/api/sqlite.html"><img src="https://img.shields.io/badge/SQLite-FBD5E0?style=for-the-badge&logo=sqlite&logoColor=A03A5C" alt="SQLite"></a>
<a href="https://nodejs.org/api/zlib.html"><img src="https://img.shields.io/badge/zlib-FBD5E0?style=for-the-badge&logo=files&logoColor=A03A5C" alt="zlib"></a>
</p>

<p align="center"><b>Automation</b><br>
<a href="https://docs.github.com/actions"><img src="https://img.shields.io/badge/GitHub_Actions_cron-D9F3E7?style=for-the-badge&logo=githubactions&logoColor=1F7350" alt="GitHub Actions"></a>
<a href="https://pages.github.com"><img src="https://img.shields.io/badge/GitHub_Pages-D9F3E7?style=for-the-badge&logo=githubpages&logoColor=1F7350" alt="GitHub Pages"></a>
<a href="https://nodejs.org/api/test.html"><img src="https://img.shields.io/badge/node:test-D9F3E7?style=for-the-badge&logo=checkmarx&logoColor=1F7350" alt="node:test"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it locally"></a></p>

1. Install [Node.js 24](https://nodejs.org) (22.13 or newer works too).
2. Install and start:
   ```bash
   npm install
   npm run dev
   ```
   The site opens at `http://localhost:5180` with the demo data in [`public/data`](public/data).
3. Pull real prices into your own database:
   ```bash
   npm run data:live
   ```

> [!NOTE]
> Until the daily job downloads real files, the site shows **demo data**: five fictional chains with 30 days of prices, written in the real file format and sent through exactly the same pipeline (`npm run data:demo` rebuilds it).

> [!TIP]
> Every pipeline setting is an environment variable in [`pipeline/config.ts`](pipeline/config.ts): which chains (`SALI_CHAINS`), stores per chain (`SALI_MAX_STORES`), days of history and more.

<details>
<summary><b>🧪 Tests</b></summary>

```bash
npm test
```
13 tests: the XML parser (gzip, zip, UTF-16, tag aliases), store and category cleanup, file selection, the basket math, and an end-to-end run from raw files through SQLite to JSON shards.
</details>

<details>
<summary><b>📂 Project structure</b></summary>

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
<summary><b>🔒 Privacy</b></summary>
<br>
Your list, location and alerts stay in your browser. There is no account and no server that collects anything. Prices come from the chains and can change during the day, the price at the register is what counts.
</details>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/sali"><img src="https://img.shields.io/badge/Star_Sali-FFD5C9?style=for-the-badge&logo=github&logoColor=A8483A" alt="Star Sali"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-DAD5FF?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzU1NDhDOCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-D9F3E7?style=for-the-badge&logo=githubpages&logoColor=1F7350" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FBD5E0?style=for-the-badge&logo=github&logoColor=A03A5C" alt="More projects"></a>
</p>
