import { overtimeDecimal, formatOvertimeDecimal, overtimeRange } from "./decimal.js";
import { DEFAULT_DETACHED_COUNTDOWN_TITLE, MAX_OVERTIME_PROBABILITY, OVERTIME_TIME_UNITS, RANDOM_FIXED_DEFAULTS } from "./time.js";

const OPERATIONS = new Set(["add", "subtract", "multiply", "divide", "randomMultiply", "randomDivide", "randomFixed", "clear"]);
const text = value => value == null ? "" : String(value).trim();
const object = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};

function decimal(value, fallback, label, options) {
  return value == null ? fallback : formatOvertimeDecimal(overtimeDecimal(value, label, options));
}

function fixedTimeSettings(source, active, label) {
  if (!active && !Object.keys(RANDOM_FIXED_DEFAULTS).some(key => source[key] != null)) return {};
  const settings = { ...RANDOM_FIXED_DEFAULTS };
  const read = (key, parse) => {
    if (source[key] == null) return;
    try { settings[key] = parse(source[key]); }
    catch (error) { if (active) throw error; }
  };
  for (const [amount, unit, direction] of [["fixedAdd", "fixedAddUnit", "增加"], ["fixedSubtract", "fixedSubtractUnit", "减少"]]) {
    read(amount, value => formatOvertimeDecimal(overtimeDecimal(value, label + direction + "时长", { positive: true })));
    read(unit, value => {
      if (typeof value !== "string" || !Object.hasOwn(OVERTIME_TIME_UNITS, value)) {
        throw new Error(label + direction + "时长单位只能为秒、分钟或小时");
      }
      return value;
    });
  }
  read("fixedAddProbability", value => {
    const probability = overtimeDecimal(value, label + "增加概率");
    if (probability > MAX_OVERTIME_PROBABILITY) throw new Error(label + "增加概率必须在 0 到 100 之间");
    return formatOvertimeDecimal(probability);
  });
  return settings;
}

function operationRule(value, defaults, label, random = false) {
  const source = object(value);
  const operation = source.operation ?? defaults.operation;
  if (!OPERATIONS.has(operation) && !(random && operation === "random")) throw new Error(`${label}操作无效`);
  const unit = source.unit ?? "seconds";
  if (!["seconds", "minutes"].includes(unit)) throw new Error(`${label}时间单位只能为秒或分钟`);
  const positive = operation === "multiply" || operation === "divide";
  let factorMin = "1", factorMax = "2";
  try {
    [factorMin, factorMax] = overtimeRange(source.factorMin ?? factorMin, source.factorMax ?? factorMax, label + "随机倍率", { positive: true });
  } catch (error) {
    if (operation === "randomMultiply" || operation === "randomDivide") throw error;
  }
  const operationName = { multiply: "乘数", divide: "除数" }[operation] ?? "数值";
  let amount = "0";
  if (!["clear", "random"].includes(operation)) {
    try { amount = decimal(source.value, defaults.value, label + operationName, { positive }); }
    catch (error) {
      if (operation !== "randomFixed") throw error;
      amount = defaults.value;
    }
  }
  return {
    enabled: source.enabled === undefined ? defaults.enabled : source.enabled === true,
    operation,
    value: amount,
    unit, factorMin, factorMax,
    ...fixedTimeSettings(source, operation === "randomFixed", label)
  };
}

function giftRule(value, index) {
  const source = object(value);
  const label = `礼物规则${index + 1}`;
  const giftId = text(source.giftId);
  const giftName = text(source.giftName);
  if (!giftId && !giftName) throw new Error(`${label}需要礼物ID或名称`);
  let randomMin = "-30", randomMax = "30";
  try {
    [randomMin, randomMax] = overtimeRange(source.randomMin ?? randomMin, source.randomMax ?? randomMax, label + "随机", { signed: true });
  } catch (error) {
    if (source.operation === "random") throw error;
  }
  return {
    id: text(source.id) || `gift-${index + 1}`,
    name: text(source.name),
    showGiftName: source.showGiftName === true,
    giftDisplayName: text(source.giftDisplayName).slice(0,80),
    displayText: text(source.displayText),
    giftId, giftName,
    giftIcon: text(source.giftIcon),
    ...operationRule(source, { enabled: true, operation: "add", value: "1" }, label, true),
    randomMin, randomMax
  };
}

function duplicateRule(rule, rules) {
  if (rules.some(other => other.id === rule.id)) throw new Error("礼物规则ID重复，请使用不同规则ID");
  if (rules.some(other => (rule.giftId && rule.giftId === other.giftId) ||
    (rule.giftName && rule.giftName === other.giftName && (!rule.giftId || !other.giftId)))) {
    throw new Error("重复的礼物规则：同一礼物只能设置一条规则");
  }
}

