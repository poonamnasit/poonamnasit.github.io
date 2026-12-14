# Poonam Nasit – portfolio website

A ready-to-upload website for GitHub Pages: English at `/`, German at `/de/`, light and dark mode, a 3D hero animation, and interactive project diagrams. No cookies and no tracking. Fonts and scripts are stored in this folder, so nothing loads from Google.

## Upload it (about 5 minutes)

1. Unzip this file.
2. Open your repository **poonamnasit.github.io** on GitHub.
3. Optional: keep a copy of the old site first (download the repository as a ZIP, via "Code" → "Download ZIP").
4. Delete the old `index.html` (and the old `thumbnail.png` if you no longer need it).
5. Click **Add file → Upload files** and drag in **everything inside** the unzipped folder: `index.html`, `privacy.html`, `de`, `assets`, `cv`, `robots.txt`, `sitemap.xml`, `.nojekyll`.
   Tip: on a Mac, press Cmd+Shift+. in Finder to see the hidden `.nojekyll` file.
6. Click **Commit changes**. The new site is live at https://poonamnasit.github.io/ within 1–2 minutes.

## Add your CV (recommended)

Put your CV as PDF into the `cv` folder with exactly these names:

- `cv/Poonam_Nasit_CV_EN.pdf` – English CV
- `cv/Poonam_Nasit_Lebenslauf_DE.pdf` – German Lebenslauf (optional; the German page falls back to the English CV)

The "Download CV" buttons appear automatically once the file is there. Until then they stay hidden.

## Things to check and personalise

- **German text** (`de/index.html`, `de/datenschutz.html`): ask a native speaker to read it once.
- **GitHub project descriptions** in "More on GitHub": two of them (LiDAR, image classification) are short guesses from the repository names. Correct them if needed.
- **Thesis topic**: if AUMOVIO allows it, name it in the "Master's thesis" entry.
- **Numbers**: real figures make experience stronger, e.g. how many test cases you automated or releases you validated.
- **Availability**: add a start date to the green "Open to roles…" line once you know when the thesis ends.

## Where to edit what

- Texts: `index.html` (English) and `de/index.html` (German). Edit both when you change content.
- Colours and fonts: `assets/css/site.css` (colour values at the top, for light and dark).
- 3D scene: `assets/js/hero3d.js`. Phones and devices without WebGL show a lighter 2D animation instead.
- Privacy page: `privacy.html` and `de/datenschutz.html`.

## Next steps (optional)

- Register the site in Google Search Console and submit `sitemap.xml`.
- A custom domain (e.g. poonamnasit.de) can be connected in the repository's Settings → Pages.
