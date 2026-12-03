/**
 * Uygulamanın giriş noktası.
 * Arka planda çalışan işler (günlük vakit yenilemesi, Firebase dinleyicisi) uygulama ekranlarından
 * önce tanımlanmalı; bu yüzden önce onlar yüklenir, sonra expo-router.
 */
import './src/services/arkaPlan';
import './src/services/fcmGiris';
import 'expo-router/entry';
