/*
 * Karasubonk-compatible VTS impact mapping.
 *
 * The range selection and additive decay are adapted from
 * LuiScreaMed/karasubonk (MIT License). The WebSocket lifecycle remains owned
 * by Gugu Toolbox so the action cannot create a second VTS connection.
 */

const DEFAULT_HORIZONTAL_PARAMETERS = ["FaceAngleX", "FaceAngleZ", "FacePositionX"];
const DEFAULT_VERTICAL_PARAMETERS = ["FaceAngleY"];

export function createKarasubonkHit(direction, angle, weight, impact = {}, ranges = {}, parameterConfig = {}) {
  const settings = { ...impact, ...parameterConfig };
  const magnitude = Math.max(0, Number(weight) || 0);
  const ratio = Math.max(0, Number.isFinite(Number(settings.flinchRatio)) ? Number(settings.flinchRatio) : 1);
  const reverseX = settings.reverseX ? -1 : 1;
  const reverseY = settings.reverseY ? -1 : 1;
  const horizontal = parameterNames(settings.horizontalParameters, DEFAULT_HORIZONTAL_PARAMETERS);
  const vertical = parameterNames(settings.verticalParameters, DEFAULT_VERTICAL_PARAMETERS);
  const horizontalSign = Math.sign(Number(direction)) || 1;
  const verticalSign = Math.sign(Number(angle)) || 1;
  const verticalRatio = Math.abs(Number(angle) || 0) / 45;

  return [
    ...horizontal.map(id => parameterValue(id, boundary(ranges[id], horizontalSign) * magnitude * ratio * reverseX, ranges[id])),
    ...vertical.map(id => parameterValue(id, boundary(ranges[id], -verticalSign) * verticalRatio * magnitude * ratio * reverseY, ranges[id]))
  ];
}

export class KarasubonkImpactController {
  constructor({ send = () => undefined, returnSpeed = .05 } = {}) {
    this.send = send;
    this.returnSpeed = clampReturnSpeed(returnSpeed);
    this.hits = [];
    this.parameterIds = new Set();
    this.parameterRanges = {};
    this.pendingRequestId = undefined;
  }

  add({ direction, angle, weight, impact, ranges, parameterConfig } = {}) {
    Object.assign(this.parameterRanges,ranges);
    const values = createKarasubonkHit(direction, angle, weight, impact, ranges, parameterConfig);
    if (!values.length || !values.some(item => item.value !== 0)) return false;
    values.forEach(item => this.parameterIds.add(item.id));
    this.hits.push({ values, weight: 1 });
    if (this.pendingRequestId === undefined && !this.sendFrame(this.combinedValues())) {
      this.hits.pop();
      return false;
    }
    return true;
  }

  onResponse(requestId) {
    if (requestId === undefined || String(requestId) !== String(this.pendingRequestId)) return false;
    this.pendingRequestId = undefined;
    for (const hit of this.hits) hit.weight = Math.max(0, hit.weight - this.returnSpeed);
    this.hits = this.hits.filter(hit => hit.weight > 0);
    if (!this.hits.length) {
      this.sendFrame(this.zeroValues());
      this.pendingRequestId = undefined;
      return true;
    }
    this.sendFrame(this.combinedValues());
    return true;
  }

  stop() {
    this.hits = [];
    this.parameterIds.clear();
    this.parameterRanges = {};
    this.pendingRequestId = undefined;
  }

  setReturnSpeed(value) {
    this.returnSpeed = clampReturnSpeed(value);
  }

  sendFrame(parameterValues) {
    if (!Array.isArray(parameterValues) || !parameterValues.length) return false;
    const requestId = this.send({ faceFound: false, mode: "add", parameterValues });
    if (requestId === undefined || requestId === null || requestId === "") return false;
    this.pendingRequestId = requestId;
    return true;
  }

  combinedValues() {
    const totals = new Map();
    for (const hit of this.hits) {
      for (const item of hit.values) totals.set(item.id, (totals.get(item.id) || 0) + item.value * hit.weight);
    }
    return [...totals].map(([id, value]) => parameterValue(id,value,this.parameterRanges[id]));
  }

  zeroValues() {
    return [...this.parameterIds].map(id => ({ id, value: 0 }));
  }
}

function parameterNames(value, fallback) {
  const names = Array.isArray(value) ? value.map(name => String(name || "").trim()).filter(Boolean) : [];
  return names.length ? names : fallback;
}

function boundary(range = {}, sign) {
  const min = Number(range?.min);
  const max = Number(range?.max);
  const safeMin = Number.isFinite(min) ? min : -30;
  const safeMax = Number.isFinite(max) ? max : 30;
  return sign < 0 ? safeMin : safeMax;
}

function parameterValue(id, value, range = {}) {
  const min = Number(range?.min);
  const max = Number(range?.max);
  const low = Number.isFinite(min) ? Math.min(min, max) : undefined;
  const high = Number.isFinite(max) ? Math.max(min, max) : undefined;
  const bounded = low === undefined || high === undefined ? value : Math.max(low, Math.min(high, value));
  return { id, value: round(bounded) };
}

function clampReturnSpeed(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.min(1, number) : .05;
}

function round(value) {
  if (value === 0 || Math.abs(value) < .00001) return 0;
  return Math.round(value * 100000) / 100000;
}