function finite(value, fallback, min = 0, max = Infinity) {
  return typeof value === "number" && Number.isFinite(value) && value >= min ? Math.min(value, max) : fallback;
}

function frameStyle(value, strict) {
  if (strict && value !== undefined && object(value) !== value) throw new Error("外框设置必须为对象");
  const source = object(value);
  const valid = (key, fallback, check, message) => {
    if (source[key] === undefined) return fallback;
    if (check(source[key])) return source[key];
    if (strict) throw new Error("外框" + message);
    return fallback;
  };
  return {
    enabled: valid("enabled", true, value => typeof value === "boolean", "开关无效"),
    title: valid("title", "加班机", value => typeof value === "string" && value.length <= 120 && !/[\u0000-\u001f\u007f-\u009f\ufffd]/.test(value), "标题须为120字以内且不含控制字符的文字"),
    color: valid("color", "#000000", value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value), "颜色无效"),
    width: valid("width", 3, value => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 20, "粗细必须在0到20之间"),
    radius: valid("radius", 12, value => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100, "圆角必须在0到100之间")
  };
}

function regionStyle(value, label, strict, sizeKey) {
  const source = object(value);
  const valid = (key, fallback, check, message) => {
    if (source[key] === undefined) return fallback;
    if (check(source[key])) return source[key];
    if (strict) throw new Error(label + message);
    return fallback;
  };
  return {
    fontFamily: valid("fontFamily", "Microsoft YaHei UI", value => typeof value === "string" && !!value.trim() && !/[\u0000-\u001f\u007f-\u009f\ufffd]/.test(value), "字体名称无效").trim(),
    outlineEnabled: valid("outlineEnabled", false, value => typeof value === "boolean", "描边开关无效"),
    outlineWidth: valid("outlineWidth", 2, value => typeof value === "number" && Number.isFinite(value) && value >= 0, "描边粗细必须为非负数字"),
    outlineColor: valid("outlineColor", "#000000", value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value), "描边颜色无效"),
    ...(sizeKey === "scale" && {
      scale: valid("scale", 1, value => typeof value === "number" && Number.isFinite(value) && value >= .1 && value <= 5, "缩放必须在0.1到5之间"),
      perRow: valid("perRow", 0, value => Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER, "每行规则数必须为非负数")
    }),
    ...(sizeKey === "fontSize" && { fontSize: valid("fontSize", 18, value => typeof value === "number" && Number.isFinite(value) && value > 0, "字号必须为正数") })
  };
}

function textStyle(value, strict, label, defaultSize, defaultColor = "#ffffff") {
  const source = object(value);
  const valid = (key, fallback, check, message) => {
    if (source[key] === undefined) return fallback;
    if (check(source[key])) return source[key];
    if (strict) throw new Error(label + message);
    return fallback;
  };
  return {
    fontSize: valid("fontSize", defaultSize, value => typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 512, "字号必须在1到512之间"),
    fontFamily: valid("fontFamily", "Microsoft YaHei UI", value => typeof value === "string" && !!value.trim() && !/[\u0000-\u001f\u007f-\u009f\ufffd]/.test(value), "字体名称无效").trim(),
    color: valid("color", defaultColor, value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value), "颜色无效"),
    outlineEnabled: valid("outlineEnabled", false, value => typeof value === "boolean", "描边开关无效"),
    outlineWidth: valid("outlineWidth", 2, value => typeof value === "number" && Number.isFinite(value) && value >= 0, "描边粗细必须为非负数字"),
    outlineColor: valid("outlineColor", "#000000", value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value), "描边颜色无效")
  };
}

