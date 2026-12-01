// Tarayıcı önizlemesi: VAKIT_ONIZLEME=1 iken web'de bütün ekranlar tek dosyada
// toplanır (artifact sayfası ek dosyaları kök adresten yükleyemediği için).
// Telefon derlemelerini etkilemez.
module.exports = ({ config }) => {
  if (process.env.VAKIT_ONIZLEME !== '1') return config;
  return {
    ...config,
    plugins: config.plugins.map((p) => (p === 'expo-router' ? ['expo-router', { asyncRoutes: false }] : p))
  };
};
