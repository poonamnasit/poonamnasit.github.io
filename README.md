
<div align="center">

# Poonam Nasit · Portfolio

**Embedded software and test engineer for automotive systems, moving into autonomous driving and AI**

[![Live website](https://img.shields.io/badge/Live_website-poonamnasit.github.io-0B4F8A?style=for-the-badge)](https://poonamnasit.github.io/)
[![Deutsch](https://img.shields.io/badge/Deutsch-%2Fde%2F-555?style=for-the-badge)](https://poonamnasit.github.io/de/)

![Status](https://img.shields.io/badge/status-actively_updated-2EA44F)
![Last update](https://img.shields.io/badge/last_update-December_2026-blue)
![Hosted on GitHub Pages](https://img.shields.io/badge/hosted_on-GitHub_Pages-222)
![No cookies](https://img.shields.io/badge/cookies-none-lightgrey)

[**Visit the website →**](https://poonamnasit.github.io/)

</div>

---

## 🌐 The website

[![Poonam Nasit portfolio, home page](screenshots/desktop-light.jpg)](https://poonamnasit.github.io/)

<table>
  <tr>
    <td align="center" width="40%"><b>Dark mode</b></td>
    <td align="center" width="20%"><b>Phone</b></td>
    <td align="center" width="40%"><b>German version</b></td>
  </tr>
  <tr>
    <td><a href="https://poonamnasit.github.io/"><img src="screenshots/desktop-dark.jpg" alt="Portfolio in dark mode"></a></td>
    <td><a href="https://poonamnasit.github.io/"><img src="screenshots/mobile.jpg" alt="Portfolio on a phone"></a></td>
    <td><a href="https://poonamnasit.github.io/de/"><img src="screenshots/german.jpg" alt="German version of the portfolio"></a></td>
  </tr>
</table>

## 👋 About me

I'm an embedded systems engineer from Gujarat, India, now based in Bavaria, Germany.

- **Now:** Master's thesis at **AUMOVIO**, Regensburg (since Nov 2026)
- **Studying:** M.Eng AI Engineering of Autonomous Systems, **TH Ingolstadt** (since Oct 2024)
- **Before:** about 3 years validating safety-critical brake ECU software (MK100, MKC2 EBS) at **Continental Automotive**, Bangalore, and embedded C/C++ development at **Vector India**
- **Languages:** English C1, German A2

## 📂 What's on the site

| Section | What you'll find |
|---|---|
| **Selected projects** | Brake ECU validation, a digital car key test bench (BLE/UWB), evasive overtaking for automated vehicles (CARLA), and a military assistance robot. Each one starts with a question and ends with a result you can check, with an interactive diagram. |
| **More on GitHub** | Smaller projects: [can-bus-parser](https://github.com/poonamnasit/can-bus-parser), [lidar-obstacle-avoidance](https://github.com/poonamnasit/lidar-obstacle-avoidance), [ros-robot-movement](https://github.com/poonamnasit/ros-robot-movement), [image-classification-ai](https://github.com/poonamnasit/image-classification-ai) |
| **Experience** | A timeline from embedded trainee to Master's thesis |
| **How I test** | My place in the automotive V-model: specify, automate, explain |
| **Ten years, three places** | An interactive globe: Gujarat → Bangalore → Bavaria |
| **Skills, education, awards** | Tools, protocols (CAN, UART, SPI, I2C, BLE/UWB), degrees and certificates |
| **Contact** | Email, LinkedIn and GitHub |

## ✨ Features

- 🇬🇧 🇩🇪 **English and German** versions (`/` and `/de/`)
- 🌗 **Light and dark mode**: follows your system setting, or switch it yourself
- 🚗 **3D hero animation** built with three.js. Phones and devices without WebGL get a lighter 2D version, and it respects "reduce motion"
- 🔒 **Privacy-friendly**: no cookies, no tracking, and all fonts and scripts are hosted here, so nothing loads from Google
- 🔎 **Search and sharing ready**: sitemap, robots.txt, language links and a link preview image for LinkedIn
- ⚡ **Plain HTML, CSS and JavaScript**: no build step, no framework

## 🚧 Ongoing updates

This website grows with my career and is updated regularly while I finish my Master's thesis.

**In progress**

- [ ] Downloadable CV in German (English is online)
- [ ] Master's thesis topic, once it can be shared
- [ ] Measurable results in the experience section (test cases automated, releases validated)
- [ ] Availability date for my next role
- [ ] Longer descriptions for the smaller GitHub projects
- [ ] Final review of the German texts
- [ ] Google Search Console and a custom domain

**Done**

- [x] English and German versions
- [x] Light and dark mode
- [x] Interactive project diagrams and 3D hero
- [x] Privacy pages (English and German)
- [x] Link preview image for LinkedIn

### Changelog

| Date | Update |
|---|---|
| 26 Dec 2026 | **Version 3:** scroll-driven 3D opening, moving skill rows, closing name, AI and LLM skills |
| 14 Dec 2026 | **Version 2:** new design, English and German pages, 3D hero, interactive project diagrams, dark mode, privacy pages |
| 3 Dec 2026 | Link preview image for sharing on LinkedIn |
| 3 Dec 2026 | **Version 1:** first one-page portfolio launched on GitHub Pages |

## 🗂️ Project structure

```
poonamnasit.github.io/
├── index.html          English page
├── privacy.html        Privacy notice (English)
├── de/
│   ├── index.html      German page
│   └── datenschutz.html  Privacy notice (German)
├── assets/
│   ├── css/site.css    Colours, fonts and layout (light and dark)
│   ├── js/site.js      Page behaviour: theme, language, diagrams
│   ├── js/hero3d.js    3D hero scene
│   ├── js/globe.js     Interactive globe
│   ├── data/           Map data for the globe
│   ├── fonts/          Barlow Semi Condensed and Literata
│   ├── img/            Portrait, favicon, link preview image
│   └── vendor/         three.js
├── cv/                 CV PDFs (the download buttons appear when a file is here)
├── screenshots/        Images used in this README
├── robots.txt
├── sitemap.xml
└── .nojekyll           Tells GitHub Pages to serve the files as they are
```

## 💻 Run it on your computer

The site uses JavaScript modules, so open it through a small local server rather than by double-clicking `index.html`:

```bash
git clone https://github.com/poonamnasit/poonamnasit.github.io.git
cd poonamnasit.github.io
python -m http.server 8000
```

Then open <http://localhost:8000>. In VS Code, the **Live Server** extension does the same with one click.

## ✏️ How to update the site

| To change… | Edit… |
|---|---|
| Texts | `index.html` (English) **and** `de/index.html` (German) |
| Colours and fonts | `assets/css/site.css` (colour values at the top) |
| 3D scene | `assets/js/hero3d.js` |
| Privacy notice | `privacy.html` and `de/datenschutz.html` |
| CV download | Add `cv/Poonam_Nasit_CV_EN.pdf` and optionally `cv/Poonam_Nasit_Lebenslauf_DE.pdf` |

Commit the change to the `main` branch, either with `git push` or with **Add file → Upload files** on GitHub. GitHub Pages republishes the site within 1–2 minutes. After each bigger update, add a line to the changelog above.

## 📬 Contact

[![LinkedIn](https://img.shields.io/badge/LinkedIn-nasitpoonam1999-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/nasitpoonam1999/)
[![GitHub](https://img.shields.io/badge/GitHub-poonamnasit-181717?logo=github&logoColor=white)](https://github.com/poonamnasit)
[![Email](https://img.shields.io/badge/Email-poonamnasit99%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:poonamnasit99@gmail.com)

---

<sub>© 2026 Poonam Nasit. The texts and photo on this website are personal, so please don't reuse them without asking. three.js is MIT-licensed; Barlow Semi Condensed and Literata are under the SIL Open Font License.</sub>
