# Scripture Measure

Ancient Measures. Modern Understanding.

A biblical measurement and study-context tool from [Just a Thought](https://justathoughtblog.org/), for translating ancient measures into familiar modern equivalents.

## Android beta — current build: v0.6.1 (25.1)

**[Download Scripture Measure Android beta APK](https://github.com/jeffthomasiii/scripture-measure/releases/download/android-v0.6.1-build-25-1/Scripture-Measure-v0.6.1.apk)**

**[View the current beta release and checksum](https://github.com/jeffthomasiii/scripture-measure/releases/tag/android-v0.6.1-build-25-1)** · [All releases](https://github.com/jeffthomasiii/scripture-measure/releases)

This is the current Android beta installer (version 0.6.1, build 25.1). It is published as a GitHub **prerelease**, not a Google Play Store release. Download the APK directly from its release page under **Assets**; no ZIP extraction is required.

- Testing builds are separate from the public web application and are not Play Store releases.
- Allow installation from the download source only if Android prompts you. Open the downloaded APK to install or update.
- If Android reports an incompatible signing certificate, do not uninstall until you have backed up any important saved data. Hosted debug builds may have different signing keys.
- `SHA256SUMS.txt` contains the SHA-256 digest for the installer.
- The [Android development branch](https://github.com/jeffthomasiii/scripture-measure/tree/feature/native-mobile) is the source of the testing builds. Its successful APK workflow publishes a new versioned testing prerelease and a direct download link in the workflow summary. Releases remain available independently of the temporary Actions artifacts.

## Android testing edition: v0.6.1

- First-launch educational estimates acknowledgment followed by a five-step contextual walkthrough that moves through the live Convert, Measures, Scripture, Saved, and More interfaces. The rest of the app dims while the relevant control is spotlighted. The tour can be skipped and replayed from More → Getting started.
- More → Report an issue or correction: prepare a measurement, historical source or bug report, copy the report, and voluntarily submit it via the [Just a Thought contact page](https://justathoughtblog.org/contact). Nothing is submitted automatically.
- In-app privacy policy, personal-testing terms and release notes. See [Privacy policy](docs/PRIVACY.md) and [Testing terms](docs/TERMS.md). These are testing drafts, not legally reviewed. Publish and review the policies separately before app-store distribution.
- Corrected light, dark and system appearance: theme-aware dropdowns with fixed chevrons, consistent control contrast, a transparent light-on-dark Scripture Measure logo, labeled measure filters, and unduplicated payment descriptions. Theme regression checks run before packaging.
- Modern Utility interface with Scripture Measure branding and five tabs: Convert, Measures, Scripture, Saved, More.
- Context-aware weight and payment selections, including Hebrew/Greek monetary standards and the denarius and lepton.
- Redesigned value-first Payment result: automatic dollar estimate, historical significance, physical/labor equivalent and collapsible calculation sources; no price-entry controls.
- Automatic precious-metal estimates with timestamped online quotes, cached quotes, and clearly dated offline benchmarks.
- Automatic wage comparisons where supported, practical comparisons, and passage-specific historical and scriptural significance.
- Distinguishes material value from purchasing power; uncertain historical values remain explicit.
- Locally saved study preferences and favorites; device-level acceptance and offline testing remain in progress.

## Development

```bash
npm install
npm run dev
node tests/context.test.mjs
node tests/payment-summary.test.mjs
node tests/theme.test.mjs
node tests/onboarding.test.mjs
# Native-only render tests also run in Android CI after Capacitor dependencies are installed.
npm run build
npm run preview
```

Vite is configured for the GitHub Pages repository path `/scripture-measure/`. The native Android test build uses Capacitor, with a separate mobile shell and Android SDK 36.

## Android release process

1. Set `ANDROID_VERSION` and `ANDROID_VERSION_CODE` in `.github/workflows/android-personal.yml` when intentionally incrementing the app version; update this README's testing-edition notes.
2. Push to `feature/native-mobile` or use the Android personal APK workflow's manual trigger on that branch.
3. The workflow runs context/payment, theme and onboarding regression checks, bundles the web assets, creates the Android project, builds the debug APK, verifies the new UI is packaged, and uploads an Actions artifact.
4. Only after a successful build, a separate publish job creates an Android prerelease with the APK and SHA-256 checksum, using a tag containing the version, run number and attempt. No existing release is overwritten.
5. Use the permanent Releases link above for each subsequent installer. The workflow summary also contains the exact APK asset link.

## Architecture and scope

- Canonical measure records distinguish the underlying Hebrew/Aramaic/Greek concepts from display translations.
- The biblical measurement catalog, contextual estimates, and historical summaries are bundled locally.
- BSB, WEB, KJV and ASV are display preferences. Full Bible-text coverage is not yet implemented.
- The Android app is a personal testing edition. The desktop web interface and iOS builds are not yet synchronized to the Android testing release.
- No claim of exact modern purchasing power is made when the historical evidence is insufficient.
