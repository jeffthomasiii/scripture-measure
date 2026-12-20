# Scripture Measure

A responsive Progressive Web App for understanding biblical measurements in modern U.S. Imperial and metric units.

## Download the Android app (personal testing)

**[Download from GitHub Releases](https://github.com/jeffthomasiii/scripture-measure/releases)** — open the newest Android testing prerelease, expand **Assets**, and download `Scripture-Measure-vX.Y.Z.apk`. The APK is a direct installer; no ZIP extraction is required.

- Testing builds are separate from the public web application and are not Play Store releases.
- Allow installation from the download source only if Android prompts you. Open the downloaded APK to install or update.
- If Android reports an incompatible signing certificate, do not uninstall until you have backed up any important saved data. Hosted debug builds may have different signing keys.
- `SHA256SUMS.txt` contains the SHA-256 digest for the installer.
- The [Android development branch](https://github.com/jeffthomasiii/scripture-measure/tree/feature/native-mobile) is the source of the testing builds. Its successful APK workflow publishes a new versioned testing prerelease and a direct download link in the workflow summary. Releases remain available independently of the temporary Actions artifacts.

## Architecture

- **Canonical measurement layer:** original Hebrew/Aramaic/Greek concept → measure record.
- **Translation layer:** BSB, WEB, KJV, and ASV are display renderings rather than the source of measurement identity.
- **Responsive UI:** wide desktop web layout; mobile web and installed PWA share the same mobile-first interface.
- **Visuals:** development placeholders only until each illustration is intentionally designed and approved.
- **Uncertainty:** defined relationships, approximations, estimated ranges, contextual expressions, and disputed measures are represented explicitly.
- **Scope:** MVP exposes biblical measures only; the data model can later accept additional historical collections.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Vite is configured for the GitHub Pages repository path `/scripture-measure/`.

## Current build

The initial application branch contains the complete frozen MVP measurement catalog, responsive Converter, Measures library/detail views, Scripture concept demonstration, Saved measures, Settings, local preferences, and PWA shell.
