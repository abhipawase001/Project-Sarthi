#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ -z "${JAVA_HOME:-}" ]]; then
  if [[ -d "$HOME/.sdkman/candidates/java/17.0.11-tem" ]]; then
    export JAVA_HOME="$HOME/.sdkman/candidates/java/17.0.11-tem"
  elif [[ -d "$HOME/.sdkman/candidates/java/current" ]]; then
    export JAVA_HOME="$HOME/.sdkman/candidates/java/current"
  fi
fi

if [[ -n "${JAVA_HOME:-}" ]]; then
  export PATH="$JAVA_HOME/bin:$PATH"
fi

if [[ -z "${ANDROID_HOME:-}" ]]; then
  for candidate in \
    "/opt/homebrew/share/android-commandlinetools" \
    "$HOME/Library/Android/sdk" \
    "/usr/local/lib/android/sdk" \
    "$HOME/Android/Sdk"; do
    if [[ -d "$candidate" ]]; then
      export ANDROID_HOME="$candidate"
      break
    fi
  done
fi

if [[ -n "${ANDROID_HOME:-}" ]]; then
  export ANDROID_SDK_ROOT="$ANDROID_HOME"
fi

if [[ ! -d "$ROOT_DIR/mobile/node_modules/@capacitor/android" ]]; then
  if [[ -f "$ROOT_DIR/mobile/package-lock.json" ]]; then
    npm --prefix "$ROOT_DIR/mobile" ci
  else
    npm --prefix "$ROOT_DIR/mobile" install
  fi
fi

if [[ -n "${ANDROID_HOME:-}" && ! -d "$ANDROID_HOME/platforms/android-34" && ! -d "$ANDROID_HOME/platforms/android-35" ]]; then
  SDKMANAGER=""
  if command -v sdkmanager >/dev/null 2>&1; then
    SDKMANAGER="$(command -v sdkmanager)"
  elif [[ -x "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" ]]; then
    SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
  fi
  if [[ -n "$SDKMANAGER" ]]; then
    printf 'y\n%.0s' $(seq 1 30) | "$SDKMANAGER" --sdk_root="$ANDROID_HOME" --licenses >/dev/null || true
    printf 'y\n%.0s' $(seq 1 30) | "$SDKMANAGER" --sdk_root="$ANDROID_HOME" "platform-tools" "platforms;android-34" "build-tools;34.0.0"
  fi
fi

node "$ROOT_DIR/mobile/build-apks.mjs"
