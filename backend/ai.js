const nameFields = ["meaning", "origin", "language", "gender", "cultural", "similar", "variants"];
const rashiFields = ["rashi", "rashifal"];
function extractText(data) { return data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || ""; }
function cleanJson(text) { const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim(); const start = cleaned.indexOf("{"); const end = cleaned.lastIndexOf("}"); if (start === -1 || end === -1) throw new Error("AI returned an invalid response."); return JSON.parse(cleaned.slice(start, end + 1)); }
export async function generateNameInfo(name, birthDetails) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("AI is not configured. Add GEMINI_API_KEY to your .env file.");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const fields = birthDetails ? [...nameFields, ...rashiFields] : nameFields;
  const rashiPrompt = birthDetails
    ? ` Also estimate the Vedic Janma Rashi (sidereal Moon sign) using birth date ${JSON.stringify(birthDetails.birthDate)}, local birth time ${JSON.stringify(birthDetails.birthTime)}, and birthplace ${JSON.stringify(birthDetails.birthPlace)}. Do not infer birth rashi from the name. If you cannot estimate it reliably, say so in the rashi field instead of inventing certainty. In rashifal, give a concise daily reading associated with the estimated rashi. Treat the reading as entertainment, not factual prediction or professional advice.`
    : "";
  const prompt = `You are the name-information engine for Naam Gyan. Return ONLY valid JSON, with no markdown and no extra text. For the name ${JSON.stringify(name)}, provide exactly these string fields: ${fields.join(", ")}.${rashiPrompt} Be careful with etymology and cultural claims; use cautious wording when uncertain. Keep each field concise.`;
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } }) });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `AI request failed (${response.status}).`);
  const parsed = cleanJson(extractText(data));
  for (const field of fields) if (typeof parsed[field] !== "string" || !parsed[field].trim()) throw new Error(`AI response is missing the ${field} field.`);
  return Object.fromEntries(fields.map((field) => [field, parsed[field].trim()]));
}
