export function normalizeId(input) {
  if (input === null || input === undefined) return null;
  return String(input).trim().replace(/\s+/g, "");
}

export function validateId(idType, input, { required = true } = {}) {
  const value = normalizeId(input);
  if (!value) {
    return required ? { ok: false, value: null, message: "ID number is required" } : { ok: true, value: null };
  }

  const type = String(idType || "").toLowerCase();
  if (type === "pan" || type === "pan_card" || type === "pancard") {
    // PAN: 5 letters, 4 digits, 1 letter
    const pan = value.toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
      return { ok: false, value: null, message: "Invalid PAN number" };
    }
    return { ok: true, value: pan };
  }

  if (type === "aadhaar" || type === "aadhar") {
    // Aadhaar: 12 digits
    const digits = value.replace(/\D/g, "");
    if (!/^\d{12}$/.test(digits)) {
      return { ok: false, value: null, message: "Invalid Aadhaar number" };
    }
    return { ok: true, value: digits };
  }

  // Default: accept as-is
  return { ok: true, value };
}

export default { normalizeId, validateId };
