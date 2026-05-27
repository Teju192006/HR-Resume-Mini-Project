import { config } from './index';

export interface DriveUploadResult {
  fileId: string;
  fileName: string;
  webViewLink: string;
  webContentLink: string;
}

/**
 * Upload a file to Google Drive via a Google Apps Script web app.
 * Uses node-fetch style with built-in fetch (Node 18+) or falls back to https module.
 */
export const uploadToDrive = async (
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<DriveUploadResult> => {
  const scriptUrl = config.googleDrive.scriptUrl;
  if (!scriptUrl) {
    throw new Error('GOOGLE_DRIVE_SCRIPT_URL is not configured');
  }

  const base64Data = buffer.toString('base64');

  const params = new URLSearchParams();
  params.append('fileName', fileName);
  params.append('mimeType', mimeType);
  params.append('data', base64Data);

  // Use global fetch (available in Node 18+) — handles redirects automatically
  const response = await fetch(scriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
    redirect: 'follow',
  });

  const text = await response.text();

  // Detect HTML response (redirect to Google login page)
  if (text.trimStart().startsWith('<')) {
    throw new Error(
      'Apps Script returned an HTML page. Please ensure the deployment is set to ' +
      '"Execute as: Me" and "Who has access: Anyone" (not requiring Google sign-in).'
    );
  }

  let result: Record<string, string>;
  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON from Apps Script: ${text.slice(0, 200)}`);
  }

  if (!result.success) {
    throw new Error(`Google Drive upload failed: ${result.error || 'Unknown error'}`);
  }

  return {
    fileId: result.fileId,
    fileName,
    webViewLink: result.viewLink,
    webContentLink: result.downloadLink,
  };
};
