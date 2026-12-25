import { randomBytes } from "node:crypto";

// Inclusive, exact BigInt sampling. Reject the incomplete upper interval rather
// than using modulo (which would make some outcomes more likely than others).
export function randomIntegerBetween(min, max, bytes = randomBytes) {
  if (min > max) throw new Error("随机最小值不能大于最大值");
  const last = max - min;
  if (!last) return min;
  const bits = last.toString(2).length;
  const size = Math.ceil(bits / 8);
  const mask = 0xff >>> (size * 8 - bits);
  for (;;) {
    const buffer = bytes(size);
    buffer[0] &= mask;
    const candidate = BigInt("0x" + buffer.toString("hex"));
    if (candidate <= last) return min + candidate;
  }
}
