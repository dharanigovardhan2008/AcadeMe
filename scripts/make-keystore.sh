#!/usr/bin/env bash
# Run ONCE on your own computer (needs JDK 17+ and Node). keytool asks for the password.
set -euo pipefail
cd "$(dirname "$0")/.."
KS="${1:-$HOME/academe-signing/academe-release.keystore}"
mkdir -p "$(dirname "$KS")"
if [ -e "$KS" ]; then echo "Using existing $KS"; else
  keytool -genkeypair -v -keystore "$KS" -storetype PKCS12 -alias academe \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Opsyl, O=Opsyl, C=IN"
  chmod 600 "$KS"
fi
FP=$(keytool -list -v -keystore "$KS" -alias academe | grep -m1 'SHA256:' | awk '{print $2}')
node scripts/add-fingerprint.mjs "$FP"
base64 < "$KS" | tr -d '\n' > "$KS.base64"
echo "Fingerprint: $FP"
echo "GitHub secret ANDROID_KEYSTORE_BASE64 = contents of $KS.base64 (delete that file afterwards)"
echo "BACK UP $KS and its password. Never commit either."
