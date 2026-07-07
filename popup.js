/**
 * popup.js - extension UI orchestrator
 * - Loads and saves local settings
 * - Switches between the form and settings panels
 */
import { getSettings, saveSettings as saveSettingsStore } from "./phases/storage.js";
import { writeJobToSheet } from "./phases/parse.js";

document.addEventListener("DOMContentLoaded", () => {
  // Cache the popup controls once the DOM is ready.
  const formTabBtn = document.getElementById("form-tab-btn");
  const settingsTabBtn = document.getElementById("settings-tab-btn");
  const formPanel = document.getElementById("form-panel");
  const settingsPanel = document.getElementById("settings-panel");
  const jobForm = document.getElementById("job-form");

  const roleInput = document.getElementById("role");
  const companyInput = document.getElementById("company");
  const jobNotesInput = document.getElementById("job-notes");
  const jobLinkInput = document.getElementById("job-link");

  const geminiKeyInput = document.getElementById("gemini-key");
  const sheetsUrlInput = document.getElementById("sheets-url");
  const saveSettingsBtn = document.getElementById("save-settings-btn");
  const statusEl = document.getElementById("status");

  let statusTimer = null;

  // Show short-lived status messages in the footer.
  const setStatus = (message, type = "") => {
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }

    statusEl.textContent = message;
    statusEl.className = `status${type ? ` ${type}` : ""}`;

    if (message) {
      statusTimer = setTimeout(() => {
        statusEl.textContent = "";
        statusEl.className = "status";
        statusTimer = null;
      }, 2500);
    }
  };

  // Toggle between the form and settings tabs.
  const showTab = (tabName) => {
    const isFormTab = tabName === "form";

    formPanel.hidden = !isFormTab;
    settingsPanel.hidden = isFormTab;
    formPanel.classList.toggle("active", isFormTab);
    settingsPanel.classList.toggle("active", !isFormTab);
    formTabBtn.classList.toggle("active", isFormTab);
    settingsTabBtn.classList.toggle("active", !isFormTab);
    formTabBtn.setAttribute("aria-selected", String(isFormTab));
    settingsTabBtn.setAttribute("aria-selected", String(!isFormTab));
  };

  // Load saved settings and pre-fill the inputs on popup open.
  const readSettings = async () => {
    const { geminiApiKey = "", appsScriptUrl = "" } = await getSettings();
    geminiKeyInput.value = geminiApiKey;
    sheetsUrlInput.value = appsScriptUrl;
  };

  // Read inputs, sanitize, and save to chrome.storage.local.
  const saveSettings = async () => {
    const geminiApiKey = geminiKeyInput.value.trim();
    const appsScriptUrl = sheetsUrlInput.value.trim();

    await saveSettingsStore(geminiApiKey, appsScriptUrl);

    setStatus("Configuration saved locally!", "success");
  };

  // Collect form values and send them through the sheet pipeline.
  const submitJob = async () => {
    const role = roleInput.value.trim();
    const company = companyInput.value.trim();
    const roleDetails = jobNotesInput.value.trim();
    const jobPostingLink = jobLinkInput.value.trim();

    setStatus("Saving job to sheet...", "");

    const result = await writeJobToSheet({ role, company, roleDetails, jobPostingLink });

    setStatus(`Saved to sheet for ${result.row.Date}.`, "success");
    return result;
  };

  readSettings().catch((error) => {
    console.error("Failed to load saved settings.", error);
    setStatus("Unable to load saved settings.", "error");
  });

  // Default to the form tab when the popup opens.
  showTab("form");

  saveSettingsBtn.addEventListener("click", () => {
    saveSettings().catch((error) => {
      console.error("Failed to save settings.", error);
      setStatus("Failed to save settings.", "error");
    });
  });

  jobForm.addEventListener("submit", (event) => {
    event.preventDefault();

    submitJob().catch((error) => {
      console.error("Failed to save job to sheet.", error);
      setStatus("Failed to save job to sheet.", "error");
      alert(error.message || "Failed to save job to sheet.");
    });
  });

  formTabBtn.addEventListener("click", () => {
    showTab("form");
  });

  settingsTabBtn.addEventListener("click", () => {
    showTab("settings");
  });
});
