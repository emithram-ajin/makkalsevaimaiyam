export function sanitizeIdForType(type, input) {
  if (!input) return "";
  if (!type) return input;
  const t = String(type).toLowerCase();
  let v = String(input);
  if (t === "aadhar" || t === "aadhar" || t === "aadhar") {
    v = v.replace(/\D/g, "").slice(0, 12);
    return v;
  }
  if (t === "pan" || t === "pan_card" || t === "pan card") {
    v = v.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 10);
    return v;
  }
  return v;
}

export function validateIdForType(type, input) {
  const v = sanitizeIdForType(type, input);
  if (!type) return { ok: true, value: v, message: null };
  const t = String(type).toLowerCase();
  if (t === "aadhar") {
    if (v.length !== 12) return { ok: false, value: v, message: "Aadhar must be exactly 12 digits" };
    return { ok: true, value: v };
  }
  if (t === "pan") {
    if (v.length !== 10) return { ok: false, value: v, message: "PAN must be exactly 10 alphanumeric characters" };
    return { ok: true, value: v };
  }
  return { ok: true, value: v };
}

export default { sanitizeIdForType, validateIdForType };
