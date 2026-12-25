import { createHash } from "node:crypto";

// Edge Read Aloud v2 handshake format, verified against the captured token in
// https://github.com/rany2/edge-tts/pull/492 . SHA-256 and CS64 cover the same
// copyright prefix, five-minute Windows timestamp and public client token.
const rotate = value => ((value << 16) | (value >>> 16)) >>> 0;

export function generateEdgeGec(clientToken, now = Date.now()) {
  const seconds = Math.floor(now / 1000) + 11644473600;
  const suffix = ((seconds - seconds % 300) * 10000000).toFixed(0) + clientToken;
  const message = Buffer.from("Copyright (C) Microsoft Corporation. All rights reserved." + suffix);
  const digest = createHash("sha256").update(message).digest();
  const a = digest.readUInt32LE(0) | 1, b = digest.readUInt32LE(4) | 1;
  const padded = Buffer.alloc(Math.ceil(message.length / 8) * 8);
  message.copy(padded);
  let swappedTotal = 0, swappedLast = 0, state = 0, total = 0;
  for (let offset = 0; offset < padded.length; offset += 8) {
    const x = padded.readUInt32LE(offset), y = padded.readUInt32LE(offset + 4);
    for (const [word, factor, constant, multiplier, tail] of [
      [x, a, 0xef0569fb, 0x76f50f34, 0xc3efea97],
      [y, b, 0xc31713db, 0x1881ce3c, 0x35bd1ec9]
    ]) {
      const q = Math.imul(rotate(Math.imul(rotate(word), constant) + Math.imul(word, factor)), multiplier);
      swappedLast = (Math.imul(rotate(q), tail) + q) >>> 0;
      swappedTotal = (swappedTotal + swappedLast) >>> 0;
    }
    state = Math.imul(state + x, a);
    for (const constant of [0xcf98b111, 0x87085b9f, 0x12ceb96d, 0x257e1d83]) state = Math.imul(rotate(state), constant);
    total = (total + state) >>> 0;
    state = Math.imul(state + y, b);
    for (const constant of [0xa27416f5, 0xd38396ff, 0x7c932b89, 0xbfa49f69]) state = Math.imul(rotate(state), constant);
    total = (total + state) >>> 0;
  }
  const cs64 = Buffer.alloc(8);
  cs64.writeUInt32LE((swappedLast ^ state) >>> 0, 0);
  cs64.writeUInt32LE((swappedTotal ^ total) >>> 0, 4);
  return (cs64.toString("hex") + "-" + digest.toString("hex")).toUpperCase();
}
