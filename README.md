# TutBuddy for Android

TutBuddy is the React app in `complete_tutbuddy_app.tsx`, packaged for Android with Vite and Capacitor. The web UI and Android launcher use the TutBuddy graduation-cap mark.

## Requirements

- Node.js 20 or newer and npm
- Android Studio with Android SDK Platform 35 and Android SDK Build-Tools installed
- JDK 17 (Android Studio's bundled runtime is recommended)

## Build a debug APK

```sh
npm ci
npm run android:apk
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Install it on a connected device with `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`, or open the Android project with `npm run android:open`.

The first build needs an internet connection so Gradle can download its wrapper and Android dependencies. If Android Studio has not installed SDK Platform 35, install it from **Tools > SDK Manager** first. On a headless machine, set `ANDROID_HOME` (or `ANDROID_SDK_ROOT`) and install the Android 35 platform and build-tools.

For web-only development use `npm run dev`. After changing the app, `npm run android:sync` builds the web bundle and copies it into the Android project.

## Firebase

The app uses the Firebase web SDK configuration already present in `complete_tutbuddy_app.tsx`; no `google-services.json` is needed for its current email/password authentication and Firestore features. Enable Email/Password sign-in in Firebase Authentication and configure Firestore security rules for your deployment before distributing the app. Firebase client configuration is included in the app bundle and must not be treated as a server-side secret.

## Release builds

`npm run android:apk` creates a debug-signed APK for testing. A Play Store or production release needs a securely managed signing key and a release signing configuration; do not commit signing keys or passwords.