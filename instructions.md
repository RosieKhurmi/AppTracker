# Setup Instructions

Follow these steps to start using AppTracker.

## 1. Create a Gemini API Key

1. Open Google AI Studio.
2. Sign in with your Google account.
3. Create a new API key.
4. Copy the key and keep it private.
5. In the extension, open the Settings tab and paste it into `Google AI Studio Key`.

## 2. Prepare the Google Sheet

1. Create or open the Google Sheet you want to use.
2. Rename the target tab to `Application`.
3. Add these headers in row 1 in this order:
   - `Date`
   - `Role`
   - `Company`
   - `RoleDetails`
   - `JobRequirements`
   - `Salary`
   - `StartDate`
   - `Location`
   - `JobPostingLink`

## 3. Set Up Apps Script

1. Open the spreadsheet.
2. Get the spreadsheet ID from the URL in your browser. It is the long string between `/d/` and `/edit`.
  - Example: in `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit#gid=0`, the spreadsheet ID is `SPREADSHEET_ID`.
2. Go to `Extensions > Apps Script`.
3. Paste the following script into `Code.gs`.

```javascript
function doPost(e) {
  Logger.log("doPost started");

  if (!e || !e.postData || !e.postData.contents) {
    Logger.log("Missing postData");
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: "No POST body received" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  Logger.log("Raw body: " + e.postData.contents);

  const data = JSON.parse(e.postData.contents);
  Logger.log("Parsed data: " + JSON.stringify(data));

  const ss = SpreadsheetApp.openById("YOUR_SPREADSHEET_ID");
  Logger.log("Spreadsheet opened");

  const sheet = ss.getSheetByName("Application");
  if (!sheet) {
    Logger.log("Sheet not found: Application");
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: "Sheet tab not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  Logger.log("Sheet found: " + sheet.getName());

  sheet.appendRow([
    data.Date,
    data.Role,
    data.Company,
    data.RoleDetails,
    data.JobRequirements,
    data.Salary,
    data.StartDate,
    data.Location,
    data.JobPostingLink
  ]);

  Logger.log("Row appended successfully");

  return ContentService
    .createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Replace `YOUR_SPREADSHEET_ID` with the ID from the spreadsheet URL.
5. Save the script.

## 4. Deploy the Apps Script Web App

1. Click `Deploy > Manage deployments`.
2. Create a new deployment or edit the existing web app deployment.
3. Choose `Web app`.
4. Set `Execute as` to `Me`.
5. Set `Who has access` to `Anyone`.
6. Deploy and authorize the script.
7. Copy the `/exec` web app URL.

## 5. Add the Settings in the Extension

1. Open the AppTracker side panel.
2. Open the `Settings` tab.
3. Paste the Gemini API key.
4. Paste the Apps Script web app URL.
5. Click `Save Settings`.

## 6. Use the Form

1. Open the `Form` tab.
2. Fill in the role and company.
3. Paste the job notes.
4. Paste the job posting link.
5. Click `Save to Sheet`.

## 7. Verify the Submission

1. Open the Apps Script project.
2. Check `Executions` for the latest `doPost` run.
3. Confirm the logs show the payload and that the row was appended.
4. Confirm the Google Sheet received a new row in the `Application` tab.

## If Something Fails

- If the app says the API key is missing, re-save it in Settings.
- If the sheet URL is wrong, paste the current `/exec` URL again.
- If the script logs say the sheet tab is missing, rename the tab to `Application`.
- If the request reaches Apps Script but no row appears, confirm the header order matches the appended row order.
- If Gemini output looks too long, adjust the prompt in `phases/ai.js`.
