# Poonam Nasit — portfolio

Personal portfolio website of Poonam Nasit, embedded developer and test engineer for automotive systems.

Live at **https://poonamnasit.github.io**

## How it works

- The whole site is one file: `index.html` (HTML, CSS and JavaScript, with the profile photo embedded).
- It is hosted for free with GitHub Pages from the `main` branch.
- `.nojekyll` tells GitHub Pages to serve the files as they are.

## Editing

Change `index.html` and commit to `main`. GitHub Pages republishes the site automatically, usually within a few minutes.

## Custom domain (later)

When `poonam-nasit.com` is bought:

1. Add a file named `CNAME` containing `poonam-nasit.com`.
2. At the domain registrar, add A records for `@` pointing to 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153, and a CNAME record for `www` pointing to `poonamnasit.github.io`.
3. In the repository's Settings → Pages, enter the domain and tick "Enforce HTTPS".
4. In `index.html`, change the `canonical` and `og:url` links to `https://poonam-nasit.com/`.
