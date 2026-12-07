import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Phones: write the export to the app's cache and open the share sheet, so the
 * person chooses where it goes (Files, Drive, email to themselves...).
 * Returns false if the phone has no share sheet.
 */
export async function saveExportFile(fileName: string, json: string): Promise<boolean> {
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  await file.write(json);
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your MindBridge data' });
  return true;
}
