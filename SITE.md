# Wortschatz homepage

The app homepage, live at https://wortschatz-app.pages.dev. Cloudflare Pages deploys this repo root
on every push to `main` (no build command, output dir `/`).

```
index.html     page skeleton and the six demo templates
data.json      every piece of text, the version and the APK checksums
css/
  fonts.css    self-hosted Archivo
  main.css     layout and components
  demos.css    the animated feature demos
js/
  main.js      reads data.json and fills the page
  details.js   smooth open/close for the dropdowns
fonts/         Archivo woff2 files and their licence (OFL.txt)
img/           favicon, home-screen icon, link preview image (og.png)
```

## New release

Run `./release.sh <version>` in the app repo, then in `data.json` update
`version`, `released`, `whatsNew`, and both `sha256` values from
`release/SHA256SUMS.txt`. Nothing else changes.

## Downloads

The Download button links to `download/<file>.apk` on this site, not to
github.com. A Cloudflare Pages Function (`functions/download/[file].js`)
streams the file from the latest GitHub release. On phones
with the GitHub app, a github.com link opens inside that app, and its built-in
browser stalls APK downloads at 100%.

If the releases move, change `releaseRepo` in `data.json` and `REPO` in that
function.

## Preview locally

The page fetches `data.json`, so open it through a server, not as a file.
The Download button only works on Cloudflare (the plain server has no functions).

```bash
python3 -m http.server 8090
```
