import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
const manifestPath = path.join(androidMain, 'AndroidManifest.xml');
const resValues = path.join(androidMain, 'res', 'values');

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found. Run "npx cap add android" first.');
  process.exit(1);
}

// 1. Ensure required location permissions in AndroidManifest.xml
let manifest = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION',
];

for (const perm of permissions) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '<application',
      `    <uses-permission android:name="${perm}" />\n\n    <application`
    );
  }
}

if (!manifest.includes('android.hardware.location.gps')) {
  manifest = manifest.replace(
    '<application',
    `    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n\n    <application`
  );
}

fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('Updated AndroidManifest.xml with location permissions.');

// 2. Ensure dark obsidian Nizam color resources (#050807)
fs.mkdirSync(resValues, { recursive: true });

const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#050807</color>
    <color name="colorPrimaryDark">#050807</color>
    <color name="colorAccent">#d9ad4e</color>
    <color name="ic_launcher_background">#050807</color>
</resources>
`;
fs.writeFileSync(path.join(resValues, 'colors.xml'), colorsXml, 'utf8');

const bgXmlPath = path.join(resValues, 'ic_launcher_background.xml');
if (fs.existsSync(bgXmlPath)) {
  fs.writeFileSync(
    bgXmlPath,
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#050807</color>\n</resources>\n`,
    'utf8'
  );
}

const stringsPath = path.join(resValues, 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let strings = fs.readFileSync(stringsPath, 'utf8');
  strings = strings.replace(
    /<string name="app_name">.*?<\/string>/,
    '<string name="app_name">Nizam</string>'
  );
  strings = strings.replace(
    /<string name="title_activity_main">.*?<\/string>/,
    '<string name="title_activity_main">Nizam</string>'
  );
  fs.writeFileSync(stringsPath, strings, 'utf8');
}

// 3. Configure dark status & navigation bars in styles.xml
const stylesPath = path.join(resValues, 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:statusBarColor')) {
    styles = styles.replace(
      '</style>',
      `        <item name="android:statusBarColor">#050807</item>\n        <item name="android:navigationBarColor">#050807</item>\n        <item name="android:windowBackground">#050807</item>\n    </style>`
    );
  }
  fs.writeFileSync(stylesPath, styles, 'utf8');
}

// 4. Request Android runtime location permission while preserving Capacitor's BridgeWebChromeClient
//    (keeps both native GPS prompts AND <input type="file"> JSON backup import working properly).
const javaDir = path.join(androidMain, 'java', 'com', 'nizam', 'dailydiscipline');
const mainActivityPath = path.join(javaDir, 'MainActivity.java');
if (fs.existsSync(mainActivityPath)) {
  const mainActivity = `package com.nizam.dailydiscipline;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int LOCATION_PERMISSION_REQUEST = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                this,
                new String[]{
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                },
                LOCATION_PERMISSION_REQUEST
            );
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, mainActivity, 'utf8');
  console.log('Updated MainActivity.java to request native GPS permission safely.');
}

console.log('Android preparation complete.');
