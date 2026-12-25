import { OVERTIME_SCALE, overtimeDecimal, formatOvertimeDecimal } from "./decimal.js";

export const DEFAULT_DETACHED_COUNTDOWN_TITLE = "加班时间";
export const OVERTIME_TIME_UNITS = {
  seconds: { seconds: 1n, name: "秒" },
  minutes: { seconds: 60n, name: "分钟" },
  hours: { seconds: 3600n, name: "小时" }
};
export const RANDOM_FIXED_DEFAULTS = {
  fixedAdd: "30", fixedAddUnit: "seconds",
  fixedSubtract: "30", fixedSubtractUnit: "seconds",
  fixedAddProbability: "50"
};
export const MAX_OVERTIME_PROBABILITY = 100n * OVERTIME_SCALE;

const YEAR_UNITS = ["", "万", "亿", "兆", "京", "垓", "秭", "穰", "沟", "涧", "正", "载", "极", "恒河沙", "阿僧祇", "那由他", "不可思议", "无量大数"];

function formatYears(value, customUnits = []) {
  const units = [...YEAR_UNITS, ...customUnits];
  let result = "";
  for (let index = 0; value > 0n; index++) {
    // Beyond the last named unit keep the entire exact integer coefficient.
    const highest = index === units.length - 1;
    const group = highest ? value : value % 10000n;
    if (group) result = `${group}${units[index]}${result}`;
    value = highest ? 0n : value / 10000n;
  }
  return result;
}

export function formatDuration(seconds, finishedText = "下班啦~", customUnits = []) {
  let units;
  try { units = overtimeDecimal(seconds); } catch { units = 0n; }
  if (units <= 0n) return typeof finishedText === "string" && finishedText.trim() ? finishedText : "下班啦~";
  let remaining = units / OVERTIME_SCALE;
  const parts = [];
  for (const [size, label] of [[31536000n, "年"], [2592000n, "月"], [604800n, "周"], [86400n, "天"]]) {
    const count = remaining / size;
    remaining %= size;
    if (count) parts.push(`${label === "年" ? formatYears(count,customUnits) : count}${label}`);
  }
  const hours = remaining / 3600n;
  const minutes = remaining / 60n % 60n;
  const [whole, fraction] = formatOvertimeDecimal(remaining % 60n * OVERTIME_SCALE + units % OVERTIME_SCALE).split(".");
  const time = [hours, minutes, whole].map(value => String(value).padStart(2, "0")).join(":");
  parts.push(time + (fraction ? "." + fraction : ""));
  return parts.join(" ");
}

export function ruleLabel(rule = {}) {
  const amount = String(rule.value ?? "0");
  const unit = rule.unit === "minutes" ? "分钟" : "秒";
  switch (rule.operation) {
    case "add": return `+${amount}${unit}`;
    case "subtract": return `−${amount}${unit}`;
    case "multiply": return `×${amount}`;
    case "divide": return `÷${amount}`;
    case "randomMultiply": return `随机 ×${rule.factorMin ?? "1"}～${rule.factorMax ?? "2"}`;
    case "randomDivide": return `随机 ÷${rule.factorMin ?? "1"}～${rule.factorMax ?? "2"}`;
    case "clear": return "清零";
    case "random": return `随机加班 ${rule.randomMin ?? "-30"}～${rule.randomMax ?? "30"}${unit}`;
    case "randomFixed": {
      const add = rule.fixedAdd ?? RANDOM_FIXED_DEFAULTS.fixedAdd;
      const subtract = rule.fixedSubtract ?? RANDOM_FIXED_DEFAULTS.fixedSubtract;
      const addUnit = OVERTIME_TIME_UNITS[rule.fixedAddUnit ?? RANDOM_FIXED_DEFAULTS.fixedAddUnit].name;
      const subtractUnit = OVERTIME_TIME_UNITS[rule.fixedSubtractUnit ?? RANDOM_FIXED_DEFAULTS.fixedSubtractUnit].name;
      const probability = overtimeDecimal(rule.fixedAddProbability ?? RANDOM_FIXED_DEFAULTS.fixedAddProbability);
      return `随机 +${add}${addUnit}（${formatOvertimeDecimal(probability)}%）/ −${subtract}${subtractUnit}（${formatOvertimeDecimal(MAX_OVERTIME_PROBABILITY - probability)}%）`;
    }
    default: return "";
  }
}

export function giftRuleLabel(rule) {
  const giftTitle = rule.showGiftName ? (rule.giftDisplayName || rule.giftName || rule.giftId) : "";
  return [giftTitle, String(rule.displayText || "").trim() || ruleLabel(rule)].filter(Boolean).join(" · ");
}
