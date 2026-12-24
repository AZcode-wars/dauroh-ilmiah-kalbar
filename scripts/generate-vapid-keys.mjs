// Membuat pasangan VAPID key (P-256) untuk Web Push.
// Jalankan: npm run generate:vapid
import { generateKeyPairSync } from "node:crypto";

const { publicKey, privateKey } = generateKeyPairSync("ec", {
  namedCurve: "prime256v1",
});

const publicJwk = publicKey.export({ format: "jwk" });
const privateJwk = privateKey.export({ format: "jwk" });

const x = Buffer.from(publicJwk.x, "base64url");
const y = Buffer.from(publicJwk.y, "base64url");

// Public key format uncompressed point: 0x04 || x (32 byte) || y (32 byte)
const rawPublicKey = Buffer.concat([Buffer.from([0x04]), x, y]);

console.log(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${rawPublicKey.toString("base64url")}`);
console.log(`VAPID_PRIVATE_KEY=${privateJwk.d}`);
console.log(`VAPID_SUBJECT=mailto:admin@example.com`);