function buildConfig(value, strict) {
  const source = object(value);
  const safely = (fn, fallback) => {
    try { return fn(); } catch (error) { if (strict) throw error; return fallback; }
  };
  const initialSeconds = safely(() => decimal(source.initialSeconds, "3600", "初始时间"), "3600");
  const giftRules = [];
  if (strict && source.giftRules != null && !Array.isArray(source.giftRules)) throw new Error("礼物规则必须为列表");
  for (const [index, value] of (Array.isArray(source.giftRules) ? source.giftRules : []).entries()) {
    const rule = safely(() => {
      const rule = giftRule(value, index);
      duplicateRule(rule, giftRules);
      return rule;
    }, null);
    if (rule) giftRules.push(rule);
  }
  const defaultLike = { enabled: false, threshold: "1000", operation: "multiply", value: "2", unit: "seconds", factorMin: "1", factorMax: "2" };
  const likeRule = safely(() => ({
    ...operationRule(source.likeRule, defaultLike, "点赞规则"),
    threshold: decimal(object(source.likeRule).threshold, "1000", "点赞门槛", { positive: true })
  }), defaultLike);
  likeRule.label = safely(() => {
    const value = object(source.likeRule).label;
    if (value === undefined) return "♡";
    if (typeof value !== "string" || /[\u0000-\u001f\u007f]/.test(value)) throw new Error("点赞进度前缀必须为不含控制字符的文字");
    return value;
  }, "♡");
  const giftAnimation = object(source.giftAnimation);
  if (strict && source.giftAnimation !== undefined && giftAnimation !== source.giftAnimation) throw new Error("礼物动画设置必须为对象");
  if (strict && giftAnimation.enabled !== undefined && typeof giftAnimation.enabled !== "boolean") throw new Error("礼物动画开关无效");
  if (strict && giftAnimation.rapid !== undefined && typeof giftAnimation.rapid !== "boolean") throw new Error("快速连砸开关无效");
  const senderStyle = object(giftAnimation.senderStyle);
  if (strict && senderStyle.enabled !== undefined && typeof senderStyle.enabled !== "boolean") throw new Error("送礼人信息开关无效");
  const animation = {
    enabled: typeof giftAnimation.enabled === "boolean" ? giftAnimation.enabled : true,
    volume: finite(giftAnimation.volume,1,0,1),
    rapid: typeof giftAnimation.rapid === "boolean" ? giftAnimation.rapid : false,
    minDiamonds: safely(() => decimal(giftAnimation.minDiamonds, "0", "礼物动画门槛"), "0"),
    senderStyle: {
      ...textStyle(senderStyle, strict, "图腾昵称", 16),
      enabled: senderStyle.enabled !== false,
      avatarSize: safely(() => {
        const value = senderStyle.avatarSize ?? 24;
        if (typeof value !== "number" || !Number.isFinite(value) || value < 8 || value > 160) throw new Error("图腾头像大小必须在8到160之间");
        return value;
      }, 24)
    }
  };
  for (const [key, fallback, min, max, label] of [["regionWidth", 30, 0, 100, "区域宽度"], ["regionHeight", 24, 0, 100, "区域高度"], ["scale", 1, .1, 5, "大小"], ["centerX", 50, 0, 100, "水平位置"], ["centerY", 50, 0, 100, "垂直位置"]]) {
    animation[key] = safely(() => {
      const value = giftAnimation[key];
      if (value === undefined) return fallback;
      if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw new Error(`礼物图腾${label}必须在${min}到${max}之间`);
      return value;
    }, fallback);
  }
  const display = object(source.display);
  const detachedTitle = object(display.detachedTitle);
  const detachedTitleText = safely(() => {
    if (detachedTitle.text === undefined) return DEFAULT_DETACHED_COUNTDOWN_TITLE;
    if (typeof detachedTitle.text !== "string" || detachedTitle.text.length > 120 || /[\u0000-\u001f\u007f-\u009f\ufffd]/.test(detachedTitle.text)) {
      throw new Error("分离倒计时标题须为120字以内且不含控制字符的文字");
    }
    return detachedTitle.text.trim();
  }, DEFAULT_DETACHED_COUNTDOWN_TITLE);
  const finishedText = safely(() => {
    if (display.finishedText === undefined) return "下班啦~";
    if (typeof display.finishedText !== "string" || display.finishedText.length > 120 || /[\u0000-\u001f\u007f-\u009f\ufffd]/.test(display.finishedText)) throw new Error("结束提示须为120字以内且不含控制字符的文字");
    return display.finishedText.trim() || "下班啦~";
  }, "下班啦~");
  const sharedColor = /^#[\da-f]{6}$/i.test(text(display.color)) ? text(display.color) : "#ffffff";
  const ownColor = value => /^#[\da-f]{6}$/i.test(text(value?.color)) ? text(value.color) : sharedColor;
  const rules = regionStyle(display.rules, "礼物图标规则", strict, "scale");
  const likes = object(display.likes);
  // Migrate the old shared typography once; subsequent rule edits stay independent.
  const likesStyle = {
    fontFamily: safely(() => {
      if (likes.fontFamily === undefined) return rules.fontFamily;
      if (typeof likes.fontFamily !== "string" || !likes.fontFamily.trim() || /[\u0000-\u001f\u007f-\u009f\ufffd]/.test(likes.fontFamily)) throw new Error("点赞进度字体名称无效");
      return likes.fontFamily.trim();
    }, rules.fontFamily),
    fontSize: safely(() => {
      if (likes.fontSize === undefined) return 18 * rules.scale;
      if (typeof likes.fontSize !== "number" || !Number.isFinite(likes.fontSize) || likes.fontSize <= 0) throw new Error("点赞进度字号必须为正数");
      return likes.fontSize;
    }, 18 * rules.scale)
  };
  const position = object(source.position);
  const countdownLayout = object(source.countdownLayout);
  const collapse = object(source.ui?.collapse);
  const hasUi = source.ui && typeof source.ui === "object" && !Array.isArray(source.ui);
  const validWidth = typeof source.width === "number" && Number.isFinite(source.width) && source.width >= 160 && source.width <= 3840;
  if (strict && source.width !== undefined && !validWidth) throw new Error("加班机宽度必须为160到3840之间的数字");
  if (strict && source.scale !== undefined &&
    (typeof source.scale !== "number" || !Number.isFinite(source.scale) || source.scale < 0.1 || source.scale > 5)) {
    throw new Error("加班机缩放必须为0.1到5之间的数字");
  }
  if (strict && [position.x, position.y].some(value => value !== undefined &&
    (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1))) {
    throw new Error("加班机位置坐标必须为0到1之间的数字");
  }
  if (strict && source.resumeOnGift !== undefined && typeof source.resumeOnGift !== "boolean") throw new Error("礼物续班开关必须为布尔值");
  return {
    initialSeconds, giftRules, likeRule, giftAnimation: animation,
    countdownLayout: { x: finite(countdownLayout.x, .5, 0, 1), y: finite(countdownLayout.y, .55, 0, 1), scale: finite(countdownLayout.scale, 1, .1, 5), ...(Number.isFinite(countdownLayout.width) ? { width: finite(countdownLayout.width, 160, 160, 3840) } : {}) },
    resumeOnGift: source.resumeOnGift === true,
    customUnits: (Array.isArray(source.customUnits)?source.customUnits:[]).map(unit=>text(unit).replace(/[\u0000-\u001f<>]/g,"").slice(0,40)).filter(Boolean),
    display: {
      splitCountdown: display.splitCountdown === true,
      showHistory: display.showHistory !== false,
      detachedTitle: { text: detachedTitleText, ...textStyle(detachedTitle, strict, "分离倒计时标题", 28) },
      historyCount: Number.isSafeInteger(display.historyCount) && display.historyCount >= 0 ? display.historyCount : 2,
      fontSize: finite(display.fontSize, 64, 1),
      color: /^#[\da-f]{6}$/i.test(text(display.color)) ? text(display.color) : "#ffffff",
      finishedText,
      frame: frameStyle(display.frame, strict),
      title: textStyle(display.title, strict, "外框标题", 22, /^#[\da-f]{6}$/i.test(text(display.color)) ? text(display.color) : "#ffffff"),
      rules: {...rules,color:ownColor(display.rules)},
      likes: {...likesStyle,color:ownColor(likes)},
      countdown: {...regionStyle(display.countdown, "倒计时", strict),color:ownColor(display.countdown)},
      history: {...regionStyle(display.history, "最近变化", strict, "fontSize"),color:ownColor(display.history)},
      prisonNotice: textStyle(display.prisonNotice, strict, "入狱暂停计时", 36)
    },
    position: { x: finite(position.x, 0.5, 0, 1), y: finite(position.y, 0.25, 0, 1) },
    ...(validWidth ? { width: source.width } : {}),
    ...(hasUi ? { ui: { collapse: {
      rules: collapse.rules === true,
      giftAnimation: collapse.giftAnimation === true,
      like: collapse.like === true,
      appearance: collapse.appearance === true,
      units: collapse.units === true
    } } } : {}),
    scale: typeof source.scale === "number" && Number.isFinite(source.scale) ? Math.max(0.1, Math.min(5, source.scale)) : 1
  };
}

// Storage/migration path: repair invalid fields and drop invalid/duplicate rules.
export function normalizeOvertimeConfig(value) { return buildConfig(value, false); }

// Save boundary: returns a detached normalized config or throws a Chinese error.
export function validateOvertimeConfig(value) { return buildConfig(value, true); }

export function normalizeOvertimeSession(value, config) {
  const source = object(value);
  const normalized = normalizeOvertimeConfig(config);
  const safeDecimal = (value, fallback) => {
    try { return decimal(value, fallback, "数值"); } catch { return fallback; }
  };
  const remainingSeconds = safeDecimal(source.remainingSeconds, normalized.initialSeconds);
  let status = ["idle", "running", "paused", "finished"].includes(source.status) ? source.status : "idle";
  if (remainingSeconds === "0") status = "finished";
  else if (status === "finished") status = "paused";
  // A snapshot is not a restart: running -> paused belongs only to the module's restore boundary.
  return {
    remainingSeconds, status,
    likesProgress: safeDecimal(source.likesProgress, "0"),
    history: (Array.isArray(source.history) ? source.history : [])
      .filter(entry => entry && typeof entry.text === "string")
      .slice(0, normalized.display.historyCount)
      .map((entry, index) => ({ id: text(entry.id) || `saved-${index}`, text: entry.text }))
  };
}
