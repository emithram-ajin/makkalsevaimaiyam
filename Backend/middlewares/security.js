// Security middleware: HTTP headers, NoSQL operator sanitization, and rate limiting.

const DEFAULT_ALLOWED_ORIGINS = [
  "https://makkalsevaimaiyam.online",
  "https://www.makkalsevaimaiyam.online",
  "https://api.makkalsevaimaiyam.online",
  "https://admin.makkalsevaimaiyam.online",
  "https://makkalsevaimaiyam.in",
  "https://www.makkalsevaimaiyam.in",
  "https://api.makkalsevaimaiyam.in",
  "https://admin.makkalsevaimaiyam.in",
  "https://makkalsevaimaiyam.com",
  "https://www.makkalsevaimaiyam.com",
  "https://api.makkalsevaimaiyam.com",
  "https://admin.makkalsevaimaiyam.com",
];

const DEV_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
];

export function getAllowedOrigins() {
  const envOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const origins = [...DEFAULT_ALLOWED_ORIGINS, ...envOrigins];
  if (process.env.NODE_ENV !== "production") {
    origins.push(...DEV_ALLOWED_ORIGINS);
  }
  return [...new Set(origins)];
}

export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(self), camera=(), microphone=()");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");

  if (process.env.NODE_ENV === "production" && (req.secure || req.headers["x-forwarded-proto"] === "https")) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

function stripDollarKeysInPlace(value) {
  if (!value || typeof value !== "object") return value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      stripDollarKeysInPlace(value[i]);
    }
    return value;
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key === "__proto__" || key === "constructor" || key === "prototype") {
      delete value[key];
    } else {
      stripDollarKeysInPlace(value[key]);
    }
  }
  return value;
}

export function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === "object") stripDollarKeysInPlace(req.body);
  if (req.query && typeof req.query === "object") stripDollarKeysInPlace(req.query);
  if (req.params && typeof req.params === "object") stripDollarKeysInPlace(req.params);
  next();
}

export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 60, message = "Too many requests, please try again later." } = {}) {
  const hits = new Map();

  // Periodically prune expired entries to prevent unbounded memory growth.
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, windowMs);
  if (typeof timer.unref === "function") timer.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const key = `${ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(key, entry);
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(1, retryAfterSec)));
      return res.status(429).json({ success: false, message });
    }
    return next();
  };
}

export function requireJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required");
  }
  return process.env.JWT_SECRET;
}
