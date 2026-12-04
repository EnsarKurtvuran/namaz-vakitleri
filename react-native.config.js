/**
 * Firebase'in yerel (native) kodu yalnızca Firebase dosyaları varken uygulamaya eklenir.
 * Dosya yokken eklenirse Android'de Firebase kurulmadığı için uygulama açılışta çöker
 * ("Default FirebaseApp is not initialized"). Dosyalar: firebase/google-services.json (Android),
 * firebase/GoogleService-Info.plist (iPhone). Bkz. app.config.js ve docs/KURULUM.md.
 */
const fs = require('fs');
const path = require('path');

const var_ = (p) => fs.existsSync(path.join(__dirname, p));
const android = var_('firebase/google-services.json');
const ios = var_('firebase/GoogleService-Info.plist');

const platformlar = {
  ...(android ? {} : { android: null }),
  ...(ios ? {} : { ios: null })
};

module.exports = {
  dependencies: Object.keys(platformlar).length
    ? {
        '@react-native-firebase/app': { platforms: platformlar },
        '@react-native-firebase/messaging': { platforms: platformlar }
      }
    : {}
};
