<div>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/readme/banner-en.svg" width="100%" alt="Sali: Where is my basket cheapest"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/Live_site-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Live site"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="How it works"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run_it_yourself-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="Run it yourself"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/sali/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=4E7A1E&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/sali/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/sali?color=E4F3CC&labelColor=4E7A1E" alt="Last commit"></a>
  <a href="https://github.com/NoyaAdivi/sali/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/sali?color=E4F3CC&labelColor=4E7A1E" alt="Top language"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=4E7A1E" alt="MIT"></a>
</p>

<h3 align="center">Where is my basket cheapest 🛒</h3>

<p align="center">
  Sali compares <b>a whole shopping basket</b> between supermarkets, not just one product.<br>Build a list, pick <b>a range from your location or a city</b>, and see which branch is cheapest, on a map.<br>With <b>price history</b> and an alert when a product you buy drops to your target.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/sali/"><b>✨ New:</b></a> 🛒 Shopping mode by aisle · 💸 Price gaps between chains · 🔄 Cheaper swaps</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="app.js"><b>⚖️ Basket compare</b></a><br><sub>real prices, updated every morning</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📍 By location</b></a><br><sub>a 2 to 25 km range</sub></td>
    <td align="center" width="25%"><a href="data.js"><b>📉 Price history</b></a><br><sub>30 days per product</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🔔 Alerts</b></a><br><sub>a target price per product</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/social/sali-github-en.png" width="100%" alt="Sali: Where is my basket cheapest"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="docs/social/screenshot-en.png" width="100%" alt="Sali screens, in light and dark mode"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-en.svg" width="100%" alt="What is Sali"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>📝 A smart list</b></p>
      <ul>
        <li><a href="app.js"><b>89 products in 10 aisles</b></a> with search</li>
        <li>Quantity and cheapest price for each</li>
        <li>An <b>up or down</b> arrow for the last week</li>
        <li>Share the list on WhatsApp</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>⚖️ A fair comparison</b></p>
      <ul>
        <li>The basket total <a href="app.js"><b>at every branch</b></a></li>
        <li>A missing product counts <b>at the average price</b> and gets a ⚠️</li>
        <li>How much you save against the most expensive branch</li>
        <li>Sort <b>by price or distance</b></li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>✂️ Split between two stores?</b></p>
      <ul>
        <li>Checks <a href="app.js"><b>every pair</b></a> of the cheapest branches</li>
        <li>Suggests splitting only if it saves over ₪2</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🗺️ Map and location</b></p>
      <ul>
        <li><a href="app.js"><b>Leaflet + OpenStreetMap</b></a></li>
        <li>Distance to every branch with <b>Haversine</b></li>
        <li>Navigate to a branch in Google Maps</li>
        <li>Your location never leaves the device</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🔔 Price alerts</b></p>
      <ul>
        <li>A <a href="app.js"><b>target price</b></a> for each product</li>
        <li>A <b>30 day</b> chart</li>
        <li>A browser notification at the target</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>♿ Accessible and pastel</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>A draggable accessibility button</b></a> in the site's own soft pastels</li>
        <li><b>Dark mode</b>, Hebrew and English</li>
        <li>Its own <a href="market.css"><b>pastel market design</b></a>: a menu like a shop awning, price tags on strings, a printed receipt and a cart that fills up. The home page is a shop shelf: the stats drop onto a shelf and lift a little when you point at them.</li>
        <li>A <b>fixed menu</b> that stays in the same place on every page, with plain buttons for language, dark mode, help and FAQ</li>
        <li><a href="faq.js"><b>A searchable FAQ</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

</div>

```mermaid
flowchart LR
  N0(["🏪 Chain price files"])
  N1(["🧹 Clean and merge"])
  N2(["📦 data.js"])
  N3(["📝 Your list"])
  N4(["⚖️ Total per branch"])
  N5(["🏆 Cheapest"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  N4 --> N5
  style N0 fill:#E4F3CC,stroke:#4E7A1E,color:#4E7A1E
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#4E7A1E
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#4E7A1E
  style N3 fill:#E4F3CC,stroke:#4E7A1E,color:#4E7A1E
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#4E7A1E
  style N5 fill:#DCF5EC,stroke:#2F8F6F,color:#4E7A1E
```

<div>

<p align="center"><sub>Real prices from the files chains must publish under the Israeli Food Law, rebuilt every morning by <a href="scripts/build-prices.py">a GitHub Actions script</a>. The logic: <a href="app.js">app.js</a> · The data: <a href="data.js">data.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech stack"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/Leaflet-DCF5EC?style=for-the-badge&logo=leaflet&logoColor=22745A" alt="Leaflet"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/OpenStreetMap-DCF5EC?style=for-the-badge&logo=openstreetmap&logoColor=22745A" alt="OpenStreetMap"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/Geolocation-EFEBFD?style=for-the-badge&logo=googlemaps&logoColor=5A4FC0" alt="Geolocation"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it yourself"></a></p>

1. Get the code: click **Code** above and then **Download ZIP**, or `git clone https://github.com/NoyaAdivi/sali.git`
2. In the folder run any static server, for example `npx serve .` or `python -m http.server`
3. Open the address it prints in the browser, and that's it. No build step and no dependencies.

</div>

<details>
<summary><b>📂 Project structure</b></summary>

```
sali/
├── index.html            App shell
├── app.js                List, compare, map, alerts
├── data.js               Chains, branches, products and prices
├── styles.css            Shared layout, fixed menu, dark mode
├── market.css            The site's own design
├── market.js             The motion of that design
├── app.css               Components of this site
├── core.js               Navigation, sheets, language, toasts
├── noya-kit.js           Draggable accessibility button + dark mode
├── noya-app.js           FAQ, installable app
├── fx.js                 Ripples, sparkles, motion
├── faq.js                The questions and answers
├── sw.js                 Service Worker for offline
├── manifest.webmanifest  Install settings
├── logo.svg              Animated logo
└── docs/                 README graphics
```

</details>

<details>
<summary><b>🙏 Credits</b></summary>

[Leaflet](https://leafletjs.com) (BSD 2) · Maps © [OpenStreetMap](https://www.openstreetmap.org/copyright) · Fonts [Rubik](https://fonts.google.com/specimen/Rubik) and [Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · App shell from [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/sali/"><img src="https://img.shields.io/badge/Open_Sali-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Open Sali"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="More projects"></a>
</p>

</div>
