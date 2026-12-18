# Mood Goose 🪿

A bright, installable, privacy-first daily PHQ-9 self-tracking web app.

## Publish with GitHub Pages

1. Sign in to GitHub and create a **new public repository** named `mood-goose` (or another name).
2. Unzip this folder on your computer.
3. Upload **the contents** of this folder (index.html, app.js, styles.css, etc.) to the repository's root. Do not upload only the ZIP.
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch **main** and folder **/(root)**, then Save.
7. Wait a minute or two. GitHub will show a public URL similar to `https://YOUR-USERNAME.github.io/mood-goose/`.

## Add it to iPhone Home Screen

1. Open the published GitHub Pages URL in **Safari** (not an in-app browser).
2. Tap the **Share** button.
3. Scroll and choose **Add to Home Screen**.
4. Keep “Open as Web App” enabled if shown, then tap **Add**.
5. Launch Mood Goose from its new Home Screen icon.

The app can cache its files for offline use after the first successful visit. Reopen it online occasionally to receive updates.

## Data and privacy

- Entries and custom items are stored only in the browser's local storage on that device.
- No account, analytics, server, or cloud sync is included.
- Use **Data & info → Download backup** to export a JSON backup. Keep it private.
- Restore a backup on another device using **Restore backup**.
- Clearing Safari website data can erase entries. Back up regularly.
- If you publish this repository publicly, the source code is public, but user entries are not uploaded to GitHub.

## Clinical note

The PHQ-9's standard recall period is the **last two weeks**. Repeating it daily is a nonstandard self-tracking adaptation; scores overlap from day to day and are not validated daily measurements. Score bands are screening conventions, not a diagnosis. The app is not a substitute for professional care. Question 9 includes a supportive prompt and U.S./Canada 988 information; it does not monitor entries or contact anyone.

## Files

- `index.html` — app structure and information
- `styles.css` — responsive airy theme
- `app.js` — questionnaire, scoring, history, custom items, backup/restore
- `manifest.webmanifest`, `icon.svg` — install metadata and icon
- `sw.js` — offline cache
