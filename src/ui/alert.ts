/**
 * Uyarı penceresi. Telefonda React Native'in Alert'ini kullanır; tarayıcı
 * önizlemesinde (web) Alert çalışmadığı için tarayıcının penceresine düşer.
 */
import { Alert, AlertButton, Platform } from 'react-native';

export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }
  const text = message ? `${title}\n\n${message}` : title;
  const actions = (buttons ?? []).filter((b) => b.style !== 'cancel');
  if (actions.length === 0) {
    window.alert(text);
    return;
  }
  if (window.confirm(text)) actions[actions.length - 1].onPress?.();
}
