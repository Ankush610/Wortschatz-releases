# Wortschatz homepage

The app homepage, live at https://wortschatz-app.pages.dev. Cloudflare Pages deploys this repo root
on every push to `main` (no build command, output dir `/`).

```
index.html     page skeleton (hero, features, the bear's day, install, FAQ)
data.json      every piece of text, the version, the APK checksums, which pictures go where
css/
  fonts.css    self-hosted Archivo
  main.css     everything else; colours and shapes copied from the app's light theme
js/
  main.js      reads data.json and fills the page
  details.js   smooth open/close for the dropdowns
  bears.js     plays each bear's Lottie over its still picture once it scrolls near
  lottie/      the Lottie player (@lottiefiles/dotlottie-web 0.44.0 from the app, MIT, see LICENSE)
fonts/         Archivo woff2 files and their licence (OFL.txt)
img/
  shots/       the two app screenshots in the hero (375x812 at 2x, from the web preview)
  bear/        bear stickers: still frames (the placeholders), plus reminder pictures
  bear/lottie/ the animations, copied from app/assets/mascot; a new one also needs its CROP line in bears.js
  icon/        launcher icon faces (the app's owl_*_fg mipmaps, cropped)
  favicon.png, apple-touch-icon.png, og.png (link preview, 1200x630)
```

New screenshots: run the app's web preview, open it at 375x812 and save PNGs;
`img/shots/` holds them as 540px-wide WebP.

## New release

Run `./release.sh <version>` in the app repo, then in `data.json` update
`version`, `released`, `whatsNew`, and each APK's `size` and `sha256` from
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
