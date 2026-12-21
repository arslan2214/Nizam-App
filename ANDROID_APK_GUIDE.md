# How to Download Your Real Android APK (`Nizam-Daily-Discipline.apk`)

This project is pre-configured with **Capacitor** and an automated **GitHub Actions** Android APK builder. It bundles the entire Nizam app—including your Shahada calligraphy PNG, golden star icon, offline prayer time calculator, Qibla bearing, Hijri calendar, Quran tracker, tasbih, Desi foods, workouts, finances, and study logs—directly inside a standalone **100% offline `.apk`**.

It does **not** redirect to a webpage and does **not** require Android Studio or the Google Play Store.

## 3 Simple Steps

1. **Push / Sync this project to GitHub** (a free private or public repository works).
2. Open your GitHub repository and click the **Actions** tab at the top.
   - Click **Build Nizam Android APK** (it starts automatically on push, or click **Run workflow**).
   - Wait about 3–4 minutes for the green checkmark.
3. Scroll down to **Artifacts** and click **`Nizam-Daily-Discipline-APK`** to download the zip containing **`Nizam-Daily-Discipline.apk`**.
4. Transfer `Nizam-Daily-Discipline.apk` to your Android phone, tap it, allow **Install from this source** if prompted, and install!

## Optional: Build Locally with Android Studio

If you ever want to build it on your own computer instead:

```bash
npm install
npm run build
npm install --no-save @capacitor/core@^7 @capacitor/cli@^7 @capacitor/android@^7
npx cap add android
node scripts/prepare-android.mjs
npx cap sync android
npx cap open android
```
