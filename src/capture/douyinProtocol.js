// Protobuf codecs extracted from the existing toolbox decoder; no networking or signing.
// src/main/dycast/Long.ts
var wasm = null;
try {
  wasm = new WebAssembly.Instance(
    new WebAssembly.Module(
      new Uint8Array([
        // \0asm
        0,
        97,
        115,
        109,
        // version 1
        1,
        0,
        0,
        0,
        // section "type"
        1,
        13,
        2,
        // 0, () => i32
        96,
        0,
        1,
        127,
        // 1, (i32, i32, i32, i32) => i32
        96,
        4,
        127,
        127,
        127,
        127,
        1,
        127,
        // section "function"
        3,
        7,
        6,
        // 0, type 0
        0,
        // 1, type 1
        1,
        // 2, type 1
        1,
        // 3, type 1
        1,
        // 4, type 1
        1,
        // 5, type 1
        1,
        // section "global"
        6,
        6,
        1,
        // 0, "high", mutable i32
        127,
        1,
        65,
        0,
        11,
        // section "export"
        7,
        50,
        6,
        // 0, "mul"
        3,
        109,
        117,
        108,
        0,
        1,
        // 1, "div_s"
        5,
        100,
        105,
        118,
        95,
        115,
        0,
        2,
        // 2, "div_u"
        5,
        100,
        105,
        118,
        95,
        117,
        0,
        3,
        // 3, "rem_s"
        5,
        114,
        101,
        109,
        95,
        115,
        0,
        4,
        // 4, "rem_u"
        5,
        114,
        101,
        109,
        95,
        117,
        0,
        5,
        // 5, "get_high"
        8,
        103,
        101,
        116,
        95,
        104,
        105,
        103,
        104,
        0,
        0,
        // section "code"
        10,
        191,
        1,
        6,
        // 0, "get_high"
        4,
        0,
        35,
        0,
        11,
        // 1, "mul"
        36,
        1,
        1,
        126,
        32,
        0,
        173,
        32,
        1,
        173,
        66,
        32,
        134,
        132,
        32,
        2,
        173,
        32,
        3,
        173,
        66,
        32,
        134,
        132,
        126,
        34,
        4,
        66,
        32,
        135,
        167,
        36,
        0,
        32,
        4,
        167,
        11,
        // 2, "div_s"
        36,
        1,
        1,
        126,
        32,
        0,
        173,
        32,
        1,
        173,
        66,
        32,
        134,
        132,
        32,
        2,
        173,
        32,
        3,
        173,
        66,
        32,
        134,
        132,
        127,
        34,
        4,
        66,
        32,
        135,
        167,
        36,
        0,
        32,
        4,
        167,
        11,
        // 3, "div_u"
        36,
        1,
        1,
        126,
        32,
        0,
        173,
        32,
        1,
        173,
        66,
        32,
        134,
        132,
        32,
        2,
        173,
        32,
        3,
        173,
        66,
        32,
        134,
        132,
        128,
        34,
        4,
        66,
        32,
        135,
        167,
        36,
        0,
        32,
        4,
        167,
        11,
        // 4, "rem_s"
        36,
        1,
        1,
        126,
        32,
        0,
        173,
        32,
        1,
        173,
        66,
        32,
        134,
        132,
        32,
        2,
        173,
        32,
        3,
        173,
        66,
        32,
        134,
        132,
        129,
        34,
        4,
        66,
        32,
        135,
        167,
        36,
        0,
        32,
        4,
        167,
        11,
        // 5, "rem_u"
        36,
        1,
        1,
        126,
        32,
        0,
        173,
        32,
        1,
        173,
        66,
        32,
        134,
        132,
        32,
        2,
        173,
        32,
        3,
        173,
        66,
        32,
        134,
        132,
        130,
        34,
        4,
        66,
        32,
        135,
        167,
        36,
        0,
        32,
        4,
        167,
        11
      ])
    ),
    {}
  ).exports;
} catch {
}
var INT_CACHE = {};
var UINT_CACHE = {};
var Long = class {
  low;
  high;
  unsigned;
  __isLong__;
  constructor(low, high, unsigned) {
    this.low = low | 0;
    this.high = high | 0;
    this.unsigned = !!unsigned;
    this.__isLong__ = true;
  }
  /**
   * 是否零
   * @returns
   */
  isZero() {
    return this.high === 0 && this.low === 0;
  }
  /**
   * 是否奇数
   * @returns
   */
  isOdd() {
    return (this.low & 1) === 1;
  }
  /**
   * 是否负数
   * @returns
   */
  isNegative() {
    return !this.unsigned && this.high < 0;
  }
  /**
   * 非运算
   * @returns
   */
  neg() {
    if (!this.unsigned && this.eq(MIN_VALUE)) return MIN_VALUE;
    return this.not().add(ONE);
  }
  /**
   * 按位非
   * @returns
   */
  not() {
    return fromBits(~this.low, ~this.high, this.unsigned);
  }
  /**
   * 比较
   * @param other 0|相等;1|大于;-1|小于
   * @returns
   */
  comp(other) {
    if (!isLong(other)) other = fromValue(other);
    if (this.eq(other)) return 0;
    const thisNeg = this.isNegative(), otherNeg = other.isNegative();
    if (thisNeg && !otherNeg) return -1;
    if (!thisNeg && otherNeg) return 1;
    if (!this.unsigned) return this.sub(other).isNegative() ? -1 : 1;
    return other.high >>> 0 > this.high >>> 0 || other.high === this.high && other.low >>> 0 > this.low >>> 0 ? -1 : 1;
  }
  /**
   * 是否相等
   * @param other
   * @returns
   */
  eq(other) {
    if (!isLong(other)) other = fromValue(other);
    if (this.unsigned !== other.unsigned && this.high >>> 31 === 1 && other.high >>> 31 === 1) return false;
    return this.high === other.high && this.low === other.low;
  }
  /**
   * 小于
   * @param other
   * @returns
   */
  lt(other) {
    return this.comp(other) < 0;
  }
  /**
   * 大于
   * @param other
   * @returns
   */
  gt(other) {
    return this.comp(other) > 0;
  }
  /**
   * 大于等于
   * @param other
   * @returns
   */
  gte(other) {
    return this.comp(other) >= 0;
  }
  /**
   * 左移 <<
   * @param numBits
   * @returns
   */
  shl(numBits) {
    if (isLong(numBits)) numBits = numBits.toInt();
    if ((numBits &= 63) === 0) return this;
    else if (numBits < 32)
      return fromBits(this.low << numBits, this.high << numBits | this.low >>> 32 - numBits, this.unsigned);
    else return fromBits(0, this.low << numBits - 32, this.unsigned);
  }
  /**
   * 右移 >>
   * @param numBits
   * @returns
   */
  shr(numBits) {
    if (isLong(numBits)) numBits = numBits.toInt();
    if ((numBits &= 63) === 0) return this;
    else if (numBits < 32)
      return fromBits(this.low >>> numBits | this.high << 32 - numBits, this.high >> numBits, this.unsigned);
    else return fromBits(this.high >> numBits - 32, this.high >= 0 ? 0 : -1, this.unsigned);
  }
  /**
   * 无符号右移
   * @param numBits
   * @returns
   */
  shru(numBits) {
    if (isLong(numBits)) numBits = numBits.toInt();
    if ((numBits &= 63) === 0) return this;
    if (numBits < 32)
      return fromBits(this.low >>> numBits | this.high << 32 - numBits, this.high >>> numBits, this.unsigned);
    if (numBits === 32) return fromBits(this.high, 0, this.unsigned);
    return fromBits(this.high >>> numBits - 32, 0, this.unsigned);
  }
  /**
   * 加
   * @param addend
   * @returns
   */
  add(addend) {
    if (!isLong(addend)) addend = fromValue(addend);
    const a48 = this.high >>> 16;
    const a32 = this.high & 65535;
    const a16 = this.low >>> 16;
    const a00 = this.low & 65535;
    const b48 = addend.high >>> 16;
    const b32 = addend.high & 65535;
    const b16 = addend.low >>> 16;
    const b00 = addend.low & 65535;
    let c48 = 0, c32 = 0, c16 = 0, c00 = 0;
    c00 += a00 + b00;
    c16 += c00 >>> 16;
    c00 &= 65535;
    c16 += a16 + b16;
    c32 += c16 >>> 16;
    c16 &= 65535;
    c32 += a32 + b32;
    c48 += c32 >>> 16;
    c32 &= 65535;
    c48 += a48 + b48;
    c48 &= 65535;
    return fromBits(c16 << 16 | c00, c48 << 16 | c32, this.unsigned);
  }
  /**
   * 减
   * @param subtrahend
   * @returns
   */
  sub(subtrahend) {
    if (!isLong(subtrahend)) subtrahend = fromValue(subtrahend);
    return this.add(subtrahend.neg());
  }
  /**
   * 乘
   * @param multiplier
   * @returns
   */
  mul(multiplier) {
    if (this.isZero()) return this;
    if (!isLong(multiplier)) multiplier = fromValue(multiplier);
    if (wasm) {
      const low = wasm["mul"](this.low, this.high, multiplier.low, multiplier.high);
      return fromBits(low, wasm["get_high"](), this.unsigned);
    }
    if (multiplier.isZero()) return this.unsigned ? UZERO : ZERO;
    if (this.eq(MIN_VALUE)) return multiplier.isOdd() ? MIN_VALUE : ZERO;
    if (multiplier.eq(MIN_VALUE)) return this.isOdd() ? MIN_VALUE : ZERO;
    if (this.isNegative()) {
      if (multiplier.isNegative()) return this.neg().mul(multiplier.neg());
      else return this.neg().mul(multiplier).neg();
    } else if (multiplier.isNegative()) return this.mul(multiplier.neg()).neg();
    if (this.lt(TWO_PWR_24) && multiplier.lt(TWO_PWR_24))
      return fromNumber(this.toNumber() * multiplier.toNumber(), this.unsigned);
    const a48 = this.high >>> 16;
    const a32 = this.high & 65535;
    const a16 = this.low >>> 16;
    const a00 = this.low & 65535;
    const b48 = multiplier.high >>> 16;
    const b32 = multiplier.high & 65535;
    const b16 = multiplier.low >>> 16;
    const b00 = multiplier.low & 65535;
    let c48 = 0, c32 = 0, c16 = 0, c00 = 0;
    c00 += a00 * b00;
    c16 += c00 >>> 16;
    c00 &= 65535;
    c16 += a16 * b00;
    c32 += c16 >>> 16;
    c16 &= 65535;
    c16 += a00 * b16;
    c32 += c16 >>> 16;
    c16 &= 65535;
    c32 += a32 * b00;
    c48 += c32 >>> 16;
    c32 &= 65535;
    c32 += a16 * b16;
    c48 += c32 >>> 16;
    c32 &= 65535;
    c32 += a00 * b32;
    c48 += c32 >>> 16;
    c32 &= 65535;
    c48 += a48 * b00 + a32 * b16 + a16 * b32 + a00 * b48;
    c48 &= 65535;
    return fromBits(c16 << 16 | c00, c48 << 16 | c32, this.unsigned);
  }
  /**
   * 除
   * @param divisor
   * @returns
   */
  div(divisor) {
    if (!isLong(divisor)) divisor = fromValue(divisor);
    if (divisor.isZero()) throw Error("division by zero");
    if (wasm) {
      if (!this.unsigned && this.high === -2147483648 && divisor.low === -1 && divisor.high === -1) {
        return this;
      }
      const low = (this.unsigned ? wasm["div_u"] : wasm["div_s"])(this.low, this.high, divisor.low, divisor.high);
      return fromBits(low, wasm["get_high"](), this.unsigned);
    }
    if (this.isZero()) return this.unsigned ? UZERO : ZERO;
    let approx, rem, res;
    if (!this.unsigned) {
      if (this.eq(MIN_VALUE)) {
        if (divisor.eq(ONE) || divisor.eq(NEG_ONE)) return MIN_VALUE;
        else if (divisor.eq(MIN_VALUE)) return ONE;
        else {
          const halfThis = this.shr(1);
          approx = halfThis.div(divisor).shl(1);
          if (approx.eq(ZERO)) {
            return divisor.isNegative() ? ONE : NEG_ONE;
          } else {
            rem = this.sub(divisor.mul(approx));
            res = approx.add(rem.div(divisor));
            return res;
          }
        }
      } else if (divisor.eq(MIN_VALUE)) return this.unsigned ? UZERO : ZERO;
      if (this.isNegative()) {
        if (divisor.isNegative()) return this.neg().div(divisor.neg());
        return this.neg().div(divisor).neg();
      } else if (divisor.isNegative()) return this.div(divisor.neg()).neg();
      res = ZERO;
    } else {
      if (!divisor.unsigned) divisor = divisor.toUnsigned();
      if (divisor.gt(this)) return UZERO;
      if (divisor.gt(this.shru(1))) return UONE;
      res = UZERO;
    }
    rem = this;
    while (rem.gte(divisor)) {
      approx = Math.max(1, Math.floor(rem.toNumber() / divisor.toNumber()));
      let log2 = Math.ceil(Math.log(approx) / Math.LN2), delta = log2 <= 48 ? 1 : pow_dbl(2, log2 - 48), approxRes = fromNumber(approx), approxRem = approxRes.mul(divisor);
      while (approxRem.isNegative() || approxRem.gt(rem)) {
        approx -= delta;
        approxRes = fromNumber(approx, this.unsigned);
        approxRem = approxRes.mul(divisor);
      }
      if (approxRes.isZero()) approxRes = ONE;
      res = res.add(approxRes);
      rem = rem.sub(approxRem);
    }
    return res;
  }
  /**
   * 将 Long 转换为指定进制的字符串
   * @param radix
   * @returns
   */
  toString(radix) {
    radix = radix || 10;
    if (radix < 2 || 36 < radix) throw RangeError("radix");
    if (this.isZero()) return "0";
    if (this.isNegative()) {
      if (this.eq(MIN_VALUE)) {
        const radixLong = fromNumber(radix), div = this.div(radixLong), rem1 = div.mul(radixLong).sub(this);
        return div.toString(radix) + rem1.toInt().toString(radix);
      } else return "-" + this.neg().toString(radix);
    }
    const radixToPower = fromNumber(pow_dbl(radix, 6), this.unsigned);
    let rem;
    rem = this;
    let result = "";
    while (true) {
      const remDiv = rem.div(radixToPower);
      let intval = rem.sub(remDiv.mul(radixToPower)).toInt() >>> 0, digits = intval.toString(radix);
      rem = remDiv;
      if (rem.isZero()) return digits + result;
      else {
        while (digits.length < 6) digits = "0" + digits;
        result = "" + digits + result;
      }
    }
  }
  /**
   * 将 Long 转换为 number
   * @returns
   */
  toNumber() {
    if (this.unsigned) return (this.high >>> 0) * TWO_PWR_32_DBL + (this.low >>> 0);
    return this.high * TWO_PWR_32_DBL + (this.low >>> 0);
  }
  /**
   * 将 Long 转换为 整数
   * @returns
   */
  toInt() {
    return this.unsigned ? this.low >>> 0 : this.low;
  }
  /**
   * 将 Long 转换为 无符号 Long
   * @returns
   */
  toUnsigned() {
    if (this.unsigned) return this;
    return fromBits(this.low, this.high, true);
  }
  static fromString = fromString;
  static fromValue = fromValue;
  static fromNumber = fromNumber;
  static fromInt = fromInt;
};
var UZERO = fromInt(0, true);
var ZERO = fromInt(0);
var ONE = fromInt(1);
var UONE = fromInt(1, true);
var NEG_ONE = fromInt(-1);
var TWO_PWR_16_DBL = 1 << 16;
var TWO_PWR_24_DBL = 1 << 24;
var TWO_PWR_24 = fromInt(TWO_PWR_24_DBL);
var TWO_PWR_32_DBL = TWO_PWR_16_DBL * TWO_PWR_16_DBL;
var TWO_PWR_64_DBL = TWO_PWR_32_DBL * TWO_PWR_32_DBL;
var TWO_PWR_63_DBL = TWO_PWR_64_DBL / 2;
var MAX_UNSIGNED_VALUE = fromBits(4294967295 | 0, 4294967295 | 0, true);
var MAX_VALUE = fromBits(4294967295 | 0, 2147483647 | 0, false);
var MIN_VALUE = fromBits(0, 2147483648 | 0, false);
var pow_dbl = Math.pow;
function fromBits(lowBits, highBits, unsigned) {
  return new Long(lowBits, highBits, unsigned);
}
function fromInt(value, unsigned) {
  let obj, cachedObj, cache;
  if (unsigned) {
    value >>>= 0;
    if (cache = 0 <= value && value < 256) {
      cachedObj = UINT_CACHE[value];
      if (cachedObj) return cachedObj;
    }
    obj = fromBits(value, 0, true);
    if (cache) UINT_CACHE[value] = obj;
    return obj;
  } else {
    value |= 0;
    if (cache = -128 <= value && value < 128) {
      cachedObj = INT_CACHE[value];
      if (cachedObj) return cachedObj;
    }
    obj = fromBits(value, value < 0 ? -1 : 0, false);
    if (cache) INT_CACHE[value] = obj;
    return obj;
  }
}
function fromString(str, unsigned, radix) {
  if (str.length === 0) throw Error("empty string");
  if (typeof unsigned === "number") {
    radix = unsigned;
    unsigned = false;
  } else {
    unsigned = !!unsigned;
  }
  if (str === "NaN" || str === "Infinity" || str === "+Infinity" || str === "-Infinity") return unsigned ? UZERO : ZERO;
  radix = radix || 10;
  if (radix < 2 || 36 < radix) throw RangeError("radix");
  let p;
  if ((p = str.indexOf("-")) > 0) throw Error("interior hyphen");
  else if (p === 0) {
    return fromString(str.substring(1), unsigned, radix).neg();
  }
  const radixToPower = fromNumber(pow_dbl(radix, 8));
  let result = ZERO;
  for (let i = 0; i < str.length; i += 8) {
    const size = Math.min(8, str.length - i), value = parseInt(str.substring(i, i + size), radix);
    if (size < 8) {
      const power = fromNumber(pow_dbl(radix, size));
      result = result.mul(power).add(fromNumber(value));
    } else {
      result = result.mul(radixToPower);
      result = result.add(fromNumber(value));
    }
  }
  result.unsigned = unsigned;
  return result;
}
function fromNumber(value, unsigned) {
  if (isNaN(value)) return unsigned ? UZERO : ZERO;
  if (unsigned) {
    if (value < 0) return UZERO;
    if (value >= TWO_PWR_64_DBL) return MAX_UNSIGNED_VALUE;
  } else {
    if (value <= -TWO_PWR_63_DBL) return MIN_VALUE;
    if (value + 1 >= TWO_PWR_63_DBL) return MAX_VALUE;
  }
  if (value < 0) return fromNumber(-value, unsigned).neg();
  return fromBits(value % TWO_PWR_32_DBL | 0, value / TWO_PWR_32_DBL | 0, unsigned);
}
function fromValue(val, unsigned) {
  if (typeof val === "number") return fromNumber(val, unsigned);
  if (typeof val === "string") return fromString(val, unsigned);
  return fromBits(val.low, val.high, typeof unsigned === "boolean" ? unsigned : val.unsigned);
}
function isLong(obj) {
  return (obj && obj["__isLong__"]) === true;
}

