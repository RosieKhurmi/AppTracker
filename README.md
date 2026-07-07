# AppTracker

AppTracker is a Chrome extension that helps you capture job applications and save them to Google Sheets. It opens as a side panel, lets you enter core job details, and posts the row to a Google Apps Script web app that writes into a spreadsheet.

Start by opening [instructions.md](instructions.md) for the step-by-step setup and first-use guide.

## What It Does

- Collects a job title, company, job notes, and the job posting link.
- Uses Gemini to clean up the notes into concise job fields.
- Sends the final row to a Google Apps Script web app.
- Appends the submission to the next empty row in Google Sheets.

## Current Data Flow

1. You enter form values in the extension side panel.
2. The extension loads your saved settings from `chrome.storage.local`.
3. Gemini extracts structured fields from the notes.
4. The extension posts JSON to your Apps Script web app.
5. Apps Script parses the payload and appends a row to the target sheet.

## Project Structure

- `manifest.json` - Chrome extension manifest.
- `popup.html` - Side panel UI.
- `popup.css` - Side panel styling.
- `popup.js` - UI logic, settings, and submit flow.
- `background.js` - Opens the side panel from the extension icon.
- `phases/storage.js` - Local settings helpers.
- `phases/ai.js` - Gemini extraction helper.
- `phases/parse.js` - Row builder and sheet submit flow.

## Form Fields

The current form collects:

- `Role`
- `Company`
- `Job notes`
- `Job posting link`

Gemini turns the notes into structured fields that are written to the sheet.

## Sheet Columns

The Apps Script integration expects these columns in the target Google Sheet:

- `Date`
- `Role`
- `Company`
- `RoleDetails`
- `JobRequirements`
- `Salary`
- `StartDate`
- `Location`
- `JobPostingLink`

## Google Apps Script

The extension posts JSON to a Google Apps Script web app. Your script should:

- read `e.postData.contents`,
- parse the JSON payload,
- open the spreadsheet by ID,
- find the sheet tab named `Application`,
- append the row in column order.

Example row order:

```javascript
[ 
  data.Date,
  data.Role,
  data.Company,
  data.RoleDetails,
  data.JobRequirements,
  data.Salary,
  data.StartDate,
  data.Location,
  data.JobPostingLink
]
```

## Gemini Output

Gemini is configured to return concise JSON fields for:

- `RoleDetails`
- `JobRequirements`
- `Salary`
- `StartDate`
- `Location`

The prompt asks Gemini to return only valid JSON and to keep the role details and job requirements as short, polished blurbs.

## Settings Saved Locally

The extension stores these values in `chrome.storage.local`:

- `geminiApiKey`
- `appsScriptUrl`

## Tips

- Keep your Gemini API key private.
- Use the exact Apps Script web app `/exec` URL in the extension settings.
- Make sure the Google Sheet tab name matches the Apps Script code.
- If submission fails, check the Apps Script executions log first.

## Troubleshooting

- If the sheet does not update, confirm the Apps Script deployment is still active.
- If the sheet tab is not found, verify the tab name is exactly `Application`.
- If Gemini output is not parsing, check the prompt and response in `phases/ai.js`.
- If the extension says settings are missing, re-save the API key and Apps Script URL in the Settings tab.
