#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"

SRC_DIR="$ROOT/android/src/main"
BUILD_DIR="$ROOT/android/build"
OUT_APK="$ROOT/OskolkiTeney-debug.apk"
KEYSTORE="$ROOT/android/debug.keystore"

echo "=== Сборка APK «Осколки Теней» ==="
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$BUILD_DIR/dex" "$BUILD_DIR/res_compiled" "$BUILD_DIR/assets/www"

# 1. Копируем веб-файлы игры в assets/www
cp -r "$ROOT/web/"* "$BUILD_DIR/assets/www/"

# 2. Компилируем ресурсы (aapt2 compile)
"$BUILD_TOOLS/aapt2" compile --dir "$SRC_DIR/res" -o "$BUILD_DIR/res_compiled/resources.zip"

# 3. Линкуем ресурсы, манифест и assets (aapt2 link)
"$BUILD_TOOLS/aapt2" link \
  -I "$PLATFORM" \
  --manifest "$SRC_DIR/AndroidManifest.xml" \
  -A "$BUILD_DIR/assets" \
  --java "$BUILD_DIR/gen" \
  -o "$BUILD_DIR/base.unaligned.apk" \
  --auto-add-overlay \
  "$BUILD_DIR/res_compiled/resources.zip"

# 4. Компилируем Java-код (MainActivity + R.java)
javac --release 11 \
  -classpath "$PLATFORM" \
  -d "$BUILD_DIR/obj" \
  $(find "$SRC_DIR/java" "$BUILD_DIR/gen" -name "*.java")

# 5. Преобразуем байткод в DEX (d8)
"$BUILD_TOOLS/d8" \
  --lib "$PLATFORM" \
  --min-api 21 \
  --output "$BUILD_DIR/dex" \
  $(find "$BUILD_DIR/obj" -name "*.class")

# 6. Добавляем classes.dex в APK
(cd "$BUILD_DIR/dex" && zip -u "$BUILD_DIR/base.unaligned.apk" classes.dex)

# 7. Выравниваем APK (zipalign)
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/base.unaligned.apk" "$BUILD_DIR/base.aligned.apk"

# 8. Генерируем debug keystore (если ещё нет) и подписываем (apksigner)
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass android \
    -alias androiddebugkey \
    -keypass android \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Android Debug,O=ShadowShards,C=RU"
fi

"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass pass:android \
  --ks-key-alias androiddebugkey \
  --key-pass pass:android \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --out "$OUT_APK" \
  "$BUILD_DIR/base.aligned.apk"

echo "=== Готово! ==="
"$BUILD_TOOLS/apksigner" verify --print-certs "$OUT_APK" | head -n 6
ls -lh "$OUT_APK"
