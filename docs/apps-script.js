/**
 * Google Apps Script — Resume Upload to Google Drive
 *
 * Deploy as Web App:
 *   1. Go to script.google.com → New project
 *   2. Paste this code
 *   3. Deploy → New deployment → Web app
 *   4. Execute as: Me
 *   5. Who has access: Anyone
 *   6. Copy the deployment URL to .env as GOOGLE_DRIVE_SCRIPT_URL
 *
 * The folder ID below is your Resumes_Received folder.
 * Update it to match your Google Drive folder.
 */

var FOLDER_ID = '1cZ-BoQRypu5g2310qXnZrqTKPsyjokZB';

function doPost(e) {
  try {
    var folder = DriveApp.getFolderById(FOLDER_ID);

    // Decode base64 file data
    var data = Utilities.base64Decode(e.parameter.data);
    var blob = Utilities.newBlob(data, e.parameter.mimeType, e.parameter.fileName);

    // Create file in Drive
    var file = folder.createFile(blob);

    // Make file viewable by anyone with the link
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        fileId: file.getId(),
        viewLink: file.getUrl(),
        downloadLink: 'https://drive.google.com/uc?id=' + file.getId(),
        fileName: file.getName()
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        error: err.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Test function — run this in the Apps Script editor to verify setup
 */
function testUpload() {
  var testData = Utilities.base64Encode('Test resume content');
  var e = {
    parameter: {
      fileName: 'test_resume.pdf',
      mimeType: 'application/pdf',
      data: testData
    }
  };
  var result = doPost(e);
  Logger.log(result.getContent());
}
