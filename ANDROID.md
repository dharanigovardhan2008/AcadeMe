# AcadeMe Android (TWA) – release guide

Nothing here deploys or publishes by itself.

## First release
1. Review the changes on a branch. Use a Vercel preview before merging.
2. Run `bash scripts/make-keystore.sh`. It creates the key outside the repo and adds its fingerprint to `public/.well-known/assetlinks.json`.
3. Firebase console → Authentication → Settings → Authorized domains: add `academe.opsyl.in` if missing. In Google Cloud → Credentials, check the web OAuth client and any API key referrer limits allow it.
4. Deploy the web changes (your approval step). Check https://academe.opsyl.in/.well-known/assetlinks.json returns JSON with `in.opsyl.academe`.
5. GitHub → Settings → Secrets → Actions: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`.
6. Actions → "Android build (manual)" → Run workflow. Download `academe-release` (signed APK and AAB).
7. Install: `adb install app-release-signed.apk`.

## Test on a real phone
- [ ] No browser address bar (if there is one, domain verification failed)
- [ ] Email and Google sign-in; still signed in after closing the app
- [ ] Back button: inner page → previous; dashboard → leaves app
- [ ] Profile photo upload; admin PDF upload
- [ ] Resource links open and download; faculty phone button opens dialer
- [ ] Aeroplane mode shows the offline page
- [ ] A push notification arrives and opens the right page

## Updates
- Website changes: just deploy. The app shows them with no new APK.
- App changes (icon, name, colours, Android target): edit `android/twa-manifest.json`, raise `appVersionCode` by 1 and set `appVersionName`, commit, run the workflow.
- Always sign with the same key. Lost key = users cannot update a sideloaded APK.
- If a store re-signs your app (e.g. Google Play App Signing), add its SHA-256 too: `node scripts/add-fingerprint.mjs AA:BB:…` and deploy.
- Publish only from the official Opsyl account (opsyllabs@gmail.com), so `in.opsyl.academe` is not tied to a personal account.
- Use a password of letters and digits only (shell-special characters can break signing).
