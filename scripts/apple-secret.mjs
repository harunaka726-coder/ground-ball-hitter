import { createPrivateKey, sign } from "node:crypto";
import { readFileSync } from "node:fs";

const [teamId, keyId, clientId, keyPath] = process.argv.slice(2);
if (!teamId || !keyId || !clientId || !keyPath) {
  console.error(
    "Usage: node scripts/apple-secret.mjs <TEAM_ID> <KEY_ID> <SERVICES_ID> <path-to.p8>",
  );
  process.exit(1);
}

const key = createPrivateKey(readFileSync(keyPath, "utf8"));
const now = Math.floor(Date.now() / 1000);
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

const header = b64({ alg: "ES256", kid: keyId });
const payload = b64({
  iss: teamId,
  iat: now,
  exp: now + 60 * 60 * 24 * 180, // 180 days (Apple's max ~6 months)
  aud: "https://appleid.apple.com",
  sub: clientId,
});
const signature = sign("sha256", Buffer.from(`${header}.${payload}`), {
  key,
  dsaEncoding: "ieee-p1363",
}).toString("base64url");

console.log(`${header}.${payload}.${signature}`);
