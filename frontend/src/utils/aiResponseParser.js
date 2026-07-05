export function parseAIResponse(raw) {
  if (raw === null || raw === undefined) return raw;
  if (typeof raw !== "string") return raw;

  let s = raw.trim();

  // Strip code fences like ```json ... ``` or ``` ... ```
  s = s.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");

  // Also strip single backticks
  s = s.replace(/^`+/, "").replace(/`+$/i, "").trim();

  // Try to parse as JSON directly
  try {
    return JSON.parse(s);
  } catch (e) {
    // If parsing fails, try to extract a JSON object from the text
    const m = s.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch (e2) {
        // fall through
      }
    }
  }

  // Not JSON — return the cleaned string
  return s;
}

export default parseAIResponse;
