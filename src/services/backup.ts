/**
 * "Yedeğimi kaydet": yedeği dosya yapıp paylaşım ekranını açar
 * (kişi WhatsApp'tan kendine gönderebilir ya da Drive'a kaydedebilir).
 * "Yedekten geri yükle": dosya seçtirir ve içeriği doğrular.
 */
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { BackupData, backupFileName, createBackup, parseBackup, RestoreResult } from '../core/backup';

export async function saveBackup(data: BackupData): Promise<boolean> {
  const now = new Date();
  const file = new File(Paths.cache, backupFileName(now));
  file.write(createBackup(data, now));
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Yedeğini kaydet' });
  return true;
}

export async function pickBackup(): Promise<RestoreResult | null> {
  const picked = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  if (picked.canceled || !picked.assets?.[0]) return null;
  const text = await new File(picked.assets[0].uri).text();
  return parseBackup(text);
}
