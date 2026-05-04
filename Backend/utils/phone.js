export function normalizePhone(input) {
  if (input === null || input === undefined) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  // Keep only digits and leading plus.
  let cleaned = raw.replace(/[^\d+]/g, "");
  if (cleaned.includes("+")) {
    cleaned = cleaned.replace(/\+/g, "");
    cleaned = `+${cleaned}`;
  }
  return cleaned;
}

export function validatePhone(input, { region = "india", required = true } = {}) {
  const normalized = normalizePhone(input);
  if (!normalized) {
    return required
      ? { ok: false, value: null, message: "Mobile number is required" }
      : { ok: true, value: null };
  }

  // Region-specific logic
  if (region === "india") {
    // Accept: 10 digits, 0XXXXXXXXXX, +91XXXXXXXXXX, 91XXXXXXXXXX
    let digits = normalized.startsWith("+") ? normalized.slice(1) : normalized;
    digits = digits.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);

    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { ok: false, value: null, message: "Invalid mobile number (India)" };
    }
    return { ok: true, value: digits };
  }

  // Generic international: E.164 length (7..15 digits), allow leading +
  const digitsOnly = normalized.replace(/^\+/, "").replace(/\D/g, "");
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return { ok: false, value: null, message: "Invalid mobile number" };
  }
  return { ok: true, value: digitsOnly };
}

