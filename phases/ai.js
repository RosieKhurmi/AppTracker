// Gemini helper for extracting structured job data from freeform text.
export async function callGemini(cleanedText, apiKey) {
  if (!apiKey) {
    throw new Error("Gemini API key is required.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const prompt = `Extract the following job fields from the text below and return ONLY valid JSON with exactly these keys:
    - RoleDetails
    - JobRequirements
    - Salary
    - StartDate
    - Location

    Rules:
    - Use empty string for any field that is missing.
    - Do not include any extra keys or commentary.
    - Keep RoleDetails and JobRequirements concise, polished, and human-readable.
    - RoleDetails should be a short blurb summarizing the role, team, scope, and work style if mentioned.
    - JobRequirements should be a short blurb summarizing the key skills, qualifications, and experience needed.
    - If multiple values are present, combine them into one readable sentence or short paragraph.
    - For StartDate, preserve the date as written in the text or return an empty string if no date is found.
    - For Salary, keep the amount concise and preserve the original currency or range if present.
    - For Location, keep the location concise and preserve remote/hybrid/on-site wording if present.

    Text:
    ${cleanedText}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini request failed: ${response.status} ${errorText}`.trim());
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

  try {
    return JSON.parse(text);
  } catch {
    return {
      RoleDetails: "",
      JobRequirements: "",
      Salary: "",
      StartDate: "",
      Location: "",
      raw: text,
    };
  }
}
