// Shared local-storage helpers for extension settings.
export async function getSettings() {
  const { geminiApiKey = "", appsScriptUrl = "" } = await chrome.storage.local.get([
    "geminiApiKey",
    "appsScriptUrl",
  ]);
  return { geminiApiKey, appsScriptUrl };
}

/** Save settings to chrome.storage.local. */
export async function saveSettings(geminiApiKey, appsScriptUrl) {
  await chrome.storage.local.set({ geminiApiKey, appsScriptUrl });
}

/** Ensure both credentials exist before a flow continues. */
export async function requireCredentials() {
  const { geminiApiKey = "", appsScriptUrl = "" } = await getSettings();
  if (!geminiApiKey || !appsScriptUrl) {
    throw new Error("Please save both the Gemini API key and the Apps Script URL before proceeding.");
  }
  return { geminiApiKey, appsScriptUrl };
}

/** Ensure the Apps Script URL exists for sheet submission. */
export async function requireAppsScriptUrl() {
  const { appsScriptUrl = "" } = await getSettings();
  if (!appsScriptUrl) {
    throw new Error("Please save the Apps Script URL before submitting to Google Sheets.");
  }
  return { appsScriptUrl };
}
