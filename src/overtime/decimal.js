export const OVERTIME_SCALE = 1000000n;

export function overtimeDecimal(value, label = "数值", { signed = false, positive = false } = {}) {
  const raw = ["string", "bigint", "number"].includes(typeof value) ? String(value).trim() : "";
  const match = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/.exec(raw);
  const fraction = (match?.[3] ?? match?.[4] ?? "").replace(/0+$/, "");
  if (!match || (match[1] === "-" && !signed) || fraction.length > 6 ||
      (typeof value === "number" && (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER))) {
    throw new Error(`${label}必须为${signed ? "" : positive ? "正" : "非负"}数，最多 6 位小数`);
  }
  const units = BigInt(match[2] || "0") * OVERTIME_SCALE + BigInt(fraction.padEnd(6, "0"));
  if (positive && units === 0n) throw new Error(`${label}必须大于 0`);
  return match[1] === "-" ? -units : units;
}

export function formatOvertimeDecimal(units) {
  const magnitude = units < 0n ? -units : units;
  const fraction = (magnitude % OVERTIME_SCALE).toString().padStart(6, "0").replace(/0+$/, "");
  return (units < 0n ? "-" : "") + (magnitude / OVERTIME_SCALE) + (fraction ? "." + fraction : "");
}

export function overtimeRange(min, max, label, options) {
  const lower = overtimeDecimal(min, label + "最小值", options);
  const upper = overtimeDecimal(max, label + "最大值", options);
  if (lower > upper) throw new Error(label + "最小值不能大于最大值");
  return [formatOvertimeDecimal(lower), formatOvertimeDecimal(upper)];
}
