import { callGemini } from "./ai.js";
import { requireCredentials } from "./storage.js";

// Build the row payload and write one job submission to Google Sheets.
function formatToday(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeField(value) {
  return String(value ?? "").trim();
}

function buildSheetRow(
  {
    role = "",
    company = "",
    roleDetails = "",
    jobRequirements = "",
    salary = "",
    startDate = "",
    location = "",
    jobPostingLink = "",
  } = {},
  date = new Date(),
) {
  return {
    Date: formatToday(date),
    Role: normalizeField(role),
    Company: normalizeField(company),
    RoleDetails: normalizeField(roleDetails),
    JobRequirements: normalizeField(jobRequirements),
    Salary: normalizeField(salary),
    StartDate: normalizeField(startDate),
    Location: normalizeField(location),
    JobPostingLink: normalizeField(jobPostingLink),
  };
}

export async function writeJobToSheet(formValues = {}) {
  // Pull saved credentials, extract fields, then submit the final row.
  const { geminiApiKey, appsScriptUrl } = await requireCredentials();
  const extractedFields = await callGemini(formValues.roleDetails ?? "", geminiApiKey);

  const row = buildSheetRow({
    ...formValues,
    roleDetails: extractedFields.RoleDetails ?? formValues.roleDetails ?? "",
    jobRequirements: extractedFields.JobRequirements ?? "",
    salary: extractedFields.Salary ?? "",
    startDate: extractedFields.StartDate ?? "",
    location: extractedFields.Location ?? "",
  });

  const response = await fetch(appsScriptUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(row),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to write job to sheet: ${response.status} ${errorText}`.trim());
  }

  return {
    row,
    responseText: await response.text(),
  };
}

export { buildSheetRow, formatToday };