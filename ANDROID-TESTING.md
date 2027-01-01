# Scripture Measure Android personal testing

App ID: org.justathoughtblog.scripturemeasure. The native package bundles local web assets. The production website is unchanged.

## Build locally
Install Node 22.12+ (prefer 22.21+), Android Studio with SDK 36 and JDK 21.
Run npm install, then npm install --no-save --package-lock=false @capacitor/core@8 @capacitor/android@8 @capacitor/cli@8.
Run node scripts/prepare-android.mjs.
Run npx cap add android (first time only), then npx cap sync android.
Open Android Studio with npx cap open android and build a debug APK.

## Test
Install the debug APK on a personal device. Verify cold start in airplane mode, conversions, measure search, Scripture index, bookmarks and history after relaunch, theme, keyboard, navigation and system bars. Full Bible text is not yet implemented. Browser/PWA data is separate. Debug signing is not suitable for store releases and fresh CI keys may require uninstalling older builds.
