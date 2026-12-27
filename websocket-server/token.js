const crypto = require("crypto");

// format token sama dengan backend/auth/security.py
function readToken(token, secret) {
  const [body, signature] = String(token || "").split(".");
  if (!body || !signature) return null;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const [, username, expires] = Buffer.from(body, "base64url").toString().split(":");
  return Number(expires) > Date.now() / 1000 ? username : null;
}

module.exports = { readToken };