// src/main/dycast/model.ts
function encodePushFrame(message) {
  let bb = popByteBuffer();
  _encodePushFrame(message, bb);
  return toUint8Array(bb);
}
function _encodePushFrame(message, bb) {
  let $seqId = message.seqId;
  if ($seqId !== void 0) {
    writeVarint32(bb, 8);
    writeVarint64(bb, $seqId);
  }
  let $logId = message.logId;
  if ($logId !== void 0) {
    writeVarint32(bb, 16);
    writeVarint64(bb, $logId);
  }
  let $service = message.service;
  if ($service !== void 0) {
    writeVarint32(bb, 24);
    writeVarint64(bb, $service);
  }
  let $method = message.method;
  if ($method !== void 0) {
    writeVarint32(bb, 32);
    writeVarint64(bb, $method);
  }
  let map$headersList = message.headersList;
  if (map$headersList !== void 0) {
    for (let key in map$headersList) {
      let nested = popByteBuffer();
      let value = map$headersList[key];
      writeVarint32(nested, 10);
      writeString(nested, key);
      writeVarint32(nested, 18);
      writeString(nested, value);
      writeVarint32(bb, 42);
      writeVarint32(bb, nested.offset);
      writeByteBuffer(bb, nested);
      pushByteBuffer(nested);
    }
  }
  let $payloadEncoding = message.payloadEncoding;
  if ($payloadEncoding !== void 0) {
    writeVarint32(bb, 50);
    writeString(bb, $payloadEncoding);
  }
  let $payloadType = message.payloadType;
  if ($payloadType !== void 0) {
    writeVarint32(bb, 58);
    writeString(bb, $payloadType);
  }
  let $payload = message.payload;
  if ($payload !== void 0) {
    writeVarint32(bb, 66);
    writeVarint32(bb, $payload.length), writeBytes(bb, $payload);
  }
  let $lodIdNew = message.lodIdNew;
  if ($lodIdNew !== void 0) {
    writeVarint32(bb, 74);
    writeString(bb, $lodIdNew);
  }
}
function decodePushFrame(binary) {
  return _decodePushFrame(wrapByteBuffer(binary));
}
function _decodePushFrame(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional uint64 seqId = 1;
      case 1: {
        message.seqId = readVarint64(
          bb,
          /* unsigned */
          true
        );
        break;
      }
      // optional uint64 logId = 2;
      case 2: {
        message.logId = readVarint64(
          bb,
          /* unsigned */
          true
        );
        break;
      }
      // optional uint64 service = 3;
      case 3: {
        message.service = readVarint64(
          bb,
          /* unsigned */
          true
        );
        break;
      }
      // optional uint64 method = 4;
      case 4: {
        message.method = readVarint64(
          bb,
          /* unsigned */
          true
        );
        break;
      }
      // optional map<string, string> headersList = 5;
      case 5: {
        let values = message.headersList || (message.headersList = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readString(bb, readVarint32(bb));
              break;
            }
            case 2: {
              value = readString(bb, readVarint32(bb));
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: headersList");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      // optional string payloadEncoding = 6;
      case 6: {
        message.payloadEncoding = readString(bb, readVarint32(bb));
        break;
      }
      // optional string payloadType = 7;
      case 7: {
        message.payloadType = readString(bb, readVarint32(bb));
        break;
      }
      // optional bytes payload = 8;
      case 8: {
        message.payload = readBytes(bb, readVarint32(bb));
        break;
      }
      // optional string lodIdNew = 9;
      case 9: {
        message.lodIdNew = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeResponse(binary) {
  return _decodeResponse(wrapByteBuffer(binary));
}
function _decodeResponse(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // repeated Message messages = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        let values = message.messages || (message.messages = []);
        values.push(_decodeMessage(bb));
        bb.limit = limit;
        break;
      }
      // optional string cursor = 2;
      case 2: {
        message.cursor = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 fetchInterval = 3;
      case 3: {
        message.fetchInterval = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 now = 4;
      case 4: {
        message.now = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string internalExt = 5;
      case 5: {
        message.internalExt = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 fetchType = 6;
      case 6: {
        message.fetchType = readVarint32(bb);
        break;
      }
      // optional map<string, string> routeParams = 7;
      case 7: {
        let values = message.routeParams || (message.routeParams = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readString(bb, readVarint32(bb));
              break;
            }
            case 2: {
              value = readString(bb, readVarint32(bb));
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: routeParams");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      // optional int64 heartbeatDuration = 8;
      case 8: {
        message.heartbeatDuration = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool needAck = 9;
      case 9: {
        message.needAck = !!readByte(bb);
        break;
      }
      // optional string pushServer = 10;
      case 10: {
        message.pushServer = readString(bb, readVarint32(bb));
        break;
      }
      // optional string liveCursor = 11;
      case 11: {
        message.liveCursor = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool historyNoMore = 12;
      case 12: {
        message.historyNoMore = !!readByte(bb);
        break;
      }
      // optional string proxyServer = 13;
      case 13: {
        message.proxyServer = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string method = 1;
      case 1: {
        message.method = readString(bb, readVarint32(bb));
        break;
      }
      // optional bytes payload = 2;
      case 2: {
        message.payload = readBytes(bb, readVarint32(bb));
        break;
      }
      // optional int64 msgId = 3;
      case 3: {
        message.msgId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 msgType = 4;
      case 4: {
        message.msgType = readVarint32(bb);
        break;
      }
      // optional int64 offset = 5;
      case 5: {
        message.offset = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool needWrdsStore = 6;
      case 6: {
        message.needWrdsStore = !!readByte(bb);
        break;
      }
      // optional int64 wrdsVersion = 7;
      case 7: {
        message.wrdsVersion = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string wrdsSubKey = 8;
      case 8: {
        message.wrdsSubKey = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeChatMessage(binary) {
  return _decodeChatMessage(wrapByteBuffer(binary));
}
function _decodeChatMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common common = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.common = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional User user = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional string content = 3;
      case 3: {
        message.content = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool visibleToSender = 4;
      case 4: {
        message.visibleToSender = !!readByte(bb);
        break;
      }
      // optional Image backgroundImage = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.backgroundImage = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string fullScreenTextColor = 6;
      case 6: {
        message.fullScreenTextColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image backgroundImageV2 = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.backgroundImageV2 = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 9;
      case 9: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional Image giftImage = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.giftImage = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 agreeMsgId = 11;
      case 11: {
        message.agreeMsgId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 priorityLevel = 12;
      case 12: {
        message.priorityLevel = readVarint32(bb);
        break;
      }
      // optional LandscapeAreaCommon landscapeAreaCommon = 13;
      case 13: {
        let limit = pushTemporaryLength(bb);
        message.landscapeAreaCommon = _decodeLandscapeAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 eventTime = 15;
      case 15: {
        message.eventTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool sendReview = 16;
      case 16: {
        message.sendReview = !!readByte(bb);
        break;
      }
      // optional bool fromIntercom = 17;
      case 17: {
        message.fromIntercom = !!readByte(bb);
        break;
      }
      // optional bool intercomHideUserCard = 18;
      case 18: {
        message.intercomHideUserCard = !!readByte(bb);
        break;
      }
      // optional int32 chatTags = 19;
      case 19: {
        message.chatTags = readVarint32(bb);
        break;
      }
      // optional int64 chatBy = 20;
      case 20: {
        message.chatBy = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 individualChatPriority = 21;
      case 21: {
        message.individualChatPriority = readVarint32(bb);
        break;
      }
      // optional Text rtfContent = 40;
      case 40: {
        let limit = pushTemporaryLength(bb);
        message.rtfContent = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional Text rtfContentV2 = 41;
      case 41: {
        let limit = pushTemporaryLength(bb);
        message.rtfContentV2 = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeEmojiChatMessage(binary) {
  return _decodeEmojiChatMessage(wrapByteBuffer(binary));
}
function _decodeEmojiChatMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common common = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.common = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional User user = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 emojiId = 3;
      case 3: {
        message.emojiId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Text emojiContent = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.emojiContent = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional string defaultContent = 5;
      case 5: {
        message.defaultContent = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image backgroundImage = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.backgroundImage = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional bool fromIntercom = 7;
      case 7: {
        message.fromIntercom = !!readByte(bb);
        break;
      }
      // optional bool intercomHideUserCard = 8;
      case 8: {
        message.intercomHideUserCard = !!readByte(bb);
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 9;
      case 9: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeGiftMessage(binary) {
  return _decodeGiftMessage(wrapByteBuffer(binary));
}
function _decodeGiftMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common common = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.common = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 giftId = 2;
      case 2: {
        message.giftId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 fanTicketCount = 3;
      case 3: {
        message.fanTicketCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 groupCount = 4;
      case 4: {
        message.groupCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 repeatCount = 5;
      case 5: {
        message.repeatCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 comboCount = 6;
      case 6: {
        message.comboCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User user = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional User toUser = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.toUser = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 repeatEnd = 9;
      case 9: {
        message.repeatEnd = readVarint32(bb);
        break;
      }
      // optional GiftMessage_TextEffect textEffect = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.textEffect = _decodeGiftMessage_TextEffect(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 groupId = 11;
      case 11: {
        message.groupId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 incomeTaskgifts = 12;
      case 12: {
        message.incomeTaskgifts = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 roomFanTicketCount = 13;
      case 13: {
        message.roomFanTicketCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional GiftIMPriority priority = 14;
      case 14: {
        let limit = pushTemporaryLength(bb);
        message.priority = _decodeGiftIMPriority(bb);
        bb.limit = limit;
        break;
      }
      // optional GiftStruct gift = 15;
      case 15: {
        let limit = pushTemporaryLength(bb);
        message.gift = _decodeGiftStruct(bb);
        bb.limit = limit;
        break;
      }
      // optional string logId = 16;
      case 16: {
        message.logId = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 sendType = 17;
      case 17: {
        message.sendType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 18;
      case 18: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional Text trayDisplayText = 19;
      case 19: {
        let limit = pushTemporaryLength(bb);
        message.trayDisplayText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 bannedDisplayEffects = 20;
      case 20: {
        message.bannedDisplayEffects = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional GiftTrayInfo trayInfo = 21;
      case 21: {
        let limit = pushTemporaryLength(bb);
        message.trayInfo = _decodeGiftTrayInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional AssetEffectMixInfo assetEffectMixInfo = 24;
      case 24: {
        let limit = pushTemporaryLength(bb);
        message.assetEffectMixInfo = _decodeAssetEffectMixInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional bool displayForSelf = 25;
      case 25: {
        message.displayForSelf = !!readByte(bb);
        break;
      }
      // optional string interactGiftInfo = 26;
      case 26: {
        message.interactGiftInfo = readString(bb, readVarint32(bb));
        break;
      }
      // optional string diyItemInfo = 27;
      case 27: {
        message.diyItemInfo = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 minAssetSet = 28;
      case 28: {
        message.minAssetSet = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 totalCount = 29;
      case 29: {
        message.totalCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 clientGiftSource = 30;
      case 30: {
        message.clientGiftSource = readVarint32(bb);
        break;
      }
      // optional AnchorGiftData anchorGift = 31;
      case 31: {
        let limit = pushTemporaryLength(bb);
        message.anchorGift = _decodeAnchorGiftData(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 toUserIds = 32;
      case 32: {
        message.toUserIds = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 sendTime = 33;
      case 33: {
        message.sendTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 forceDisplayEffects = 34;
      case 34: {
        message.forceDisplayEffects = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string traceId = 35;
      case 35: {
        message.traceId = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 effectDisplayTs = 36;
      case 36: {
        message.effectDisplayTs = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional SendTogether sendTogether = 37;
      case 37: {
        let limit = pushTemporaryLength(bb);
        message.sendTogether = _decodeSendTogether(bb);
        bb.limit = limit;
        break;
      }
      // optional ExtraEffect extraEffect = 38;
      case 38: {
        let limit = pushTemporaryLength(bb);
        message.extraEffect = _decodeExtraEffect(bb);
        bb.limit = limit;
        break;
      }
      // optional RoomHotInfo roomHotInfo = 39;
      case 39: {
        let limit = pushTemporaryLength(bb);
        message.roomHotInfo = _decodeRoomHotInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional string GiftPlayParam = 40;
      case 40: {
        message.GiftPlayParam = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 multiSendEffectLevel = 41;
      case 41: {
        message.multiSendEffectLevel = readVarint32(bb);
        break;
      }
      // repeated SeriesPlayGift seriesGiftData = 42;
      case 42: {
        let limit = pushTemporaryLength(bb);
        let values = message.seriesGiftData || (message.seriesGiftData = []);
        values.push(_decodeSeriesPlayGift(bb));
        bb.limit = limit;
        break;
      }
      // optional bool useRoomMessage = 43;
      case 43: {
        message.useRoomMessage = !!readByte(bb);
        break;
      }
      // optional int64 count = 44;
      case 44: {
        message.count = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string toOpenids = 5000;
      case 5e3: {
        message.toOpenids = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftMessage_TextEffect(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional GiftMessage_TextEffect_Detail portrait = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.portrait = _decodeGiftMessage_TextEffect_Detail(bb);
        bb.limit = limit;
        break;
      }
      // optional GiftMessage_TextEffect_Detail landscape = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.landscape = _decodeGiftMessage_TextEffect_Detail(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftMessage_TextEffect_Detail(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Text text = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.text = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 textFontSize = 2;
      case 2: {
        message.textFontSize = readVarint32(bb);
        break;
      }
      // optional Image background = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.background = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 start = 4;
      case 4: {
        message.start = readVarint32(bb);
        break;
      }
      // optional int32 duration = 5;
      case 5: {
        message.duration = readVarint32(bb);
        break;
      }
      // optional int32 x = 6;
      case 6: {
        message.x = readVarint32(bb);
        break;
      }
      // optional int32 y = 7;
      case 7: {
        message.y = readVarint32(bb);
        break;
      }
      // optional int32 width = 8;
      case 8: {
        message.width = readVarint32(bb);
        break;
      }
      // optional int32 height = 9;
      case 9: {
        message.height = readVarint32(bb);
        break;
      }
      // optional int32 shadowDx = 10;
      case 10: {
        message.shadowDx = readVarint32(bb);
        break;
      }
      // optional int32 shadowDy = 11;
      case 11: {
        message.shadowDy = readVarint32(bb);
        break;
      }
      // optional int32 shadowRadius = 12;
      case 12: {
        message.shadowRadius = readVarint32(bb);
        break;
      }
      // optional string shadowColor = 13;
      case 13: {
        message.shadowColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional string strokeColor = 14;
      case 14: {
        message.strokeColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 strokeWidth = 15;
      case 15: {
        message.strokeWidth = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeLikeMessage(binary) {
  return _decodeLikeMessage(wrapByteBuffer(binary));
}
function _decodeLikeMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common common = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.common = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 count = 2;
      case 2: {
        message.count = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 total = 3;
      case 3: {
        message.total = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 color = 4;
      case 4: {
        message.color = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User user = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional string icon = 6;
      case 6: {
        message.icon = readString(bb, readVarint32(bb));
        break;
      }
      // optional DoubleLikeDetail doubleLikeDetail = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.doubleLikeDetail = _decodeDoubleLikeDetail(bb);
        bb.limit = limit;
        break;
      }
      // optional DisplayControlInfo displayControlInfo = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.displayControlInfo = _decodeDisplayControlInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 linkmicGuestUid = 9;
      case 9: {
        message.linkmicGuestUid = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string scene = 10;
      case 10: {
        message.scene = readString(bb, readVarint32(bb));
        break;
      }
      // optional PicoDisplayInfo picoDisplayInfo = 11;
      case 11: {
        let limit = pushTemporaryLength(bb);
        message.picoDisplayInfo = _decodePicoDisplayInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 12;
      case 12: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeSocialMessage(binary) {
  return _decodeSocialMessage(wrapByteBuffer(binary));
}
function _decodeSocialMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common common = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.common = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional User user = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 shareType = 3;
      case 3: {
        message.shareType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 action = 4;
      case 4: {
        message.action = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string shareTarget = 5;
      case 5: {
        message.shareTarget = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 followCount = 6;
      case 6: {
        message.followCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeMemberMessage(binary) {
  return _decodeMemberMessage(wrapByteBuffer(binary));
}
function _decodeMemberMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common common = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.common = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional User user = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 memberCount = 3;
      case 3: {
        message.memberCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User operator = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.operator = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional bool isSetToAdmin = 5;
      case 5: {
        message.isSetToAdmin = !!readByte(bb);
        break;
      }
      // optional bool isTopUser = 6;
      case 6: {
        message.isTopUser = !!readByte(bb);
        break;
      }
      // optional int64 rankScore = 7;
      case 7: {
        message.rankScore = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 topUserNo = 8;
      case 8: {
        message.topUserNo = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 enterType = 9;
      case 9: {
        message.enterType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 action = 10;
      case 10: {
        message.action = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string actionDescription = 11;
      case 11: {
        message.actionDescription = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 userId = 12;
      case 12: {
        message.userId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional MemberMessage_EffectConfig effectConfig = 13;
      case 13: {
        let limit = pushTemporaryLength(bb);
        message.effectConfig = _decodeMemberMessage_EffectConfig(bb);
        bb.limit = limit;
        break;
      }
      // optional string popStr = 14;
      case 14: {
        message.popStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional MemberMessage_EffectConfig enterEffectConfig = 15;
      case 15: {
        let limit = pushTemporaryLength(bb);
        message.enterEffectConfig = _decodeMemberMessage_EffectConfig(bb);
        bb.limit = limit;
        break;
      }
      // optional Image backgroundImage = 16;
      case 16: {
        let limit = pushTemporaryLength(bb);
        message.backgroundImage = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image backgroundImageV2 = 17;
      case 17: {
        let limit = pushTemporaryLength(bb);
        message.backgroundImageV2 = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Text anchorDisplayText = 18;
      case 18: {
        let limit = pushTemporaryLength(bb);
        message.anchorDisplayText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 19;
      case 19: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 userEnterTipType = 20;
      case 20: {
        message.userEnterTipType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 anchorEnterTipType = 21;
      case 21: {
        message.anchorEnterTipType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional MemberMessage_PicoEffectConfig picoEnterEffectConfig = 24;
      case 24: {
        let limit = pushTemporaryLength(bb);
        message.picoEnterEffectConfig = _decodeMemberMessage_PicoEffectConfig(bb);
        bb.limit = limit;
        break;
      }
      // optional string userOpenId = 5000;
      case 5e3: {
        message.userOpenId = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeMemberMessage_EffectConfig(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 type = 1;
      case 1: {
        message.type = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image icon = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 avatarPos = 3;
      case 3: {
        message.avatarPos = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Text text = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.text = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional Image textIcon = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.textIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 stayTime = 6;
      case 6: {
        message.stayTime = readVarint32(bb);
        break;
      }
      // optional int64 animAssetId = 7;
      case 7: {
        message.animAssetId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image badge = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.badge = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // repeated int64 flexSettingArray = 9;
      case 9: {
        let values = message.flexSettingArray || (message.flexSettingArray = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional Image textIconOverlay = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.textIconOverlay = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image animatedBadge = 11;
      case 11: {
        let limit = pushTemporaryLength(bb);
        message.animatedBadge = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional bool hasSweepLight = 12;
      case 12: {
        message.hasSweepLight = !!readByte(bb);
        break;
      }
      // repeated int64 textFlexSettingArray = 13;
      case 13: {
        let values = message.textFlexSettingArray || (message.textFlexSettingArray = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional int64 centerAnimAssetId = 14;
      case 14: {
        message.centerAnimAssetId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeMemberMessage_PicoEffectConfig(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 type = 1;
      case 1: {
        message.type = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image icon = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Text text = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.text = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional Image textIcon = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.textIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 stayTime = 5;
      case 5: {
        message.stayTime = readVarint32(bb);
        break;
      }
      // optional Image badge = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.badge = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 centerAnimAssetId = 7;
      case 7: {
        message.centerAnimAssetId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string dressId = 9;
      case 9: {
        message.dressId = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function decodeFansclubMessage(binary) {
  return _decodeFansclubMessage(wrapByteBuffer(binary));
}
function _decodeFansclubMessage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Common commonInfo = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.commonInfo = _decodeCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 type = 2;
      case 2: {
        message.type = readVarint32(bb);
        break;
      }
      // optional string content = 3;
      case 3: {
        message.content = readString(bb, readVarint32(bb));
        break;
      }
      // optional User user = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional FansclubMessage_UpgradePrivilege upgradePrivilege = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.upgradePrivilege = _decodeFansclubMessage_UpgradePrivilege(bb);
        bb.limit = limit;
        break;
      }
      // optional PublicAreaCommon publicAreaCommon = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaCommon = _decodePublicAreaCommon(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 leftDiamond = 7;
      case 7: {
        message.leftDiamond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeFansclubMessage_UpgradePrivilege(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string content = 1;
      case 1: {
        message.content = readString(bb, readVarint32(bb));
        break;
      }
      // optional string description = 2;
      case 2: {
        message.description = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 buttonType = 3;
      case 3: {
        message.buttonType = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeCommon(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string method = 1;
      case 1: {
        message.method = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 msgId = 2;
      case 2: {
        message.msgId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 roomId = 3;
      case 3: {
        message.roomId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 createTime = 4;
      case 4: {
        message.createTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 monitor = 5;
      case 5: {
        message.monitor = readVarint32(bb);
        break;
      }
      // optional bool isShowMsg = 6;
      case 6: {
        message.isShowMsg = !!readByte(bb);
        break;
      }
      // optional string describe = 7;
      case 7: {
        message.describe = readString(bb, readVarint32(bb));
        break;
      }
      // optional Text displayText = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.displayText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 foldType = 9;
      case 9: {
        message.foldType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 anchorFoldType = 10;
      case 10: {
        message.anchorFoldType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 priorityScore = 11;
      case 11: {
        message.priorityScore = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string logId = 12;
      case 12: {
        message.logId = readString(bb, readVarint32(bb));
        break;
      }
      // optional string msgProcessFilterK = 13;
      case 13: {
        message.msgProcessFilterK = readString(bb, readVarint32(bb));
        break;
      }
      // optional string msgProcessFilterV = 14;
      case 14: {
        message.msgProcessFilterV = readString(bb, readVarint32(bb));
        break;
      }
      // optional User user = 15;
      case 15: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional Room room = 16;
      case 16: {
        let limit = pushTemporaryLength(bb);
        message.room = _decodeRoom(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 anchorFoldTypeV2 = 17;
      case 17: {
        message.anchorFoldTypeV2 = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 processAtSeiTimeMs = 18;
      case 18: {
        message.processAtSeiTimeMs = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 randomDispatchMs = 19;
      case 19: {
        message.randomDispatchMs = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool isDispatch = 20;
      case 20: {
        message.isDispatch = !!readByte(bb);
        break;
      }
      // optional int64 channelId = 21;
      case 21: {
        message.channelId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 diffSei2absSecond = 22;
      case 22: {
        message.diffSei2absSecond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 anchorFoldDuration = 23;
      case 23: {
        message.anchorFoldDuration = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 appId = 24;
      case 24: {
        message.appId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeDoubleLikeDetail(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional bool doubleFlag = 1;
      case 1: {
        message.doubleFlag = !!readByte(bb);
        break;
      }
      // optional int32 seqId = 2;
      case 2: {
        message.seqId = readVarint32(bb);
        break;
      }
      // optional int32 renewalsNum = 3;
      case 3: {
        message.renewalsNum = readVarint32(bb);
        break;
      }
      // optional int32 triggersNum = 4;
      case 4: {
        message.triggersNum = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeDisplayControlInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional bool showText = 1;
      case 1: {
        message.showText = !!readByte(bb);
        break;
      }
      // optional bool showIcons = 2;
      case 2: {
        message.showIcons = !!readByte(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeLandscapeAreaCommon(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional bool showHead = 1;
      case 1: {
        message.showHead = !!readByte(bb);
        break;
      }
      // optional bool showNickname = 2;
      case 2: {
        message.showNickname = !!readByte(bb);
        break;
      }
      // optional bool showFontColor = 3;
      case 3: {
        message.showFontColor = !!readByte(bb);
        break;
      }
      // optional string colorValue = 4;
      case 4: {
        message.colorValue = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 commentTypeTags = 5;
      case 5: {
        message.commentTypeTags = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodePicoDisplayInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 comboSumCount = 1;
      case 1: {
        message.comboSumCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string emoji = 2;
      case 2: {
        message.emoji = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image emojiIcon = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.emojiIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string emojiText = 4;
      case 4: {
        message.emojiText = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeRoomHotInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int32 localHotStrategy = 1;
      case 1: {
        message.localHotStrategy = readVarint32(bb);
        break;
      }
      // optional int32 publicAreaLevel = 2;
      case 2: {
        message.publicAreaLevel = readVarint32(bb);
        break;
      }
      // optional int32 giftLevel = 3;
      case 3: {
        message.giftLevel = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeText(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string key = 1;
      case 1: {
        message.key = readString(bb, readVarint32(bb));
        break;
      }
      // optional string defaultPattern = 2;
      case 2: {
        message.defaultPattern = readString(bb, readVarint32(bb));
        break;
      }
      // optional TextFormat defaultFormat = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.defaultFormat = _decodeTextFormat(bb);
        bb.limit = limit;
        break;
      }
      // repeated TextPiece pieces = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        let values = message.pieces || (message.pieces = []);
        values.push(_decodeTextPiece(bb));
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeRoom(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 id = 1;
      case 1: {
        message.id = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string idStr = 2;
      case 2: {
        message.idStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 status = 3;
      case 3: {
        message.status = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 ownerUserId = 4;
      case 4: {
        message.ownerUserId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string title = 5;
      case 5: {
        message.title = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 userCount = 6;
      case 6: {
        message.userCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 createTime = 7;
      case 7: {
        message.createTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 linkmicLayout = 8;
      case 8: {
        message.linkmicLayout = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 finishTime = 9;
      case 9: {
        message.finishTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional RoomExtra extra = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.extra = _decodeRoomExtra(bb);
        bb.limit = limit;
        break;
      }
      // optional string dynamicCoverUri = 11;
      case 11: {
        message.dynamicCoverUri = readString(bb, readVarint32(bb));
        break;
      }
      // optional map<int64, string> dynamicCoverDict = 12;
      case 12: {
        let values = message.dynamicCoverDict || (message.dynamicCoverDict = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readVarint64(
                bb,
                /* unsigned */
                false
              );
              break;
            }
            case 2: {
              value = readString(bb, readVarint32(bb));
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: dynamicCoverDict");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      // optional int64 lastPingTime = 13;
      case 13: {
        message.lastPingTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 liveId = 14;
      case 14: {
        message.liveId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 streamProvider = 15;
      case 15: {
        message.streamProvider = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 osType = 16;
      case 16: {
        message.osType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 clientVersion = 17;
      case 17: {
        message.clientVersion = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool withLinkmic = 18;
      case 18: {
        message.withLinkmic = !!readByte(bb);
        break;
      }
      // optional bool enableRoomPerspective = 19;
      case 19: {
        message.enableRoomPerspective = !!readByte(bb);
        break;
      }
      // optional Image cover = 20;
      case 20: {
        let limit = pushTemporaryLength(bb);
        message.cover = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image dynamicCover = 21;
      case 21: {
        let limit = pushTemporaryLength(bb);
        message.dynamicCover = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image dynamicCoverLow = 22;
      case 22: {
        let limit = pushTemporaryLength(bb);
        message.dynamicCoverLow = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string shareUrl = 23;
      case 23: {
        message.shareUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional string anchorShareText = 24;
      case 24: {
        message.anchorShareText = readString(bb, readVarint32(bb));
        break;
      }
      // optional string userShareText = 25;
      case 25: {
        message.userShareText = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 streamId = 26;
      case 26: {
        message.streamId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string streamIdStr = 27;
      case 27: {
        message.streamIdStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional StreamUrl streamUrl = 28;
      case 28: {
        let limit = pushTemporaryLength(bb);
        message.streamUrl = _decodeStreamUrl(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 mosaicStatus = 29;
      case 29: {
        message.mosaicStatus = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string mosaicTip = 30;
      case 30: {
        message.mosaicTip = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 cellStyle = 31;
      case 31: {
        message.cellStyle = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional LinkMic linkMic = 32;
      case 32: {
        let limit = pushTemporaryLength(bb);
        message.linkMic = _decodeLinkMic(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 luckymoneyNum = 33;
      case 33: {
        message.luckymoneyNum = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // repeated Decoration decoList = 34;
      case 34: {
        let limit = pushTemporaryLength(bb);
        let values = message.decoList || (message.decoList = []);
        values.push(_decodeDecoration(bb));
        bb.limit = limit;
        break;
      }
      // repeated TopFan topFans = 35;
      case 35: {
        let limit = pushTemporaryLength(bb);
        let values = message.topFans || (message.topFans = []);
        values.push(_decodeTopFan(bb));
        bb.limit = limit;
        break;
      }
      // optional RoomStats stats = 36;
      case 36: {
        let limit = pushTemporaryLength(bb);
        message.stats = _decodeRoomStats(bb);
        bb.limit = limit;
        break;
      }
      // optional string sunDailyIconContent = 37;
      case 37: {
        message.sunDailyIconContent = readString(bb, readVarint32(bb));
        break;
      }
      // optional string distance = 38;
      case 38: {
        message.distance = readString(bb, readVarint32(bb));
        break;
      }
      // optional string distanceCity = 39;
      case 39: {
        message.distanceCity = readString(bb, readVarint32(bb));
        break;
      }
      // optional string location = 40;
      case 40: {
        message.location = readString(bb, readVarint32(bb));
        break;
      }
      // optional string realDistance = 41;
      case 41: {
        message.realDistance = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image feedRoomLabel = 42;
      case 42: {
        let limit = pushTemporaryLength(bb);
        message.feedRoomLabel = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string commonLabelList = 43;
      case 43: {
        message.commonLabelList = readString(bb, readVarint32(bb));
        break;
      }
      // optional RoomUserAttr livingRoomAttrs = 44;
      case 44: {
        let limit = pushTemporaryLength(bb);
        message.livingRoomAttrs = _decodeRoomUserAttr(bb);
        bb.limit = limit;
        break;
      }
      // repeated int64 adminUserIds = 45;
      case 45: {
        let values = message.adminUserIds || (message.adminUserIds = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional User owner = 46;
      case 46: {
        let limit = pushTemporaryLength(bb);
        message.owner = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional string privateInfo = 47;
      case 47: {
        message.privateInfo = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeRoomExtra(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeRoomStats(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 id = 1;
      case 1: {
        message.id = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string idStr = 2;
      case 2: {
        message.idStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 fanTicket = 3;
      case 3: {
        message.fanTicket = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 money = 4;
      case 4: {
        message.money = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 totalUser = 5;
      case 5: {
        message.totalUser = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 giftUvCount = 6;
      case 6: {
        message.giftUvCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 followCount = 7;
      case 7: {
        message.followCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional RoomStats_UserCountComposition userCountComposition = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.userCountComposition = _decodeRoomStats_UserCountComposition(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 watermelon = 9;
      case 9: {
        message.watermelon = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 diggCount = 10;
      case 10: {
        message.diggCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 enterCount = 11;
      case 11: {
        message.enterCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string douPlusPromotion = 12;
      case 12: {
        message.douPlusPromotion = readString(bb, readVarint32(bb));
        break;
      }
      // optional string totalUserDesp = 13;
      case 13: {
        message.totalUserDesp = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 likeCount = 14;
      case 14: {
        message.likeCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string totalUserStr = 15;
      case 15: {
        message.totalUserStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional string userCountStr = 16;
      case 16: {
        message.userCountStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 commentCount = 17;
      case 17: {
        message.commentCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 welfareDonationAmount = 18;
      case 18: {
        message.welfareDonationAmount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string upRightStatsStr = 19;
      case 19: {
        message.upRightStatsStr = readString(bb, readVarint32(bb));
        break;
      }
      // optional string upRightStatsStrComplete = 20;
      case 20: {
        message.upRightStatsStrComplete = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeRoomStats_UserCountComposition(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeRoomUserAttr(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeStreamUrl(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeLinkMic(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeDecoration(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTopFan(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 id = 1;
      case 1: {
        message.id = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 shortId = 2;
      case 2: {
        message.shortId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string nickname = 3;
      case 3: {
        message.nickname = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 gender = 4;
      case 4: {
        message.gender = readVarint32(bb);
        break;
      }
      // optional string signature = 5;
      case 5: {
        message.signature = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 level = 6;
      case 6: {
        message.level = readVarint32(bb);
        break;
      }
      // optional int64 birthday = 7;
      case 7: {
        message.birthday = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string telephone = 8;
      case 8: {
        message.telephone = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image avatarThumb = 9;
      case 9: {
        let limit = pushTemporaryLength(bb);
        message.avatarThumb = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image avatarMedium = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.avatarMedium = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image avatarLarge = 11;
      case 11: {
        let limit = pushTemporaryLength(bb);
        message.avatarLarge = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional bool verified = 12;
      case 12: {
        message.verified = !!readByte(bb);
        break;
      }
      // optional int32 experience = 13;
      case 13: {
        message.experience = readVarint32(bb);
        break;
      }
      // optional string city = 14;
      case 14: {
        message.city = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 status = 15;
      case 15: {
        message.status = readVarint32(bb);
        break;
      }
      // optional int64 createTime = 16;
      case 16: {
        message.createTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 modifyTime = 17;
      case 17: {
        message.modifyTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 secret = 18;
      case 18: {
        message.secret = readVarint32(bb);
        break;
      }
      // optional string shareQrcodeUri = 19;
      case 19: {
        message.shareQrcodeUri = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 incomeSharePercent = 20;
      case 20: {
        message.incomeSharePercent = readVarint32(bb);
        break;
      }
      // repeated Image badgeImageList = 21;
      case 21: {
        let limit = pushTemporaryLength(bb);
        (message.badgeImageList ??= []).push(_decodeImage(bb));
        bb.limit = limit;
        break;
      }
      // optional User_FollowInfo followInfo = 22;
      case 22: {
        let limit = pushTemporaryLength(bb);
        message.followInfo = _decodeUser_FollowInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_PayGrade payGrade = 23;
      case 23: {
        let limit = pushTemporaryLength(bb);
        message.payGrade = _decodeUser_PayGrade(bb);
        bb.limit = limit;
        break;
      }
      // optional User_FansClub fansClub = 24;
      case 24: {
        let limit = pushTemporaryLength(bb);
        message.fansClub = _decodeUser_FansClub(bb);
        bb.limit = limit;
        break;
      }
      // optional User_Border border = 25;
      case 25: {
        let limit = pushTemporaryLength(bb);
        message.border = _decodeUser_Border(bb);
        bb.limit = limit;
        break;
      }
      // optional string specialId = 26;
      case 26: {
        message.specialId = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image avatarBorder = 27;
      case 27: {
        let limit = pushTemporaryLength(bb);
        message.avatarBorder = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image medal = 28;
      case 28: {
        let limit = pushTemporaryLength(bb);
        message.medal = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // repeated Image realTimeIcons = 29;
      case 29: {
        let limit = pushTemporaryLength(bb);
        let values = message.realTimeIcons || (message.realTimeIcons = []);
        values.push(_decodeImage(bb));
        bb.limit = limit;
        break;
      }
      // repeated Image newRealTimeIcons = 30;
      case 30: {
        let limit = pushTemporaryLength(bb);
        let values = message.newRealTimeIcons || (message.newRealTimeIcons = []);
        values.push(_decodeImage(bb));
        bb.limit = limit;
        break;
      }
      // optional int64 topVipNo = 31;
      case 31: {
        message.topVipNo = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User_UserAttr userAttr = 32;
      case 32: {
        let limit = pushTemporaryLength(bb);
        message.userAttr = _decodeUser_UserAttr(bb);
        bb.limit = limit;
        break;
      }
      // optional User_OwnRoom ownRoom = 33;
      case 33: {
        let limit = pushTemporaryLength(bb);
        message.ownRoom = _decodeUser_OwnRoom(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 payScore = 34;
      case 34: {
        message.payScore = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 ticketCount = 35;
      case 35: {
        message.ticketCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User_AnchorInfo anchorInfo = 36;
      case 36: {
        let limit = pushTemporaryLength(bb);
        message.anchorInfo = _decodeUser_AnchorInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 linkMicStats = 37;
      case 37: {
        message.linkMicStats = readVarint32(bb);
        break;
      }
      // optional string displayId = 38;
      case 38: {
        message.displayId = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool withCommercePermission = 39;
      case 39: {
        message.withCommercePermission = !!readByte(bb);
        break;
      }
      // optional bool withFusionShopEntry = 40;
      case 40: {
        message.withFusionShopEntry = !!readByte(bb);
        break;
      }
      // optional int64 totalRechargeDiamondCount = 41;
      case 41: {
        message.totalRechargeDiamondCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User_AnchorLevel webcastAnchorLevel = 42;
      case 42: {
        let limit = pushTemporaryLength(bb);
        message.webcastAnchorLevel = _decodeUser_AnchorLevel(bb);
        bb.limit = limit;
        break;
      }
      // optional string verifiedContent = 43;
      case 43: {
        message.verifiedContent = readString(bb, readVarint32(bb));
        break;
      }
      // optional User_AuthorStats authorStats = 44;
      case 44: {
        let limit = pushTemporaryLength(bb);
        message.authorStats = _decodeUser_AuthorStats(bb);
        bb.limit = limit;
        break;
      }
      // optional User topFans = 45;
      case 45: {
        let limit = pushTemporaryLength(bb);
        message.topFans = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional string secUid = 46;
      case 46: {
        message.secUid = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 userRole = 47;
      case 47: {
        message.userRole = readVarint32(bb);
        break;
      }
      // optional User_XiguaParams xiguaInfo = 48;
      case 48: {
        let limit = pushTemporaryLength(bb);
        message.xiguaInfo = _decodeUser_XiguaParams(bb);
        bb.limit = limit;
        break;
      }
      // optional User_ActivityInfo activityReward = 49;
      case 49: {
        let limit = pushTemporaryLength(bb);
        message.activityReward = _decodeUser_ActivityInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_NobleLevelInfo nobleInfo = 50;
      case 50: {
        let limit = pushTemporaryLength(bb);
        message.nobleInfo = _decodeUser_NobleLevelInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_BrotherhoodInfo brotherhoodInfo = 51;
      case 51: {
        let limit = pushTemporaryLength(bb);
        message.brotherhoodInfo = _decodeUser_BrotherhoodInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional Image personalCard = 52;
      case 52: {
        let limit = pushTemporaryLength(bb);
        message.personalCard = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional User_AuthenticationInfo authenticationInfo = 53;
      case 53: {
        let limit = pushTemporaryLength(bb);
        message.authenticationInfo = _decodeUser_AuthenticationInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 authorizationInfo = 54;
      case 54: {
        message.authorizationInfo = readVarint32(bb);
        break;
      }
      // optional int32 adversaryAuthorizationInfo = 55;
      case 55: {
        message.adversaryAuthorizationInfo = readVarint32(bb);
        break;
      }
      // optional User_PoiInfo poiInfo = 56;
      case 56: {
        let limit = pushTemporaryLength(bb);
        message.poiInfo = _decodeUser_PoiInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional Image mediaBadgeImageList = 57;
      case 57: {
        let limit = pushTemporaryLength(bb);
        message.mediaBadgeImageList = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 adversaryUserStatus = 58;
      case 58: {
        message.adversaryUserStatus = readVarint32(bb);
        break;
      }
      // optional UserVIPInfo userVipInfo = 59;
      case 59: {
        let limit = pushTemporaryLength(bb);
        message.userVipInfo = _decodeUserVIPInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 commerceWebcastConfigIds = 60;
      case 60: {
        message.commerceWebcastConfigIds = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // repeated Image badgeImageListV2 = 61;
      case 61: {
        let limit = pushTemporaryLength(bb);
        (message.badgeImageListV2 ??= []).push(_decodeImage(bb));
        bb.limit = limit;
        break;
      }
      // optional IndustryCertification industryCertification = 62;
      case 62: {
        let limit = pushTemporaryLength(bb);
        message.industryCertification = _decodeIndustryCertification(bb);
        bb.limit = limit;
        break;
      }
      // optional string locationCity = 63;
      case 63: {
        message.locationCity = readString(bb, readVarint32(bb));
        break;
      }
      // optional User_FansGroupInfo fansGroupInfo = 64;
      case 64: {
        let limit = pushTemporaryLength(bb);
        message.fansGroupInfo = _decodeUser_FansGroupInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional string remarkName = 65;
      case 65: {
        message.remarkName = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 mysteryMan = 66;
      case 66: {
        message.mysteryMan = readVarint32(bb);
        break;
      }
      // optional string webRid = 67;
      case 67: {
        message.webRid = readString(bb, readVarint32(bb));
        break;
      }
      // optional string desensitizedNickname = 68;
      case 68: {
        message.desensitizedNickname = readString(bb, readVarint32(bb));
        break;
      }
      // optional User_JAccreditInfo jAccreditInfo = 69;
      case 69: {
        let limit = pushTemporaryLength(bb);
        message.jAccreditInfo = _decodeUser_JAccreditInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_Subscribe subscribe = 70;
      case 70: {
        let limit = pushTemporaryLength(bb);
        message.subscribe = _decodeUser_Subscribe(bb);
        bb.limit = limit;
        break;
      }
      // optional bool isAnonymous = 71;
      case 71: {
        message.isAnonymous = !!readByte(bb);
        break;
      }
      // optional int32 consumeDiamondLevel = 72;
      case 72: {
        message.consumeDiamondLevel = readVarint32(bb);
        break;
      }
      // optional string webcastUid = 73;
      case 73: {
        message.webcastUid = readString(bb, readVarint32(bb));
        break;
      }
      // optional User_ProfileStyleParams profileStyleParams = 74;
      case 74: {
        let limit = pushTemporaryLength(bb);
        message.profileStyleParams = _decodeUser_ProfileStyleParams(bb);
        bb.limit = limit;
        break;
      }
      // optional User_UserDressInfo userDressInfo = 75;
      case 75: {
        let limit = pushTemporaryLength(bb);
        message.userDressInfo = _decodeUser_UserDressInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_BizRelation bizRelation = 76;
      case 76: {
        let limit = pushTemporaryLength(bb);
        message.bizRelation = _decodeUser_BizRelation(bb);
        bb.limit = limit;
        break;
      }
      // optional MemberEntranceInfo memberEntranceInfo = 77;
      case 77: {
        let limit = pushTemporaryLength(bb);
        message.memberEntranceInfo = _decodeMemberEntranceInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_PublicAreaBadgeInfo publicAreaBadgeInfo = 78;
      case 78: {
        let limit = pushTemporaryLength(bb);
        message.publicAreaBadgeInfo = _decodeUser_PublicAreaBadgeInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_ExtraInfo extraInfo = 79;
      case 79: {
        let limit = pushTemporaryLength(bb);
        message.extraInfo = _decodeUser_ExtraInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional User_UserSettingInfo userSettingInfo = 80;
      case 80: {
        let limit = pushTemporaryLength(bb);
        message.userSettingInfo = _decodeUser_UserSettingInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 publicAreaOperFreq = 81;
      case 81: {
        message.publicAreaOperFreq = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User_UserPermissionGrant userPermissionGrantInfo = 82;
      case 82: {
        let limit = pushTemporaryLength(bb);
        message.userPermissionGrantInfo = _decodeUser_UserPermissionGrant(bb);
        bb.limit = limit;
        break;
      }
      // optional bool userCanceled = 83;
      case 83: {
        message.userCanceled = !!readByte(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_UserAttr(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional bool isMuted = 1;
      case 1: {
        message.isMuted = !!readByte(bb);
        break;
      }
      // optional bool isAdmin = 2;
      case 2: {
        message.isAdmin = !!readByte(bb);
        break;
      }
      // optional bool isSuperAdmin = 3;
      case 3: {
        message.isSuperAdmin = !!readByte(bb);
        break;
      }
      // repeated int32 adminPrivileges = 4;
      case 4: {
        let values = message.adminPrivileges || (message.adminPrivileges = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint32(bb));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint32(bb));
        }
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_OwnRoom(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // repeated int64 roomIds = 1;
      case 1: {
        let values = message.roomIds || (message.roomIds = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // repeated string roomIdsStr = 2;
      case 2: {
        let values = message.roomIdsStr || (message.roomIdsStr = []);
        values.push(readString(bb, readVarint32(bb)));
        break;
      }
      // repeated int32 roomIdsDisplay = 3;
      case 3: {
        let values = message.roomIdsDisplay || (message.roomIdsDisplay = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint32(bb));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint32(bb));
        }
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_AnchorInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 level = 1;
      case 1: {
        message.level = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_FollowInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 followingCount = 1;
      case 1: {
        message.followingCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 followerCount = 2;
      case 2: {
        message.followerCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 followStatus = 3;
      case 3: {
        message.followStatus = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 pushStatus = 4;
      case 4: {
        message.pushStatus = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string remarkName = 5;
      case 5: {
        message.remarkName = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_FansClub(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional User_FansClub_FansClubData data = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.data = _decodeUser_FansClub_FansClubData(bb);
        bb.limit = limit;
        break;
      }
      // optional map<int32, User_FansClub_FansClubData> preferData = 2;
      case 2: {
        let values = message.preferData || (message.preferData = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readVarint32(bb);
              break;
            }
            case 2: {
              let valueLimit = pushTemporaryLength(bb);
              value = _decodeUser_FansClub_FansClubData(bb);
              bb.limit = valueLimit;
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: preferData");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_FansClub_FansClubData(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string clubName = 1;
      case 1: {
        message.clubName = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 level = 2;
      case 2: {
        message.level = readVarint32(bb);
        break;
      }
      // optional int32 userFansClubStatus = 3;
      case 3: {
        message.userFansClubStatus = readVarint32(bb);
        break;
      }
      // optional User_FansClub_FansClubData_UserBadge badge = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.badge = _decodeUser_FansClub_FansClubData_UserBadge(bb);
        bb.limit = limit;
        break;
      }
      // repeated int64 availableGiftIds = 5;
      case 5: {
        let values = message.availableGiftIds || (message.availableGiftIds = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional int64 anchorId = 6;
      case 6: {
        message.anchorId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_FansClub_FansClubData_UserBadge(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional map<int32, Image> icons = 1;
      case 1: {
        let values = message.icons || (message.icons = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readVarint32(bb);
              break;
            }
            case 2: {
              let valueLimit = pushTemporaryLength(bb);
              value = _decodeImage(bb);
              bb.limit = valueLimit;
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: icons");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      // optional string title = 2;
      case 2: {
        message.title = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_Border(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image icon = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 level = 2;
      case 2: {
        message.level = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image thumbIcon = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.thumbIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string dressId = 4;
      case 4: {
        message.dressId = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_GradeBuffInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 buffLevel = 1;
      case 1: {
        message.buffLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 status = 2;
      case 2: {
        message.status = readVarint32(bb);
        break;
      }
      // optional int64 endTime = 3;
      case 3: {
        message.endTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional map<int64, int64> statsInfo = 4;
      case 4: {
        let values = message.statsInfo || (message.statsInfo = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readVarint64(
                bb,
                /* unsigned */
                false
              );
              break;
            }
            case 2: {
              value = readVarint64(
                bb,
                /* unsigned */
                false
              );
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: statsInfo");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      // optional Image buffBadge = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.buffBadge = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_PayGrade(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 totalDiamondCount = 1;
      case 1: {
        message.totalDiamondCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image diamondIcon = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.diamondIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string name = 3;
      case 3: {
        message.name = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image icon = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string nextName = 5;
      case 5: {
        message.nextName = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 level = 6;
      case 6: {
        message.level = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image nextIcon = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.nextIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 nextDiamond = 8;
      case 8: {
        message.nextDiamond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 nowDiamond = 9;
      case 9: {
        message.nowDiamond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 thisGradeMinDiamond = 10;
      case 10: {
        message.thisGradeMinDiamond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 thisGradeMaxDiamond = 11;
      case 11: {
        message.thisGradeMaxDiamond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 payDiamondBak = 12;
      case 12: {
        message.payDiamondBak = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string gradeDescribe = 13;
      case 13: {
        message.gradeDescribe = readString(bb, readVarint32(bb));
        break;
      }
      // repeated User_PayGrade_GradeIcon gradeIconList = 14;
      case 14: {
        let limit = pushTemporaryLength(bb);
        let values = message.gradeIconList || (message.gradeIconList = []);
        values.push(_decodeUser_PayGrade_GradeIcon(bb));
        bb.limit = limit;
        break;
      }
      // optional int64 screenChatType = 15;
      case 15: {
        message.screenChatType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image imIcon = 16;
      case 16: {
        let limit = pushTemporaryLength(bb);
        message.imIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image imIconWithLevel = 17;
      case 17: {
        let limit = pushTemporaryLength(bb);
        message.imIconWithLevel = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image liveIcon = 18;
      case 18: {
        let limit = pushTemporaryLength(bb);
        message.liveIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image newImIconWithLevel = 19;
      case 19: {
        let limit = pushTemporaryLength(bb);
        message.newImIconWithLevel = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image newLiveIcon = 20;
      case 20: {
        let limit = pushTemporaryLength(bb);
        message.newLiveIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 upgradeNeedConsume = 21;
      case 21: {
        message.upgradeNeedConsume = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string nextPrivileges = 22;
      case 22: {
        message.nextPrivileges = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image background = 23;
      case 23: {
        let limit = pushTemporaryLength(bb);
        message.background = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image backgroundBack = 24;
      case 24: {
        let limit = pushTemporaryLength(bb);
        message.backgroundBack = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 score = 25;
      case 25: {
        message.score = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional User_GradeBuffInfo buffInfo = 26;
      case 26: {
        let limit = pushTemporaryLength(bb);
        message.buffInfo = _decodeUser_GradeBuffInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional string gradeBanner = 1001;
      case 1001: {
        message.gradeBanner = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image profileDialogBg = 1002;
      case 1002: {
        let limit = pushTemporaryLength(bb);
        message.profileDialogBg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image profileDialogBgBack = 1003;
      case 1003: {
        let limit = pushTemporaryLength(bb);
        message.profileDialogBgBack = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_PayGrade_GradeIcon(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image icon = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 iconDiamond = 2;
      case 2: {
        message.iconDiamond = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 level = 3;
      case 3: {
        message.level = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string levelStr = 4;
      case 4: {
        message.levelStr = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_AnchorLevel(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 level = 1;
      case 1: {
        message.level = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 experience = 2;
      case 2: {
        message.experience = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 lowestExperienceThisLevel = 3;
      case 3: {
        message.lowestExperienceThisLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 highestExperienceThisLevel = 4;
      case 4: {
        message.highestExperienceThisLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 taskStartExperience = 5;
      case 5: {
        message.taskStartExperience = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 taskStartTime = 6;
      case 6: {
        message.taskStartTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 taskDecreaseExperience = 7;
      case 7: {
        message.taskDecreaseExperience = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 taskTargetExperience = 8;
      case 8: {
        message.taskTargetExperience = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 taskEndTime = 9;
      case 9: {
        message.taskEndTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image profileDialogBg = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.profileDialogBg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image profileDialogBgBack = 11;
      case 11: {
        let limit = pushTemporaryLength(bb);
        message.profileDialogBgBack = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image stageLevel = 12;
      case 12: {
        let limit = pushTemporaryLength(bb);
        message.stageLevel = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image smallIcon = 13;
      case 13: {
        let limit = pushTemporaryLength(bb);
        message.smallIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_AuthorStats(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 videoTotalCount = 1;
      case 1: {
        message.videoTotalCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 videoTotalPlayCount = 2;
      case 2: {
        message.videoTotalPlayCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 videoTotalShareCount = 3;
      case 3: {
        message.videoTotalShareCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 videoTotalSeriesCount = 4;
      case 4: {
        message.videoTotalSeriesCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 varietyShowPlayCount = 5;
      case 5: {
        message.varietyShowPlayCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 videoTotalFavoriteCount = 6;
      case 6: {
        message.videoTotalFavoriteCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_XiguaParams(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_ActivityInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_NobleLevelInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image nobleBackground = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.nobleBackground = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 nobleLevel = 2;
      case 2: {
        message.nobleLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image nobleIcon = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.nobleIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string nobleName = 4;
      case 4: {
        message.nobleName = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 expireTime = 5;
      case 5: {
        message.expireTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image nobleBigIcon = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.nobleBigIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image nobleIconWithBack = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.nobleIconWithBack = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image nobleBoarder = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.nobleBoarder = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string nobleBackgroundColor = 9;
      case 9: {
        message.nobleBackgroundColor = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_BrotherhoodInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_AuthenticationInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_PoiInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_FansGroupInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_JAccreditInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_Subscribe(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_ProfileStyleParams(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_UserDressInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_BizRelation(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_PublicAreaBadgeInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_ExtraInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_UserSettingInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUser_UserPermissionGrant(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextFormat(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string color = 1;
      case 1: {
        message.color = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool bold = 2;
      case 2: {
        message.bold = !!readByte(bb);
        break;
      }
      // optional bool italic = 3;
      case 3: {
        message.italic = !!readByte(bb);
        break;
      }
      // optional int32 weight = 4;
      case 4: {
        message.weight = readVarint32(bb);
        break;
      }
      // optional int32 italicAngle = 5;
      case 5: {
        message.italicAngle = readVarint32(bb);
        break;
      }
      // optional int32 fontSize = 6;
      case 6: {
        message.fontSize = readVarint32(bb);
        break;
      }
      // optional bool userHeightLightColor = 7;
      case 7: {
        message.userHeightLightColor = !!readByte(bb);
        break;
      }
      // optional bool useRemoteClor = 8;
      case 8: {
        message.useRemoteClor = !!readByte(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextPiece(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int32 type = 1;
      case 1: {
        message.type = readVarint32(bb);
        break;
      }
      // optional TextFormat format = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.format = _decodeTextFormat(bb);
        bb.limit = limit;
        break;
      }
      // optional string valueRef = 3;
      case 3: {
        message.valueRef = readString(bb, readVarint32(bb));
        break;
      }
      // optional string stringValue = 11;
      case 11: {
        message.stringValue = readString(bb, readVarint32(bb));
        break;
      }
      // optional TextPieceUser userValue = 21;
      case 21: {
        let limit = pushTemporaryLength(bb);
        message.userValue = _decodeTextPieceUser(bb);
        bb.limit = limit;
        break;
      }
      // optional TextPieceGift giftValue = 22;
      case 22: {
        let limit = pushTemporaryLength(bb);
        message.giftValue = _decodeTextPieceGift(bb);
        bb.limit = limit;
        break;
      }
      // optional TextPieceHeart heartValue = 23;
      case 23: {
        let limit = pushTemporaryLength(bb);
        message.heartValue = _decodeTextPieceHeart(bb);
        bb.limit = limit;
        break;
      }
      // optional TextPiecePatternRef patternRefValue = 24;
      case 24: {
        let limit = pushTemporaryLength(bb);
        message.patternRefValue = _decodeTextPiecePatternRef(bb);
        bb.limit = limit;
        break;
      }
      // optional TextPieceImage imageValue = 25;
      case 25: {
        let limit = pushTemporaryLength(bb);
        message.imageValue = _decodeTextPieceImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string schemaKey = 100;
      case 100: {
        message.schemaKey = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextPieceGift(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 giftId = 1;
      case 1: {
        message.giftId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional PatternRef nameRef = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.nameRef = _decodePatternRef(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextPieceHeart(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string color = 1;
      case 1: {
        message.color = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextPiecePatternRef(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string key = 1;
      case 1: {
        message.key = readString(bb, readVarint32(bb));
        break;
      }
      // optional string defaultPattern = 2;
      case 2: {
        message.defaultPattern = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextPieceImage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image image = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.image = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional float scalingRate = 2;
      case 2: {
        message.scalingRate = readFloat(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodePatternRef(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string key = 1;
      case 1: {
        message.key = readString(bb, readVarint32(bb));
        break;
      }
      // optional string defaultPattern = 2;
      case 2: {
        message.defaultPattern = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeImage(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // repeated string urlList = 1;
      case 1: {
        let values = message.urlList || (message.urlList = []);
        values.push(readString(bb, readVarint32(bb)));
        break;
      }
      // optional string uri = 2;
      case 2: {
        message.uri = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 height = 3;
      case 3: {
        message.height = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 width = 4;
      case 4: {
        message.width = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string avgColor = 5;
      case 5: {
        message.avgColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 imageType = 6;
      case 6: {
        message.imageType = readVarint32(bb);
        break;
      }
      // optional string openWebUrl = 7;
      case 7: {
        message.openWebUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image_Content content = 8;
      case 8: {
        let limit = pushTemporaryLength(bb);
        message.content = _decodeImage_Content(bb);
        bb.limit = limit;
        break;
      }
      // optional bool isAnimated = 9;
      case 9: {
        message.isAnimated = !!readByte(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeImage_Content(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string name = 1;
      case 1: {
        message.name = readString(bb, readVarint32(bb));
        break;
      }
      // optional string fontColor = 2;
      case 2: {
        message.fontColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 level = 3;
      case 3: {
        message.level = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string alternativeText = 4;
      case 4: {
        message.alternativeText = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeUserVIPInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeIndustryCertification(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeMemberEntranceInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeTextPieceUser(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional User user = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.user = _decodeUser(bb);
        bb.limit = limit;
        break;
      }
      // optional bool withColon = 2;
      case 2: {
        message.withColon = !!readByte(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodePublicAreaCommon(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image userLabel = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.userLabel = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 userConsumeInRoom = 2;
      case 2: {
        message.userConsumeInRoom = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 userSendGiftCntInRoom = 3;
      case 3: {
        message.userSendGiftCntInRoom = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 individualPriority = 4;
      case 4: {
        message.individualPriority = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 supportPin = 6;
      case 6: {
        message.supportPin = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional SuffixText suffixText = 7;
      case 7: {
        let limit = pushTemporaryLength(bb);
        message.suffixText = _decodeSuffixText(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 imAction = 8;
      case 8: {
        message.imAction = readVarint32(bb);
        break;
      }
      // optional int32 forbiddenProfile = 9;
      case 9: {
        message.forbiddenProfile = readVarint32(bb);
        break;
      }
      // optional ChatReplyRespInfo replyResp = 10;
      case 10: {
        let limit = pushTemporaryLength(bb);
        message.replyResp = _decodeChatReplyRespInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 isFeatured = 12;
      case 12: {
        message.isFeatured = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool needFilterDisplay = 13;
      case 13: {
        message.needFilterDisplay = !!readByte(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeAnchorGiftData(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image anchorDiyOriginImg = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.anchorDiyOriginImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeAssetEffectMixInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeBuffLockInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional bool locked = 1;
      case 1: {
        message.locked = !!readByte(bb);
        break;
      }
      // optional string toast = 2;
      case 2: {
        message.toast = readString(bb, readVarint32(bb));
        break;
      }
      // optional string schema = 3;
      case 3: {
        message.schema = readString(bb, readVarint32(bb));
        break;
      }
      // optional string cellText = 4;
      case 4: {
        message.cellText = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeChatReplyRespInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 replyMsgId = 1;
      case 1: {
        message.replyMsgId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 replyId = 2;
      case 2: {
        message.replyId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Text replyText = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.replyText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 replyUid = 4;
      case 4: {
        message.replyUid = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string replyWebcastUid = 5;
      case 5: {
        message.replyWebcastUid = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeExtraEffect(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 assetId = 1;
      case 1: {
        message.assetId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 displayForm = 2;
      case 2: {
        message.displayForm = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeEmojiInteractResource(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional SendInteractEmojiConfig fromImage = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.fromImage = _decodeSendInteractEmojiConfig(bb);
        bb.limit = limit;
        break;
      }
      // optional SendInteractEmojiConfig passImage = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.passImage = _decodeSendInteractEmojiConfig(bb);
        bb.limit = limit;
        break;
      }
      // optional SendInteractEmojiConfig toImage = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.toImage = _decodeSendInteractEmojiConfig(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftIMPriority(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // repeated int64 queueSizes = 1;
      case 1: {
        let values = message.queueSizes || (message.queueSizes = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional int64 selfQueuePriority = 2;
      case 2: {
        message.selfQueuePriority = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 priority = 3;
      case 3: {
        message.priority = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftTrayInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Text trayDisplayText = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.trayDisplayText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional Image trayBaseImg = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.trayBaseImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image trayHeadImg = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.trayHeadImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image trayRightImg = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.trayRightImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 trayLevel = 5;
      case 5: {
        message.trayLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image trayDynamicImg = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.trayDynamicImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftStruct(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image image = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.image = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string describe = 2;
      case 2: {
        message.describe = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool notify = 3;
      case 3: {
        message.notify = !!readByte(bb);
        break;
      }
      // optional int64 duration = 4;
      case 4: {
        message.duration = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 id = 5;
      case 5: {
        message.id = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional GiftStruct_GiftStructFansClubInfo fansclubInfo = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.fansclubInfo = _decodeGiftStruct_GiftStructFansClubInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional bool forLinkmic = 7;
      case 7: {
        message.forLinkmic = !!readByte(bb);
        break;
      }
      // optional bool doodle = 8;
      case 8: {
        message.doodle = !!readByte(bb);
        break;
      }
      // optional bool forFansclub = 9;
      case 9: {
        message.forFansclub = !!readByte(bb);
        break;
      }
      // optional bool combo = 10;
      case 10: {
        message.combo = !!readByte(bb);
        break;
      }
      // optional int32 type = 11;
      case 11: {
        message.type = readVarint32(bb);
        break;
      }
      // optional int32 diamondCount = 12;
      case 12: {
        message.diamondCount = readVarint32(bb);
        break;
      }
      // optional int32 isDisplayedOnPanel = 13;
      case 13: {
        message.isDisplayedOnPanel = readVarint32(bb);
        break;
      }
      // optional int64 primaryEffectId = 14;
      case 14: {
        message.primaryEffectId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image giftLabelIcon = 15;
      case 15: {
        let limit = pushTemporaryLength(bb);
        message.giftLabelIcon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string name = 16;
      case 16: {
        message.name = readString(bb, readVarint32(bb));
        break;
      }
      // optional string region = 17;
      case 17: {
        message.region = readString(bb, readVarint32(bb));
        break;
      }
      // optional string manual = 18;
      case 18: {
        message.manual = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool forCustom = 19;
      case 19: {
        message.forCustom = !!readByte(bb);
        break;
      }
      // optional map<string, int64> specialEffects = 20;
      case 20: {
        let values = message.specialEffects || (message.specialEffects = {});
        let outerLimit = pushTemporaryLength(bb);
        let key;
        let value;
        end_of_entry: while (!isAtEnd(bb)) {
          let tag2 = readVarint32(bb);
          switch (tag2 >>> 3) {
            case 0:
              break end_of_entry;
            case 1: {
              key = readString(bb, readVarint32(bb));
              break;
            }
            case 2: {
              value = readVarint64(
                bb,
                /* unsigned */
                false
              );
              break;
            }
            default:
              skipUnknownField(bb, tag2 & 7);
          }
        }
        if (key === void 0 || value === void 0) throw new Error("Invalid data for map: specialEffects");
        values[key] = value;
        bb.limit = outerLimit;
        break;
      }
      // optional Image icon = 21;
      case 21: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 actionType = 22;
      case 22: {
        message.actionType = readVarint32(bb);
        break;
      }
      // optional int32 watermelonSeeds = 23;
      case 23: {
        message.watermelonSeeds = readVarint32(bb);
        break;
      }
      // optional string goldEffect = 24;
      case 24: {
        message.goldEffect = readString(bb, readVarint32(bb));
        break;
      }
      // repeated LuckyMoneyGiftMeta subs = 25;
      case 25: {
        let limit = pushTemporaryLength(bb);
        let values = message.subs || (message.subs = []);
        values.push(_decodeLuckyMoneyGiftMeta(bb));
        bb.limit = limit;
        break;
      }
      // optional int64 goldenBeans = 26;
      case 26: {
        message.goldenBeans = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 honorLevel = 27;
      case 27: {
        message.honorLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 itemType = 28;
      case 28: {
        message.itemType = readVarint32(bb);
        break;
      }
      // optional string schemeUrl = 29;
      case 29: {
        message.schemeUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional GiftPanelOperation giftOperation = 30;
      case 30: {
        let limit = pushTemporaryLength(bb);
        message.giftOperation = _decodeGiftPanelOperation(bb);
        bb.limit = limit;
        break;
      }
      // optional string eventName = 31;
      case 31: {
        message.eventName = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 nobleLevel = 32;
      case 32: {
        message.nobleLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string guideUrl = 33;
      case 33: {
        message.guideUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool punishMedicine = 34;
      case 34: {
        message.punishMedicine = !!readByte(bb);
        break;
      }
      // optional bool forPortal = 35;
      case 35: {
        message.forPortal = !!readByte(bb);
        break;
      }
      // optional string businessText = 36;
      case 36: {
        message.businessText = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool cnyGift = 37;
      case 37: {
        message.cnyGift = !!readByte(bb);
        break;
      }
      // optional int64 appId = 38;
      case 38: {
        message.appId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 vipLevel = 39;
      case 39: {
        message.vipLevel = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool isGray = 40;
      case 40: {
        message.isGray = !!readByte(bb);
        break;
      }
      // optional string graySchemeUrl = 41;
      case 41: {
        message.graySchemeUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 giftScene = 42;
      case 42: {
        message.giftScene = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional GiftBanner giftBanner = 43;
      case 43: {
        let limit = pushTemporaryLength(bb);
        message.giftBanner = _decodeGiftBanner(bb);
        bb.limit = limit;
        break;
      }
      // repeated string triggerWords = 44;
      case 44: {
        let values = message.triggerWords || (message.triggerWords = []);
        values.push(readString(bb, readVarint32(bb)));
        break;
      }
      // repeated GiftBuffInfo giftBuffInfos = 45;
      case 45: {
        let limit = pushTemporaryLength(bb);
        let values = message.giftBuffInfos || (message.giftBuffInfos = []);
        values.push(_decodeGiftBuffInfo(bb));
        bb.limit = limit;
        break;
      }
      // optional bool forFirstRecharge = 46;
      case 46: {
        message.forFirstRecharge = !!readByte(bb);
        break;
      }
      // optional Image dynamicImgForSelected = 47;
      case 47: {
        let limit = pushTemporaryLength(bb);
        message.dynamicImgForSelected = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 afterSendAction = 48;
      case 48: {
        message.afterSendAction = readVarint32(bb);
        break;
      }
      // optional int64 giftOfflineTime = 49;
      case 49: {
        message.giftOfflineTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string topBarText = 50;
      case 50: {
        message.topBarText = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image topRightAvatar = 51;
      case 51: {
        let limit = pushTemporaryLength(bb);
        message.topRightAvatar = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string bannerSchemeUrl = 52;
      case 52: {
        message.bannerSchemeUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool isLocked = 53;
      case 53: {
        message.isLocked = !!readByte(bb);
        break;
      }
      // optional int64 reqExtraType = 54;
      case 54: {
        message.reqExtraType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // repeated int64 assetIds = 55;
      case 55: {
        let values = message.assetIds || (message.assetIds = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional GiftPreviewInfo giftPreviewInfo = 56;
      case 56: {
        let limit = pushTemporaryLength(bb);
        message.giftPreviewInfo = _decodeGiftPreviewInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional GiftTip giftTip = 57;
      case 57: {
        let limit = pushTemporaryLength(bb);
        message.giftTip = _decodeGiftTip(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 needSweepLightCount = 58;
      case 58: {
        message.needSweepLightCount = readVarint32(bb);
        break;
      }
      // repeated GiftGroupInfo groupInfo = 59;
      case 59: {
        let limit = pushTemporaryLength(bb);
        let values = message.groupInfo || (message.groupInfo = []);
        values.push(_decodeGiftGroupInfo(bb));
        bb.limit = limit;
        break;
      }
      // optional Text bottomText = 60;
      case 60: {
        let limit = pushTemporaryLength(bb);
        message.bottomText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 mysteryShopStatus = 61;
      case 61: {
        message.mysteryShopStatus = readVarint32(bb);
        break;
      }
      // repeated int64 optionalAssetIds = 62;
      case 62: {
        let values = message.optionalAssetIds || (message.optionalAssetIds = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional bool disableWishList = 63;
      case 63: {
        message.disableWishList = !!readByte(bb);
        break;
      }
      // optional GiftStruct_GiftMsgBoard giftMsgBoard = 64;
      case 64: {
        let limit = pushTemporaryLength(bb);
        message.giftMsgBoard = _decodeGiftStruct_GiftMsgBoard(bb);
        bb.limit = limit;
        break;
      }
      // optional EmojiInteractResource emojiInteractResource = 65;
      case 65: {
        let limit = pushTemporaryLength(bb);
        message.emojiInteractResource = _decodeEmojiInteractResource(bb);
        bb.limit = limit;
        break;
      }
      // optional bool trayDynamicImgFlippable = 66;
      case 66: {
        message.trayDynamicImgFlippable = !!readByte(bb);
        break;
      }
      // optional int64 picoShowAction = 67;
      case 67: {
        message.picoShowAction = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 selectedDynamicEffect = 68;
      case 68: {
        message.selectedDynamicEffect = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional GiftTouchLabel giftTouchLabel = 69;
      case 69: {
        let limit = pushTemporaryLength(bb);
        message.giftTouchLabel = _decodeGiftTouchLabel(bb);
        bb.limit = limit;
        break;
      }
      // optional GiftUnselectedBottomInfo unselectedBottomInfo = 70;
      case 70: {
        let limit = pushTemporaryLength(bb);
        message.unselectedBottomInfo = _decodeGiftUnselectedBottomInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional GiftConfirmInfo giftConfirmInfo = 71;
      case 71: {
        let limit = pushTemporaryLength(bb);
        message.giftConfirmInfo = _decodeGiftConfirmInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 bizType = 72;
      case 72: {
        message.bizType = readVarint32(bb);
        break;
      }
      // optional GoodsBizItem bizItem = 73;
      case 73: {
        let limit = pushTemporaryLength(bb);
        message.bizItem = _decodeGoodsBizItem(bb);
        bb.limit = limit;
        break;
      }
      // optional Image webpImage = 74;
      case 74: {
        let limit = pushTemporaryLength(bb);
        message.webpImage = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int32 giftSource = 75;
      case 75: {
        message.giftSource = readVarint32(bb);
        break;
      }
      // repeated int64 requiredAssets = 76;
      case 76: {
        let values = message.requiredAssets || (message.requiredAssets = []);
        if ((tag & 7) === 2) {
          let outerLimit = pushTemporaryLength(bb);
          while (!isAtEnd(bb)) {
            values.push(readVarint64(
              bb,
              /* unsigned */
              false
            ));
          }
          bb.limit = outerLimit;
        } else {
          values.push(readVarint64(
            bb,
            /* unsigned */
            false
          ));
        }
        break;
      }
      // optional Image selectedLabel = 77;
      case 77: {
        let limit = pushTemporaryLength(bb);
        message.selectedLabel = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 sortScore = 78;
      case 78: {
        message.sortScore = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 topicId = 79;
      case 79: {
        message.topicId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string sortExtra = 80;
      case 80: {
        message.sortExtra = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftStruct_GiftStructFansClubInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int32 minLevel = 1;
      case 1: {
        message.minLevel = readVarint32(bb);
        break;
      }
      // optional int32 insertPos = 2;
      case 2: {
        message.insertPos = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftStruct_GiftMsgBoard(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional bool forMsgBoard = 1;
      case 1: {
        message.forMsgBoard = !!readByte(bb);
        break;
      }
      // optional string promptText = 2;
      case 2: {
        message.promptText = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftTouchLabel(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image icon = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string uniqueKey = 2;
      case 2: {
        message.uniqueKey = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftUnselectedBottomInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string text = 1;
      case 1: {
        message.text = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftConfirmInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string title = 1;
      case 1: {
        message.title = readString(bb, readVarint32(bb));
        break;
      }
      // optional string text = 2;
      case 2: {
        message.text = readString(bb, readVarint32(bb));
        break;
      }
      // optional string cancelButtonText = 3;
      case 3: {
        message.cancelButtonText = readString(bb, readVarint32(bb));
        break;
      }
      // optional string confirmButtonText = 4;
      case 4: {
        message.confirmButtonText = readString(bb, readVarint32(bb));
        break;
      }
      // optional int32 confirmType = 5;
      case 5: {
        message.confirmType = readVarint32(bb);
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftPreviewInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 lockStatus = 1;
      case 1: {
        message.lockStatus = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool clientBlockUseSchemeUrl = 2;
      case 2: {
        message.clientBlockUseSchemeUrl = !!readByte(bb);
        break;
      }
      // optional string blockSchemeUrl = 3;
      case 3: {
        message.blockSchemeUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool clientCheckLeftDiamond = 4;
      case 4: {
        message.clientCheckLeftDiamond = !!readByte(bb);
        break;
      }
      // optional string blockToast = 5;
      case 5: {
        message.blockToast = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftTip(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Text displayText = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.displayText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional string backgroundColor = 2;
      case 2: {
        message.backgroundColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image prefixImage = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.prefixImage = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 remainingDuration = 4;
      case 4: {
        message.remainingDuration = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Text remainingDurationSuffixText = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.remainingDurationSuffixText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 countdownDeadlineTime = 6;
      case 6: {
        message.countdownDeadlineTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftGroupInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int32 groupCount = 1;
      case 1: {
        message.groupCount = readVarint32(bb);
        break;
      }
      // optional string groupText = 2;
      case 2: {
        message.groupText = readString(bb, readVarint32(bb));
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftPanelOperation(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftBanner(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Text displayText = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.displayText = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      // optional string displayTextBgColor = 2;
      case 2: {
        message.displayTextBgColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image boxImg = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.boxImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image bgImg = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.bgImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string schemeUrl = 5;
      case 5: {
        message.schemeUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional bool animate = 6;
      case 6: {
        message.animate = !!readByte(bb);
        break;
      }
      // optional int64 boxId = 7;
      case 7: {
        message.boxId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 availableBoxCount = 8;
      case 8: {
        message.availableBoxCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGiftBuffInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string text = 1;
      case 1: {
        message.text = readString(bb, readVarint32(bb));
        break;
      }
      // optional string textColor = 2;
      case 2: {
        message.textColor = readString(bb, readVarint32(bb));
        break;
      }
      // optional Image bgImg = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.bgImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image sweepLightImg = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.sweepLightImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image buffGiftDescribeImg = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.buffGiftDescribeImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 buffGiftId = 6;
      case 6: {
        message.buffGiftId = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 buffLevel = 7;
      case 7: {
        message.buffLevel = readVarint32(bb);
        break;
      }
      // optional bool buffCanSend = 8;
      case 8: {
        message.buffCanSend = !!readByte(bb);
        break;
      }
      // optional int64 buffDiamondCount = 9;
      case 9: {
        message.buffDiamondCount = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional string lockToast = 10;
      case 10: {
        message.lockToast = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 defaultChoseAction = 11;
      case 11: {
        message.defaultChoseAction = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 startTime = 12;
      case 12: {
        message.startTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional BuffLockInfo buffLockInfo = 13;
      case 13: {
        let limit = pushTemporaryLength(bb);
        message.buffLockInfo = _decodeBuffLockInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional Image bgImgV2 = 14;
      case 14: {
        let limit = pushTemporaryLength(bb);
        message.bgImgV2 = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeGoodsBizItem(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeLuckyMoneyGiftMeta(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image image = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.image = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional string describe = 2;
      case 2: {
        message.describe = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 id = 3;
      case 3: {
        message.id = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int32 diamondCount = 4;
      case 4: {
        message.diamondCount = readVarint32(bb);
        break;
      }
      // optional Image icon = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.icon = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeSendTogether(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional string id = 1;
      case 1: {
        message.id = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 startTime = 2;
      case 2: {
        message.startTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 endTime = 3;
      case 3: {
        message.endTime = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeSeriesPlayGift(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional GiftStruct giftStruct = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.giftStruct = _decodeGiftStruct(bb);
        bb.limit = limit;
        break;
      }
      // optional SeriesTrayInfo seriesTrayInfo = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.seriesTrayInfo = _decodeSeriesTrayInfo(bb);
        bb.limit = limit;
        break;
      }
      // optional SendTogether sendTogether = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.sendTogether = _decodeSendTogether(bb);
        bb.limit = limit;
        break;
      }
      // optional string diyItemInfo = 4;
      case 4: {
        message.diyItemInfo = readString(bb, readVarint32(bb));
        break;
      }
      // optional AnchorGiftData anchorGift = 5;
      case 5: {
        let limit = pushTemporaryLength(bb);
        message.anchorGift = _decodeAnchorGiftData(bb);
        bb.limit = limit;
        break;
      }
      // optional AssetEffectMixInfo assetEffectMixInfo = 6;
      case 6: {
        let limit = pushTemporaryLength(bb);
        message.assetEffectMixInfo = _decodeAssetEffectMixInfo(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeSeriesTrayInfo(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 duration = 1;
      case 1: {
        message.duration = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image staticImg = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.staticImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional Image dynamicImg = 3;
      case 3: {
        let limit = pushTemporaryLength(bb);
        message.dynamicImg = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeSuffixText(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional int64 bizType = 1;
      case 1: {
        message.bizType = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Text text = 2;
      case 2: {
        let limit = pushTemporaryLength(bb);
        message.text = _decodeText(bb);
        bb.limit = limit;
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function _decodeSendInteractEmojiConfig(bb) {
  let message = {};
  end_of_message: while (!isAtEnd(bb)) {
    let tag = readVarint32(bb);
    switch (tag >>> 3) {
      case 0:
        break end_of_message;
      // optional Image interactEmoji = 1;
      case 1: {
        let limit = pushTemporaryLength(bb);
        message.interactEmoji = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 durationMs = 2;
      case 2: {
        message.durationMs = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 start = 3;
      case 3: {
        message.start = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional Image ownEmoji = 4;
      case 4: {
        let limit = pushTemporaryLength(bb);
        message.ownEmoji = _decodeImage(bb);
        bb.limit = limit;
        break;
      }
      // optional int64 ownEmojiDurationMs = 5;
      case 5: {
        message.ownEmojiDurationMs = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 offset = 6;
      case 6: {
        message.offset = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional int64 scaleUp = 7;
      case 7: {
        message.scaleUp = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      // optional bool reshape = 8;
      case 8: {
        message.reshape = !!readByte(bb);
        break;
      }
      // optional string soundUrl = 9;
      case 9: {
        message.soundUrl = readString(bb, readVarint32(bb));
        break;
      }
      // optional int64 reshapeStart = 10;
      case 10: {
        message.reshapeStart = readVarint64(
          bb,
          /* unsigned */
          false
        );
        break;
      }
      default:
        skipUnknownField(bb, tag & 7);
    }
  }
  return message;
}
function pushTemporaryLength(bb) {
  let length = readVarint32(bb);
  let limit = bb.limit;
  bb.limit = bb.offset + length;
  return limit;
}
function skipUnknownField(bb, type) {
  switch (type) {
    case 0:
      while (readByte(bb) & 128) {
      }
      break;
    case 2:
      skip(bb, readVarint32(bb));
      break;
    case 5:
      skip(bb, 4);
      break;
    case 1:
      skip(bb, 8);
      break;
    default:
      throw new Error("Unimplemented type: " + type);
  }
}
function stringToLong(value) {
  return Long.fromString(value);
}
function longToString(value) {
  return value.toString();
}
var f32 = new Float32Array(1);
var f32_u8 = new Uint8Array(f32.buffer);
var f64 = new Float64Array(1);
var f64_u8 = new Uint8Array(f64.buffer);
var bbStack = [];
function popByteBuffer() {
  const bb = bbStack.pop();
  if (!bb) return { bytes: new Uint8Array(64), offset: 0, limit: 0 };
  bb.offset = bb.limit = 0;
  return bb;
}
function pushByteBuffer(bb) {
  bbStack.push(bb);
}
function wrapByteBuffer(bytes) {
  return { bytes, offset: 0, limit: bytes.length };
}
function toUint8Array(bb) {
  let bytes = bb.bytes;
  let limit = bb.limit;
  return bytes.length === limit ? bytes : bytes.subarray(0, limit);
}
function skip(bb, offset) {
  if (bb.offset + offset > bb.limit) {
    throw new Error("Skip past limit");
  }
  bb.offset += offset;
}
function isAtEnd(bb) {
  return bb.offset >= bb.limit;
}
function grow(bb, count) {
  let bytes = bb.bytes;
  let offset = bb.offset;
  let limit = bb.limit;
  let finalOffset = offset + count;
  if (finalOffset > bytes.length) {
    let newBytes = new Uint8Array(finalOffset * 2);
    newBytes.set(bytes);
    bb.bytes = newBytes;
  }
  bb.offset = finalOffset;
  if (finalOffset > limit) {
    bb.limit = finalOffset;
  }
  return offset;
}
function advance(bb, count) {
  let offset = bb.offset;
  if (offset + count > bb.limit) {
    throw new Error("Read past limit");
  }
  bb.offset += count;
  return offset;
}
function readBytes(bb, count) {
  let offset = advance(bb, count);
  return bb.bytes.subarray(offset, offset + count);
}
function writeBytes(bb, buffer) {
  let offset = grow(bb, buffer.length);
  bb.bytes.set(buffer, offset);
}
function readString(bb, count) {
  let offset = advance(bb, count);
  let fromCharCode = String.fromCharCode;
  let bytes = bb.bytes;
  let invalid = "\uFFFD";
  let text = "";
  for (let i = 0; i < count; i++) {
    let c1 = bytes[i + offset], c2, c3, c4, c;
    if ((c1 & 128) === 0) {
      text += fromCharCode(c1);
    } else if ((c1 & 224) === 192) {
      if (i + 1 >= count) text += invalid;
      else {
        c2 = bytes[i + offset + 1];
        if ((c2 & 192) !== 128) text += invalid;
        else {
          c = (c1 & 31) << 6 | c2 & 63;
          if (c < 128) text += invalid;
          else {
            text += fromCharCode(c);
            i++;
          }
        }
      }
    } else if ((c1 & 240) == 224) {
      if (i + 2 >= count) text += invalid;
      else {
        c2 = bytes[i + offset + 1];
        c3 = bytes[i + offset + 2];
        if (((c2 | c3 << 8) & 49344) !== 32896) text += invalid;
        else {
          c = (c1 & 15) << 12 | (c2 & 63) << 6 | c3 & 63;
          if (c < 2048 || c >= 55296 && c <= 57343) text += invalid;
          else {
            text += fromCharCode(c);
            i += 2;
          }
        }
      }
    } else if ((c1 & 248) == 240) {
      if (i + 3 >= count) text += invalid;
      else {
        c2 = bytes[i + offset + 1];
        c3 = bytes[i + offset + 2];
        c4 = bytes[i + offset + 3];
        if (((c2 | c3 << 8 | c4 << 16) & 12632256) !== 8421504) text += invalid;
        else {
          c = (c1 & 7) << 18 | (c2 & 63) << 12 | (c3 & 63) << 6 | c4 & 63;
          if (c < 65536 || c > 1114111) text += invalid;
          else {
            c -= 65536;
            text += fromCharCode((c >> 10) + 55296, (c & 1023) + 56320);
            i += 3;
          }
        }
      }
    } else text += invalid;
  }
  return text;
}
function writeString(bb, text) {
  let n = text.length;
  let byteCount = 0;
  for (let i = 0; i < n; i++) {
    let c = text.charCodeAt(i);
    if (c >= 55296 && c <= 56319 && i + 1 < n) {
      c = (c << 10) + text.charCodeAt(++i) - 56613888;
    }
    byteCount += c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
  }
  writeVarint32(bb, byteCount);
  let offset = grow(bb, byteCount);
  let bytes = bb.bytes;
  for (let i = 0; i < n; i++) {
    let c = text.charCodeAt(i);
    if (c >= 55296 && c <= 56319 && i + 1 < n) {
      c = (c << 10) + text.charCodeAt(++i) - 56613888;
    }
    if (c < 128) {
      bytes[offset++] = c;
    } else {
      if (c < 2048) {
        bytes[offset++] = c >> 6 & 31 | 192;
      } else {
        if (c < 65536) {
          bytes[offset++] = c >> 12 & 15 | 224;
        } else {
          bytes[offset++] = c >> 18 & 7 | 240;
          bytes[offset++] = c >> 12 & 63 | 128;
        }
        bytes[offset++] = c >> 6 & 63 | 128;
      }
      bytes[offset++] = c & 63 | 128;
    }
  }
}
function writeByteBuffer(bb, buffer) {
  let offset = grow(bb, buffer.limit);
  let from = bb.bytes;
  let to = buffer.bytes;
  for (let i = 0, n = buffer.limit; i < n; i++) {
    from[i + offset] = to[i];
  }
}
function readByte(bb) {
  return bb.bytes[advance(bb, 1)];
}
function writeByte(bb, value) {
  let offset = grow(bb, 1);
  bb.bytes[offset] = value;
}
function readFloat(bb) {
  let offset = advance(bb, 4);
  let bytes = bb.bytes;
  f32_u8[0] = bytes[offset++];
  f32_u8[1] = bytes[offset++];
  f32_u8[2] = bytes[offset++];
  f32_u8[3] = bytes[offset++];
  return f32[0];
}
function readVarint32(bb) {
  let c = 0;
  let value = 0;
  let b;
  do {
    b = readByte(bb);
    if (c < 32) value |= (b & 127) << c;
    c += 7;
  } while (b & 128);
  return value;
}
function writeVarint32(bb, value) {
  value >>>= 0;
  while (value >= 128) {
    writeByte(bb, value & 127 | 128);
    value >>>= 7;
  }
  writeByte(bb, value);
}
function readVarint64(bb, unsigned) {
  let part0 = 0;
  let part1 = 0;
  let part2 = 0;
  let b;
  b = readByte(bb);
  part0 = b & 127;
  if (b & 128) {
    b = readByte(bb);
    part0 |= (b & 127) << 7;
    if (b & 128) {
      b = readByte(bb);
      part0 |= (b & 127) << 14;
      if (b & 128) {
        b = readByte(bb);
        part0 |= (b & 127) << 21;
        if (b & 128) {
          b = readByte(bb);
          part1 = b & 127;
          if (b & 128) {
            b = readByte(bb);
            part1 |= (b & 127) << 7;
            if (b & 128) {
              b = readByte(bb);
              part1 |= (b & 127) << 14;
              if (b & 128) {
                b = readByte(bb);
                part1 |= (b & 127) << 21;
                if (b & 128) {
                  b = readByte(bb);
                  part2 = b & 127;
                  if (b & 128) {
                    b = readByte(bb);
                    part2 |= (b & 127) << 7;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  const res = new Long(part0 | part1 << 28, part1 >>> 4 | part2 << 24, unsigned);
  return longToString(res);
}
function writeVarint64(bb, value) {
  if (typeof value === "string") value = stringToLong(value);
  let part0 = value.low >>> 0;
  let part1 = (value.low >>> 28 | value.high << 4) >>> 0;
  let part2 = value.high >>> 24;
  let size = part2 === 0 ? part1 === 0 ? part0 < 1 << 14 ? part0 < 1 << 7 ? 1 : 2 : part0 < 1 << 21 ? 3 : 4 : part1 < 1 << 14 ? part1 < 1 << 7 ? 5 : 6 : part1 < 1 << 21 ? 7 : 8 : part2 < 1 << 7 ? 9 : 10;
  let offset = grow(bb, size);
  let bytes = bb.bytes;
  switch (size) {
    case 10:
      bytes[offset + 9] = part2 >>> 7 & 1;
    case 9:
      bytes[offset + 8] = size !== 9 ? part2 | 128 : part2 & 127;
    case 8:
      bytes[offset + 7] = size !== 8 ? part1 >>> 21 | 128 : part1 >>> 21 & 127;
    case 7:
      bytes[offset + 6] = size !== 7 ? part1 >>> 14 | 128 : part1 >>> 14 & 127;
    case 6:
      bytes[offset + 5] = size !== 6 ? part1 >>> 7 | 128 : part1 >>> 7 & 127;
    case 5:
      bytes[offset + 4] = size !== 5 ? part1 | 128 : part1 & 127;
    case 4:
      bytes[offset + 3] = size !== 4 ? part0 >>> 21 | 128 : part0 >>> 21 & 127;
    case 3:
      bytes[offset + 2] = size !== 3 ? part0 >>> 14 | 128 : part0 >>> 14 & 127;
    case 2:
      bytes[offset + 1] = size !== 2 ? part0 >>> 7 | 128 : part0 >>> 7 & 127;
    case 1:
      bytes[offset] = size !== 1 ? part0 | 128 : part0 & 127;
  }
}


export { decodePushFrame, decodeResponse, decodeGiftMessage, decodeChatMessage, decodeEmojiChatMessage, decodeMemberMessage, decodeFansclubMessage, decodeLikeMessage, decodeSocialMessage };
