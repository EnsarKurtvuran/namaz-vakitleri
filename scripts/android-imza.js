/**
 * GitHub'daki gizli değerlerden Android imza anahtarını kurar (yalnızca derleme makinesinde çalışır).
 * Anahtar dosyası ve şifreler hiçbir zaman repoya yazılmaz.
 *
 * Gereken ortam değişkenleri: KEYSTORE (base64), STORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD
 */
const fs = require('fs');
const path = require('path');

const kok = path.join(__dirname, '..', 'android');
const { KEYSTORE, STORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD } = process.env;
if (!KEYSTORE || !STORE_PASSWORD || !KEY_ALIAS || !KEY_PASSWORD) {
  console.log('İmza anahtarı bilgileri eksik; deneme anahtarıyla devam ediliyor.');
  process.exit(0);
}

fs.writeFileSync(path.join(kok, 'app', 'vakit-yayin.keystore'), Buffer.from(KEYSTORE, 'base64'));

const props = path.join(kok, 'gradle.properties');
fs.appendFileSync(
  props,
  [
    '',
    'VAKIT_STORE_FILE=vakit-yayin.keystore',
    `VAKIT_STORE_PASSWORD=${STORE_PASSWORD}`,
    `VAKIT_KEY_ALIAS=${KEY_ALIAS}`,
    `VAKIT_KEY_PASSWORD=${KEY_PASSWORD}`,
    ''
  ].join('\n')
);

const gradlePath = path.join(kok, 'app', 'build.gradle');
let gradle = fs.readFileSync(gradlePath, 'utf8');
const imza = `
        release {
            storeFile file(VAKIT_STORE_FILE)
            storePassword VAKIT_STORE_PASSWORD
            keyAlias VAKIT_KEY_ALIAS
            keyPassword VAKIT_KEY_PASSWORD
        }`;
if (!/signingConfigs\s*\{/.test(gradle)) throw new Error('build.gradle içinde signingConfigs bulunamadı');
gradle = gradle.replace(/signingConfigs\s*\{/, (m) => m + imza);
// release derlemesi yeni anahtarı kullansın
gradle = gradle.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/, '$1signingConfig signingConfigs.release');
fs.writeFileSync(gradlePath, gradle);
console.log('Yayın anahtarı kuruldu.');
