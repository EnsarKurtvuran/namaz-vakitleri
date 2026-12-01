/**
 * Titreşim ve PDF: telefonda çalışır, tarayıcı önizlemesinde sessizce atlanır.
 */
import * as Haptics from 'expo-haptics';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export function tapHaptic(): void {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function successHaptic(): void {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** HTML'i PDF yapıp paylaşım ekranını açar. Başarılıysa true. */
export async function sharePdf(html: string, fileName: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return true;
  }
  const { uri } = await Print.printToFileAsync({ html });
  let shareUri = uri;
  try {
    const named = new File(Paths.cache, fileName);
    if (named.exists) named.delete();
    new File(uri).move(named);
    shareUri = named.uri;
  } catch {
    // Ad verilemezse geçici adla paylaşılır.
  }
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(shareUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: fileName });
  return true;
}

export async function printHtml(html: string): Promise<void> {
  await Print.printAsync({ html });
}
