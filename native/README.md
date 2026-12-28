# AcadeMe 1.1 Android preview

This is an alternate WebView build, separate from the previous TWA workflow. Production uses the original application ID and signing key. The preview uses a separate app ID and local WebView storage. Users must sign in again.

The live origin is https://acade-me.vercel.app. Deploy the web changes after review for the fast launch path, notification guards and native Google sign-in integration. External links and HTTPS downloads use system apps.

For Google sign-in, register the Android package in the same Firebase project with the release certificate SHA-1 and SHA-256. Set the GitHub Actions repository variable GOOGLE_WEB_CLIENT_ID to the Web OAuth client ID for that project. Leave it empty for email-only testing. No client secret belongs in the app. Native push delivery is not implemented. Confirm PDF downloads and image uploads on device.

Run AcadeMe WebView APK and AAB manually after merging. Existing Android signing secrets are reused. Confirm the installed version code is below 2 before updating. Never distribute debug builds as release builds.

For local builds use JDK 17, Android SDK 35 and Gradle 8.11.1. Copy public/icon-192.png to native/src/main/res/drawable-nodpi/launcher.png before running gradle -p native assembleDebug.
