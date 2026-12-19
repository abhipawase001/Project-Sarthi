import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const mobileDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(mobileDir, "..");
const outDir = path.join(repoRoot, "apks");
const buildRoot = path.join(mobileDir, ".build");
const capBin = path.join(mobileDir, "node_modules", "@capacitor", "cli", "bin", "capacitor");

const REQUIRED_PERMISSIONS = [
  "android.permission.INTERNET",
  "android.permission.ACCESS_NETWORK_STATE",
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function resolveBaseUrl(defaultUrl) {
  const raw = (process.env.SARTHI_APP_URL || defaultUrl).trim().replace(/\/+$/, "");
  const parsed = new URL(raw);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Unsupported SARTHI_APP_URL protocol: ${parsed.protocol}`);
  }
  return raw;
}

function resolveAndroidSdk() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    "/opt/homebrew/share/android-commandlinetools",
    path.join(os.homedir(), "Library", "Android", "sdk"),
    "/usr/local/lib/android/sdk",
    path.join(os.homedir(), "Android", "Sdk"),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "platforms"))) {
      return candidate;
    }
  }
  throw new Error(
    `Android SDK platforms directory not found. Checked: ${candidates.join(", ")}. Install platforms;android-34 and build-tools;34.0.0 first.`,
  );
}

function resolvePlatformVersion(sdkDir) {
  const platformsDir = path.join(sdkDir, "platforms");
  const installed = fs
    .readdirSync(platformsDir)
    .filter((entry) => /^android-\d+$/.test(entry))
    .map((entry) => Number(entry.slice("android-".length)))
    .sort((a, b) => b - a);

  if (installed.includes(34)) return 34;
  if (installed.includes(35)) return 35;
  if (installed.length > 0) return installed[0];
  throw new Error(`No Android SDK platforms found in ${platformsDir}.`);
}

function renderTemplate(templatePath, replacements) {
  let content = fs.readFileSync(templatePath, "utf8");
  for (const [key, value] of Object.entries(replacements)) {
    content = content.replaceAll(`{{${key}}}`, escapeHtml(value));
  }
  return content;
}

function patchManifest(manifestPath, allowCleartext) {
  let xml = fs.readFileSync(manifestPath, "utf8");
  for (const perm of REQUIRED_PERMISSIONS) {
    if (!xml.includes(perm)) {
      xml = xml.replace(
        "</manifest>",
        `    <uses-permission android:name="${perm}" />\n</manifest>`,
      );
    }
  }
  if (!xml.includes("android.hardware.location.gps")) {
    xml = xml.replace(
      "</manifest>",
      '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n</manifest>',
    );
  }
  if (allowCleartext && !xml.includes("android:usesCleartextTraffic")) {
    xml = xml.replace("<application", '<application android:usesCleartextTraffic="true"');
  }
  fs.writeFileSync(manifestPath, xml, "utf8");
}

function syncVariablesGradle(variablesPath, platformVersion) {
  if (!fs.existsSync(variablesPath) || platformVersion === 34) return;
  let content = fs.readFileSync(variablesPath, "utf8");
  content = content
    .replace(/compileSdkVersion\s*=\s*\d+/, `compileSdkVersion = ${platformVersion}`)
    .replace(/targetSdkVersion\s*=\s*\d+/, `targetSdkVersion = ${platformVersion}`);
  fs.writeFileSync(variablesPath, content, "utf8");
}

function buildApp(app, baseUrl, sdkDir, platformVersion, mobilePkg) {
  const targetUrl = `${baseUrl}${app.path}`;
  const serverHost = new URL(targetUrl).hostname;
  const allowCleartext = targetUrl.startsWith("http://");
  const slugDir = path.join(buildRoot, app.slug);
  const wwwDir = path.join(slugDir, "www");

  fs.rmSync(slugDir, { recursive: true, force: true });
  fs.mkdirSync(wwwDir, { recursive: true });

  fs.writeFileSync(
    path.join(slugDir, "package.json"),
    JSON.stringify(
      {
        name: `sarthi-${app.slug}`,
        version: mobilePkg.version,
        private: true,
        dependencies: mobilePkg.dependencies,
      },
      null,
      2,
    ),
  );
  fs.symlinkSync(path.join(mobileDir, "node_modules"), path.join(slugDir, "node_modules"), "dir");

  const replacements = { APP_NAME: app.appName, TARGET_URL: targetUrl };
  fs.writeFileSync(
    path.join(wwwDir, "index.html"),
    renderTemplate(path.join(mobileDir, "www", "index.html"), replacements),
  );
  fs.writeFileSync(
    path.join(wwwDir, "offline.html"),
    renderTemplate(path.join(mobileDir, "www", "offline.html"), replacements),
  );

  fs.writeFileSync(
    path.join(slugDir, "capacitor.config.json"),
    JSON.stringify(
      {
        appId: app.appId,
        appName: app.appName,
        webDir: "www",
        server: {
          url: targetUrl,
          errorPath: "offline.html",
          cleartext: allowCleartext,
          allowNavigation: [serverHost, "*.supabase.co"],
        },
        android: {
          allowMixedContent: allowCleartext,
        },
      },
      null,
      2,
    ),
  );

  console.log(`\n=== Building ${app.appName} (${app.appId}) -> ${targetUrl} ===`);
  const capEnv = { ...process.env, CI: "true" };
  execFileSync(process.execPath, [capBin, "add", "android"], {
    cwd: slugDir,
    stdio: ["ignore", "inherit", "inherit"],
    env: capEnv,
  });
  execFileSync(process.execPath, [capBin, "sync", "android"], {
    cwd: slugDir,
    stdio: ["ignore", "inherit", "inherit"],
    env: capEnv,
  });

  const androidDir = path.join(slugDir, "android");
  patchManifest(path.join(androidDir, "app", "src", "main", "AndroidManifest.xml"), allowCleartext);
  syncVariablesGradle(path.join(androidDir, "variables.gradle"), platformVersion);
  fs.writeFileSync(
    path.join(androidDir, "local.properties"),
    `sdk.dir=${sdkDir.replace(/\\/g, "\\\\")}\n`,
  );

  const gradlew = path.join(androidDir, process.platform === "win32" ? "gradlew.bat" : "gradlew");
  execFileSync(gradlew, ["--no-daemon", "assembleDebug"], {
    cwd: androidDir,
    stdio: "inherit",
    env: {
      ...process.env,
      ANDROID_HOME: sdkDir,
      ANDROID_SDK_ROOT: sdkDir,
    },
  });

  const builtApk = path.join(
    androidDir,
    "app",
    "build",
    "outputs",
    "apk",
    "debug",
    "app-debug.apk",
  );
  if (!fs.existsSync(builtApk)) {
    throw new Error(`Expected APK was not generated at ${builtApk}`);
  }
  const destApk = path.join(outDir, app.apkName);
  fs.copyFileSync(builtApk, destApk);
  const sizeMb = (fs.statSync(destApk).size / (1024 * 1024)).toFixed(2);
  console.log(`Saved ${destApk} (${sizeMb} MB)`);
}

function main() {
  if (!fs.existsSync(capBin)) {
    throw new Error("Capacitor CLI not installed. Run `npm --prefix mobile install` first.");
  }
  const config = JSON.parse(fs.readFileSync(path.join(mobileDir, "apps.json"), "utf8"));
  const mobilePkg = JSON.parse(fs.readFileSync(path.join(mobileDir, "package.json"), "utf8"));
  const baseUrl = resolveBaseUrl(config.defaultUrl);
  const sdkDir = resolveAndroidSdk();
  const platformVersion = resolvePlatformVersion(sdkDir);

  fs.mkdirSync(outDir, { recursive: true });
  for (const app of config.apps) {
    buildApp(app, baseUrl, sdkDir, platformVersion, mobilePkg);
  }
  console.log(`\nAll ${config.apps.length} Sarthi APKs built into ${outDir}`);
}

main();
