"use strict";
(() => {
  // src/main/dycast/abogus.ts
  var getAbogus = function(query, ua) {
    function enc_sum(n_str) {
      function ir(t) {
        return ir = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t5) {
          return typeof t5;
        } : function(t5) {
          return t5 && "function" == typeof Symbol && t5.constructor === Symbol && t5 !== Symbol.prototype ? "symbol" : typeof t5;
        }, ir(t);
      }
      function ur(t, r) {
        for (let e = 0; e < r.length; e++) {
          const n = r[e];
          n.enumerable = n.enumerable || false, n.configurable = true, "value" in n && (n.writable = true), Object.defineProperty(t, sr(n.key), n);
        }
      }
      function sr(t) {
        const r = (function(t5, r2) {
          if ("object" != ir(t5) || !t5) return t5;
          const e = t5[Symbol.toPrimitive];
          if (void 0 !== e) {
            const n = e.call(t5, r2 || "default");
            if ("object" != ir(n)) return n;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return ("string" === r2 ? String : Number)(t5);
        })(t, "string");
        return "symbol" == ir(r) ? r : r + "";
      }
      const gr = (function() {
        function t() {
          if ((function(t5, r) {
            if (!(t5 instanceof r)) throw new TypeError("Cannot call a class as a function");
          })(this, t), !(this instanceof t))
            return new t();
          this.reg = new Array(8), this.chunk = [], this.size = 0, this.reset();
        }
        return (function(t5, r, e) {
          r && ur(t5.prototype, r), e && ur(t5, e), Object.defineProperty(t5, "prototype", {
            writable: false
          });
        })(t, [
          {
            key: "reset",
            value: function() {
              this.reg[0] = 1937774191, this.reg[1] = 1226093241, this.reg[2] = 388252375, this.reg[3] = 3666478592, this.reg[4] = 2842636476, this.reg[5] = 372324522, this.reg[6] = 3817729613, this.reg[7] = 2969243214, this.chunk = [], this.size = 0;
            }
          },
          {
            key: "write",
            value: function(t5) {
              const r = "string" == typeof t5 ? (function(t6) {
                const r2 = encodeURIComponent(t6).replace(/%([0-9A-F]{2})/g, function(t7, r3) {
                  return String.fromCharCode("0x" + r3);
                }), e2 = new Array(r2.length);
                return Array.prototype.forEach.call(r2, function(t7, r3) {
                  e2[r3] = t7.charCodeAt(0);
                }), e2;
              })(t5) : t5;
              this.size += r.length;
              let e = 64 - this.chunk.length;
              if (r.length < e) this.chunk = this.chunk.concat(r);
              else
                for (this.chunk = this.chunk.concat(r.slice(0, e)); this.chunk.length >= 64; )
                  this._compress(this.chunk), e < r.length ? this.chunk = r.slice(e, Math.min(e + 64, r.length)) : this.chunk = [], e += 64;
            }
          },
          {
            key: "sum",
            value: function(t5, r) {
              t5 && (this.reset(), this.write(t5)), this._fill();
              let e = 0;
              for (; e < this.chunk.length; e += 64) this._compress(this.chunk.slice(e, e + 64));
              let n, o, i, u = null;
              if ("hex" == r) {
                u = "";
                for (e = 0; e < 8; e++)
                  u += (n = this.reg[e].toString(16), o = 8, i = "0", n.length >= o ? n : i.repeat(o - n.length) + n);
              } else
                for (u = new Array(32), e = 0; e < 8; e++) {
                  let s9 = this.reg[e];
                  u[4 * e + 3] = (255 & s9) >>> 0, s9 >>>= 8, u[4 * e + 2] = (255 & s9) >>> 0, s9 >>>= 8, u[4 * e + 1] = (255 & s9) >>> 0, s9 >>>= 8, u[4 * e] = (255 & s9) >>> 0;
                }
              return this.reset(), u;
            }
          },
          {
            key: "_compress",
            value: function(t5) {
              if (t5 < 64) console.error("compress error: not enough data");
              else {
                let r = (function(t6) {
                  const r2 = new Array(132);
                  for (let e2 = 0; e2 < 16; e2++) {
                    r2[e2] = t6[4 * e2] << 24;
                    r2[e2] |= t6[4 * e2 + 1] << 16;
                    r2[e2] |= t6[4 * e2 + 2] << 8;
                    r2[e2] |= t6[4 * e2 + 3];
                    r2[e2] >>>= 0;
                  }
                  for (let n = 16; n < 68; n++) {
                    let o = r2[n - 16] ^ r2[n - 9] ^ dr(r2[n - 3], 15);
                    o = o ^ dr(o, 15) ^ dr(o, 23);
                    r2[n] = (o ^ dr(r2[n - 13], 7) ^ r2[n - 6]) >>> 0;
                  }
                  for (let n = 0; n < 64; n++) r2[n + 68] = (r2[n] ^ r2[n + 4]) >>> 0;
                  return r2;
                })(t5);
                let e = this.reg.slice(0);
                for (let n = 0; n < 64; n++) {
                  let o = dr(e[0], 12) + e[4] + dr(yr(n), n), i = ((o = dr(o = (4294967295 & o) >>> 0, 7)) ^ dr(e[0], 12)) >>> 0, u = br(n, e[0], e[1], e[2]);
                  u = (4294967295 & (u = u + e[3] + i + r[n + 68])) >>> 0;
                  let s9 = mr(n, e[4], e[5], e[6]);
                  s9 = (4294967295 & (s9 = s9 + e[7] + o + r[n])) >>> 0;
                  e[3] = e[2];
                  e[2] = dr(e[1], 9);
                  e[1] = e[0];
                  e[0] = u;
                  e[7] = e[6];
                  e[6] = dr(e[5], 19);
                  e[5] = e[4];
                  e[4] = (s9 ^ dr(s9, 9) ^ dr(s9, 17)) >>> 0;
                }
                for (let c = 0; c < 8; c++) this.reg[c] = (this.reg[c] ^ e[c]) >>> 0;
              }
            }
          },
          {
            key: "_fill",
            value: function() {
              let t5 = 8 * this.size, r = this.chunk.push(128) % 64;
              for (64 - r < 8 && (r -= 64); r < 56; r++) this.chunk.push(0);
              for (let e = 0; e < 4; e++) {
                let n = Math.floor(t5 / 4294967296);
                this.chunk.push(n >>> 8 * (3 - e) & 255);
              }
              for (let e = 0; e < 4; e++) this.chunk.push(t5 >>> 8 * (3 - e) & 255);
            }
          }
        ]), t;
      })();
      function dr(t, r) {
        return (t << (r %= 32) | t >>> 32 - r) >>> 0;
      }
      function yr(t) {
        return 0 <= t && t < 16 ? 2043430169 : 16 <= t && t < 64 ? 2055708042 : void console.error("invalid j for constant Tj");
      }
      function br(t, r, e, n) {
        return 0 <= t && t < 16 ? (r ^ e ^ n) >>> 0 : 16 <= t && t < 64 ? (r & e | r & n | e & n) >>> 0 : (console.error("invalid j for bool function FF"), 0);
      }
      function mr(t, r, e, n) {
        return 0 <= t && t < 16 ? (r ^ e ^ n) >>> 0 : 16 <= t && t < 64 ? (r & e | ~r & n) >>> 0 : (console.error("invalid j for bool function GG"), 0);
      }
      const enc_ = new gr();
      return enc_.sum(n_str);
    }
    function generate_lm_g_EP(uat = ua) {
      function get_sz256f() {
        let r = [], k2 = 0, y = [0, 1, 0];
        for (let i = 255; i >= 0; i--) {
          r.push(i);
        }
        for (let i = 0; i < r.length; i++) {
          let a = r[i];
          k2 = (k2 * a + k2 + y[i % 3]) % 256;
          let b = r[k2];
          r[i] = b, r[k2] = a;
        }
        return r;
      }
      const sz256f = [
        233,
        5,
        1,
        249,
        162,
        140,
        57,
        143,
        19,
        203,
        254,
        236,
        99,
        248,
        93,
        213,
        79,
        149,
        216,
        50,
        145,
        123,
        240,
        92,
        23,
        113,
        130,
        53,
        235,
        220,
        201,
        136,
        223,
        155,
        190,
        242,
        243,
        42,
        52,
        214,
        151,
        232,
        97,
        187,
        163,
        222,
        30,
        78,
        47,
        71,
        49,
        170,
        247,
        196,
        25,
        156,
        183,
        182,
        217,
        180,
        147,
        124,
        208,
        69,
        215,
        200,
        161,
        154,
        91,
        60,
        133,
        224,
        119,
        164,
        221,
        45,
        98,
        40,
        186,
        120,
        51,
        167,
        38,
        90,
        194,
        212,
        129,
        56,
        87,
        195,
        144,
        44,
        75,
        84,
        81,
        13,
        197,
        245,
        36,
        250,
        115,
        100,
        105,
        252,
        206,
        103,
        112,
        202,
        114,
        138,
        192,
        21,
        116,
        173,
        181,
        29,
        82,
        125,
        141,
        16,
        211,
        131,
        225,
        118,
        31,
        101,
        77,
        146,
        135,
        150,
        62,
        66,
        67,
        176,
        0,
        41,
        46,
        59,
        107,
        178,
        43,
        26,
        189,
        128,
        8,
        207,
        166,
        110,
        3,
        229,
        85,
        54,
        63,
        11,
        32,
        4,
        234,
        142,
        72,
        58,
        33,
        231,
        12,
        230,
        102,
        86,
        70,
        159,
        226,
        65,
        237,
        34,
        244,
        76,
        132,
        122,
        111,
        95,
        179,
        152,
        175,
        18,
        177,
        6,
        126,
        193,
        219,
        74,
        134,
        2,
        61,
        251,
        191,
        168,
        209,
        241,
        137,
        165,
        88,
        238,
        160,
        174,
        153,
        157,
        199,
        48,
        22,
        64,
        246,
        7,
        139,
        55,
        27,
        188,
        148,
        204,
        127,
        171,
        89,
        37,
        172,
        205,
        121,
        20,
        28,
        17,
        169,
        15,
        227,
        117,
        80,
        218,
        198,
        10,
        106,
        9,
        39,
        210,
        104,
        83,
        109,
        24,
        108,
        228,
        184,
        96,
        185,
        158,
        14,
        255,
        239,
        68,
        94,
        35,
        73,
        253
      ];
      let k = 0, s9 = "";
      for (let i = 0; i < uat.length; i++) {
        let t = (i + 1) % 256;
        let a = sz256f[t];
        k = (k + a) % 256;
        let c = sz256f[k];
        sz256f[t] = c;
        sz256f[k] = a;
        s9 += String.fromCharCode(uat.charCodeAt(i) ^ sz256f[(a + c) % 256]);
      }
      return s9;
    }
    function get_str_chr_list(one_str) {
      const r = [];
      for (let i = 0; i < one_str.length; i++) {
        r.push(one_str.charCodeAt(i));
      }
      return r;
    }
    function generate_szenc_head8p1() {
      let z = Math.random() * 65535;
      let a = z & 255;
      let b = z >> 8 & 255, d = [];
      d.push(a & 170 | 1);
      d.push(a & 85 | 0);
      d.push(b & 170 | 0);
      d.push(b & 85 | 0);
      return d;
    }
    function generate_szenc_head8p2() {
      let a = (Math.random() * 240 >> 0) + 1;
      let b = Math.random() * 255 >> 0 & 77, c = [1, 4, 5, 7], d = [];
      for (let i = 0; i < c.length; i++) {
        b = b | 1 << c[i];
      }
      d.push(a & 170 | 1);
      d.push(a & 85 | 0);
      d.push(b & 170 | 0);
      d.push(b & 85 | 0);
      return d;
    }
    function get_szenc_tail(sz96) {
      const zKeys = [145, 110, 66, 189, 44, 211];
      const a = [];
      for (let i = 0; i < 94; i += 3) {
        let b = sz96[i];
        let c = sz96[i + 1];
        let d = sz96[i + 2];
        let e = Math.random() * 1e3 & 255;
        a.push(e & zKeys[0] | b & zKeys[1]);
        a.push(e & zKeys[2] | c & zKeys[3]);
        a.push(e & zKeys[4] | d & zKeys[5]);
        a.push(b & zKeys[0] | c & zKeys[2] | d & zKeys[4]);
      }
      return a;
    }
    function generate_lm_g_ab_head4() {
      let s9 = "";
      const a = Math.random() * 65535 & 255, b = Math.random() * 40 >> 0;
      s9 += String.fromCharCode(a & 170 | 1);
      s9 += String.fromCharCode(a & 85 | 2);
      s9 += String.fromCharCode(b & 170 | 80);
      s9 += String.fromCharCode(b & 85 | 2);
      return s9;
    }
    function get_list_str(one_list) {
      let s9 = "";
      for (let i = 0; i < one_list.length; i++) {
        s9 += String.fromCharCode(one_list[i]);
      }
      return s9;
    }
    function get_lm_g_ab(lm_g_lm_n) {
      function getSZ256() {
        const raw = [];
        let z2 = 0;
        for (let i = 255; i >= 0; i--) {
          raw.push(i);
        }
        for (let i = 0; i < raw.length; i++) {
          z2 += 211;
          let a = z2 % 256;
          let b = raw[i];
          let c = raw[a];
          raw[a] = b;
          raw[i] = c;
          z2 = raw[i + 1] * a + a;
        }
        return raw;
      }
      const fixedSZ256 = [
        194,
        249,
        255,
        165,
        114,
        67,
        251,
        187,
        174,
        231,
        164,
        237,
        124,
        235,
        68,
        83,
        206,
        79,
        142,
        167,
        30,
        77,
        0,
        93,
        118,
        29,
        32,
        161,
        2,
        171,
        243,
        179,
        42,
        170,
        223,
        119,
        98,
        222,
        219,
        57,
        245,
        135,
        197,
        13,
        186,
        202,
        88,
        184,
        214,
        12,
        76,
        185,
        116,
        74,
        54,
        53,
        104,
        208,
        158,
        163,
        82,
        173,
        253,
        240,
        172,
        63,
        191,
        207,
        25,
        15,
        201,
        203,
        215,
        236,
        183,
        233,
        145,
        127,
        72,
        6,
        16,
        10,
        228,
        35,
        232,
        159,
        66,
        168,
        108,
        71,
        217,
        75,
        33,
        155,
        112,
        128,
        36,
        24,
        138,
        50,
        211,
        23,
        107,
        14,
        247,
        137,
        175,
        242,
        234,
        157,
        199,
        49,
        139,
        85,
        81,
        17,
        180,
        86,
        120,
        78,
        51,
        205,
        169,
        148,
        181,
        3,
        94,
        106,
        252,
        220,
        150,
        47,
        151,
        84,
        212,
        18,
        149,
        182,
        100,
        123,
        121,
        156,
        154,
        152,
        126,
        204,
        60,
        133,
        132,
        248,
        7,
        91,
        58,
        59,
        20,
        97,
        113,
        117,
        131,
        46,
        250,
        224,
        21,
        73,
        146,
        31,
        193,
        69,
        140,
        125,
        9,
        39,
        89,
        5,
        65,
        141,
        218,
        80,
        1,
        70,
        64,
        166,
        87,
        189,
        55,
        147,
        22,
        26,
        143,
        61,
        144,
        99,
        92,
        44,
        129,
        130,
        227,
        103,
        90,
        192,
        198,
        244,
        136,
        101,
        246,
        153,
        56,
        38,
        4,
        178,
        221,
        162,
        134,
        37,
        111,
        28,
        216,
        96,
        102,
        210,
        254,
        196,
        195,
        230,
        241,
        62,
        11,
        122,
        52,
        40,
        41,
        229,
        226,
        225,
        48,
        45,
        160,
        105,
        8,
        115,
        34,
        43,
        209,
        95,
        239,
        190,
        188,
        109,
        27,
        19,
        176,
        213,
        200,
        238,
        177,
        110
      ];
      let z = 0;
      let st = "";
      for (let i = 0; i < lm_g_lm_n.length; i++) {
        let a = (i + 1) % 256;
        let c = fixedSZ256[a];
        z = (z + c) % 256;
        let e = fixedSZ256[z];
        fixedSZ256[a] = e;
        fixedSZ256[z] = c;
        let g = (e + c) % 256;
        let h = lm_g_lm_n.charCodeAt(i);
        let j = fixedSZ256[g];
        let k = h ^ j;
        let l = String.fromCharCode(k);
        st += l;
      }
      return st;
    }
    function get_raw_ab(lm_get_ab_n, key_str = info_dic.s4) {
      let s9 = "", bw = 0;
      for (let i = 0; i < lm_get_ab_n.length; i += 3) {
        let cl = 16;
        let tcz = 0;
        let sof = 16515072;
        for (let j = i; j < i + 3; j++) {
          if (j < lm_get_ab_n.length) {
            let tlcy = lm_get_ab_n.charCodeAt(j) & 255;
            tcz = tcz | tlcy << cl;
            cl -= 8;
          } else {
            bw += 1;
          }
        }
        for (let h = 18; h >= 6 * bw; h -= 6) {
          let tsz = tcz & sof;
          s9 += key_str[tsz >> h];
          sof = sof / 64;
        }
        s9 += "=".repeat(bw);
      }
      return s9;
    }
    function get_random_number(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    const info_dic = {
      s0: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",
      s1: "Dkdpgh4ZKsQB80/Mfvw36XI1R25+WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=",
      s2: "Dkdpgh4ZKsQB80/Mfvw36XI1R25-WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=",
      s3: "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe",
      s4: "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe"
    };
    const t1 = Date.now();
    const s = [];
    const t2 = Date.now() - 1 + get_random_number(1, 3);
    const EP = get_raw_ab(generate_lm_g_EP(ua), info_dic.s3);
    const eEP = enc_sum(EP);
    s.push("env_fx_list", "dpf_ua_dic", 1, 0, 8, "dpf", "", "ua", 6241, 6383, "1.0.1.19-fix.01", "ink", 3, "0X21_dic");
    const t3 = Date.now() + get_random_number(4, 15);
    const eedp = enc_sum(enc_sum(query + "dhzx"));
    s.push(t3, "reg_dic", 1, 0, eedp, "eedh", EP, eEP, t2, [3, 82], 41, [1, 0, 1, 0, 1]);
    const t4 = Date.now() + get_random_number(100, 1e3);
    const s1 = (t4 - 17218368e5) / 1e3 / 60 / 60 / 24 / 14 >> 0, szenc_o95_tail41 = [
      49,
      52,
      52,
      49,
      124,
      56,
      51,
      56,
      124,
      49,
      52,
      52,
      49,
      124,
      57,
      49,
      51,
      124,
      49,
      52,
      52,
      49,
      124,
      57,
      49,
      51,
      124,
      49,
      52,
      52,
      49,
      124,
      57,
      54,
      49,
      124,
      87,
      105,
      110,
      51,
      50
    ];
    s.push(
      s1,
      6,
      t3 - t1 + 3 & 255,
      t3 & 255,
      t3 >> 8 & 255,
      t3 >> 16 & 255,
      t3 >> 24 & 255,
      t3 / 256 / 256 / 256 / 256 & 255
    );
    const s2 = t3 / 256 / 256 / 256 / 256 / 256 & 255;
    s.push(
      s2,
      s2 % 256 & 255,
      s2 / 256 & 255,
      [211, 2, 5, 1, 129],
      129,
      0,
      211,
      2,
      5,
      1,
      0,
      0,
      0,
      0,
      eedp[9],
      eedp[18],
      3,
      eedp[3],
      82,
      177,
      4,
      44,
      eEP[11],
      eEP[21],
      5,
      eEP[5],
      t2 & 255,
      t2 >> 8 & 255,
      t2 >> 16 & 255,
      t2 >> 24 & 255,
      t2 / 256 / 256 / 256 / 256 & 255,
      t2 / 256 / 256 / 256 / 256 / 256 & 255,
      3,
      97,
      24,
      0,
      0,
      239,
      24,
      0,
      0,
      "screec_dic",
      "screen_str",
      szenc_o95_tail41,
      41,
      41,
      0
    );
    const s3 = (t3 + 3 & 255) + ",", s4 = get_str_chr_list(s3);
    s.push(s3, s4, s4.length, s4.length & 255, s4.length >> 8 & 255);
    const szenc_head8_p1 = generate_szenc_head8p1(), szenc_head8_p2 = generate_szenc_head8p2(), szenc_head8 = szenc_head8_p1.concat(szenc_head8_p2), s5 = [], s6 = [
      24,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      51,
      52,
      53,
      55,
      56,
      57,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      79,
      80,
      84,
      85
    ];
    for (let i = 0; i < s6.length; i++) {
      s5.push(s[s6[i]]);
    }
    s.push(szenc_head8);
    const s7 = szenc_head8.concat(s5);
    let s8 = s7[0];
    for (let i = 1; i < s7.length; i++) {
      s8 = s8 ^ s7[i];
    }
    s.push(s8);
    const enc_s_i = [
      34,
      44,
      56,
      61,
      73,
      29,
      70,
      45,
      35,
      49,
      38,
      66,
      51,
      68,
      28,
      48,
      64,
      47,
      30,
      71,
      26,
      55,
      31,
      69,
      59,
      40,
      62,
      63,
      27,
      72,
      41,
      74,
      57,
      52,
      42,
      39,
      33,
      67,
      53,
      43,
      65,
      46,
      36,
      24,
      60,
      32,
      79,
      80,
      84,
      85
    ], szenc_o95_head50 = [];
    for (let i = 0; i < enc_s_i.length; i++) {
      szenc_o95_head50.push(s[enc_s_i[i]]);
    }
    let szenc_o95 = [];
    szenc_o95 = szenc_o95.concat(szenc_o95_head50, szenc_o95_tail41, s4, [s8]);
    const szenc_tail = get_szenc_tail(szenc_o95), szenc = szenc_head8.concat(szenc_tail), lm_get_ab_head4 = generate_lm_g_ab_head4();
    const lm_get_lm = get_list_str(szenc);
    const lm_get_ab_tail = get_lm_g_ab(lm_get_lm);
    const lm_get_ab = lm_get_ab_head4 + lm_get_ab_tail;
    const ab = get_raw_ab(lm_get_ab);
    return ab;
  };

  // src/shared/douyinEmojiAssets.ts
  var douyinEmojiAssetsByName = {
    "\u5FAE\u7B11": "douyin-basic/007-d79b354c1a6a.webp",
    "\u8272": "douyin-basic/001-de0f91c5e28e.webp",
    "\u53D1\u5446": "douyin-basic/002-bd48783f596a.webp",
    "\u9177\u62FD": "douyin-basic/003-9a5a1e5d4059.webp",
    "\u62A0\u9F3B": "douyin-basic/004-bb9bb23a4f4e.webp",
    "\u6D41\u6CEA": "douyin-basic/005-18348448424b.webp",
    "\u6342\u8138": "douyin-basic/006-e53f19a3e7fb.webp",
    "\u53D1\u6012": "douyin-basic/008-18e23f3457ef.webp",
    "\u5472\u7259": "douyin-basic/009-cf50c87f5454.webp",
    "\u5C2C\u7B11": "douyin-basic/010-aff8dbf6de52.webp",
    "\u5BB3\u7F9E": "douyin-basic/011-307c523f9a79.webp",
    "\u8C03\u76AE": "douyin-basic/012-9fa3ab910e48.webp",
    "\u8214\u5C4F": "douyin-basic/013-11be2dbb2401.webp",
    "\u770B": "douyin-basic/014-a93f681fba21.webp",
    "\u7231\u5FC3": "douyin-basic/015-7ec40b4d089a.webp",
    "\u6BD4\u5FC3": "douyin-basic/016-193531cdb588.webp",
    "\u8D5E": "douyin-basic/017-c22605cef9e3.webp",
    "\u9F13\u638C": "douyin-basic/018-810305e9015e.webp",
    "\u611F\u8C22": "douyin-basic/019-5b8491c7e97f.webp",
    "\u62B1\u62B1\u4F60": "douyin-basic/020-2ac587dc94a7.webp",
    "\u73AB\u7470": "douyin-basic/021-d3cc04aace80.webp",
    "\u5C34\u5C2C\u6D41\u6C57": "douyin-basic/022-ebfe77e32469.webp",
    "\u6233\u624B\u624B": "douyin-basic/023-21cf0d26622d.webp",
    "\u661F\u661F\u773C": "douyin-basic/024-e8ef095b5eaa.webp",
    "\u6740\u9A6C\u7279": "douyin-basic/025-54932c83d32c.webp",
    "\u9EC4\u8138\u5E72\u676F": "douyin-basic/026-009fcc80cc17.webp",
    "\u62B1\u7D27\u81EA\u5DF1": "douyin-basic/027-95b409dfe730.webp",
    "\u62DC\u62DC": "douyin-basic/028-9c04885964bd.webp",
    "\u70ED\u5316\u4E86": "douyin-basic/029-5354146865a2.webp",
    "\u9EC4\u8138\u7948\u7977": "douyin-basic/030-f72d1d01ac63.webp",
    "\u61F5": "douyin-basic/031-fca5968a75d0.webp",
    "\u4E3E\u624B": "douyin-basic/032-65cd30ad7227.webp",
    "\u52A0\u529F\u5FB7": "douyin-basic/033-984a28840b7d.png",
    "\u644A\u624B": "douyin-basic/034-e20255c18f2a.webp",
    "\u65E0\u8BED\u6D41\u6C57": "douyin-basic/035-c1b7bb06c192.webp",
    "\u7EED\u706B\u82B1\u5427": "douyin-basic/036-e3fdcc811f9e.webp",
    "\u70B9\u706B": "douyin-basic/037-d99809676263.webp",
    "\u54ED\u54ED": "douyin-basic/038-55eafacbcf7f.webp",
    "\u5410\u820C\u5C0F\u72D7": "douyin-basic/039-a0e3221e43e4.webp",
    "\u9001\u82B1": "douyin-basic/040-c2ec57e96132.webp",
    "\u7231\u5FC3\u624B": "douyin-basic/041-a33473f43c97.webp",
    "\u8D34\u8D34": "douyin-basic/042-71595cb36084.webp",
    "\u7075\u673A\u4E00\u52A8": "douyin-basic/043-537a125d81fc.webp",
    "\u8036": "douyin-basic/044-3425568cb45d.webp",
    "\u6253\u8138": "douyin-basic/045-453e6a85c583.webp",
    "\u5927\u7B11": "douyin-basic/046-05bf65e757d6.webp",
    "\u673A\u667A": "douyin-basic/047-cad6c903cea3.webp",
    "\u9001\u5FC3": "douyin-basic/048-6dc71ec4c771.webp",
    "666": "douyin-basic/049-6637950b7313.webp",
    "\u95ED\u5634": "douyin-basic/050-d4b8fa449bba.webp",
    "\u6765\u770B\u6211": "douyin-basic/051-025386bec5e7.webp",
    "\u4E00\u8D77\u52A0\u6CB9": "douyin-basic/052-d5fa5e9e9074.webp",
    "\u54C8\u6B20": "douyin-basic/053-d82b573f2237.webp",
    "\u9707\u60CA": "douyin-basic/054-b5da740234e2.webp",
    "\u6655": "douyin-basic/055-d8e22fd3a8f8.webp",
    "\u8870": "douyin-basic/056-22cdf6e3622b.webp",
    "\u56F0": "douyin-basic/057-c111c77e96fc.webp",
    "\u7591\u95EE": "douyin-basic/058-4f0290d6fae1.webp",
    "\u6CE3\u4E0D\u6210\u58F0": "douyin-basic/059-aed17396719a.webp",
    "\u5C0F\u9F13\u638C": "douyin-basic/060-8c914c6975c4.webp",
    "\u5927\u91D1\u7259": "douyin-basic/061-967ddb4aaf01.webp",
    "\u5077\u7B11": "douyin-basic/062-78258849afee.webp",
    "\u77F3\u5316": "douyin-basic/063-19ca80efbe52.webp",
    "\u601D\u8003": "douyin-basic/064-637fc02e254c.webp",
    "\u5410\u8840": "douyin-basic/065-6446a2c93fff.webp",
    "\u53EF\u601C": "douyin-basic/066-deb8f103c585.webp",
    "\u5618": "douyin-basic/067-f8e8ee7e0136.webp",
    "\u6487\u5634": "douyin-basic/068-5a5053283c1d.webp",
    "\u7B11\u54ED": "douyin-basic/069-810013843300.webp",
    "\u5978\u7B11": "douyin-basic/070-ec07a41d7749.webp",
    "\u5F97\u610F": "douyin-basic/071-24e685520070.webp",
    "\u61A8\u7B11": "douyin-basic/072-e8545556361a.webp",
    "\u574F\u7B11": "douyin-basic/073-0f98a3fb2f18.webp",
    "\u6293\u72C2": "douyin-basic/074-472fba8723f1.webp",
    "\u6CEA\u5954": "douyin-basic/075-3634198a6dd0.webp",
    "\u94B1": "douyin-basic/076-474105757f28.webp",
    "\u6050\u60E7": "douyin-basic/077-4fd0a9468bda.webp",
    "\u6109\u5FEB": "douyin-basic/078-2f7a61c94109.webp",
    "\u5FEB\u54ED\u4E86": "douyin-basic/079-1c4dd3b46d44.webp",
    "\u7FFB\u767D\u773C": "douyin-basic/080-af6f715ecd70.webp",
    "\u4E92\u7C89": "douyin-basic/081-ce4bc5ab60f0.webp",
    "\u6211\u60F3\u9759\u9759": "douyin-basic/082-d98bbe3e5754.webp",
    "\u59D4\u5C48": "douyin-basic/083-67e7949a1da4.webp",
    "\u9119\u89C6": "douyin-basic/084-fa44320c9a64.webp",
    "\u98DE\u543B": "douyin-basic/085-6a0de77735b2.webp",
    "\u518D\u89C1": "douyin-basic/086-f22edc8b175f.webp",
    "\u7D2B\u8587\u522B\u8D70": "douyin-basic/087-a156735a0c10.webp",
    "\u542C\u6B4C": "douyin-basic/088-bcecaeedc0c2.webp",
    "\u6C42\u62B1\u62B1": "douyin-basic/089-218d93236264.webp",
    "\u7EDD\u671B\u7684\u51DD\u89C6": "douyin-basic/090-2b9930b52ca9.webp",
    "\u4E0D\u5931\u793C\u8C8C\u7684\u5FAE\u7B11": "douyin-basic/091-0bda98136728.webp",
    "\u4E0D\u770B": "douyin-basic/092-a108dc87a659.webp",
    "\u88C2\u5F00": "douyin-basic/093-be5fa13a14e7.webp",
    "\u5E72\u996D\u4EBA": "douyin-basic/094-22c49afca71f.webp",
    "\u5E86\u795D": "douyin-basic/095-29fc1625fcd0.webp",
    "\u5410\u820C": "douyin-basic/096-b8761020f10b.webp",
    "\u5446\u65E0\u8F9C": "douyin-basic/097-97303b9f2abc.webp",
    "\u767D\u773C": "douyin-basic/098-a9e097b7b156.webp",
    "\u732A\u5934": "douyin-basic/099-11f4f2e4a226.webp",
    "\u51B7\u6F20": "douyin-basic/100-39ab3a729c09.webp",
    "\u6697\u4E2D\u89C2\u5BDF": "douyin-basic/101-3201e2b0c2c9.webp",
    "\u4E8C\u54C8": "douyin-basic/102-7b48f0f3aee7.webp",
    "\u83DC\u72D7": "douyin-basic/103-83f46271731c.webp",
    "\u9ED1\u8138": "douyin-basic/104-21606820f265.webp",
    "\u5C55\u5F00\u8BF4\u8BF4": "douyin-basic/105-4e81fcabb224.webp",
    "\u871C\u8702\u72D7": "douyin-basic/106-047801105f3e.webp",
    "\u67F4\u72AC": "douyin-basic/107-19a017a180c3.webp",
    "\u6478\u5934": "douyin-basic/108-29490ba629a9.webp",
    "\u76B1\u7709": "douyin-basic/109-c9a91aeb2e1d.webp",
    "\u64E6\u6C57": "douyin-basic/110-07aec5b6742b.webp",
    "\u7EA2\u8138": "douyin-basic/111-694cb0b39559.webp",
    "\u505A\u9B3C\u8138": "douyin-basic/112-079272d22cb7.webp",
    "\u5F3A": "douyin-basic/113-2c8b3575f39f.webp",
    "\u5982\u82B1": "douyin-basic/114-873c8ddece07.webp",
    "\u5410": "douyin-basic/115-c3a74bf8b5b9.webp",
    "\u60CA\u559C": "douyin-basic/116-79bfbb3be870.webp",
    "\u6572\u6253": "douyin-basic/117-c8a0cb732a4a.webp",
    "\u594B\u6597": "douyin-basic/118-20113201b4a7.webp",
    "\u5410\u5F69\u8679": "douyin-basic/119-04b419cb49eb.webp",
    "\u5927\u54ED": "douyin-basic/120-92009ae78603.webp",
    "\u563F\u54C8": "douyin-basic/121-e96fa613db66.webp",
    "\u60CA\u6050": "douyin-basic/122-7e1657570c34.webp",
    "\u56E7": "douyin-basic/123-0e1841059fc1.webp",
    "\u96BE\u8FC7": "douyin-basic/124-26ee7ba88190.webp",
    "\u659C\u773C": "douyin-basic/125-aa4e351730de.webp",
    "\u9634\u9669": "douyin-basic/126-8196c008f8d8.webp",
    "\u60A0\u95F2": "douyin-basic/127-a943a22ff0a8.webp",
    "\u5492\u9A82": "douyin-basic/128-6259594129cd.webp",
    "\u5403\u74DC\u7FA4\u4F17": "douyin-basic/129-eeefc029e9aa.webp",
    "\u7EFF\u5E3D\u5B50": "douyin-basic/130-e0da1215f1a1.webp",
    "\u6562\u6012\u4E0D\u6562\u8A00": "douyin-basic/131-57174ddfe9a0.webp",
    "\u6C42\u6C42\u4E86": "douyin-basic/132-bb1c53997972.webp",
    "\u773C\u542B\u70ED\u6CEA": "douyin-basic/133-333793044e7f.webp",
    "\u53F9\u6C14": "douyin-basic/134-8326a4441bc8.webp",
    "\u597D\u5F00\u5FC3": "douyin-basic/135-b338bd011ad5.webp",
    "\u4E0D\u662F\u5427": "douyin-basic/136-69bb6c5f15e2.webp",
    "\u97A0\u8EAC": "douyin-basic/137-6fb0c17e75c6.webp",
    "\u8EBA\u5E73": "douyin-basic/138-a70197eb0652.webp",
    "\u4E5D\u8F6C\u5927\u80A0": "douyin-basic/139-22ebb6ab5551.webp",
    "\u4E0D\u4F60\u4E0D\u60F3": "douyin-basic/140-b26c7f439fe5.webp",
    "\u4E00\u5934\u4E71\u9EBB": "douyin-basic/141-47f07c7d8f67.webp",
    "kisskiss": "douyin-basic/142-923e98a185d0.webp",
    "\u4F60\u4E0D\u5927\u884C": "douyin-basic/143-1ab802cc4b16.webp",
    "\u5662\u4E70\u5C2C": "douyin-basic/144-44ca2da9f81f.webp",
    "\u5B95\u673A": "douyin-basic/145-cbbc4ad03d2c.webp",
    "\u82E6\u6DA9": "douyin-basic/146-a03e524f8e86.webp",
    "\u901E\u5F3A\u843D\u6CEA": "douyin-basic/147-dd8bc5dc8737.webp",
    "\u6C42\u673A\u4F4D-\u9EC4\u8138": "douyin-basic/148-efddd61bab4d.webp",
    "\u6C42\u673A\u4F4D3": "douyin-basic/149-818c0599e3b7.webp",
    "\u70B9\u8D5E": "douyin-basic/150-e9f3a4b3332a.webp",
    "\u7CBE\u9009": "douyin-basic/151-de98656edf75.webp",
    "\u5F3A\u58EE": "douyin-basic/152-9102ac06a3f1.webp",
    "\u78B0\u62F3": "douyin-basic/153-e53eb1b86da8.webp",
    "OK": "douyin-basic/154-c0451d36c75c.webp",
    "\u51FB\u638C": "douyin-basic/155-f3c2c553bdb2.webp",
    "\u5DE6\u4E0A": "douyin-basic/156-59f4b8a20432.webp",
    "\u63E1\u624B": "douyin-basic/157-8945f85927fd.webp",
    "\u62B1\u62F3": "douyin-basic/158-9d2410a3cf10.webp",
    "\u52FE\u5F15": "douyin-basic/159-a5586fde891f.webp",
    "\u62F3\u5934": "douyin-basic/160-a9b2b23244e3.webp",
    "\u5F31": "douyin-basic/161-00ae10e1e250.webp",
    "\u80DC\u5229": "douyin-basic/162-1d47ea3889e5.webp",
    "\u53F3\u8FB9": "douyin-basic/163-1707b5b57ee7.webp",
    "\u5DE6\u8FB9": "douyin-basic/164-ad906e39a27e.webp",
    "\u5634\u5507": "douyin-basic/165-fb882eb8f355.webp",
    "\u5FC3\u788E": "douyin-basic/166-7f25ed9458cc.webp",
    "\u51CB\u8C22": "douyin-basic/167-c1714e31275c.webp",
    "\u6124\u6012": "douyin-basic/168-29c4449b986f.webp",
    "\u5783\u573E": "douyin-basic/169-d258b3b1f5b5.webp",
    "\u5564\u9152": "douyin-basic/170-ae223d4cb342.webp",
    "\u5496\u5561": "douyin-basic/171-2decbadca6eb.webp",
    "\u86CB\u7CD5": "douyin-basic/172-6932a417a9d0.webp",
    "\u793C\u7269": "douyin-basic/173-fd980c3e3ebc.webp",
    "\u6492\u82B1": "douyin-basic/174-eea981cfb3cc.webp",
    "\u52A0\u4E00": "douyin-basic/175-45572142b1d5.webp",
    "\u51CF\u4E00": "douyin-basic/176-09cb43c95f4a.webp",
    "okk": "douyin-basic/177-c9d860826489.webp",
    "V5": "douyin-basic/178-a2286b13dda5.webp",
    "\u7EDD": "douyin-basic/179-8e94d7dd6f86.webp",
    "\u7ED9\u529B": "douyin-basic/180-6debbe248f08.webp",
    "\u7EA2\u5305": "douyin-basic/181-31ce429e6ede.webp",
    "\u5C4E": "douyin-basic/182-dce792d43398.webp",
    "\u53D1": "douyin-basic/183-d812f6c7b113.webp",
    "18\u7981": "douyin-basic/184-bb7f34dc9a61.webp",
    "\u70B8\u5F39": "douyin-basic/185-f5fdda7539ca.webp",
    "\u897F\u74DC": "douyin-basic/186-3060adb5b114.webp",
    "\u52A0\u9E21\u817F": "douyin-basic/187-667b999c8174.webp",
    "\u63E1\u722A": "douyin-basic/188-c71b75ead2f1.webp",
    "\u592A\u9633": "douyin-basic/189-50437b5a5407.webp",
    "\u6708\u4EAE": "douyin-basic/190-9df958a242d4.webp",
    "\u7ED9\u8DEA\u4E86": "douyin-basic/191-da1b274cac18.webp",
    "\u8549\u7EFF": "douyin-basic/192-cc88b4406200.webp",
    "\u624E\u5FC3": "douyin-basic/193-3c0ac9da549a.webp",
    "\u80E1\u74DC": "douyin-basic/194-c0a59805cc11.webp",
    "\u6253call": "douyin-basic/195-7474dae7d374.webp",
    "\u6813Q": "douyin-basic/196-e18bfd7bcfae.webp",
    "\u96EA\u82B1": "douyin-basic/197-f18616cad19f.webp",
    "\u5723\u8BDE\u6811": "douyin-basic/198-ae9398d2bc61.webp",
    "\u5E73\u5B89\u679C": "douyin-basic/199-fef8732ff79a.webp",
    "\u5723\u8BDE\u5E3D": "douyin-basic/200-19121b2a7e5b.webp",
    "\u6C14\u7403": "douyin-basic/201-c8f5a4d63615.webp",
    "\u70DF\u82B1": "douyin-basic/202-f10cf617ca55.webp",
    "\u798F": "douyin-basic/203-3b46b82dcf84.webp",
    "candy": "douyin-basic/204-c1dd570cbad2.webp",
    "\u7CD6\u846B\u82A6": "douyin-basic/205-07c72501919a.webp",
    "\u97AD\u70AE": "douyin-basic/206-514e73102332.webp",
    "\u5143\u5B9D": "douyin-basic/207-3733101438d1.webp",
    "\u706F\u7B3C": "douyin-basic/208-9ceab425bd03.webp",
    "\u9526\u9CA4": "douyin-basic/209-313f7591a586.webp",
    "\u5DE7\u514B\u529B": "douyin-basic/210-1ef924d61c02.webp",
    "\u6212\u6307": "douyin-basic/211-3499fee9dd9b.webp",
    "\u68D2\u68D2\u7CD6": "douyin-basic/212-64eee1b2c599.webp",
    "\u7EB8\u98DE\u673A": "douyin-basic/213-830465263818.webp",
    "\u7CBD\u5B50": "douyin-basic/214-4026214e607a.webp"
  };

  // src/shared/douyinEmoji.ts
  var douyinEmojiSymbols = {
    "\u6342\u8138": "\u{1F926}",
    "\u7B11\u54ED": "\u{1F602}",
    "\u5927\u7B11": "\u{1F604}",
    "\u5077\u7B11": "\u{1F92D}",
    "\u5FAE\u7B11": "\u{1F60A}",
    "\u5472\u7259": "\u{1F601}",
    "\u53EF\u7231": "\u263A\uFE0F",
    "\u5BB3\u7F9E": "\u{1F60A}",
    "\u8C03\u76AE": "\u{1F61C}",
    "\u5410\u820C": "\u{1F61B}",
    "\u4EB2\u4EB2": "\u{1F618}",
    "\u8272": "\u{1F60D}",
    "\u7231\u5FC3": "\u2764\uFE0F",
    "\u6BD4\u5FC3": "\u{1FAF6}",
    "\u73AB\u7470": "\u{1F339}",
    "\u8D5E": "\u{1F44D}",
    "\u5F3A": "\u{1F44D}",
    "\u9F13\u638C": "\u{1F44F}",
    "\u52A0\u6CB9": "\u{1F4AA}",
    "\u594B\u6597": "\u{1F4AA}",
    "\u5E86\u795D": "\u{1F389}",
    "\u793C\u7269": "\u{1F381}",
    "\u86CB\u7CD5": "\u{1F382}",
    "\u5564\u9152": "\u{1F37A}",
    "\u5496\u5561": "\u2615",
    "\u5403\u74DC": "\u{1F349}",
    "\u6CE3\u4E0D\u6210\u58F0": "\u{1F62D}",
    "\u6D41\u6CEA": "\u{1F622}",
    "\u5FEB\u54ED\u4E86": "\u{1F625}",
    "\u59D4\u5C48": "\u{1F97A}",
    "\u5C34\u5C2C": "\u{1F605}",
    "\u6D41\u6C57": "\u{1F605}",
    "\u60CA\u8BB6": "\u{1F62E}",
    "\u53D1\u5446": "\u{1F633}",
    "\u7591\u95EE": "\u2753",
    "\u601D\u8003": "\u{1F914}",
    "\u7075\u673A\u4E00\u52A8": "\u{1F4A1}",
    "\u95ED\u5634": "\u{1F910}",
    "\u5618": "\u{1F92B}",
    "\u56F0": "\u{1F634}",
    "\u54C8\u6B20": "\u{1F971}",
    "\u9177": "\u{1F60E}",
    "\u9177\u62FD": "\u{1F60E}",
    "\u53D1\u6012": "\u{1F621}",
    "\u6012": "\u{1F621}",
    "\u767D\u773C": "\u{1F644}",
    "\u6487\u5634": "\u{1F612}",
    "\u62A0\u9F3B": "\u{1F624}",
    "\u5410": "\u{1F922}",
    "\u9ED1\u8138": "\u{1F31A}",
    "\u5978\u7B11": "\u{1F60F}",
    "\u673A\u667A": "\u{1F60F}",
    "\u5F97\u610F": "\u{1F60C}",
    "\u50B2\u6162": "\u{1F624}",
    "\u94B1": "\u{1F4B0}",
    "\u7EA2\u5305": "\u{1F9E7}",
    "\u70DF\u82B1": "\u{1F386}",
    "\u706B": "\u{1F525}"
  };
  var douyinEmojiPlaceholderNames = [
    "\u5FAE\u7B11",
    "\u8272",
    "\u53D1\u5446",
    "\u9177\u62FD",
    "\u62A0\u9F3B",
    "\u6D41\u6CEA",
    "\u6342\u8138",
    "\u53D1\u6012",
    "\u5472\u7259",
    "\u5C2C\u7B11",
    "\u5BB3\u7F9E",
    "\u8C03\u76AE",
    "\u8214\u5C4F",
    "\u770B",
    "\u7231\u5FC3",
    "\u6BD4\u5FC3",
    "\u8D5E",
    "\u9F13\u638C",
    "\u611F\u8C22",
    "\u62B1\u62B1\u4F60",
    "\u73AB\u7470",
    "\u5C34\u5C2C\u6D41\u6C57",
    "\u6233\u624B\u624B",
    "\u661F\u661F\u773C",
    "\u6740\u9A6C\u7279",
    "\u9EC4\u8138\u5E72\u676F",
    "\u62B1\u7D27\u81EA\u5DF1",
    "\u62DC\u62DC",
    "\u70ED\u5316\u4E86",
    "\u9EC4\u8138\u7948\u7977",
    "\u61F5",
    "\u4E3E\u624B",
    "\u52A0\u529F\u5FB7",
    "\u644A\u624B",
    "\u65E0\u8BED\u6D41\u6C57",
    "\u7EED\u706B\u82B1\u5427",
    "\u70B9\u706B",
    "\u54ED\u54ED",
    "\u5410\u820C\u5C0F\u72D7",
    "\u9001\u82B1",
    "\u7231\u5FC3\u624B",
    "\u8D34\u8D34",
    "\u7075\u673A\u4E00\u52A8",
    "\u8036",
    "\u6253\u8138",
    "\u5927\u7B11",
    "\u673A\u667A",
    "\u9001\u5FC3",
    "666",
    "\u95ED\u5634",
    "\u6765\u770B\u6211",
    "\u4E00\u8D77\u52A0\u6CB9",
    "\u54C8\u6B20",
    "\u9707\u60CA",
    "\u6655",
    "\u8870",
    "\u56F0",
    "\u7591\u95EE",
    "\u6CE3\u4E0D\u6210\u58F0",
    "\u5C0F\u9F13\u638C",
    "\u5927\u91D1\u7259",
    "\u5077\u7B11",
    "\u77F3\u5316",
    "\u601D\u8003",
    "\u5410\u8840",
    "\u53EF\u601C",
    "\u5618",
    "\u6487\u5634",
    "\u7B11\u54ED",
    "\u5978\u7B11",
    "\u5F97\u610F",
    "\u61A8\u7B11",
    "\u574F\u7B11",
    "\u6293\u72C2",
    "\u6CEA\u5954",
    "\u94B1",
    "\u6050\u60E7",
    "\u6109\u5FEB",
    "\u5FEB\u54ED\u4E86",
    "\u7FFB\u767D\u773C",
    "\u4E92\u7C89",
    "\u6211\u60F3\u9759\u9759",
    "\u59D4\u5C48",
    "\u9119\u89C6",
    "\u98DE\u543B",
    "\u518D\u89C1",
    "\u7D2B\u8587\u522B\u8D70",
    "\u542C\u6B4C",
    "\u6C42\u62B1\u62B1",
    "\u7EDD\u671B\u7684\u51DD\u89C6",
    "\u4E0D\u5931\u793C\u8C8C\u7684\u5FAE\u7B11",
    "\u4E0D\u770B",
    "\u88C2\u5F00",
    "\u5E72\u996D\u4EBA",
    "\u5E86\u795D",
    "\u5410\u820C",
    "\u5446\u65E0\u8F9C",
    "\u767D\u773C",
    "\u732A\u5934",
    "\u51B7\u6F20",
    "\u6697\u4E2D\u89C2\u5BDF",
    "\u4E8C\u54C8",
    "\u83DC\u72D7",
    "\u9ED1\u8138",
    "\u5C55\u5F00\u8BF4\u8BF4",
    "\u871C\u8702\u72D7",
    "\u67F4\u72AC",
    "\u6478\u5934",
    "\u76B1\u7709",
    "\u64E6\u6C57",
    "\u7EA2\u8138",
    "\u505A\u9B3C\u8138",
    "\u5F3A",
    "\u5982\u82B1",
    "\u5410",
    "\u60CA\u559C",
    "\u6572\u6253",
    "\u594B\u6597",
    "\u5410\u5F69\u8679",
    "\u5927\u54ED",
    "\u563F\u54C8",
    "\u60CA\u6050",
    "\u56E7",
    "\u96BE\u8FC7",
    "\u659C\u773C",
    "\u9634\u9669",
    "\u60A0\u95F2",
    "\u5492\u9A82",
    "\u5403\u74DC\u7FA4\u4F17",
    "\u7EFF\u5E3D\u5B50",
    "\u6562\u6012\u4E0D\u6562\u8A00",
    "\u6C42\u6C42\u4E86",
    "\u773C\u542B\u70ED\u6CEA",
    "\u53F9\u6C14",
    "\u597D\u5F00\u5FC3",
    "\u4E0D\u662F\u5427",
    "\u97A0\u8EAC",
    "\u8EBA\u5E73",
    "\u4E5D\u8F6C\u5927\u80A0",
    "\u4E0D\u4F60\u4E0D\u60F3",
    "\u4E00\u5934\u4E71\u9EBB",
    "kisskiss",
    "\u4F60\u4E0D\u5927\u884C",
    "\u5662\u4E70\u5C2C",
    "\u5B95\u673A",
    "\u82E6\u6DA9",
    "\u901E\u5F3A\u843D\u6CEA",
    "\u6C42\u673A\u4F4D-\u9EC4\u8138",
    "\u6C42\u673A\u4F4D3",
    "\u70B9\u8D5E",
    "\u7CBE\u9009",
    "\u5F3A\u58EE",
    "\u78B0\u62F3",
    "OK",
    "\u51FB\u638C",
    "\u5DE6\u4E0A",
    "\u63E1\u624B",
    "\u62B1\u62F3",
    "\u52FE\u5F15",
    "\u62F3\u5934",
    "\u5F31",
    "\u80DC\u5229",
    "\u53F3\u8FB9",
    "\u5DE6\u8FB9",
    "\u5634\u5507",
    "\u5FC3\u788E",
    "\u51CB\u8C22",
    "\u6124\u6012",
    "\u5783\u573E",
    "\u5564\u9152",
    "\u5496\u5561",
    "\u86CB\u7CD5",
    "\u793C\u7269",
    "\u6492\u82B1",
    "\u52A0\u4E00",
    "\u51CF\u4E00",
    "okk",
    "V5",
    "\u7EDD",
    "\u7ED9\u529B",
    "\u7EA2\u5305",
    "\u5C4E",
    "\u53D1",
    "18\u7981",
    "\u70B8\u5F39",
    "\u897F\u74DC",
    "\u52A0\u9E21\u817F",
    "\u63E1\u722A",
    "\u592A\u9633",
    "\u6708\u4EAE",
    "\u7ED9\u8DEA\u4E86",
    "\u8549\u7EFF",
    "\u624E\u5FC3",
    "\u80E1\u74DC",
    "\u6253call",
    "\u6813Q",
    "\u96EA\u82B1",
    "\u5723\u8BDE\u6811",
    "\u5E73\u5B89\u679C",
    "\u5723\u8BDE\u5E3D",
    "\u6C14\u7403",
    "\u70DF\u82B1",
    "\u798F",
    "candy",
    "\u7CD6\u846B\u82A6",
    "\u97AD\u70AE",
    "\u5143\u5B9D",
    "\u706F\u7B3C",
    "\u9526\u9CA4",
    "\u5DE7\u514B\u529B",
    "\u6212\u6307",
    "\u68D2\u68D2\u7CD6",
    "\u7EB8\u98DE\u673A",
    "\u7CBD\u5B50"
  ];
  var douyinEmojiNames = Object.keys(douyinEmojiSymbols);
  var douyinEmojiImageNames = Object.keys(douyinEmojiAssetsByName);
  var douyinEmojiKnownNames = /* @__PURE__ */ new Set([
    ...douyinEmojiNames,
    ...douyinEmojiPlaceholderNames,
    ...douyinEmojiImageNames
  ]);
  function collectDouyinEmojiSymbols(content, max = 4) {
    const symbols = [];
    for (const match of content.matchAll(/\[([^\]]{1,16})\]/gu)) {
      const symbol = douyinEmojiSymbols[match[1].trim()];
      if (symbol) symbols.push(symbol);
    }
    return symbols.slice(0, max);
  }
  function splitDouyinEmojiContent(content, max = 64) {
    const parts = [];
    let lastIndex = 0;
    let emojiCount = 0;
    for (const match of content.matchAll(/\[([^\]]{1,16})\]/gu)) {
      if (emojiCount >= max) break;
      const index = match.index ?? 0;
      const placeholder = match[0];
      const name = match[1].trim();
      if (!douyinEmojiKnownNames.has(name)) continue;
      if (index > lastIndex) {
        parts.push({ type: "text", text: content.slice(lastIndex, index) });
      }
      parts.push({ type: "emoji", name, placeholder });
      emojiCount += 1;
      lastIndex = index + placeholder.length;
    }
    if (lastIndex < content.length) {
      parts.push({ type: "text", text: content.slice(lastIndex) });
    }
    return parts;
  }
  function stripDouyinEmojiPlaceholders(content, stripUnknown = false) {
    return content.replace(
      /\[([^\]]{1,16})\]/gu,
      (placeholder, name) => stripUnknown || douyinEmojiKnownNames.has(name.trim()) ? "" : placeholder
    ).trim();
  }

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

  // src/browserDycastCapture.ts
  var webcastSdkVersion = "1.0.15";
  var relayUrl = `${location.origin.replace(/^http/u, "ws")}/relay`;
  var socketBaseUrl = `${location.origin.replace(/^http/u, "ws")}/socket/webcast/im/push/v2/`;
  var roomInput = new URLSearchParams(location.search).get("room")?.trim() ?? "";
  var stateEl = document.querySelector("#state");
  var roomEl = document.querySelector("#room");
  var logEl = document.querySelector("#log");
  var relay;
  var liveSocket;
  var heartbeatTimer;
  var statusTimer;
  var connectTimeoutTimer;
  var reconnectTimer;
  var currentLiveInfo;
  var relayConnected = false;
  var socketConnected = false;
  var messageCount = 0;
  var fallbackMessageSequence = 0;
  var lastMessageAt;
  var pendingRelayPayloads = [];
  var connectAttempt = 0;
  var maxConnectAttempts = 5;
  var connectedStatusText = "\u6D4F\u89C8\u5668\u91C7\u96C6\u5DF2\u8FDE\u63A5";
  var connectedHeartbeatText = "\u6D4F\u89C8\u5668\u91C7\u96C6\u5DF2\u8FDE\u63A5\u5FC3\u8DF3";
  var connectedHeartbeatCount = 0;
  var defaultSocketParams = {
    aid: "6383",
    app_name: "douyin_web",
    browser_language: "zh-CN",
    browser_name: "Mozilla",
    browser_online: "true",
    browser_platform: "Win32",
    browser_version: navigator.userAgent.replace(/^Mozilla\//u, ""),
    compress: "gzip",
    cookie_enabled: "true",
    device_platform: "web",
    did_rule: "3",
    endpoint: "live_pc",
    heartbeatDuration: "0",
    host: "https://live.douyin.com",
    identity: "audience",
    im_path: "/webcast/im/fetch/",
    insert_task_id: "",
    live_id: "1",
    live_reason: "",
    need_persist_msg_count: "15",
    screen_height: String(window.screen.height || 1080),
    screen_width: String(window.screen.width || 1920),
    support_wrds: "1",
    tz_name: "Asia/Shanghai",
    update_version_code: webcastSdkVersion,
    version_code: "180800",
    webcast_sdk_version: webcastSdkVersion
  };
  function setState(text, state = "loading") {
    if (stateEl) stateEl.textContent = text;
    appendLog(state === "connected" && text === connectedStatusText ? connectedHeartbeatText : text);
    sendRelay({
      kind: "status",
      text,
      room: roomInput,
      status: {
        state,
        room: roomInput,
        text,
        connected: state === "connected",
        pageOpen: true,
        socketConnected,
        relayConnected,
        updatedAt: Date.now(),
        lastMessageAt,
        messageCount
      }
    });
  }
  function appendLog(text) {
    if (!logEl) return;
    if (text === connectedHeartbeatText) {
      connectedHeartbeatCount += 1;
      let line2 = logEl.querySelector("[data-heartbeat='connected']");
      if (!line2) {
        line2 = document.createElement("div");
        line2.dataset.heartbeat = "connected";
        logEl.prepend(line2);
      }
      line2.textContent = `${(/* @__PURE__ */ new Date()).toLocaleTimeString()} ${connectedHeartbeatText} x${connectedHeartbeatCount}`;
      return;
    }
    connectedHeartbeatCount = 0;
    const line = document.createElement("div");
    line.textContent = `${(/* @__PURE__ */ new Date()).toLocaleTimeString()} ${text}`;
    logEl.prepend(line);
    while (logEl.childElementCount > 18) logEl.lastElementChild?.remove();
  }
  function connectRelay() {
    relay = new WebSocket(relayUrl);
    relay.addEventListener("open", () => {
      relayConnected = true;
      for (const payload of pendingRelayPayloads.splice(0)) {
        sendRelay(payload);
      }
      setState(
        socketConnected ? "\u6D4F\u89C8\u5668\u91C7\u96C6\u5DF2\u8FDE\u63A5" : "\u91C7\u96C6\u9875\u5DF2\u8FDE\u63A5\u4E3B\u7A0B\u5E8F",
        socketConnected ? "connected" : "loading"
      );
    });
    relay.addEventListener("close", () => {
      relayConnected = false;
      window.setTimeout(connectRelay, 1500);
    });
    relay.addEventListener("error", () => {
      relayConnected = false;
    });
  }
  function sendRelay(payload) {
    const text = JSON.stringify(payload);
    if (relay?.readyState === WebSocket.OPEN) {
      relay.send(text);
      return;
    }
    pendingRelayPayloads.push(payload);
    while (pendingRelayPayloads.length > 20) pendingRelayPayloads.shift();
  }
  async function main() {
    connectRelay();
    if (!roomInput) {
      setState("\u7F3A\u5C11\u76F4\u64AD\u95F4\u623F\u95F4\u53F7", "error");
      return;
    }
    if (roomEl) roomEl.textContent = roomInput;
    await connectOnce();
  }
  async function connectOnce() {
    connectAttempt += 1;
    setState(`\u51C6\u5907\u8FDE\u63A5\uFF08\u7B2C ${connectAttempt} \u6B21\uFF09`, "loading");
    const info = await getLiveInfo(roomInput);
    if (!info.roomId || !info.uniqueId) throw new Error("\u65E0\u6CD5\u89E3\u6790\u76F4\u64AD\u95F4\u4FE1\u606F");
    currentLiveInfo = info;
    if (info.status !== 2) appendLog("\u76F4\u64AD\u72B6\u6001\u4E0D\u662F\u5F00\u64AD\u72B6\u6001\uFF0C\u4ECD\u4F1A\u5C1D\u8BD5\u8FDE\u63A5");
    setState(`\u5DF2\u89E3\u6790\u623F\u95F4 ${info.roomId}`, "loading");
    await warmUserCookie();
    const imInfo = await getImInfo(info) ?? makeFallbackImInfo(info.roomId, info.uniqueId);
    setState("\u6B63\u5728\u751F\u6210\u76F4\u64AD\u7B7E\u540D", "signing");
    const signature = await getSignature(info.roomId, info.uniqueId);
    if (!signature) throw new Error("\u65E0\u6CD5\u751F\u6210 WSS \u7B7E\u540D");
    openLiveSocket(info, imInfo, signature);
  }
  async function getLiveInfo(room) {
    let html = "";
    for (let index = 0; index < 2; index += 1) {
      const response = await fetch(`/dylive/${encodeURIComponent(room)}`, {
        headers: {
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7"
        }
      });
      html = await response.text();
      const info = parseLiveHtml(html);
      if (info.roomId) return info;
    }
    return parseLiveHtml(html);
  }
  async function warmUserCookie() {
    try {
      await fetch("/dylive/webcast/user/", {
        method: "HEAD",
        headers: {
          "X-Secsdk-Csrf-Request": "1",
          "X-Secsdk-Csrf-Version": "1.2.22"
        }
      });
    } catch {
      appendLog("\u7528\u6237 cookie \u9884\u70ED\u5931\u8D25\uFF0C\u7EE7\u7EED\u5C1D\u8BD5");
    }
  }
  async function getImInfo(info) {
    try {
      const baseParams = {
        aid: "6383",
        app_name: "douyin_web",
        browser_language: "zh-CN",
        browser_name: "Mozilla",
        browser_online: "true",
        browser_platform: "Win32",
        browser_version: defaultSocketParams.browser_version,
        cookie_enabled: "true",
        cursor: "",
        device_id: "",
        device_platform: "web",
        did_rule: "3",
        endpoint: "live_pc",
        fetch_rule: "1",
        identity: "audience",
        insert_task_id: "",
        internal_ext: "",
        last_rtt: "0",
        live_id: "1",
        live_pc: info.roomId,
        live_reason: "",
        msToken: createMsToken(184),
        need_persist_msg_count: "15",
        resp_content_type: "protobuf",
        room_id: info.roomId,
        screen_height: defaultSocketParams.screen_height,
        screen_width: defaultSocketParams.screen_width,
        support_wrds: "1",
        tz_name: "Asia/Shanghai",
        user_unique_id: info.uniqueId,
        version_code: "180800"
      };
      const aBogus = getAbogus(stringifyPlainParams({ ...baseParams, live_pc: info.roomId }), navigator.userAgent);
      const response = await fetch(`/dylive/webcast/im/fetch/?${stringifyPlainParams({ ...baseParams, a_bogus: aBogus })}`, {
        headers: {
          Accept: "application/x-protobuf,application/octet-stream,*/*"
        }
      });
      const decoded = decodeResponse(new Uint8Array(await response.arrayBuffer()));
      if (!decoded.cursor && !decoded.internalExt) return void 0;
      return {
        cursor: decoded.cursor || "",
        internalExt: decoded.internalExt || ""
      };
    } catch {
      appendLog("im/fetch \u5931\u8D25\uFF0C\u4F7F\u7528 fallback cursor");
      return void 0;
    }
  }
  async function getSignature(roomId, uniqueId) {
    const stubResponse = await fetch(`/dycast-stub?roomId=${encodeURIComponent(roomId)}&uniqueId=${encodeURIComponent(uniqueId)}`);
    const { stub } = await stubResponse.json();
    if (!stub) return "";
    const signer = await waitForSigner(12e3);
    if (!signer) return "";
    const result = signer({ "X-MS-STUB": stub });
    return result?.["X-Bogus"] || "";
  }
  async function waitForSigner(timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const signer = window.byted_acrawler?.frontierSign;
      if (signer) return signer;
      setState("\u7B49\u5F85\u76F4\u64AD\u7B7E\u540D\u811A\u672C", "signing");
      await sleep(250);
    }
    return void 0;
  }
  function openLiveSocket(info, imInfo, signature) {
    const params = {
      ...defaultSocketParams,
      room_id: info.roomId,
      user_unique_id: info.uniqueId,
      cursor: imInfo.cursor,
      internal_ext: imInfo.internalExt,
      signature
    };
    liveSocket?.close();
    socketConnected = false;
    if (heartbeatTimer) window.clearTimeout(heartbeatTimer);
    if (statusTimer) window.clearInterval(statusTimer);
    if (connectTimeoutTimer) window.clearTimeout(connectTimeoutTimer);
    setState("\u6B63\u5728\u8FDE\u63A5\u76F4\u64AD WebSocket", "connecting");
    liveSocket = new WebSocket(`${socketBaseUrl}?${stringifyPlainParams(params)}`);
    liveSocket.binaryType = "arraybuffer";
    connectTimeoutTimer = window.setTimeout(() => {
      if (!socketConnected) {
        setState("\u76F4\u64AD WebSocket \u8FDE\u63A5\u8D85\u65F6", "error");
        liveSocket?.close();
        scheduleReconnect("\u76F4\u64AD WebSocket \u8FDE\u63A5\u8D85\u65F6");
      }
    }, 2e4);
    liveSocket.addEventListener("open", () => {
      socketConnected = true;
      connectAttempt = 0;
      if (connectTimeoutTimer) window.clearTimeout(connectTimeoutTimer);
      setState(connectedStatusText, "connected");
      ping();
      statusTimer = window.setInterval(() => {
        setState(connectedStatusText, "connected");
      }, 5e3);
    });
    liveSocket.addEventListener("message", (event) => {
      lastMessageAt = Date.now();
      handleSocketData(new Uint8Array(event.data)).catch((error) => {
        appendLog(error instanceof Error ? error.message : String(error));
      });
    });
    liveSocket.addEventListener("close", () => {
      socketConnected = false;
      setState("\u6D4F\u89C8\u5668\u91C7\u96C6\u5DF2\u65AD\u5F00", "disconnected");
      if (heartbeatTimer) window.clearTimeout(heartbeatTimer);
      if (statusTimer) window.clearInterval(statusTimer);
      if (connectTimeoutTimer) window.clearTimeout(connectTimeoutTimer);
      scheduleReconnect("\u76F4\u64AD WebSocket \u5DF2\u65AD\u5F00", "disconnected");
    });
    liveSocket.addEventListener("error", () => {
      socketConnected = false;
      setState("\u6D4F\u89C8\u5668\u91C7\u96C6\u8FDE\u63A5\u9519\u8BEF", "error");
      scheduleReconnect("\u6D4F\u89C8\u5668\u91C7\u96C6\u8FDE\u63A5\u9519\u8BEF");
    });
  }
  function scheduleReconnect(reason, state = "error") {
    if (socketConnected || reconnectTimer) return;
    if (connectAttempt >= maxConnectAttempts) {
      setState(`${reason}\uFF0C\u5DF2\u8FBE\u5230\u6700\u5927\u91CD\u8BD5\u6B21\u6570`, state);
      return;
    }
    const delay = Math.min(1500 + connectAttempt * 1200, 6500);
    setState(`${reason}\uFF0C${Math.round(delay / 1e3)} \u79D2\u540E\u91CD\u8BD5`, state);
    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = void 0;
      connectOnce().catch((error) => {
        setState(error instanceof Error ? error.message : String(error), "error");
        scheduleReconnect(error instanceof Error ? error.message : String(error));
      });
    }, delay);
  }
  async function handleSocketData(bytes) {
    const frame = decodePushFrame(bytes);
    let payload = frame.payload;
    if (!payload) return;
    const headers = frame.headersList ?? {};
    if (headers["compress_type"] === "gzip") {
      payload = await inflateGzip(payload);
    }
    const response = decodeResponse(payload);
    if (response.needAck) {
      sendAck(response.internalExt || headers["im-internal_ext"] || "", frame.logId);
    }
    const messages = response.messages ?? [];
    for (let index = 0; index < messages.length; index += 1) {
      const message = messages[index];
      if (!message.payload) continue;
      const relayId = nextRelayMessageId(message, index, response.cursor, frame.seqId, frame.logId);
      const parsed = parseKnownMessage(message.method ?? "", message.payload, relayId);
      if (parsed) {
        messageCount += 1;
        lastMessageAt = Date.now();
        sendRelay({ kind: "message", message: parsed, raw: { method: message.method, msgId: message.msgId }, room: roomInput });
      }
    }
  }
  function nextRelayMessageId(message, ordinal = 0, responseCursor = "", frameSequence = "", frameLogId = "") {
    // Message.offset is the stream-level identity. It stays stable when a
    // response is replayed, while msgId/cursor/payload can be reused by rapid
    // single-gift bursts.
    const offset = normalizeIdentifier(message?.offset);
    if (offset && offset !== "0") return `offset-${offset}`;

    // If an older response omits offset, use the push frame identity plus the
    // position in that frame. This preserves real repeated gifts while still
    // filtering an exact frame replay.
    const sequence = normalizeIdentifier(frameSequence);
    const logId = normalizeIdentifier(frameLogId);
    const frameId = sequence || logId ? `${sequence}-${logId}` : "";
    if (frameId) {
      const upstreamId = normalizeIdentifier(message?.msgId);
      return `frame-${frameId}-${ordinal}-${upstreamId || messagePayloadFingerprint(message?.payload)}`;
    }

    // Last-resort upstream identity for old servers that provide neither
    // offset nor a frame id.
    const upstreamId = normalizeIdentifier(message?.msgId);
    if (upstreamId && upstreamId !== "0") return `msg-${upstreamId}`;
    fallbackMessageSequence += 1;
    return `${Date.now()}-${fallbackMessageSequence}`;
  }
  function messagePayloadFingerprint(payload) {
    const bytes = payload instanceof Uint8Array ? payload : new Uint8Array(payload || []);
    let hash = 2166136261;
    for (const byte of bytes) hash = Math.imul(hash ^ byte, 16777619);
    return (hash >>> 0).toString(16);
  }
  function parseKnownMessage(method, payload, id) {
    try {
      if (method === "WebcastGiftMessage") return giftToLiveMessage(decodeGiftMessage(payload), id, currentLiveInfo);
      if (method === "WebcastChatMessage") {
        const message = decodeChatMessage(payload);
        return chatToLiveMessage(message, method, id);
      }
      if (method === "WebcastEmojiChatMessage") {
        const message = decodeEmojiChatMessage(payload);
        const rich = richEmojiContent(message.emojiContent) ?? plainEmojiContent(textToPlain(message.emojiContent));
        return userMessage("chat", method, id, message.user, rich.content, rich, message.publicAreaCommon?.userLabel);
      }
      if (method === "WebcastMemberMessage") {
        const message = decodeMemberMessage(payload);
        const openMessage = memberOpenToLiveMessage(message, method, id);
        if (openMessage) return openMessage;
        return userMessage("enter", method, id, message.user, "\u8FDB\u5165\u76F4\u64AD\u95F4");
      }
      if (method === "WebcastFansclubMessage") {
        return fansclubOpenToLiveMessage(decodeFansclubMessage(payload), method, id);
      }
      if (method === "WebcastLikeMessage") {
        const message = decodeLikeMessage(payload);
        return userMessage("like", method, id, message.user, "\u70B9\u4E86\u4E00\u4E2A\u5927\u5927\u7684\u8D5E~", {
          likeCount: Math.max(0, Math.floor(Number(message.count) || 0)),
          likeTotalCount: Math.max(0, Math.floor(Number(message.total) || 0))
        });
      }
      if (method === "WebcastSocialMessage") {
        const message = decodeSocialMessage(payload);
        if (isShareSocialMessage(message) && !isFollowSocialMessage(message)) return void 0;
        return userMessage("follow", method, id, message.user, "\u5173\u6CE8\u4E86\u4E3B\u64AD");
      }
    } catch {
      return void 0;
    }
    return void 0;
  }
  function isMemberUser(user, publicBadge) {
    if (!user || typeof user !== "object") return isMemberBadge(publicBadge);
    const active = value => value === true || value === 1 ||
      (typeof value === "string" && /^(?:true|1|yes|y|member|vip|subscriber|active)$/i.test(value.trim()));
    const flags = ["member", "isMember", "is_member", "isVip", "is_vip", "vip", "subscribed", "subscriber", "isSubscriber", "is_subscriber", "isSubscribed", "is_subscribed"];
    if (flags.some(key => active(user[key]))) return true;
    const infoFlags = [...flags, "active", "isActive", "is_active"];
    const infos = [user.subscribe, user.subscribeInfo, user.subscribe_info, user.memberInfo, user.member_info, user.vipInfo, user.vip_info, user.userVipInfo, user.user_vip_info];
    if (infos.some(info => info && typeof info === "object" && infoFlags.some(key => active(info[key])))) return true;
    const privileges = [user.privilege, user.privileges, user.privilegeInfo, user.privilege_info];
    if (privileges.some(info => info && ["member", "vip"].some(key => active(info[key])))) return true;
    const badges = [
      user.badge, user.badges, user.badgeList, user.badge_list, user.BadgeList,
      user.badgeImageList, user.badge_image_list, user.BadgeImageList, user.badgeImageListV2,
      user.badge_image_list_v2, user.newBadgeImageList, user.new_badge_image_list, publicBadge,
    ].flat();
    return badges.some(badge => isMemberBadge(badge) ||
      (badge && typeof badge === "object" && flags.some(key => active(badge[key]))));
  }

  function isMemberBadge(badge) {
    // The live subscription badge can carry an icon and an empty name.
    const imageType = badge?.imageType ?? badge?.image_type;
    if (imageType === 59 || imageType === "59") return true;
    const badgeName = value => typeof value === "string" &&
      /^(?:(?:月度|直播间?|超级)?会员|vip|member|subscriber)(?:\s*(?:lv\.?\s*)?\d+)?$/iu.test(value.trim());
    return badgeName(badge) || [badge, badge?.content].some(label => label &&
      ["name", "Name", "title", "text", "displayText", "display_text", "alternativeText", "alternative_text"]
        .some(key => badgeName(label[key])));
  }
  function userIdentity(user, publicBadge) {
    const text = collectStrings(user).join(" ");
    return {
      member: isMemberUser(user, publicBadge),
      guard: /starGuard|star_guard|guard|\u661f\u5b88\u62a4/iu.test(text)
    };
  }
  function userTemplateId(user, nickname) {
    return user?.displayId || user?.uniqueId || user?.shortId || user?.id || user?.secUid || nickname;
  }
  function publicDouyinId(user) {
    const value = user?.displayId || user?.display_id || user?.uniqueId || user?.unique_id;
    return value === undefined || value === null || String(value).trim() === "" ? undefined : String(value).trim();
  }
  function userMessage(type, rawType, id, user, content, extras = {}, publicBadge) {
    const nickname = userName(user);
    const identity = userIdentity(user, publicBadge);
    return {
      id,
      type,
      rawType,
      userId: user?.id || user?.secUid || nickname,
      douyinId: publicDouyinId(user),
      nickname,
      avatarUrl: user?.avatarThumb?.urlList?.[0],
      fanBadgeName: user?.fansClub?.data?.clubName,
      fanBadgeLevel: user?.fansClub?.data?.level,
      consumeLevel: Number(user?.consumeDiamondLevel || user?.payGrade?.level || 0) || void 0,
      consumeBadgeImageUrl: consumeBadgeImage(user),
      member: identity.member,
      guard: identity.guard,
      content,
      timestamp: Date.now(),
      ...extras
    };
  }
  function chatToLiveMessage(message, rawType, id) {
    const rich = richEmojiContent(message.rtfContentV2, message.content) ??
      richEmojiContent(message.rtfContent, message.content) ??
      plainEmojiContent(message.content || textToPlain(message.rtfContentV2) || textToPlain(message.rtfContent));
    return userMessage("chat", rawType, id, message.user, rich.content, rich, message.publicAreaCommon?.userLabel);
  }
  function giftToLiveMessage(message, id, liveInfo) {
    if (!isGiftForCurrentAnchor(message, liveInfo)) return void 0;
    const user = message.user;
    const gift = message.gift;
    const giftName = gift?.name || gift?.describe || "\u793C\u7269";
    const count = Number(message.repeatCount || message.comboCount || message.count || 1) || 1;
    const nickname = realUserName(user);
    if (!nickname) return void 0;
    const consumeBadgeUrl = consumeBadgeImage(user);
    const giftImageUrl = usableGiftImageUrl(gift?.image?.urlList?.[0] || gift?.icon?.urlList?.[0], consumeBadgeUrl);
    const identity = userIdentity(user);
    // The relay id identifies the actual transport frame. The decoded Common.msgId
    // is not guaranteed to be unique for rapid single gifts, so it must not replace
    // the frame identity used by downstream deduplication.
    const eventId = normalizeIdentifier(id) || normalizeIdentifier(message.common?.msgId);
    const comboId = normalizeIdentifier(message.groupId);
    // Combo gifts may omit numeric zero on the wire. Only infer an active
    // lifecycle for combo-capable gifts; ordinary gifts remain independent.
    const repeatEnd = message.repeatEnd ?? (gift?.combo === true ? 0 : void 0);
    return {
      id: eventId || comboId || id,
      type: "gift",
      rawType: "WebcastGiftMessage",
      roomId: normalizeIdentifier(message.common?.roomId || liveInfo?.roomId) || void 0,
      userId: userTemplateId(user, nickname),
      douyinId: publicDouyinId(user),
      nickname,
      avatarUrl: user?.avatarThumb?.urlList?.[0],
      fanBadgeName: user?.fansClub?.data?.clubName,
      fanBadgeLevel: user?.fansClub?.data?.level,
      consumeLevel: Number(user?.consumeDiamondLevel || user?.payGrade?.level || 0) || void 0,
      consumeBadgeImageUrl: consumeBadgeUrl,
      member: identity.member,
      guard: identity.guard,
      content: `${nickname} \u9001\u51FA ${giftName} x${count}`,
      giftId: gift?.id || message.giftId,
      giftName,
      giftCount: count,
      giftValue: gift?.diamondCount,
      giftImageUrl,
      giftEventId: eventId || void 0,
      giftComboId: comboId || void 0,
      giftRepeatEnd: repeatEnd === void 0 ? void 0 : Number(repeatEnd) !== 0,
      timestamp: Date.now()
    };
  }
  function isGiftForCurrentAnchor(message, liveInfo) {
    const liveRoomId = normalizeIdentifier(liveInfo?.roomId);
    const messageRoomId = normalizeIdentifier(message.common?.roomId);
    if (liveRoomId && messageRoomId && liveRoomId !== messageRoomId) return false;
    return true;
  }
  function isShareSocialMessage(message) {
    const shareType = normalizeIdentifier(message.shareType);
    if (shareType && shareType !== "0") return true;
    if (message.shareTarget?.trim()) return true;
    return /\u5206\u4eab|\u8f6c\u53d1|share|repost/iu.test(collectStrings(message).join(" "));
  }
  function isFollowSocialMessage(message) {
    const followCount = normalizeIdentifier(message.followCount);
    return Boolean(followCount && followCount !== "0");
  }
  function normalizeIdentifier(value) {
    return value === void 0 || value === null ? "" : String(value).trim();
  }
  function memberOpenToLiveMessage(message, rawType, id) {
    const text = joinTextValues(
      message.actionDescription,
      message.popStr,
      textToPlain(message.anchorDisplayText)
    );
    if (isTechnicalEffectText(text)) return void 0;
    if (!/会员|月度会员|vip|member|subscribe/iu.test(text) || !isOpenActionText(text)) return void 0;
    return openGiftMessage(rawType, id, message.user, text || "\u5F00\u901A\u4F1A\u5458", "\u4F1A\u5458\u5F00\u901A");
  }
  function fansclubOpenToLiveMessage(message, rawType, id) {
    const text = joinTextValues(
      message.content,
      message.upgradePrivilege?.content,
      message.upgradePrivilege?.description
    );
    if (isTechnicalEffectText(text)) return void 0;
    const isStarGuard = /星守护|star[\s_-]*guard/iu.test(text) && isSubscriptionActionText(text);
    if (!isStarGuard) return void 0;
    return openGiftMessage(rawType, id, message.user, text || "\u5F00\u901A\u661F\u5B88\u62A4", "\u661F\u5B88\u62A4\u5F00\u901A");
  }
  function openGiftMessage(rawType, id, user, content, giftName) {
    const nickname = realUserName(user);
    if (!nickname) return void 0;
    const identity = userIdentity(user);
    return {
      id,
      type: "gift",
      rawType,
      userId: userTemplateId(user, nickname),
      douyinId: publicDouyinId(user),
      nickname,
      avatarUrl: user?.avatarThumb?.urlList?.[0],
      fanBadgeName: user?.fansClub?.data?.clubName,
      fanBadgeLevel: user?.fansClub?.data?.level,
      consumeLevel: Number(user?.consumeDiamondLevel || user?.payGrade?.level || 0) || void 0,
      consumeBadgeImageUrl: consumeBadgeImage(user),
      member: identity.member || giftName === "\u4F1A\u5458\u5F00\u901A",
      guard: identity.guard || giftName === "\u661F\u5B88\u62A4\u5F00\u901A",
      content,
      giftName,
      giftCount: 1,
      timestamp: Date.now()
    };
  }
  function isOpenActionText(text) {
    return /开通|续费|订阅|购买|加入|升级|点亮|open|opened|renew|subscribe|subscribed|upgrade/iu.test(text);
  }
  function isSubscriptionActionText(text) {
    return /开通|续费|订阅|购买|加入|点亮|open|opened|renew|subscribe|subscribed/iu.test(text) &&
      !/等级升级|升级.*(?:特权|粉丝团|灯牌)|(?:特权|粉丝团|灯牌).*升级|level\s*upgrade|upgrade.*(?:privilege|fans?\s*club|badge)/iu.test(text);
  }
  function isTechnicalEffectText(text) {
    return /\{\\?0:user\}|https?:\/\/|#[0-9a-f]{6}|tplv-obj\.image|subscribe_enter_effect|enter_effect_config|pico_enter_effect/iu.test(
      text
    );
  }
  function joinTextValues(...values) {
    return values.map((value) => value?.trim()).filter(Boolean).join(" ");
  }
  function textToPlain(text) {
    if (!text) return "";
    return joinTextValues(
      text.defaultPattern,
      ...(text.pieces ?? []).map(
        (piece) => joinTextValues(
          piece.stringValue,
          piece.patternRefValue?.defaultPattern,
          piece.userValue?.user?.nickname,
          piece.userValue?.user?.desensitizedNickname
        )
      )
    );
  }
  function isDouyinFusionEmoji(source) {
    return typeof source === "string" && /(?:^|\/)fusion_emoji\//iu.test(source.split(/[?#]/u, 1)[0]);
  }
  function richEmojiContent(text, fallbackContent = "") {
    const pieces = (text?.pieces ?? []).map((piece) => {
      const image = piece.imageValue?.image;
      const src = image?.urlList?.find((url) => /^https?:\/\//iu.test(url));
      if (src) {
        const fusion = isDouyinFusionEmoji(image.uri) || image.urlList.some(isDouyinFusionEmoji);
        const alt = normalizeEmojiAlt(piece.stringValue || piece.patternRefValue?.defaultPattern);
        return {
          type: "emoji", src, fusion,
          alt: alt || (fusion ? "[合成表情]" : "[表情]"),
          composite: fusion || isLegacyCompositeEmoji(alt, image)
        };
      }
      return { type: "text", text: piece.stringValue || piece.patternRefValue?.defaultPattern ||
        piece.userValue?.user?.nickname || piece.userValue?.user?.desensitizedNickname || "" };
    });
    if (!pieces.some((piece) => piece.type === "emoji")) return void 0;

    const pattern = text.defaultPattern || "";
    const references = [...pattern.matchAll(/\\?\{(\d+)(?::[^{}]*)?\}/gu)];
    let contentParts = pieces;
    if (references.length && references.every((match) => pieces[Number(match[1])])) {
      contentParts = [];
      let cursor = 0;
      for (const match of references) {
        if (match.index > cursor) contentParts.push({ type: "text", text: pattern.slice(cursor, match.index) });
        contentParts.push(pieces[Number(match[1])]);
        cursor = match.index + match[0].length;
      }
      if (cursor < pattern.length) contentParts.push({ type: "text", text: pattern.slice(cursor) });
    }

    contentParts = contentParts.filter(part => part.type !== "text" || part.text);
    // Fusion RTF already contains the final text and the resolved images.
    // Chat.content is the old representation with the original ingredients.
    if (!contentParts.some(part => part.fusion)) {
      contentParts = collapseLegacyCompositeParts(contentParts);
      if (fallbackContent && fallbackContent !== pattern) {
        contentParts = placeRichEmojiInBody(fallbackContent, contentParts.filter(part => part.type === "emoji"));
      }
    }
    contentParts = contentParts.flatMap(part => part.type === "text"
      ? plainEmojiParts(part.text)
      : [{ type: "emoji", src: part.src, alt: part.alt, ...(part.composite ? { composite: true } : {}) }]
    );
    const emojiImageItems = contentParts.filter((part) => part.type === "emoji").map(({ src, alt, composite }) => ({ src, alt, ...(composite ? { composite: true } : {}) }));
    return {
      content: contentParts.filter((part) => part.type === "text").map((part) => part.text).join(""),
      contentParts, emojiImageItems, emojiImages: emojiImageItems.map((item) => item.src), emojiSymbols: []
    };
  }
  function isLegacyCompositeEmoji(alt, image) {
    return /合成|组合|融合|复合|拼接|compound|composite|combined|combine|merged|merge|mix(?:ed)?/iu.test(
      [alt, image.content?.name, image.content?.alternativeText, image.uri].filter(Boolean).join(" ")
    ) || (image.imageType === undefined && alt === "[表情]" && Number(image.height) > 0 &&
      Number(image.width) / Number(image.height) >= 1.8);
  }
  function collapseLegacyCompositeParts(parts) {
    const output = [];
    for (const part of parts) {
      // The legacy RTF representation emits two component slots, then the
      // combined asset. Each combined asset only replaces its own two slots.
      const previous = output.slice(-2);
      const hasComponents = previous.length === 2 && previous.every(item => item.type === "emoji" && !item.composite);
      if (part.type === "emoji" && hasComponents && part.composite) {
        output.splice(-2, 2, { ...part, composite: true, componentLabels: previous.map(item => item.alt).join("") });
      } else {
        output.push(part);
      }
    }
    return output;
  }

  function placeRichEmojiInBody(body, images) {
    const slots = images.map(part => ({
      part,
      used: false,
      labels: part.componentLabels ? [part.componentLabels + part.alt, part.componentLabels, part.alt] : [part.alt]
    }));
    const parts = [];
    let remaining = body;
    while (remaining) {
      let best;
      for (const slot of slots) {
        for (const label of slot.labels) {
          const at = remaining.indexOf(label);
          if (at < 0) continue;
          if (!best || at < best.at || (at === best.at && (label.length > best.label.length ||
              (label.length === best.label.length && best.slot.used && !slot.used)))) {
            best = { at, label, slot };
          }
        }
      }
      if (!best) break;
      if (best.at) parts.push({ type: "text", text: remaining.slice(0, best.at) });
      parts.push(best.slot.part);
      best.slot.used = true;
      remaining = remaining.slice(best.at + best.label.length);
    }
    if (remaining) parts.push({ type: "text", text: remaining });
    parts.push(...slots.filter(slot => !slot.used).map(slot => slot.part));
    return parts;
  }
  function plainEmojiParts(content) {
    return splitDouyinEmojiContent(content).map(part => part.type === "text" ? part : {
      type: "emoji", src: part.placeholder, alt: part.placeholder
    });
  }
  function plainEmojiContent(rawContent) {
    const parts = plainEmojiParts(rawContent);
    const emojiImageItems = parts.filter(part => part.type === "emoji").map(({src, alt}) => ({src, alt}));
    return {
      content: emojiImageItems.length ? stripDouyinEmojiPlaceholders(rawContent) : rawContent,
      contentParts: emojiImageItems.length ? parts : undefined,
      emojiImageItems,
      emojiImages: [],
      emojiSymbols: collectDouyinEmojiSymbols(rawContent)
    };
  }
  function normalizeEmojiAlt(value) {
    const clean = value?.trim();
    if (!clean) return void 0;
    const match = clean.match(/\[[^\]]{1,16}\]/u);
    if (match) return match[0];
    return clean.startsWith("[") && clean.endsWith("]") ? clean : `[${clean.replace(/^\[|\]$/gu, "")}]`;
  }

  function collectStrings(value, output = [], depth = 0) {
    if (depth > 5 || value === void 0 || value === null || output.length > 80) return output;
    if (typeof value === "string") {
      if (value.trim()) output.push(value.trim());
      return output;
    }
    if (typeof value === "number" || typeof value === "boolean") return output;
    if (Array.isArray(value)) {
      for (const item of value) collectStrings(item, output, depth + 1);
      return output;
    }
    if (typeof value === "object") {
      for (const item of Object.values(value)) collectStrings(item, output, depth + 1);
    }
    return output;
  }
  function ping() {
    if (liveSocket?.readyState !== WebSocket.OPEN) return;
    liveSocket.send(encodePushFrame({ payloadType: "hb" }));
    heartbeatTimer = window.setTimeout(ping, 1e4);
  }
  function sendAck(internalExt, logId) {
    if (liveSocket?.readyState !== WebSocket.OPEN) return;
    liveSocket.send(
      encodePushFrame({
        payloadType: "ack",
        payload: new TextEncoder().encode(internalExt),
        logId
      })
    );
  }
  async function inflateGzip(payload) {
    if (!("DecompressionStream" in window)) return payload;
    const copy = new Uint8Array(payload.byteLength);
    copy.set(payload);
    const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  function parseLiveHtml(html) {
    const matchRes = html.match(
      /<script\snonce="\S+?"\s>self\.__pace_f\.push\(\[1,"[a-z]?:\[\\"\$\\",\\"\$L\d+\\",null,([\s\S]+?state[\s\S]+?)\]\\n"\]\)<\/script>/
    );
    const source = (matchRes?.[1] ?? html).replace(/\\{1,7}"/g, '"');
    const fields = {
      roomId: /{"state":{[\s\S]*?"roomStore":{[\s\S]*?"roomInfo":{[\s\S]*?"roomId":"([0-9]+?)"/,
      uniqueId: /{"state":{[\s\S]*?"userStore":{[\s\S]*?"odin":{[\s\S]*?"user_unique_id":"([0-9]+?)"/,
      anchorId: [
        /"ownerUserId"\s*:\s*"?([0-9]+)"?/u,
        /"owner_user_id"\s*:\s*"?([0-9]+)"?/u,
        /"anchorId"\s*:\s*"?([0-9]+)"?/u,
        /"owner"\s*:\s*\{[\s\S]*?"id"\s*:\s*"?([0-9]+)"?/u
      ],
      status: /{"state":{[\s\S]*?"roomStore":{[\s\S]*?"roomInfo":{[\s\S]*?"room":{[\s\S]*?"status":([0-9]{1})/
    };
    return {
      roomId: fields.roomId.exec(source)?.[1] ?? "",
      uniqueId: fields.uniqueId.exec(source)?.[1] ?? "",
      anchorId: firstMatch(source, fields.anchorId),
      status: Number(fields.status.exec(source)?.[1] ?? 4)
    };
  }
  function firstMatch(source, patterns) {
    for (const pattern of patterns) {
      const matched = pattern.exec(source)?.[1];
      if (matched) return matched;
    }
    return "";
  }
  function makeFallbackImInfo(roomId, uniqueId) {
    const requestAt = Date.now();
    const now = Date.now();
    return {
      cursor: `${uniqueId}-${now}`,
      internalExt: `internal_src:dim|wss_push_room_id:${roomId}|wss_push_did:${uniqueId}|first_req_ms:${requestAt}|fetch_time:${now}|seq:1|wss_info:0-${now}-0-0|wrds_v:74972503855`
    };
  }
  function stringifyPlainParams(params) {
    return Object.keys(params).reduce((text, key) => {
      const value = params[key] ?? "";
      return `${text}${text ? "&" : ""}${key}=${value}`;
    }, "");
  }
  function createMsToken(length) {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789=_";
    let result = "";
    for (let index = 0; index < length; index += 1) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
  function userName(user) {
    return user?.nickname || user?.desensitizedNickname || "\u533F\u540D\u7528\u6237";
  }
  function realUserName(user) {
    return user?.nickname || user?.desensitizedNickname || "";
  }
  function firstImageUrl(...images) {
    for (const image of images) {
      const url = image?.urlList?.find((item) => /^https?:\/\//iu.test(item));
      if (url) return url;
    }
    return void 0;
  }
  function consumeBadgeImage(user) {
    return firstImageUrl(
      user?.payGrade?.newImIconWithLevel,
      user?.payGrade?.imIconWithLevel,
      user?.payGrade?.newLiveIcon,
      user?.payGrade?.liveIcon,
      user?.payGrade?.icon,
      user?.payGrade?.gradeIconList?.[0]?.icon
    );
  }
  function usableGiftImageUrl(giftImageUrl, consumeBadgeImageUrl) {
    if (giftImageUrl && consumeBadgeImageUrl && giftImageUrl === consumeBadgeImageUrl) return void 0;
    return giftImageUrl;
  }
  function sleep(ms) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }
  window.addEventListener("beforeunload", () => {
    setState("\u91C7\u96C6\u9875\u5DF2\u5173\u95ED", "disconnected");
    if (reconnectTimer) window.clearTimeout(reconnectTimer);
    if (statusTimer) window.clearInterval(statusTimer);
    liveSocket?.close();
    relay?.close();
  });
  main().catch((error) => {
    setState(error instanceof Error ? error.message : String(error), "error");
    scheduleReconnect(error instanceof Error ? error.message : String(error));
  });
})();
