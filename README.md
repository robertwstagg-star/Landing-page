# TrekStak Get — Creator download landing

Landing page for `https://get.trekstakapp.com`.

Built for Instagram / creator bios: show a personal promo code, then send fans to the App Store (with in-app browser workarounds).

## URL examples

- `https://get.trekstakapp.com/?code=MAYA20`
- `https://get.trekstakapp.com/MAYA20`
- `https://get.trekstakapp.com/join/ABC123` (trip join code; also `?join=ABC123`)
- Trip join links copy the code to the clipboard and show Social Hub join instructions

## Deep links (Universal Links / App Links)

Serve these from the site root (no redirect, correct content type):

- `/.well-known/apple-app-site-association` — iOS Universal Links (`A6HY33776U.ca.trekstak`)
- `/.well-known/assetlinks.json` — Android App Links (`com.trekstak.myapp`)

Replace `REPLACE_WITH_PLAY_APP_SIGNING_SHA256` in `assetlinks.json` with the Play Console **App signing** certificate SHA-256 (colon-separated hex). Then republish get-site.

## Assets

- `finallogo.png` / `finallogo .png` — header logo
- `apple-badge-black.png` — App Store badge
- `google-play-badge.png` — Google Play badge

## Publish

Host these files on GitHub Pages (or similar) with the `CNAME` pointing at `get.trekstakapp.com`, then add the DNS CNAME at your domain provider.
