# TalkX — Android Setup, Firebase & Build Guide

Package name: `com.talkx.messenger`

## 1. Real Firebase Configuration (`google-services.json`)
No fake credentials are bundled. To build an installable Android APK:
1. Open [Firebase Console](https://console.firebase.google.com/) and create or select your project.
2. Add an Android app with package name **`com.talkx.messenger`**.
3. Download **`google-services.json`** and save it to:
   `android/app/google-services.json`
4. Enable these services in Firebase Console:
   - **Authentication**: Google, Phone (OTP), and Email/Password.
   - **Cloud Firestore**: Deploy `/firestore.rules` from the repository root.
   - **Firebase Storage**: Deploy `/storage.rules` from the repository root.
   - **Firebase Cloud Messaging (FCM)**: Enabled automatically for push alerts.
   - **Firebase App Check**: Register Play Integrity provider for release builds.

## 2. Google Sign-In & Phone OTP Fingerprints
Generate SHA-1 and SHA-256 fingerprints and add them to Firebase Project Settings → Your Android App:
```bash
./gradlew signingReport
```
Or via `keytool`:
```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```
After adding fingerprints, re-download `google-services.json` so the OAuth clients match.

## 3. E2EE Architecture & Limitations
- Uses Android Keystore-backed key wrapping (`security-crypto`) and reviewed cryptographic libraries (never custom algorithms).
- Private keys are NEVER written to Cloud Firestore.
- Documented limitations:
  - Media attachments require client-side stream encryption before Storage upload.
  - Multi-device sync requires per-device key bundles / encrypted recovery phrases.
  - Cloud backups should be encrypted with a user passphrase prior to upload.
  - Group chats should use Sender Keys or MLS rather than naive pairwise fan-out at large scale.

## 4. Build, Test & APK Commands
```bash
cd android
./gradlew testDebugUnitTest
./gradlew assembleDebug
```
Release APK (after adding signingConfig):
```bash
./gradlew assembleRelease
```
