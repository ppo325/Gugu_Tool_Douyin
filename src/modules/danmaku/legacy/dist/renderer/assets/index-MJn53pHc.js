import {messageTint,compactIcons,paletteSettings} from './randomII.js';
import { normalizeExclusiveFlower, flowerArtwork, flowerSettings, colorChip } from "./exclusiveFlower.js";
import { renderedRanges, extendRanges } from "./badgeRangeEffects.js";
import { displayedNickname } from "./nicknameDisplay.js";
import {refreshFontPicker,removeFontPicker} from './fontSearch.js';
import {normalizeIdentityBadges,identityBadgeStyle,identityBadgeSettings,identityTag,identityDesignPicker,badgeDesign} from './identityBadgeStyle.js';
import {isCompositeEmoji, isMemberEmoji} from './emojiClassification.js';
import {normalizeDualFormBorder,normalizeDualFormState,dualFormSettingFields} from "./dualFormBorder.js";
import {DualFormEffect} from "./dualFormEffect.js";
import {normalizeCowboyBorder,cowboySettingFields} from "./cowboyBorder.js";
import {CowboyEffect} from "./cowboyEffect.js";
import {normalizeExclusiveMoonBoat,exclusiveMoonBoatStyle} from "./exclusiveMoonBoat.js";
import {MoonBoatEffect} from "./moonBoatEffect.js";
import { normalizeExclusiveCrown, exclusiveCrownStyle } from "./exclusiveCrown.js";
import { appendDisplayMessage, pruneDisplayMessages, displayMessageTiming, bodyEntrySeconds } from "./displayMessageQueue.js";
import { redesignedThemeCss, refreshBuiltInThemeCss,newSkinNames,randomIIText } from "./builtInThemeTemplates.js";
import { flushDanmakuConfiguration } from "./configurationFlush.js";
import { updateThemeVisual } from "./themeSettings.js";
import { defaultEntryMediaCooldown, normalizeEntryMediaCooldown, findSpecialUser, personalBadge, personalDualColors, personalColors } from "./specialUsers.js";
import { placeRandomCard } from "./fullscreenRandomLayout.js";
import { normalizeExclusiveRocket, exclusiveRocketStyle, ornamentOffsetLimit } from "./exclusiveRocket.js";
import { normalizeExclusiveMoon, exclusiveMoonStyle } from "./exclusiveMoon.js";
import { roundedTextOutline } from "./textOutline.js";
import {isRandomSkin,themeEffectSettings,updateThemeEffects,messageThemeEffects} from "./themeEffects.js";
import { createDefaultFullscreenRandomBadgeEffects as createFullscreenRandomBadgeEffects, fullscreenRandomBadgeRangeKeys, obfuscatedBorderFields, normalizeFullscreenRandomBadgeEffects, validateFullscreenRandomBadgeEffects, resolveFullscreenRandomBadgeRange } from "./badgeRangeEffects.js";
import { HeartbeatEffect } from "./heartbeatEffect.js";
import { ObfuscatedBorderEffect, obfuscatedBorderOutset } from "./obfuscatedBorderEffect.js";
(function () {
  const c = document.createElement("link").relList;
  if (c && c.supports && c.supports("modulepreload")) return;
  for (const x of document.querySelectorAll('link[rel="modulepreload"]')) j(x);
  new MutationObserver((x) => {
    for (const p of x)
      if (p.type === "childList")
        for (const h of p.addedNodes) h.tagName === "LINK" && h.rel === "modulepreload" && j(h);
  }).observe(document, { childList: !0, subtree: !0 });
  function u(x) {
    const p = {};
    return (
      x.integrity && (p.integrity = x.integrity),
      x.referrerPolicy && (p.referrerPolicy = x.referrerPolicy),
      x.crossOrigin === "use-credentials"
        ? (p.credentials = "include")
        : x.crossOrigin === "anonymous"
          ? (p.credentials = "omit")
          : (p.credentials = "same-origin"),
      p
    );
  }
  function j(x) {
    if (x.ep) return;
    x.ep = !0;
    const p = u(x);
    fetch(x.href, p);
  }
})();
var ll = { exports: {} },
  qr = {},
  ol = { exports: {} },
  ce = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var uc;
function Hf() {
  if (uc) return ce;
  uc = 1;
  var l = Symbol.for("react.element"),
    c = Symbol.for("react.portal"),
    u = Symbol.for("react.fragment"),
    j = Symbol.for("react.strict_mode"),
    x = Symbol.for("react.profiler"),
    p = Symbol.for("react.provider"),
    h = Symbol.for("react.context"),
    z = Symbol.for("react.forward_ref"),
    E = Symbol.for("react.suspense"),
    F = Symbol.for("react.memo"),
    S = Symbol.for("react.lazy"),
    O = Symbol.iterator;
  function I(b) {
    return b === null || typeof b != "object"
      ? null
      : ((b = (O && b[O]) || b["@@iterator"]), typeof b == "function" ? b : null);
  }
  var Z = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    oe = Object.assign,
    Q = {};
  function $(b, N, re) {
    ((this.props = b), (this.context = N), (this.refs = Q), (this.updater = re || Z));
  }
  (($.prototype.isReactComponent = {}),
    ($.prototype.setState = function (b, N) {
      if (typeof b != "object" && typeof b != "function" && b != null)
        throw Error(
          "setState(...): takes an object of state variables to update or a function which returns an object of state variables.",
        );
      this.updater.enqueueSetState(this, b, N, "setState");
    }),
    ($.prototype.forceUpdate = function (b) {
      this.updater.enqueueForceUpdate(this, b, "forceUpdate");
    }));
  function X() {}
  X.prototype = $.prototype;
  function ae(b, N, re) {
    ((this.props = b), (this.context = N), (this.refs = Q), (this.updater = re || Z));
  }
  var te = (ae.prototype = new X());
  ((te.constructor = ae), oe(te, $.prototype), (te.isPureReactComponent = !0));
  var G = Array.isArray,
    ue = Object.prototype.hasOwnProperty,
    se = { current: null },
    H = { key: !0, ref: !0, __self: !0, __source: !0 };
  function de(b, N, re) {
    var f,
      U = {},
      D = null,
      J = null;
    if (N != null)
      for (f in (N.ref !== void 0 && (J = N.ref), N.key !== void 0 && (D = "" + N.key), N))
        ue.call(N, f) && !H.hasOwnProperty(f) && (U[f] = N[f]);
    var q = arguments.length - 2;
    if (q === 1) U.children = re;
    else if (1 < q) {
      for (var fe = Array(q), Re = 0; Re < q; Re++) fe[Re] = arguments[Re + 2];
      U.children = fe;
    }
    if (b && b.defaultProps) for (f in ((q = b.defaultProps), q)) U[f] === void 0 && (U[f] = q[f]);
    return {
      $$typeof: l,
      type: b,
      key: D,
      ref: J,
      props: U,
      _owner: se.current,
    };
  }
  function be(b, N) {
    return {
      $$typeof: l,
      type: b.type,
      key: N,
      ref: b.ref,
      props: b.props,
      _owner: b._owner,
    };
  }
  function Qe(b) {
    return typeof b == "object" && b !== null && b.$$typeof === l;
  }
  function fn(b) {
    var N = { "=": "=0", ":": "=2" };
    return (
      "$" +
      b.replace(/[=:]/g, function (re) {
        return N[re];
      })
    );
  }
  var Fe = /\/+/g;
  function je(b, N) {
    return typeof b == "object" && b !== null && b.key != null ? fn("" + b.key) : N.toString(36);
  }
  function Ze(b, N, re, f, U) {
    var D = typeof b;
    (D === "undefined" || D === "boolean") && (b = null);
    var J = !1;
    if (b === null) J = !0;
    else
      switch (D) {
        case "string":
        case "number":
          J = !0;
          break;
        case "object":
          switch (b.$$typeof) {
            case l:
            case c:
              J = !0;
          }
      }
    if (J)
      return (
        (J = b),
        (U = U(J)),
        (b = f === "" ? "." + je(J, 0) : f),
        G(U)
          ? ((re = ""),
            b != null && (re = b.replace(Fe, "$&/") + "/"),
            Ze(U, N, re, "", function (Re) {
              return Re;
            }))
          : U != null &&
            (Qe(U) &&
              (U = be(
                U,
                re +
                  (!U.key || (J && J.key === U.key) ? "" : ("" + U.key).replace(Fe, "$&/") + "/") +
                  b,
              )),
            N.push(U)),
        1
      );
    if (((J = 0), (f = f === "" ? "." : f + ":"), G(b)))
      for (var q = 0; q < b.length; q++) {
        D = b[q];
        var fe = f + je(D, q);
        J += Ze(D, N, re, fe, U);
      }
    else if (((fe = I(b)), typeof fe == "function"))
      for (b = fe.call(b), q = 0; !(D = b.next()).done;)
        ((D = D.value), (fe = f + je(D, q++)), (J += Ze(D, N, re, fe, U)));
    else if (D === "object")
      throw (
        (N = String(b)),
        Error(
          "Objects are not valid as a React child (found: " +
            (N === "[object Object]" ? "object with keys {" + Object.keys(b).join(", ") + "}" : N) +
            "). If you meant to render a collection of children, use an array instead.",
        )
      );
    return J;
  }
  function Oe(b, N, re) {
    if (b == null) return b;
    var f = [],
      U = 0;
    return (
      Ze(b, f, "", "", function (D) {
        return N.call(re, D, U++);
      }),
      f
    );
  }
  function ye(b) {
    if (b._status === -1) {
      var N = b._result;
      ((N = N()),
        N.then(
          function (re) {
            (b._status === 0 || b._status === -1) && ((b._status = 1), (b._result = re));
          },
          function (re) {
            (b._status === 0 || b._status === -1) && ((b._status = 2), (b._result = re));
          },
        ),
        b._status === -1 && ((b._status = 0), (b._result = N)));
    }
    if (b._status === 1) return b._result.default;
    throw b._result;
  }
  var me = { current: null },
    L = { transition: null },
    K = {
      ReactCurrentDispatcher: me,
      ReactCurrentBatchConfig: L,
      ReactCurrentOwner: se,
    };
  function R() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return (
    (ce.Children = {
      map: Oe,
      forEach: function (b, N, re) {
        Oe(
          b,
          function () {
            N.apply(this, arguments);
          },
          re,
        );
      },
      count: function (b) {
        var N = 0;
        return (
          Oe(b, function () {
            N++;
          }),
          N
        );
      },
      toArray: function (b) {
        return (
          Oe(b, function (N) {
            return N;
          }) || []
        );
      },
      only: function (b) {
        if (!Qe(b))
          throw Error("React.Children.only expected to receive a single React element child.");
        return b;
      },
    }),
    (ce.Component = $),
    (ce.Fragment = u),
    (ce.Profiler = x),
    (ce.PureComponent = ae),
    (ce.StrictMode = j),
    (ce.Suspense = E),
    (ce.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = K),
    (ce.act = R),
    (ce.cloneElement = function (b, N, re) {
      if (b == null)
        throw Error(
          "React.cloneElement(...): The argument must be a React element, but you passed " +
            b +
            ".",
        );
      var f = oe({}, b.props),
        U = b.key,
        D = b.ref,
        J = b._owner;
      if (N != null) {
        if (
          (N.ref !== void 0 && ((D = N.ref), (J = se.current)),
          N.key !== void 0 && (U = "" + N.key),
          b.type && b.type.defaultProps)
        )
          var q = b.type.defaultProps;
        for (fe in N)
          ue.call(N, fe) &&
            !H.hasOwnProperty(fe) &&
            (f[fe] = N[fe] === void 0 && q !== void 0 ? q[fe] : N[fe]);
      }
      var fe = arguments.length - 2;
      if (fe === 1) f.children = re;
      else if (1 < fe) {
        q = Array(fe);
        for (var Re = 0; Re < fe; Re++) q[Re] = arguments[Re + 2];
        f.children = q;
      }
      return { $$typeof: l, type: b.type, key: U, ref: D, props: f, _owner: J };
    }),
    (ce.createContext = function (b) {
      return (
        (b = {
          $$typeof: h,
          _currentValue: b,
          _currentValue2: b,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
          _defaultValue: null,
          _globalName: null,
        }),
        (b.Provider = { $$typeof: p, _context: b }),
        (b.Consumer = b)
      );
    }),
    (ce.createElement = de),
    (ce.createFactory = function (b) {
      var N = de.bind(null, b);
      return ((N.type = b), N);
    }),
    (ce.createRef = function () {
      return { current: null };
    }),
    (ce.forwardRef = function (b) {
      return { $$typeof: z, render: b };
    }),
    (ce.isValidElement = Qe),
    (ce.lazy = function (b) {
      return { $$typeof: S, _payload: { _status: -1, _result: b }, _init: ye };
    }),
    (ce.memo = function (b, N) {
      return { $$typeof: F, type: b, compare: N === void 0 ? null : N };
    }),
    (ce.startTransition = function (b) {
      var N = L.transition;
      L.transition = {};
      try {
        b();
      } finally {
        L.transition = N;
      }
    }),
    (ce.unstable_act = R),
    (ce.useCallback = function (b, N) {
      return me.current.useCallback(b, N);
    }),
    (ce.useContext = function (b) {
      return me.current.useContext(b);
    }),
    (ce.useDebugValue = function () {}),
    (ce.useDeferredValue = function (b) {
      return me.current.useDeferredValue(b);
    }),
    (ce.useEffect = function (b, N) {
      return me.current.useEffect(b, N);
    }),
    (ce.useId = function () {
      return me.current.useId();
    }),
    (ce.useImperativeHandle = function (b, N, re) {
      return me.current.useImperativeHandle(b, N, re);
    }),
    (ce.useInsertionEffect = function (b, N) {
      return me.current.useInsertionEffect(b, N);
    }),
    (ce.useLayoutEffect = function (b, N) {
      return me.current.useLayoutEffect(b, N);
    }),
    (ce.useMemo = function (b, N) {
      return me.current.useMemo(b, N);
    }),
    (ce.useReducer = function (b, N, re) {
      return me.current.useReducer(b, N, re);
    }),
    (ce.useRef = function (b) {
      return me.current.useRef(b);
    }),
    (ce.useState = function (b) {
      return me.current.useState(b);
    }),
    (ce.useSyncExternalStore = function (b, N, re) {
      return me.current.useSyncExternalStore(b, N, re);
    }),
    (ce.useTransition = function () {
      return me.current.useTransition();
    }),
    (ce.version = "18.3.1"),
    ce
  );
}
var cc;
function gl() {
  return (cc || ((cc = 1), (ol.exports = Hf())), ol.exports);
}
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var dc;
function Vf() {
  if (dc) return qr;
  dc = 1;
  var l = gl(),
    c = Symbol.for("react.element"),
    u = Symbol.for("react.fragment"),
    j = Object.prototype.hasOwnProperty,
    x = l.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,
    p = { key: !0, ref: !0, __self: !0, __source: !0 };
  function h(z, E, F) {
    var S,
      O = {},
      I = null,
      Z = null;
    (F !== void 0 && (I = "" + F),
      E.key !== void 0 && (I = "" + E.key),
      E.ref !== void 0 && (Z = E.ref));
    for (S in E) j.call(E, S) && !p.hasOwnProperty(S) && (O[S] = E[S]);
    if (z && z.defaultProps) for (S in ((E = z.defaultProps), E)) O[S] === void 0 && (O[S] = E[S]);
    return {
      $$typeof: c,
      type: z,
      key: I,
      ref: Z,
      props: O,
      _owner: x.current,
    };
  }
  return ((qr.Fragment = u), (qr.jsx = h), (qr.jsxs = h), qr);
}
var fc;
function Wf() {
  return (fc || ((fc = 1), (ll.exports = Vf())), ll.exports);
}
var i = Wf(),
  ci = {},
  ul = { exports: {} },
  ln = {},
  cl = { exports: {} },
  dl = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var pc;
function Gf() {
  return (
    pc ||
      ((pc = 1),
      (function (l) {
        function c(L, K) {
          var R = L.length;
          L.push(K);
          e: for (; 0 < R;) {
            var b = (R - 1) >>> 1,
              N = L[b];
            if (0 < x(N, K)) ((L[b] = K), (L[R] = N), (R = b));
            else break e;
          }
        }
        function u(L) {
          return L.length === 0 ? null : L[0];
        }
        function j(L) {
          if (L.length === 0) return null;
          var K = L[0],
            R = L.pop();
          if (R !== K) {
            L[0] = R;
            e: for (var b = 0, N = L.length, re = N >>> 1; b < re;) {
              var f = 2 * (b + 1) - 1,
                U = L[f],
                D = f + 1,
                J = L[D];
              if (0 > x(U, R))
                D < N && 0 > x(J, U)
                  ? ((L[b] = J), (L[D] = R), (b = D))
                  : ((L[b] = U), (L[f] = R), (b = f));
              else if (D < N && 0 > x(J, R)) ((L[b] = J), (L[D] = R), (b = D));
              else break e;
            }
          }
          return K;
        }
        function x(L, K) {
          var R = L.sortIndex - K.sortIndex;
          return R !== 0 ? R : L.id - K.id;
        }
        if (typeof performance == "object" && typeof performance.now == "function") {
          var p = performance;
          l.unstable_now = function () {
            return p.now();
          };
        } else {
          var h = Date,
            z = h.now();
          l.unstable_now = function () {
            return h.now() - z;
          };
        }
        var E = [],
          F = [],
          S = 1,
          O = null,
          I = 3,
          Z = !1,
          oe = !1,
          Q = !1,
          $ = typeof setTimeout == "function" ? setTimeout : null,
          X = typeof clearTimeout == "function" ? clearTimeout : null,
          ae = typeof setImmediate < "u" ? setImmediate : null;
        typeof navigator < "u" &&
          navigator.scheduling !== void 0 &&
          navigator.scheduling.isInputPending !== void 0 &&
          navigator.scheduling.isInputPending.bind(navigator.scheduling);
        function te(L) {
          for (var K = u(F); K !== null;) {
            if (K.callback === null) j(F);
            else if (K.startTime <= L) (j(F), (K.sortIndex = K.expirationTime), c(E, K));
            else break;
            K = u(F);
          }
        }
        function G(L) {
          if (((Q = !1), te(L), !oe))
            if (u(E) !== null) ((oe = !0), ye(ue));
            else {
              var K = u(F);
              K !== null && me(G, K.startTime - L);
            }
        }
        function ue(L, K) {
          ((oe = !1), Q && ((Q = !1), X(de), (de = -1)), (Z = !0));
          var R = I;
          try {
            for (te(K), O = u(E); O !== null && (!(O.expirationTime > K) || (L && !fn()));) {
              var b = O.callback;
              if (typeof b == "function") {
                ((O.callback = null), (I = O.priorityLevel));
                var N = b(O.expirationTime <= K);
                ((K = l.unstable_now()),
                  typeof N == "function" ? (O.callback = N) : O === u(E) && j(E),
                  te(K));
              } else j(E);
              O = u(E);
            }
            if (O !== null) var re = !0;
            else {
              var f = u(F);
              (f !== null && me(G, f.startTime - K), (re = !1));
            }
            return re;
          } finally {
            ((O = null), (I = R), (Z = !1));
          }
        }
        var se = !1,
          H = null,
          de = -1,
          be = 5,
          Qe = -1;
        function fn() {
          return !(l.unstable_now() - Qe < be);
        }
        function Fe() {
          if (H !== null) {
            var L = l.unstable_now();
            Qe = L;
            var K = !0;
            try {
              K = H(!0, L);
            } finally {
              K ? je() : ((se = !1), (H = null));
            }
          } else se = !1;
        }
        var je;
        if (typeof ae == "function")
          je = function () {
            ae(Fe);
          };
        else if (typeof MessageChannel < "u") {
          var Ze = new MessageChannel(),
            Oe = Ze.port2;
          ((Ze.port1.onmessage = Fe),
            (je = function () {
              Oe.postMessage(null);
            }));
        } else
          je = function () {
            $(Fe, 0);
          };
        function ye(L) {
          ((H = L), se || ((se = !0), je()));
        }
        function me(L, K) {
          de = $(function () {
            L(l.unstable_now());
          }, K);
        }
        ((l.unstable_IdlePriority = 5),
          (l.unstable_ImmediatePriority = 1),
          (l.unstable_LowPriority = 4),
          (l.unstable_NormalPriority = 3),
          (l.unstable_Profiling = null),
          (l.unstable_UserBlockingPriority = 2),
          (l.unstable_cancelCallback = function (L) {
            L.callback = null;
          }),
          (l.unstable_continueExecution = function () {
            oe || Z || ((oe = !0), ye(ue));
          }),
          (l.unstable_forceFrameRate = function (L) {
            0 > L || 125 < L
              ? console.error(
                  "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported",
                )
              : (be = 0 < L ? Math.floor(1e3 / L) : 5);
          }),
          (l.unstable_getCurrentPriorityLevel = function () {
            return I;
          }),
          (l.unstable_getFirstCallbackNode = function () {
            return u(E);
          }),
          (l.unstable_next = function (L) {
            switch (I) {
              case 1:
              case 2:
              case 3:
                var K = 3;
                break;
              default:
                K = I;
            }
            var R = I;
            I = K;
            try {
              return L();
            } finally {
              I = R;
            }
          }),
          (l.unstable_pauseExecution = function () {}),
          (l.unstable_requestPaint = function () {}),
          (l.unstable_runWithPriority = function (L, K) {
            switch (L) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                L = 3;
            }
            var R = I;
            I = L;
            try {
              return K();
            } finally {
              I = R;
            }
          }),
          (l.unstable_scheduleCallback = function (L, K, R) {
            var b = l.unstable_now();
            switch (
              (typeof R == "object" && R !== null
                ? ((R = R.delay), (R = typeof R == "number" && 0 < R ? b + R : b))
                : (R = b),
              L)
            ) {
              case 1:
                var N = -1;
                break;
              case 2:
                N = 250;
                break;
              case 5:
                N = 1073741823;
                break;
              case 4:
                N = 1e4;
                break;
              default:
                N = 5e3;
            }
            return (
              (N = R + N),
              (L = {
                id: S++,
                callback: K,
                priorityLevel: L,
                startTime: R,
                expirationTime: N,
                sortIndex: -1,
              }),
              R > b
                ? ((L.sortIndex = R),
                  c(F, L),
                  u(E) === null && L === u(F) && (Q ? (X(de), (de = -1)) : (Q = !0), me(G, R - b)))
                : ((L.sortIndex = N), c(E, L), oe || Z || ((oe = !0), ye(ue))),
              L
            );
          }),
          (l.unstable_shouldYield = fn),
          (l.unstable_wrapCallback = function (L) {
            var K = I;
            return function () {
              var R = I;
              I = K;
              try {
                return L.apply(this, arguments);
              } finally {
                I = R;
              }
            };
          }));
      })(dl)),
    dl
  );
}
var mc;
function Qf() {
  return (mc || ((mc = 1), (cl.exports = Gf())), cl.exports);
}
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var hc;
function Kf() {
  if (hc) return ln;
  hc = 1;
  var l = gl(),
    c = Qf();
  function u(e) {
    for (
      var n = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, t = 1;
      t < arguments.length;
      t++
    )
      n += "&args[]=" + encodeURIComponent(arguments[t]);
    return (
      "Minified React error #" +
      e +
      "; visit " +
      n +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  var j = new Set(),
    x = {};
  function p(e, n) {
    (h(e, n), h(e + "Capture", n));
  }
  function h(e, n) {
    for (x[e] = n, e = 0; e < n.length; e++) j.add(n[e]);
  }
  var z = !(
      typeof window > "u" ||
      typeof window.document > "u" ||
      typeof window.document.createElement > "u"
    ),
    E = Object.prototype.hasOwnProperty,
    F =
      /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,
    S = {},
    O = {};
  function I(e) {
    return E.call(O, e) ? !0 : E.call(S, e) ? !1 : F.test(e) ? (O[e] = !0) : ((S[e] = !0), !1);
  }
  function Z(e, n, t, r) {
    if (t !== null && t.type === 0) return !1;
    switch (typeof n) {
      case "function":
      case "symbol":
        return !0;
      case "boolean":
        return r
          ? !1
          : t !== null
            ? !t.acceptsBooleans
            : ((e = e.toLowerCase().slice(0, 5)), e !== "data-" && e !== "aria-");
      default:
        return !1;
    }
  }
  function oe(e, n, t, r) {
    if (n === null || typeof n > "u" || Z(e, n, t, r)) return !0;
    if (r) return !1;
    if (t !== null)
      switch (t.type) {
        case 3:
          return !n;
        case 4:
          return n === !1;
        case 5:
          return isNaN(n);
        case 6:
          return isNaN(n) || 1 > n;
      }
    return !1;
  }
  function Q(e, n, t, r, a, s, o) {
    ((this.acceptsBooleans = n === 2 || n === 3 || n === 4),
      (this.attributeName = r),
      (this.attributeNamespace = a),
      (this.mustUseProperty = t),
      (this.propertyName = e),
      (this.type = n),
      (this.sanitizeURL = s),
      (this.removeEmptyString = o));
  }
  var $ = {};
  ("children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style"
    .split(" ")
    .forEach(function (e) {
      $[e] = new Q(e, 0, !1, e, null, !1, !1);
    }),
    [
      ["acceptCharset", "accept-charset"],
      ["className", "class"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
    ].forEach(function (e) {
      var n = e[0];
      $[n] = new Q(n, 1, !1, e[1], null, !1, !1);
    }),
    ["contentEditable", "draggable", "spellCheck", "value"].forEach(function (e) {
      $[e] = new Q(e, 2, !1, e.toLowerCase(), null, !1, !1);
    }),
    ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(
      function (e) {
        $[e] = new Q(e, 2, !1, e, null, !1, !1);
      },
    ),
    "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope"
      .split(" ")
      .forEach(function (e) {
        $[e] = new Q(e, 3, !1, e.toLowerCase(), null, !1, !1);
      }),
    ["checked", "multiple", "muted", "selected"].forEach(function (e) {
      $[e] = new Q(e, 3, !0, e, null, !1, !1);
    }),
    ["capture", "download"].forEach(function (e) {
      $[e] = new Q(e, 4, !1, e, null, !1, !1);
    }),
    ["cols", "rows", "size", "span"].forEach(function (e) {
      $[e] = new Q(e, 6, !1, e, null, !1, !1);
    }),
    ["rowSpan", "start"].forEach(function (e) {
      $[e] = new Q(e, 5, !1, e.toLowerCase(), null, !1, !1);
    }));
  var X = /[\-:]([a-z])/g;
  function ae(e) {
    return e[1].toUpperCase();
  }
  ("accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height"
    .split(" ")
    .forEach(function (e) {
      var n = e.replace(X, ae);
      $[n] = new Q(n, 1, !1, e, null, !1, !1);
    }),
    "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type"
      .split(" ")
      .forEach(function (e) {
        var n = e.replace(X, ae);
        $[n] = new Q(n, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
      }),
    ["xml:base", "xml:lang", "xml:space"].forEach(function (e) {
      var n = e.replace(X, ae);
      $[n] = new Q(n, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
    }),
    ["tabIndex", "crossOrigin"].forEach(function (e) {
      $[e] = new Q(e, 1, !1, e.toLowerCase(), null, !1, !1);
    }),
    ($.xlinkHref = new Q("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1)),
    ["src", "href", "action", "formAction"].forEach(function (e) {
      $[e] = new Q(e, 1, !1, e.toLowerCase(), null, !0, !0);
    }));
  function te(e, n, t, r) {
    var a = $.hasOwnProperty(n) ? $[n] : null;
    (a !== null
      ? a.type !== 0
      : r || !(2 < n.length) || (n[0] !== "o" && n[0] !== "O") || (n[1] !== "n" && n[1] !== "N")) &&
      (oe(n, t, a, r) && (t = null),
      r || a === null
        ? I(n) && (t === null ? e.removeAttribute(n) : e.setAttribute(n, "" + t))
        : a.mustUseProperty
          ? (e[a.propertyName] = t === null ? (a.type === 3 ? !1 : "") : t)
          : ((n = a.attributeName),
            (r = a.attributeNamespace),
            t === null
              ? e.removeAttribute(n)
              : ((a = a.type),
                (t = a === 3 || (a === 4 && t === !0) ? "" : "" + t),
                r ? e.setAttributeNS(r, n, t) : e.setAttribute(n, t))));
  }
  var G = l.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
    ue = Symbol.for("react.element"),
    se = Symbol.for("react.portal"),
    H = Symbol.for("react.fragment"),
    de = Symbol.for("react.strict_mode"),
    be = Symbol.for("react.profiler"),
    Qe = Symbol.for("react.provider"),
    fn = Symbol.for("react.context"),
    Fe = Symbol.for("react.forward_ref"),
    je = Symbol.for("react.suspense"),
    Ze = Symbol.for("react.suspense_list"),
    Oe = Symbol.for("react.memo"),
    ye = Symbol.for("react.lazy"),
    me = Symbol.for("react.offscreen"),
    L = Symbol.iterator;
  function K(e) {
    return e === null || typeof e != "object"
      ? null
      : ((e = (L && e[L]) || e["@@iterator"]), typeof e == "function" ? e : null);
  }
  var R = Object.assign,
    b;
  function N(e) {
    if (b === void 0)
      try {
        throw Error();
      } catch (t) {
        var n = t.stack.trim().match(/\n( *(at )?)/);
        b = (n && n[1]) || "";
      }
    return (
      `
` +
      b +
      e
    );
  }
  var re = !1;
  function f(e, n) {
    if (!e || re) return "";
    re = !0;
    var t = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      if (n)
        if (
          ((n = function () {
            throw Error();
          }),
          Object.defineProperty(n.prototype, "props", {
            set: function () {
              throw Error();
            },
          }),
          typeof Reflect == "object" && Reflect.construct)
        ) {
          try {
            Reflect.construct(n, []);
          } catch (k) {
            var r = k;
          }
          Reflect.construct(e, [], n);
        } else {
          try {
            n.call();
          } catch (k) {
            r = k;
          }
          e.call(n.prototype);
        }
      else {
        try {
          throw Error();
        } catch (k) {
          r = k;
        }
        e();
      }
    } catch (k) {
      if (k && r && typeof k.stack == "string") {
        for (
          var a = k.stack.split(`
`),
            s = r.stack.split(`
`),
            o = a.length - 1,
            d = s.length - 1;
          1 <= o && 0 <= d && a[o] !== s[d];
        )
          d--;
        for (; 1 <= o && 0 <= d; o--, d--)
          if (a[o] !== s[d]) {
            if (o !== 1 || d !== 1)
              do
                if ((o--, d--, 0 > d || a[o] !== s[d])) {
                  var m =
                    `
` + a[o].replace(" at new ", " at ");
                  return (
                    e.displayName &&
                      m.includes("<anonymous>") &&
                      (m = m.replace("<anonymous>", e.displayName)),
                    m
                  );
                }
              while (1 <= o && 0 <= d);
            break;
          }
      }
    } finally {
      ((re = !1), (Error.prepareStackTrace = t));
    }
    return (e = e ? e.displayName || e.name : "") ? N(e) : "";
  }
  function U(e) {
    switch (e.tag) {
      case 5:
        return N(e.type);
      case 16:
        return N("Lazy");
      case 13:
        return N("Suspense");
      case 19:
        return N("SuspenseList");
      case 0:
      case 2:
      case 15:
        return ((e = f(e.type, !1)), e);
      case 11:
        return ((e = f(e.type.render, !1)), e);
      case 1:
        return ((e = f(e.type, !0)), e);
      default:
        return "";
    }
  }
  function D(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case H:
        return "Fragment";
      case se:
        return "Portal";
      case be:
        return "Profiler";
      case de:
        return "StrictMode";
      case je:
        return "Suspense";
      case Ze:
        return "SuspenseList";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case fn:
          return (e.displayName || "Context") + ".Consumer";
        case Qe:
          return (e._context.displayName || "Context") + ".Provider";
        case Fe:
          var n = e.render;
          return (
            (e = e.displayName),
            e ||
              ((e = n.displayName || n.name || ""),
              (e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")),
            e
          );
        case Oe:
          return ((n = e.displayName || null), n !== null ? n : D(e.type) || "Memo");
        case ye:
          ((n = e._payload), (e = e._init));
          try {
            return D(e(n));
          } catch {}
      }
    return null;
  }
  function J(e) {
    var n = e.type;
    switch (e.tag) {
      case 24:
        return "Cache";
      case 9:
        return (n.displayName || "Context") + ".Consumer";
      case 10:
        return (n._context.displayName || "Context") + ".Provider";
      case 18:
        return "DehydratedFragment";
      case 11:
        return (
          (e = n.render),
          (e = e.displayName || e.name || ""),
          n.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")
        );
      case 7:
        return "Fragment";
      case 5:
        return n;
      case 4:
        return "Portal";
      case 3:
        return "Root";
      case 6:
        return "Text";
      case 16:
        return D(n);
      case 8:
        return n === de ? "StrictMode" : "Mode";
      case 22:
        return "Offscreen";
      case 12:
        return "Profiler";
      case 21:
        return "Scope";
      case 13:
        return "Suspense";
      case 19:
        return "SuspenseList";
      case 25:
        return "TracingMarker";
      case 1:
      case 0:
      case 17:
      case 2:
      case 14:
      case 15:
        if (typeof n == "function") return n.displayName || n.name || null;
        if (typeof n == "string") return n;
    }
    return null;
  }
  function q(e) {
    switch (typeof e) {
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function fe(e) {
    var n = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (n === "checkbox" || n === "radio");
  }
  function Re(e) {
    var n = fe(e) ? "checked" : "value",
      t = Object.getOwnPropertyDescriptor(e.constructor.prototype, n),
      r = "" + e[n];
    if (
      !e.hasOwnProperty(n) &&
      typeof t < "u" &&
      typeof t.get == "function" &&
      typeof t.set == "function"
    ) {
      var a = t.get,
        s = t.set;
      return (
        Object.defineProperty(e, n, {
          configurable: !0,
          get: function () {
            return a.call(this);
          },
          set: function (o) {
            ((r = "" + o), s.call(this, o));
          },
        }),
        Object.defineProperty(e, n, { enumerable: t.enumerable }),
        {
          getValue: function () {
            return r;
          },
          setValue: function (o) {
            r = "" + o;
          },
          stopTracking: function () {
            ((e._valueTracker = null), delete e[n]);
          },
        }
      );
    }
  }
  function Vn(e) {
    e._valueTracker || (e._valueTracker = Re(e));
  }
  function Zr(e) {
    if (!e) return !1;
    var n = e._valueTracker;
    if (!n) return !0;
    var t = n.getValue(),
      r = "";
    return (
      e && (r = fe(e) ? (e.checked ? "true" : "false") : e.value),
      (e = r),
      e !== t ? (n.setValue(e), !0) : !1
    );
  }
  function It(e) {
    if (((e = e || (typeof document < "u" ? document : void 0)), typeof e > "u")) return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function ke(e, n) {
    var t = n.checked;
    return R({}, n, {
      defaultChecked: void 0,
      defaultValue: void 0,
      value: void 0,
      checked: t ?? e._wrapperState.initialChecked,
    });
  }
  function or(e, n) {
    var t = n.defaultValue == null ? "" : n.defaultValue,
      r = n.checked != null ? n.checked : n.defaultChecked;
    ((t = q(n.value != null ? n.value : t)),
      (e._wrapperState = {
        initialChecked: r,
        initialValue: t,
        controlled:
          n.type === "checkbox" || n.type === "radio" ? n.checked != null : n.value != null,
      }));
  }
  function ur(e, n) {
    ((n = n.checked), n != null && te(e, "checked", n, !1));
  }
  function Pn(e, n) {
    ur(e, n);
    var t = q(n.value),
      r = n.type;
    if (t != null)
      r === "number"
        ? ((t === 0 && e.value === "") || e.value != t) && (e.value = "" + t)
        : e.value !== "" + t && (e.value = "" + t);
    else if (r === "submit" || r === "reset") {
      e.removeAttribute("value");
      return;
    }
    (n.hasOwnProperty("value")
      ? zn(e, n.type, t)
      : n.hasOwnProperty("defaultValue") && zn(e, n.type, q(n.defaultValue)),
      n.checked == null && n.defaultChecked != null && (e.defaultChecked = !!n.defaultChecked));
  }
  function Jr(e, n, t) {
    if (n.hasOwnProperty("value") || n.hasOwnProperty("defaultValue")) {
      var r = n.type;
      if (!((r !== "submit" && r !== "reset") || (n.value !== void 0 && n.value !== null))) return;
      ((n = "" + e._wrapperState.initialValue),
        t || n === e.value || (e.value = n),
        (e.defaultValue = n));
    }
    ((t = e.name),
      t !== "" && (e.name = ""),
      (e.defaultChecked = !!e._wrapperState.initialChecked),
      t !== "" && (e.name = t));
  }
  function zn(e, n, t) {
    (n !== "number" || It(e.ownerDocument) !== e) &&
      (t == null
        ? (e.defaultValue = "" + e._wrapperState.initialValue)
        : e.defaultValue !== "" + t && (e.defaultValue = "" + t));
  }
  var ht = Array.isArray;
  function Wn(e, n, t, r) {
    if (((e = e.options), n)) {
      n = {};
      for (var a = 0; a < t.length; a++) n["$" + t[a]] = !0;
      for (t = 0; t < e.length; t++)
        ((a = n.hasOwnProperty("$" + e[t].value)),
          e[t].selected !== a && (e[t].selected = a),
          a && r && (e[t].defaultSelected = !0));
    } else {
      for (t = "" + q(t), n = null, a = 0; a < e.length; a++) {
        if (e[a].value === t) {
          ((e[a].selected = !0), r && (e[a].defaultSelected = !0));
          return;
        }
        n !== null || e[a].disabled || (n = e[a]);
      }
      n !== null && (n.selected = !0);
    }
  }
  function cr(e, n) {
    if (n.dangerouslySetInnerHTML != null) throw Error(u(91));
    return R({}, n, {
      value: void 0,
      defaultValue: void 0,
      children: "" + e._wrapperState.initialValue,
    });
  }
  function Pt(e, n) {
    var t = n.value;
    if (t == null) {
      if (((t = n.children), (n = n.defaultValue), t != null)) {
        if (n != null) throw Error(u(92));
        if (ht(t)) {
          if (1 < t.length) throw Error(u(93));
          t = t[0];
        }
        n = t;
      }
      (n == null && (n = ""), (t = n));
    }
    e._wrapperState = { initialValue: q(t) };
  }
  function dr(e, n) {
    var t = q(n.value),
      r = q(n.defaultValue);
    (t != null &&
      ((t = "" + t),
      t !== e.value && (e.value = t),
      n.defaultValue == null && e.defaultValue !== t && (e.defaultValue = t)),
      r != null && (e.defaultValue = "" + r));
  }
  function fr(e) {
    var n = e.textContent;
    n === e._wrapperState.initialValue && n !== "" && n !== null && (e.value = n);
  }
  function ea(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function pr(e, n) {
    return e == null || e === "http://www.w3.org/1999/xhtml"
      ? ea(n)
      : e === "http://www.w3.org/2000/svg" && n === "foreignObject"
        ? "http://www.w3.org/1999/xhtml"
        : e;
  }
  var _t,
    na = (function (e) {
      return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction
        ? function (n, t, r, a) {
            MSApp.execUnsafeLocalFunction(function () {
              return e(n, t, r, a);
            });
          }
        : e;
    })(function (e, n) {
      if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = n;
      else {
        for (
          _t = _t || document.createElement("div"),
            _t.innerHTML = "<svg>" + n.valueOf().toString() + "</svg>",
            n = _t.firstChild;
          e.firstChild;
        )
          e.removeChild(e.firstChild);
        for (; n.firstChild;) e.appendChild(n.firstChild);
      }
    });
  function Gn(e, n) {
    if (n) {
      var t = e.firstChild;
      if (t && t === e.lastChild && t.nodeType === 3) {
        t.nodeValue = n;
        return;
      }
    }
    e.textContent = n;
  }
  var Qn = {
      animationIterationCount: !0,
      aspectRatio: !0,
      borderImageOutset: !0,
      borderImageSlice: !0,
      borderImageWidth: !0,
      boxFlex: !0,
      boxFlexGroup: !0,
      boxOrdinalGroup: !0,
      columnCount: !0,
      columns: !0,
      flex: !0,
      flexGrow: !0,
      flexPositive: !0,
      flexShrink: !0,
      flexNegative: !0,
      flexOrder: !0,
      gridArea: !0,
      gridRow: !0,
      gridRowEnd: !0,
      gridRowSpan: !0,
      gridRowStart: !0,
      gridColumn: !0,
      gridColumnEnd: !0,
      gridColumnSpan: !0,
      gridColumnStart: !0,
      fontWeight: !0,
      lineClamp: !0,
      lineHeight: !0,
      opacity: !0,
      order: !0,
      orphans: !0,
      tabSize: !0,
      widows: !0,
      zIndex: !0,
      zoom: !0,
      fillOpacity: !0,
      floodOpacity: !0,
      stopOpacity: !0,
      strokeDasharray: !0,
      strokeDashoffset: !0,
      strokeMiterlimit: !0,
      strokeOpacity: !0,
      strokeWidth: !0,
    },
    ji = ["Webkit", "ms", "Moz", "O"];
  Object.keys(Qn).forEach(function (e) {
    ji.forEach(function (n) {
      ((n = n + e.charAt(0).toUpperCase() + e.substring(1)), (Qn[n] = Qn[e]));
    });
  });
  function Lt(e, n, t) {
    return n == null || typeof n == "boolean" || n === ""
      ? ""
      : t || typeof n != "number" || n === 0 || (Qn.hasOwnProperty(e) && Qn[e])
        ? ("" + n).trim()
        : n + "px";
  }
  function ta(e, n) {
    e = e.style;
    for (var t in n)
      if (n.hasOwnProperty(t)) {
        var r = t.indexOf("--") === 0,
          a = Lt(t, n[t], r);
        (t === "float" && (t = "cssFloat"), r ? e.setProperty(t, a) : (e[t] = a));
      }
  }
  var ki = R(
    { menuitem: !0 },
    {
      area: !0,
      base: !0,
      br: !0,
      col: !0,
      embed: !0,
      hr: !0,
      img: !0,
      input: !0,
      keygen: !0,
      link: !0,
      meta: !0,
      param: !0,
      source: !0,
      track: !0,
      wbr: !0,
    },
  );
  function Ot(e, n) {
    if (n) {
      if (ki[e] && (n.children != null || n.dangerouslySetInnerHTML != null))
        throw Error(u(137, e));
      if (n.dangerouslySetInnerHTML != null) {
        if (n.children != null) throw Error(u(60));
        if (
          typeof n.dangerouslySetInnerHTML != "object" ||
          !("__html" in n.dangerouslySetInnerHTML)
        )
          throw Error(u(61));
      }
      if (n.style != null && typeof n.style != "object") throw Error(u(62));
    }
  }
  function mr(e, n) {
    if (e.indexOf("-") === -1) return typeof n.is == "string";
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var Rt = null;
  function v(e) {
    return (
      (e = e.target || e.srcElement || window),
      e.correspondingUseElement && (e = e.correspondingUseElement),
      e.nodeType === 3 ? e.parentNode : e
    );
  }
  var le = null,
    xe = null,
    Ie = null;
  function Ae(e) {
    if ((e = Rr(e))) {
      if (typeof le != "function") throw Error(u(280));
      var n = e.stateNode;
      n && ((n = Ca(n)), le(e.stateNode, e.type, n));
    }
  }
  function _n(e) {
    xe ? (Ie ? Ie.push(e) : (Ie = [e])) : (xe = e);
  }
  function Nl() {
    if (xe) {
      var e = xe,
        n = Ie;
      if (((Ie = xe = null), Ae(e), n)) for (e = 0; e < n.length; e++) Ae(n[e]);
    }
  }
  function El(e, n) {
    return e(n);
  }
  function Ml() {}
  var Si = !1;
  function Tl(e, n, t) {
    if (Si) return e(n, t);
    Si = !0;
    try {
      return El(e, n, t);
    } finally {
      ((Si = !1), (xe !== null || Ie !== null) && (Ml(), Nl()));
    }
  }
  function hr(e, n) {
    var t = e.stateNode;
    if (t === null) return null;
    var r = Ca(t);
    if (r === null) return null;
    t = r[n];
    e: switch (n) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        ((r = !r.disabled) ||
          ((e = e.type),
          (r = !(e === "button" || e === "input" || e === "select" || e === "textarea"))),
          (e = !r));
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (t && typeof t != "function") throw Error(u(231, n, typeof t));
    return t;
  }
  var Ci = !1;
  if (z)
    try {
      var vr = {};
      (Object.defineProperty(vr, "passive", {
        get: function () {
          Ci = !0;
        },
      }),
        window.addEventListener("test", vr, vr),
        window.removeEventListener("test", vr, vr));
    } catch {
      Ci = !1;
    }
  function Kc(e, n, t, r, a, s, o, d, m) {
    var k = Array.prototype.slice.call(arguments, 3);
    try {
      n.apply(t, k);
    } catch (T) {
      this.onError(T);
    }
  }
  var yr = !1,
    ra = null,
    aa = !1,
    zi = null,
    Yc = {
      onError: function (e) {
        ((yr = !0), (ra = e));
      },
    };
  function Xc(e, n, t, r, a, s, o, d, m) {
    ((yr = !1), (ra = null), Kc.apply(Yc, arguments));
  }
  function qc(e, n, t, r, a, s, o, d, m) {
    if ((Xc.apply(this, arguments), yr)) {
      if (yr) {
        var k = ra;
        ((yr = !1), (ra = null));
      } else throw Error(u(198));
      aa || ((aa = !0), (zi = k));
    }
  }
  function vt(e) {
    var n = e,
      t = e;
    if (e.alternate) for (; n.return;) n = n.return;
    else {
      e = n;
      do ((n = e), (n.flags & 4098) !== 0 && (t = n.return), (e = n.return));
      while (e);
    }
    return n.tag === 3 ? t : null;
  }
  function Il(e) {
    if (e.tag === 13) {
      var n = e.memoizedState;
      if ((n === null && ((e = e.alternate), e !== null && (n = e.memoizedState)), n !== null))
        return n.dehydrated;
    }
    return null;
  }
  function Pl(e) {
    if (vt(e) !== e) throw Error(u(188));
  }
  function Zc(e) {
    var n = e.alternate;
    if (!n) {
      if (((n = vt(e)), n === null)) throw Error(u(188));
      return n !== e ? null : e;
    }
    for (var t = e, r = n; ;) {
      var a = t.return;
      if (a === null) break;
      var s = a.alternate;
      if (s === null) {
        if (((r = a.return), r !== null)) {
          t = r;
          continue;
        }
        break;
      }
      if (a.child === s.child) {
        for (s = a.child; s;) {
          if (s === t) return (Pl(a), e);
          if (s === r) return (Pl(a), n);
          s = s.sibling;
        }
        throw Error(u(188));
      }
      if (t.return !== r.return) ((t = a), (r = s));
      else {
        for (var o = !1, d = a.child; d;) {
          if (d === t) {
            ((o = !0), (t = a), (r = s));
            break;
          }
          if (d === r) {
            ((o = !0), (r = a), (t = s));
            break;
          }
          d = d.sibling;
        }
        if (!o) {
          for (d = s.child; d;) {
            if (d === t) {
              ((o = !0), (t = s), (r = a));
              break;
            }
            if (d === r) {
              ((o = !0), (r = s), (t = a));
              break;
            }
            d = d.sibling;
          }
          if (!o) throw Error(u(189));
        }
      }
      if (t.alternate !== r) throw Error(u(190));
    }
    if (t.tag !== 3) throw Error(u(188));
    return t.stateNode.current === t ? e : n;
  }
  function _l(e) {
    return ((e = Zc(e)), e !== null ? Ll(e) : null);
  }
  function Ll(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null;) {
      var n = Ll(e);
      if (n !== null) return n;
      e = e.sibling;
    }
    return null;
  }
  var Ol = c.unstable_scheduleCallback,
    Rl = c.unstable_cancelCallback,
    Jc = c.unstable_shouldYield,
    ed = c.unstable_requestPaint,
    Pe = c.unstable_now,
    nd = c.unstable_getCurrentPriorityLevel,
    Ni = c.unstable_ImmediatePriority,
    $l = c.unstable_UserBlockingPriority,
    ia = c.unstable_NormalPriority,
    td = c.unstable_LowPriority,
    Dl = c.unstable_IdlePriority,
    sa = null,
    Nn = null;
  function rd(e) {
    if (Nn && typeof Nn.onCommitFiberRoot == "function")
      try {
        Nn.onCommitFiberRoot(sa, e, void 0, (e.current.flags & 128) === 128);
      } catch {}
  }
  var gn = Math.clz32 ? Math.clz32 : sd,
    ad = Math.log,
    id = Math.LN2;
  function sd(e) {
    return ((e >>>= 0), e === 0 ? 32 : (31 - ((ad(e) / id) | 0)) | 0);
  }
  var la = 64,
    oa = 4194304;
  function br(e) {
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 4194240;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return e & 130023424;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 1073741824;
      default:
        return e;
    }
  }
  function ua(e, n) {
    var t = e.pendingLanes;
    if (t === 0) return 0;
    var r = 0,
      a = e.suspendedLanes,
      s = e.pingedLanes,
      o = t & 268435455;
    if (o !== 0) {
      var d = o & ~a;
      d !== 0 ? (r = br(d)) : ((s &= o), s !== 0 && (r = br(s)));
    } else ((o = t & ~a), o !== 0 ? (r = br(o)) : s !== 0 && (r = br(s)));
    if (r === 0) return 0;
    if (
      n !== 0 &&
      n !== r &&
      (n & a) === 0 &&
      ((a = r & -r), (s = n & -n), a >= s || (a === 16 && (s & 4194240) !== 0))
    )
      return n;
    if (((r & 4) !== 0 && (r |= t & 16), (n = e.entangledLanes), n !== 0))
      for (e = e.entanglements, n &= r; 0 < n;)
        ((t = 31 - gn(n)), (a = 1 << t), (r |= e[t]), (n &= ~a));
    return r;
  }
  function ld(e, n) {
    switch (e) {
      case 1:
      case 2:
      case 4:
        return n + 250;
      case 8:
      case 16:
      case 32:
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return n + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return -1;
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function od(e, n) {
    for (
      var t = e.suspendedLanes, r = e.pingedLanes, a = e.expirationTimes, s = e.pendingLanes;
      0 < s;
    ) {
      var o = 31 - gn(s),
        d = 1 << o,
        m = a[o];
      (m === -1
        ? ((d & t) === 0 || (d & r) !== 0) && (a[o] = ld(d, n))
        : m <= n && (e.expiredLanes |= d),
        (s &= ~d));
    }
  }
  function Ei(e) {
    return ((e = e.pendingLanes & -1073741825), e !== 0 ? e : e & 1073741824 ? 1073741824 : 0);
  }
  function Fl() {
    var e = la;
    return ((la <<= 1), (la & 4194240) === 0 && (la = 64), e);
  }
  function Mi(e) {
    for (var n = [], t = 0; 31 > t; t++) n.push(e);
    return n;
  }
  function gr(e, n, t) {
    ((e.pendingLanes |= n),
      n !== 536870912 && ((e.suspendedLanes = 0), (e.pingedLanes = 0)),
      (e = e.eventTimes),
      (n = 31 - gn(n)),
      (e[n] = t));
  }
  function ud(e, n) {
    var t = e.pendingLanes & ~n;
    ((e.pendingLanes = n),
      (e.suspendedLanes = 0),
      (e.pingedLanes = 0),
      (e.expiredLanes &= n),
      (e.mutableReadLanes &= n),
      (e.entangledLanes &= n),
      (n = e.entanglements));
    var r = e.eventTimes;
    for (e = e.expirationTimes; 0 < t;) {
      var a = 31 - gn(t),
        s = 1 << a;
      ((n[a] = 0), (r[a] = -1), (e[a] = -1), (t &= ~s));
    }
  }
  function Ti(e, n) {
    var t = (e.entangledLanes |= n);
    for (e = e.entanglements; t;) {
      var r = 31 - gn(t),
        a = 1 << r;
      ((a & n) | (e[r] & n) && (e[r] |= n), (t &= ~a));
    }
  }
  var ge = 0;
  function Al(e) {
    return ((e &= -e), 1 < e ? (4 < e ? ((e & 268435455) !== 0 ? 16 : 536870912) : 4) : 1);
  }
  var Ul,
    Ii,
    Bl,
    Hl,
    Vl,
    Pi = !1,
    ca = [],
    Kn = null,
    Yn = null,
    Xn = null,
    xr = new Map(),
    wr = new Map(),
    qn = [],
    cd =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(
        " ",
      );
  function Wl(e, n) {
    switch (e) {
      case "focusin":
      case "focusout":
        Kn = null;
        break;
      case "dragenter":
      case "dragleave":
        Yn = null;
        break;
      case "mouseover":
      case "mouseout":
        Xn = null;
        break;
      case "pointerover":
      case "pointerout":
        xr.delete(n.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        wr.delete(n.pointerId);
    }
  }
  function jr(e, n, t, r, a, s) {
    return e === null || e.nativeEvent !== s
      ? ((e = {
          blockedOn: n,
          domEventName: t,
          eventSystemFlags: r,
          nativeEvent: s,
          targetContainers: [a],
        }),
        n !== null && ((n = Rr(n)), n !== null && Ii(n)),
        e)
      : ((e.eventSystemFlags |= r),
        (n = e.targetContainers),
        a !== null && n.indexOf(a) === -1 && n.push(a),
        e);
  }
  function dd(e, n, t, r, a) {
    switch (n) {
      case "focusin":
        return ((Kn = jr(Kn, e, n, t, r, a)), !0);
      case "dragenter":
        return ((Yn = jr(Yn, e, n, t, r, a)), !0);
      case "mouseover":
        return ((Xn = jr(Xn, e, n, t, r, a)), !0);
      case "pointerover":
        var s = a.pointerId;
        return (xr.set(s, jr(xr.get(s) || null, e, n, t, r, a)), !0);
      case "gotpointercapture":
        return ((s = a.pointerId), wr.set(s, jr(wr.get(s) || null, e, n, t, r, a)), !0);
    }
    return !1;
  }
  function Gl(e) {
    var n = yt(e.target);
    if (n !== null) {
      var t = vt(n);
      if (t !== null) {
        if (((n = t.tag), n === 13)) {
          if (((n = Il(t)), n !== null)) {
            ((e.blockedOn = n),
              Vl(e.priority, function () {
                Bl(t);
              }));
            return;
          }
        } else if (n === 3 && t.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = t.tag === 3 ? t.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function da(e) {
    if (e.blockedOn !== null) return !1;
    for (var n = e.targetContainers; 0 < n.length;) {
      var t = Li(e.domEventName, e.eventSystemFlags, n[0], e.nativeEvent);
      if (t === null) {
        t = e.nativeEvent;
        var r = new t.constructor(t.type, t);
        ((Rt = r), t.target.dispatchEvent(r), (Rt = null));
      } else return ((n = Rr(t)), n !== null && Ii(n), (e.blockedOn = t), !1);
      n.shift();
    }
    return !0;
  }
  function Ql(e, n, t) {
    da(e) && t.delete(n);
  }
  function fd() {
    ((Pi = !1),
      Kn !== null && da(Kn) && (Kn = null),
      Yn !== null && da(Yn) && (Yn = null),
      Xn !== null && da(Xn) && (Xn = null),
      xr.forEach(Ql),
      wr.forEach(Ql));
  }
  function kr(e, n) {
    e.blockedOn === n &&
      ((e.blockedOn = null),
      Pi || ((Pi = !0), c.unstable_scheduleCallback(c.unstable_NormalPriority, fd)));
  }
  function Sr(e) {
    function n(a) {
      return kr(a, e);
    }
    if (0 < ca.length) {
      kr(ca[0], e);
      for (var t = 1; t < ca.length; t++) {
        var r = ca[t];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (
      Kn !== null && kr(Kn, e),
        Yn !== null && kr(Yn, e),
        Xn !== null && kr(Xn, e),
        xr.forEach(n),
        wr.forEach(n),
        t = 0;
      t < qn.length;
      t++
    )
      ((r = qn[t]), r.blockedOn === e && (r.blockedOn = null));
    for (; 0 < qn.length && ((t = qn[0]), t.blockedOn === null);)
      (Gl(t), t.blockedOn === null && qn.shift());
  }
  var $t = G.ReactCurrentBatchConfig,
    fa = !0;
  function pd(e, n, t, r) {
    var a = ge,
      s = $t.transition;
    $t.transition = null;
    try {
      ((ge = 1), _i(e, n, t, r));
    } finally {
      ((ge = a), ($t.transition = s));
    }
  }
  function md(e, n, t, r) {
    var a = ge,
      s = $t.transition;
    $t.transition = null;
    try {
      ((ge = 4), _i(e, n, t, r));
    } finally {
      ((ge = a), ($t.transition = s));
    }
  }
  function _i(e, n, t, r) {
    if (fa) {
      var a = Li(e, n, t, r);
      if (a === null) (qi(e, n, r, pa, t), Wl(e, r));
      else if (dd(a, e, n, t, r)) r.stopPropagation();
      else if ((Wl(e, r), n & 4 && -1 < cd.indexOf(e))) {
        for (; a !== null;) {
          var s = Rr(a);
          if (
            (s !== null && Ul(s), (s = Li(e, n, t, r)), s === null && qi(e, n, r, pa, t), s === a)
          )
            break;
          a = s;
        }
        a !== null && r.stopPropagation();
      } else qi(e, n, r, null, t);
    }
  }
  var pa = null;
  function Li(e, n, t, r) {
    if (((pa = null), (e = v(r)), (e = yt(e)), e !== null))
      if (((n = vt(e)), n === null)) e = null;
      else if (((t = n.tag), t === 13)) {
        if (((e = Il(n)), e !== null)) return e;
        e = null;
      } else if (t === 3) {
        if (n.stateNode.current.memoizedState.isDehydrated)
          return n.tag === 3 ? n.stateNode.containerInfo : null;
        e = null;
      } else n !== e && (e = null);
    return ((pa = e), null);
  }
  function Kl(e) {
    switch (e) {
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 1;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "toggle":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 4;
      case "message":
        switch (nd()) {
          case Ni:
            return 1;
          case $l:
            return 4;
          case ia:
          case td:
            return 16;
          case Dl:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var Zn = null,
    Oi = null,
    ma = null;
  function Yl() {
    if (ma) return ma;
    var e,
      n = Oi,
      t = n.length,
      r,
      a = "value" in Zn ? Zn.value : Zn.textContent,
      s = a.length;
    for (e = 0; e < t && n[e] === a[e]; e++);
    var o = t - e;
    for (r = 1; r <= o && n[t - r] === a[s - r]; r++);
    return (ma = a.slice(e, 1 < r ? 1 - r : void 0));
  }
  function ha(e) {
    var n = e.keyCode;
    return (
      "charCode" in e ? ((e = e.charCode), e === 0 && n === 13 && (e = 13)) : (e = n),
      e === 10 && (e = 13),
      32 <= e || e === 13 ? e : 0
    );
  }
  function va() {
    return !0;
  }
  function Xl() {
    return !1;
  }
  function on(e) {
    function n(t, r, a, s, o) {
      ((this._reactName = t),
        (this._targetInst = a),
        (this.type = r),
        (this.nativeEvent = s),
        (this.target = o),
        (this.currentTarget = null));
      for (var d in e) e.hasOwnProperty(d) && ((t = e[d]), (this[d] = t ? t(s) : s[d]));
      return (
        (this.isDefaultPrevented = (
          s.defaultPrevented != null ? s.defaultPrevented : s.returnValue === !1
        )
          ? va
          : Xl),
        (this.isPropagationStopped = Xl),
        this
      );
    }
    return (
      R(n.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var t = this.nativeEvent;
          t &&
            (t.preventDefault
              ? t.preventDefault()
              : typeof t.returnValue != "unknown" && (t.returnValue = !1),
            (this.isDefaultPrevented = va));
        },
        stopPropagation: function () {
          var t = this.nativeEvent;
          t &&
            (t.stopPropagation
              ? t.stopPropagation()
              : typeof t.cancelBubble != "unknown" && (t.cancelBubble = !0),
            (this.isPropagationStopped = va));
        },
        persist: function () {},
        isPersistent: va,
      }),
      n
    );
  }
  var Dt = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (e) {
        return e.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Ri = on(Dt),
    Cr = R({}, Dt, { view: 0, detail: 0 }),
    hd = on(Cr),
    $i,
    Di,
    zr,
    ya = R({}, Cr, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: Ai,
      button: 0,
      buttons: 0,
      relatedTarget: function (e) {
        return e.relatedTarget === void 0
          ? e.fromElement === e.srcElement
            ? e.toElement
            : e.fromElement
          : e.relatedTarget;
      },
      movementX: function (e) {
        return "movementX" in e
          ? e.movementX
          : (e !== zr &&
              (zr && e.type === "mousemove"
                ? (($i = e.screenX - zr.screenX), (Di = e.screenY - zr.screenY))
                : (Di = $i = 0),
              (zr = e)),
            $i);
      },
      movementY: function (e) {
        return "movementY" in e ? e.movementY : Di;
      },
    }),
    ql = on(ya),
    vd = R({}, ya, { dataTransfer: 0 }),
    yd = on(vd),
    bd = R({}, Cr, { relatedTarget: 0 }),
    Fi = on(bd),
    gd = R({}, Dt, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    xd = on(gd),
    wd = R({}, Dt, {
      clipboardData: function (e) {
        return "clipboardData" in e ? e.clipboardData : window.clipboardData;
      },
    }),
    jd = on(wd),
    kd = R({}, Dt, { data: 0 }),
    Zl = on(kd),
    Sd = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified",
    },
    Cd = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta",
    },
    zd = {
      Alt: "altKey",
      Control: "ctrlKey",
      Meta: "metaKey",
      Shift: "shiftKey",
    };
  function Nd(e) {
    var n = this.nativeEvent;
    return n.getModifierState ? n.getModifierState(e) : (e = zd[e]) ? !!n[e] : !1;
  }
  function Ai() {
    return Nd;
  }
  var Ed = R({}, Cr, {
      key: function (e) {
        if (e.key) {
          var n = Sd[e.key] || e.key;
          if (n !== "Unidentified") return n;
        }
        return e.type === "keypress"
          ? ((e = ha(e)), e === 13 ? "Enter" : String.fromCharCode(e))
          : e.type === "keydown" || e.type === "keyup"
            ? Cd[e.keyCode] || "Unidentified"
            : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: Ai,
      charCode: function (e) {
        return e.type === "keypress" ? ha(e) : 0;
      },
      keyCode: function (e) {
        return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
      },
      which: function (e) {
        return e.type === "keypress"
          ? ha(e)
          : e.type === "keydown" || e.type === "keyup"
            ? e.keyCode
            : 0;
      },
    }),
    Md = on(Ed),
    Td = R({}, ya, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0,
    }),
    Jl = on(Td),
    Id = R({}, Cr, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: Ai,
    }),
    Pd = on(Id),
    _d = R({}, Dt, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Ld = on(_d),
    Od = R({}, ya, {
      deltaX: function (e) {
        return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
      },
      deltaY: function (e) {
        return "deltaY" in e
          ? e.deltaY
          : "wheelDeltaY" in e
            ? -e.wheelDeltaY
            : "wheelDelta" in e
              ? -e.wheelDelta
              : 0;
      },
      deltaZ: 0,
      deltaMode: 0,
    }),
    Rd = on(Od),
    $d = [9, 13, 27, 32],
    Ui = z && "CompositionEvent" in window,
    Nr = null;
  z && "documentMode" in document && (Nr = document.documentMode);
  var Dd = z && "TextEvent" in window && !Nr,
    eo = z && (!Ui || (Nr && 8 < Nr && 11 >= Nr)),
    no = " ",
    to = !1;
  function ro(e, n) {
    switch (e) {
      case "keyup":
        return $d.indexOf(n.keyCode) !== -1;
      case "keydown":
        return n.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function ao(e) {
    return ((e = e.detail), typeof e == "object" && "data" in e ? e.data : null);
  }
  var Ft = !1;
  function Fd(e, n) {
    switch (e) {
      case "compositionend":
        return ao(n);
      case "keypress":
        return n.which !== 32 ? null : ((to = !0), no);
      case "textInput":
        return ((e = n.data), e === no && to ? null : e);
      default:
        return null;
    }
  }
  function Ad(e, n) {
    if (Ft)
      return e === "compositionend" || (!Ui && ro(e, n))
        ? ((e = Yl()), (ma = Oi = Zn = null), (Ft = !1), e)
        : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(n.ctrlKey || n.altKey || n.metaKey) || (n.ctrlKey && n.altKey)) {
          if (n.char && 1 < n.char.length) return n.char;
          if (n.which) return String.fromCharCode(n.which);
        }
        return null;
      case "compositionend":
        return eo && n.locale !== "ko" ? null : n.data;
      default:
        return null;
    }
  }
  var Ud = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0,
  };
  function io(e) {
    var n = e && e.nodeName && e.nodeName.toLowerCase();
    return n === "input" ? !!Ud[e.type] : n === "textarea";
  }
  function so(e, n, t, r) {
    (_n(r),
      (n = ja(n, "onChange")),
      0 < n.length &&
        ((t = new Ri("onChange", "change", null, t, r)), e.push({ event: t, listeners: n })));
  }
  var Er = null,
    Mr = null;
  function Bd(e) {
    Co(e, 0);
  }
  function ba(e) {
    var n = Vt(e);
    if (Zr(n)) return e;
  }
  function Hd(e, n) {
    if (e === "change") return n;
  }
  var lo = !1;
  if (z) {
    var Bi;
    if (z) {
      var Hi = "oninput" in document;
      if (!Hi) {
        var oo = document.createElement("div");
        (oo.setAttribute("oninput", "return;"), (Hi = typeof oo.oninput == "function"));
      }
      Bi = Hi;
    } else Bi = !1;
    lo = Bi && (!document.documentMode || 9 < document.documentMode);
  }
  function uo() {
    Er && (Er.detachEvent("onpropertychange", co), (Mr = Er = null));
  }
  function co(e) {
    if (e.propertyName === "value" && ba(Mr)) {
      var n = [];
      (so(n, Mr, e, v(e)), Tl(Bd, n));
    }
  }
  function Vd(e, n, t) {
    e === "focusin"
      ? (uo(), (Er = n), (Mr = t), Er.attachEvent("onpropertychange", co))
      : e === "focusout" && uo();
  }
  function Wd(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown") return ba(Mr);
  }
  function Gd(e, n) {
    if (e === "click") return ba(n);
  }
  function Qd(e, n) {
    if (e === "input" || e === "change") return ba(n);
  }
  function Kd(e, n) {
    return (e === n && (e !== 0 || 1 / e === 1 / n)) || (e !== e && n !== n);
  }
  var xn = typeof Object.is == "function" ? Object.is : Kd;
  function Tr(e, n) {
    if (xn(e, n)) return !0;
    if (typeof e != "object" || e === null || typeof n != "object" || n === null) return !1;
    var t = Object.keys(e),
      r = Object.keys(n);
    if (t.length !== r.length) return !1;
    for (r = 0; r < t.length; r++) {
      var a = t[r];
      if (!E.call(n, a) || !xn(e[a], n[a])) return !1;
    }
    return !0;
  }
  function fo(e) {
    for (; e && e.firstChild;) e = e.firstChild;
    return e;
  }
  function po(e, n) {
    var t = fo(e);
    e = 0;
    for (var r; t;) {
      if (t.nodeType === 3) {
        if (((r = e + t.textContent.length), e <= n && r >= n)) return { node: t, offset: n - e };
        e = r;
      }
      e: {
        for (; t;) {
          if (t.nextSibling) {
            t = t.nextSibling;
            break e;
          }
          t = t.parentNode;
        }
        t = void 0;
      }
      t = fo(t);
    }
  }
  function mo(e, n) {
    return e && n
      ? e === n
        ? !0
        : e && e.nodeType === 3
          ? !1
          : n && n.nodeType === 3
            ? mo(e, n.parentNode)
            : "contains" in e
              ? e.contains(n)
              : e.compareDocumentPosition
                ? !!(e.compareDocumentPosition(n) & 16)
                : !1
      : !1;
  }
  function ho() {
    for (var e = window, n = It(); n instanceof e.HTMLIFrameElement;) {
      try {
        var t = typeof n.contentWindow.location.href == "string";
      } catch {
        t = !1;
      }
      if (t) e = n.contentWindow;
      else break;
      n = It(e.document);
    }
    return n;
  }
  function Vi(e) {
    var n = e && e.nodeName && e.nodeName.toLowerCase();
    return (
      n &&
      ((n === "input" &&
        (e.type === "text" ||
          e.type === "search" ||
          e.type === "tel" ||
          e.type === "url" ||
          e.type === "password")) ||
        n === "textarea" ||
        e.contentEditable === "true")
    );
  }
  function Yd(e) {
    var n = ho(),
      t = e.focusedElem,
      r = e.selectionRange;
    if (n !== t && t && t.ownerDocument && mo(t.ownerDocument.documentElement, t)) {
      if (r !== null && Vi(t)) {
        if (((n = r.start), (e = r.end), e === void 0 && (e = n), "selectionStart" in t))
          ((t.selectionStart = n), (t.selectionEnd = Math.min(e, t.value.length)));
        else if (
          ((e = ((n = t.ownerDocument || document) && n.defaultView) || window), e.getSelection)
        ) {
          e = e.getSelection();
          var a = t.textContent.length,
            s = Math.min(r.start, a);
          ((r = r.end === void 0 ? s : Math.min(r.end, a)),
            !e.extend && s > r && ((a = r), (r = s), (s = a)),
            (a = po(t, s)));
          var o = po(t, r);
          a &&
            o &&
            (e.rangeCount !== 1 ||
              e.anchorNode !== a.node ||
              e.anchorOffset !== a.offset ||
              e.focusNode !== o.node ||
              e.focusOffset !== o.offset) &&
            ((n = n.createRange()),
            n.setStart(a.node, a.offset),
            e.removeAllRanges(),
            s > r
              ? (e.addRange(n), e.extend(o.node, o.offset))
              : (n.setEnd(o.node, o.offset), e.addRange(n)));
        }
      }
      for (n = [], e = t; (e = e.parentNode);)
        e.nodeType === 1 && n.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
      for (typeof t.focus == "function" && t.focus(), t = 0; t < n.length; t++)
        ((e = n[t]), (e.element.scrollLeft = e.left), (e.element.scrollTop = e.top));
    }
  }
  var Xd = z && "documentMode" in document && 11 >= document.documentMode,
    At = null,
    Wi = null,
    Ir = null,
    Gi = !1;
  function vo(e, n, t) {
    var r = t.window === t ? t.document : t.nodeType === 9 ? t : t.ownerDocument;
    Gi ||
      At == null ||
      At !== It(r) ||
      ((r = At),
      "selectionStart" in r && Vi(r)
        ? (r = { start: r.selectionStart, end: r.selectionEnd })
        : ((r = ((r.ownerDocument && r.ownerDocument.defaultView) || window).getSelection()),
          (r = {
            anchorNode: r.anchorNode,
            anchorOffset: r.anchorOffset,
            focusNode: r.focusNode,
            focusOffset: r.focusOffset,
          })),
      (Ir && Tr(Ir, r)) ||
        ((Ir = r),
        (r = ja(Wi, "onSelect")),
        0 < r.length &&
          ((n = new Ri("onSelect", "select", null, n, t)),
          e.push({ event: n, listeners: r }),
          (n.target = At))));
  }
  function ga(e, n) {
    var t = {};
    return (
      (t[e.toLowerCase()] = n.toLowerCase()),
      (t["Webkit" + e] = "webkit" + n),
      (t["Moz" + e] = "moz" + n),
      t
    );
  }
  var Ut = {
      animationend: ga("Animation", "AnimationEnd"),
      animationiteration: ga("Animation", "AnimationIteration"),
      animationstart: ga("Animation", "AnimationStart"),
      transitionend: ga("Transition", "TransitionEnd"),
    },
    Qi = {},
    yo = {};
  z &&
    ((yo = document.createElement("div").style),
    "AnimationEvent" in window ||
      (delete Ut.animationend.animation,
      delete Ut.animationiteration.animation,
      delete Ut.animationstart.animation),
    "TransitionEvent" in window || delete Ut.transitionend.transition);
  function xa(e) {
    if (Qi[e]) return Qi[e];
    if (!Ut[e]) return e;
    var n = Ut[e],
      t;
    for (t in n) if (n.hasOwnProperty(t) && t in yo) return (Qi[e] = n[t]);
    return e;
  }
  var bo = xa("animationend"),
    go = xa("animationiteration"),
    xo = xa("animationstart"),
    wo = xa("transitionend"),
    jo = new Map(),
    ko =
      "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " ",
      );
  function Jn(e, n) {
    (jo.set(e, n), p(n, [e]));
  }
  for (var Ki = 0; Ki < ko.length; Ki++) {
    var Yi = ko[Ki],
      qd = Yi.toLowerCase(),
      Zd = Yi[0].toUpperCase() + Yi.slice(1);
    Jn(qd, "on" + Zd);
  }
  (Jn(bo, "onAnimationEnd"),
    Jn(go, "onAnimationIteration"),
    Jn(xo, "onAnimationStart"),
    Jn("dblclick", "onDoubleClick"),
    Jn("focusin", "onFocus"),
    Jn("focusout", "onBlur"),
    Jn(wo, "onTransitionEnd"),
    h("onMouseEnter", ["mouseout", "mouseover"]),
    h("onMouseLeave", ["mouseout", "mouseover"]),
    h("onPointerEnter", ["pointerout", "pointerover"]),
    h("onPointerLeave", ["pointerout", "pointerover"]),
    p("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")),
    p(
      "onSelect",
      "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
        " ",
      ),
    ),
    p("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]),
    p("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")),
    p(
      "onCompositionStart",
      "compositionstart focusout keydown keypress keyup mousedown".split(" "),
    ),
    p(
      "onCompositionUpdate",
      "compositionupdate focusout keydown keypress keyup mousedown".split(" "),
    ));
  var Pr =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    Jd = new Set("cancel close invalid load scroll toggle".split(" ").concat(Pr));
  function So(e, n, t) {
    var r = e.type || "unknown-event";
    ((e.currentTarget = t), qc(r, n, void 0, e), (e.currentTarget = null));
  }
  function Co(e, n) {
    n = (n & 4) !== 0;
    for (var t = 0; t < e.length; t++) {
      var r = e[t],
        a = r.event;
      r = r.listeners;
      e: {
        var s = void 0;
        if (n)
          for (var o = r.length - 1; 0 <= o; o--) {
            var d = r[o],
              m = d.instance,
              k = d.currentTarget;
            if (((d = d.listener), m !== s && a.isPropagationStopped())) break e;
            (So(a, d, k), (s = m));
          }
        else
          for (o = 0; o < r.length; o++) {
            if (
              ((d = r[o]),
              (m = d.instance),
              (k = d.currentTarget),
              (d = d.listener),
              m !== s && a.isPropagationStopped())
            )
              break e;
            (So(a, d, k), (s = m));
          }
      }
    }
    if (aa) throw ((e = zi), (aa = !1), (zi = null), e);
  }
  function Ce(e, n) {
    var t = n[rs];
    t === void 0 && (t = n[rs] = new Set());
    var r = e + "__bubble";
    t.has(r) || (zo(n, e, 2, !1), t.add(r));
  }
  function Xi(e, n, t) {
    var r = 0;
    (n && (r |= 4), zo(t, e, r, n));
  }
  var wa = "_reactListening" + Math.random().toString(36).slice(2);
  function _r(e) {
    if (!e[wa]) {
      ((e[wa] = !0),
        j.forEach(function (t) {
          t !== "selectionchange" && (Jd.has(t) || Xi(t, !1, e), Xi(t, !0, e));
        }));
      var n = e.nodeType === 9 ? e : e.ownerDocument;
      n === null || n[wa] || ((n[wa] = !0), Xi("selectionchange", !1, n));
    }
  }
  function zo(e, n, t, r) {
    switch (Kl(n)) {
      case 1:
        var a = pd;
        break;
      case 4:
        a = md;
        break;
      default:
        a = _i;
    }
    ((t = a.bind(null, n, t, e)),
      (a = void 0),
      !Ci || (n !== "touchstart" && n !== "touchmove" && n !== "wheel") || (a = !0),
      r
        ? a !== void 0
          ? e.addEventListener(n, t, { capture: !0, passive: a })
          : e.addEventListener(n, t, !0)
        : a !== void 0
          ? e.addEventListener(n, t, { passive: a })
          : e.addEventListener(n, t, !1));
  }
  function qi(e, n, t, r, a) {
    var s = r;
    if ((n & 1) === 0 && (n & 2) === 0 && r !== null)
      e: for (;;) {
        if (r === null) return;
        var o = r.tag;
        if (o === 3 || o === 4) {
          var d = r.stateNode.containerInfo;
          if (d === a || (d.nodeType === 8 && d.parentNode === a)) break;
          if (o === 4)
            for (o = r.return; o !== null;) {
              var m = o.tag;
              if (
                (m === 3 || m === 4) &&
                ((m = o.stateNode.containerInfo),
                m === a || (m.nodeType === 8 && m.parentNode === a))
              )
                return;
              o = o.return;
            }
          for (; d !== null;) {
            if (((o = yt(d)), o === null)) return;
            if (((m = o.tag), m === 5 || m === 6)) {
              r = s = o;
              continue e;
            }
            d = d.parentNode;
          }
        }
        r = r.return;
      }
    Tl(function () {
      var k = s,
        T = v(t),
        P = [];
      e: {
        var M = jo.get(e);
        if (M !== void 0) {
          var A = Ri,
            V = e;
          switch (e) {
            case "keypress":
              if (ha(t) === 0) break e;
            case "keydown":
            case "keyup":
              A = Md;
              break;
            case "focusin":
              ((V = "focus"), (A = Fi));
              break;
            case "focusout":
              ((V = "blur"), (A = Fi));
              break;
            case "beforeblur":
            case "afterblur":
              A = Fi;
              break;
            case "click":
              if (t.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              A = ql;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              A = yd;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              A = Pd;
              break;
            case bo:
            case go:
            case xo:
              A = xd;
              break;
            case wo:
              A = Ld;
              break;
            case "scroll":
              A = hd;
              break;
            case "wheel":
              A = Rd;
              break;
            case "copy":
            case "cut":
            case "paste":
              A = jd;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              A = Jl;
          }
          var W = (n & 4) !== 0,
            _e = !W && e === "scroll",
            g = W ? (M !== null ? M + "Capture" : null) : M;
          W = [];
          for (var y = k, w; y !== null;) {
            w = y;
            var _ = w.stateNode;
            if (
              (w.tag === 5 &&
                _ !== null &&
                ((w = _), g !== null && ((_ = hr(y, g)), _ != null && W.push(Lr(y, _, w)))),
              _e)
            )
              break;
            y = y.return;
          }
          0 < W.length && ((M = new A(M, V, null, t, T)), P.push({ event: M, listeners: W }));
        }
      }
      if ((n & 7) === 0) {
        e: {
          if (
            ((M = e === "mouseover" || e === "pointerover"),
            (A = e === "mouseout" || e === "pointerout"),
            M && t !== Rt && (V = t.relatedTarget || t.fromElement) && (yt(V) || V[Ln]))
          )
            break e;
          if (
            (A || M) &&
            ((M =
              T.window === T
                ? T
                : (M = T.ownerDocument)
                  ? M.defaultView || M.parentWindow
                  : window),
            A
              ? ((V = t.relatedTarget || t.toElement),
                (A = k),
                (V = V ? yt(V) : null),
                V !== null &&
                  ((_e = vt(V)), V !== _e || (V.tag !== 5 && V.tag !== 6)) &&
                  (V = null))
              : ((A = null), (V = k)),
            A !== V)
          ) {
            if (
              ((W = ql),
              (_ = "onMouseLeave"),
              (g = "onMouseEnter"),
              (y = "mouse"),
              (e === "pointerout" || e === "pointerover") &&
                ((W = Jl), (_ = "onPointerLeave"), (g = "onPointerEnter"), (y = "pointer")),
              (_e = A == null ? M : Vt(A)),
              (w = V == null ? M : Vt(V)),
              (M = new W(_, y + "leave", A, t, T)),
              (M.target = _e),
              (M.relatedTarget = w),
              (_ = null),
              yt(T) === k &&
                ((W = new W(g, y + "enter", V, t, T)),
                (W.target = w),
                (W.relatedTarget = _e),
                (_ = W)),
              (_e = _),
              A && V)
            )
              n: {
                for (W = A, g = V, y = 0, w = W; w; w = Bt(w)) y++;
                for (w = 0, _ = g; _; _ = Bt(_)) w++;
                for (; 0 < y - w;) ((W = Bt(W)), y--);
                for (; 0 < w - y;) ((g = Bt(g)), w--);
                for (; y--;) {
                  if (W === g || (g !== null && W === g.alternate)) break n;
                  ((W = Bt(W)), (g = Bt(g)));
                }
                W = null;
              }
            else W = null;
            (A !== null && No(P, M, A, W, !1), V !== null && _e !== null && No(P, _e, V, W, !0));
          }
        }
        e: {
          if (
            ((M = k ? Vt(k) : window),
            (A = M.nodeName && M.nodeName.toLowerCase()),
            A === "select" || (A === "input" && M.type === "file"))
          )
            var Y = Hd;
          else if (io(M))
            if (lo) Y = Qd;
            else {
              Y = Wd;
              var ee = Vd;
            }
          else
            (A = M.nodeName) &&
              A.toLowerCase() === "input" &&
              (M.type === "checkbox" || M.type === "radio") &&
              (Y = Gd);
          if (Y && (Y = Y(e, k))) {
            so(P, Y, t, T);
            break e;
          }
          (ee && ee(e, M, k),
            e === "focusout" &&
              (ee = M._wrapperState) &&
              ee.controlled &&
              M.type === "number" &&
              zn(M, "number", M.value));
        }
        switch (((ee = k ? Vt(k) : window), e)) {
          case "focusin":
            (io(ee) || ee.contentEditable === "true") && ((At = ee), (Wi = k), (Ir = null));
            break;
          case "focusout":
            Ir = Wi = At = null;
            break;
          case "mousedown":
            Gi = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            ((Gi = !1), vo(P, t, T));
            break;
          case "selectionchange":
            if (Xd) break;
          case "keydown":
          case "keyup":
            vo(P, t, T);
        }
        var ne;
        if (Ui)
          e: {
            switch (e) {
              case "compositionstart":
                var ie = "onCompositionStart";
                break e;
              case "compositionend":
                ie = "onCompositionEnd";
                break e;
              case "compositionupdate":
                ie = "onCompositionUpdate";
                break e;
            }
            ie = void 0;
          }
        else
          Ft
            ? ro(e, t) && (ie = "onCompositionEnd")
            : e === "keydown" && t.keyCode === 229 && (ie = "onCompositionStart");
        (ie &&
          (eo &&
            t.locale !== "ko" &&
            (Ft || ie !== "onCompositionStart"
              ? ie === "onCompositionEnd" && Ft && (ne = Yl())
              : ((Zn = T), (Oi = "value" in Zn ? Zn.value : Zn.textContent), (Ft = !0))),
          (ee = ja(k, ie)),
          0 < ee.length &&
            ((ie = new Zl(ie, e, null, t, T)),
            P.push({ event: ie, listeners: ee }),
            ne ? (ie.data = ne) : ((ne = ao(t)), ne !== null && (ie.data = ne)))),
          (ne = Dd ? Fd(e, t) : Ad(e, t)) &&
            ((k = ja(k, "onBeforeInput")),
            0 < k.length &&
              ((T = new Zl("onBeforeInput", "beforeinput", null, t, T)),
              P.push({ event: T, listeners: k }),
              (T.data = ne))));
      }
      Co(P, n);
    });
  }
  function Lr(e, n, t) {
    return { instance: e, listener: n, currentTarget: t };
  }
  function ja(e, n) {
    for (var t = n + "Capture", r = []; e !== null;) {
      var a = e,
        s = a.stateNode;
      (a.tag === 5 &&
        s !== null &&
        ((a = s),
        (s = hr(e, t)),
        s != null && r.unshift(Lr(e, s, a)),
        (s = hr(e, n)),
        s != null && r.push(Lr(e, s, a))),
        (e = e.return));
    }
    return r;
  }
  function Bt(e) {
    if (e === null) return null;
    do e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function No(e, n, t, r, a) {
    for (var s = n._reactName, o = []; t !== null && t !== r;) {
      var d = t,
        m = d.alternate,
        k = d.stateNode;
      if (m !== null && m === r) break;
      (d.tag === 5 &&
        k !== null &&
        ((d = k),
        a
          ? ((m = hr(t, s)), m != null && o.unshift(Lr(t, m, d)))
          : a || ((m = hr(t, s)), m != null && o.push(Lr(t, m, d)))),
        (t = t.return));
    }
    o.length !== 0 && e.push({ event: n, listeners: o });
  }
  var ef = /\r\n?/g,
    nf = /\u0000|\uFFFD/g;
  function Eo(e) {
    return (typeof e == "string" ? e : "" + e)
      .replace(
        ef,
        `
`,
      )
      .replace(nf, "");
  }
  function ka(e, n, t) {
    if (((n = Eo(n)), Eo(e) !== n && t)) throw Error(u(425));
  }
  function Sa() {}
  var Zi = null,
    Ji = null;
  function es(e, n) {
    return (
      e === "textarea" ||
      e === "noscript" ||
      typeof n.children == "string" ||
      typeof n.children == "number" ||
      (typeof n.dangerouslySetInnerHTML == "object" &&
        n.dangerouslySetInnerHTML !== null &&
        n.dangerouslySetInnerHTML.__html != null)
    );
  }
  var ns = typeof setTimeout == "function" ? setTimeout : void 0,
    tf = typeof clearTimeout == "function" ? clearTimeout : void 0,
    Mo = typeof Promise == "function" ? Promise : void 0,
    rf =
      typeof queueMicrotask == "function"
        ? queueMicrotask
        : typeof Mo < "u"
          ? function (e) {
              return Mo.resolve(null).then(e).catch(af);
            }
          : ns;
  function af(e) {
    setTimeout(function () {
      throw e;
    });
  }
  function ts(e, n) {
    var t = n,
      r = 0;
    do {
      var a = t.nextSibling;
      if ((e.removeChild(t), a && a.nodeType === 8))
        if (((t = a.data), t === "/$")) {
          if (r === 0) {
            (e.removeChild(a), Sr(n));
            return;
          }
          r--;
        } else (t !== "$" && t !== "$?" && t !== "$!") || r++;
      t = a;
    } while (t);
    Sr(n);
  }
  function et(e) {
    for (; e != null; e = e.nextSibling) {
      var n = e.nodeType;
      if (n === 1 || n === 3) break;
      if (n === 8) {
        if (((n = e.data), n === "$" || n === "$!" || n === "$?")) break;
        if (n === "/$") return null;
      }
    }
    return e;
  }
  function To(e) {
    e = e.previousSibling;
    for (var n = 0; e;) {
      if (e.nodeType === 8) {
        var t = e.data;
        if (t === "$" || t === "$!" || t === "$?") {
          if (n === 0) return e;
          n--;
        } else t === "/$" && n++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  var Ht = Math.random().toString(36).slice(2),
    En = "__reactFiber$" + Ht,
    Or = "__reactProps$" + Ht,
    Ln = "__reactContainer$" + Ht,
    rs = "__reactEvents$" + Ht,
    sf = "__reactListeners$" + Ht,
    lf = "__reactHandles$" + Ht;
  function yt(e) {
    var n = e[En];
    if (n) return n;
    for (var t = e.parentNode; t;) {
      if ((n = t[Ln] || t[En])) {
        if (((t = n.alternate), n.child !== null || (t !== null && t.child !== null)))
          for (e = To(e); e !== null;) {
            if ((t = e[En])) return t;
            e = To(e);
          }
        return n;
      }
      ((e = t), (t = e.parentNode));
    }
    return null;
  }
  function Rr(e) {
    return (
      (e = e[En] || e[Ln]),
      !e || (e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3) ? null : e
    );
  }
  function Vt(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(u(33));
  }
  function Ca(e) {
    return e[Or] || null;
  }
  var as = [],
    Wt = -1;
  function nt(e) {
    return { current: e };
  }
  function ze(e) {
    0 > Wt || ((e.current = as[Wt]), (as[Wt] = null), Wt--);
  }
  function Se(e, n) {
    (Wt++, (as[Wt] = e.current), (e.current = n));
  }
  var tt = {},
    Ke = nt(tt),
    nn = nt(!1),
    bt = tt;
  function Gt(e, n) {
    var t = e.type.contextTypes;
    if (!t) return tt;
    var r = e.stateNode;
    if (r && r.__reactInternalMemoizedUnmaskedChildContext === n)
      return r.__reactInternalMemoizedMaskedChildContext;
    var a = {},
      s;
    for (s in t) a[s] = n[s];
    return (
      r &&
        ((e = e.stateNode),
        (e.__reactInternalMemoizedUnmaskedChildContext = n),
        (e.__reactInternalMemoizedMaskedChildContext = a)),
      a
    );
  }
  function tn(e) {
    return ((e = e.childContextTypes), e != null);
  }
  function za() {
    (ze(nn), ze(Ke));
  }
  function Io(e, n, t) {
    if (Ke.current !== tt) throw Error(u(168));
    (Se(Ke, n), Se(nn, t));
  }
  function Po(e, n, t) {
    var r = e.stateNode;
    if (((n = n.childContextTypes), typeof r.getChildContext != "function")) return t;
    r = r.getChildContext();
    for (var a in r) if (!(a in n)) throw Error(u(108, J(e) || "Unknown", a));
    return R({}, t, r);
  }
  function Na(e) {
    return (
      (e = ((e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext) || tt),
      (bt = Ke.current),
      Se(Ke, e),
      Se(nn, nn.current),
      !0
    );
  }
  function _o(e, n, t) {
    var r = e.stateNode;
    if (!r) throw Error(u(169));
    (t
      ? ((e = Po(e, n, bt)),
        (r.__reactInternalMemoizedMergedChildContext = e),
        ze(nn),
        ze(Ke),
        Se(Ke, e))
      : ze(nn),
      Se(nn, t));
  }
  var On = null,
    Ea = !1,
    is = !1;
  function Lo(e) {
    On === null ? (On = [e]) : On.push(e);
  }
  function of(e) {
    ((Ea = !0), Lo(e));
  }
  function rt() {
    if (!is && On !== null) {
      is = !0;
      var e = 0,
        n = ge;
      try {
        var t = On;
        for (ge = 1; e < t.length; e++) {
          var r = t[e];
          do r = r(!0);
          while (r !== null);
        }
        ((On = null), (Ea = !1));
      } catch (a) {
        throw (On !== null && (On = On.slice(e + 1)), Ol(Ni, rt), a);
      } finally {
        ((ge = n), (is = !1));
      }
    }
    return null;
  }
  var Qt = [],
    Kt = 0,
    Ma = null,
    Ta = 0,
    pn = [],
    mn = 0,
    gt = null,
    Rn = 1,
    $n = "";
  function xt(e, n) {
    ((Qt[Kt++] = Ta), (Qt[Kt++] = Ma), (Ma = e), (Ta = n));
  }
  function Oo(e, n, t) {
    ((pn[mn++] = Rn), (pn[mn++] = $n), (pn[mn++] = gt), (gt = e));
    var r = Rn;
    e = $n;
    var a = 32 - gn(r) - 1;
    ((r &= ~(1 << a)), (t += 1));
    var s = 32 - gn(n) + a;
    if (30 < s) {
      var o = a - (a % 5);
      ((s = (r & ((1 << o) - 1)).toString(32)),
        (r >>= o),
        (a -= o),
        (Rn = (1 << (32 - gn(n) + a)) | (t << a) | r),
        ($n = s + e));
    } else ((Rn = (1 << s) | (t << a) | r), ($n = e));
  }
  function ss(e) {
    e.return !== null && (xt(e, 1), Oo(e, 1, 0));
  }
  function ls(e) {
    for (; e === Ma;) ((Ma = Qt[--Kt]), (Qt[Kt] = null), (Ta = Qt[--Kt]), (Qt[Kt] = null));
    for (; e === gt;)
      ((gt = pn[--mn]),
        (pn[mn] = null),
        ($n = pn[--mn]),
        (pn[mn] = null),
        (Rn = pn[--mn]),
        (pn[mn] = null));
  }
  var un = null,
    cn = null,
    Ne = !1,
    wn = null;
  function Ro(e, n) {
    var t = bn(5, null, null, 0);
    ((t.elementType = "DELETED"),
      (t.stateNode = n),
      (t.return = e),
      (n = e.deletions),
      n === null ? ((e.deletions = [t]), (e.flags |= 16)) : n.push(t));
  }
  function $o(e, n) {
    switch (e.tag) {
      case 5:
        var t = e.type;
        return (
          (n = n.nodeType !== 1 || t.toLowerCase() !== n.nodeName.toLowerCase() ? null : n),
          n !== null ? ((e.stateNode = n), (un = e), (cn = et(n.firstChild)), !0) : !1
        );
      case 6:
        return (
          (n = e.pendingProps === "" || n.nodeType !== 3 ? null : n),
          n !== null ? ((e.stateNode = n), (un = e), (cn = null), !0) : !1
        );
      case 13:
        return (
          (n = n.nodeType !== 8 ? null : n),
          n !== null
            ? ((t = gt !== null ? { id: Rn, overflow: $n } : null),
              (e.memoizedState = {
                dehydrated: n,
                treeContext: t,
                retryLane: 1073741824,
              }),
              (t = bn(18, null, null, 0)),
              (t.stateNode = n),
              (t.return = e),
              (e.child = t),
              (un = e),
              (cn = null),
              !0)
            : !1
        );
      default:
        return !1;
    }
  }
  function os(e) {
    return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
  }
  function us(e) {
    if (Ne) {
      var n = cn;
      if (n) {
        var t = n;
        if (!$o(e, n)) {
          if (os(e)) throw Error(u(418));
          n = et(t.nextSibling);
          var r = un;
          n && $o(e, n) ? Ro(r, t) : ((e.flags = (e.flags & -4097) | 2), (Ne = !1), (un = e));
        }
      } else {
        if (os(e)) throw Error(u(418));
        ((e.flags = (e.flags & -4097) | 2), (Ne = !1), (un = e));
      }
    }
  }
  function Do(e) {
    for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13;) e = e.return;
    un = e;
  }
  function Ia(e) {
    if (e !== un) return !1;
    if (!Ne) return (Do(e), (Ne = !0), !1);
    var n;
    if (
      ((n = e.tag !== 3) &&
        !(n = e.tag !== 5) &&
        ((n = e.type), (n = n !== "head" && n !== "body" && !es(e.type, e.memoizedProps))),
      n && (n = cn))
    ) {
      if (os(e)) throw (Fo(), Error(u(418)));
      for (; n;) (Ro(e, n), (n = et(n.nextSibling)));
    }
    if ((Do(e), e.tag === 13)) {
      if (((e = e.memoizedState), (e = e !== null ? e.dehydrated : null), !e)) throw Error(u(317));
      e: {
        for (e = e.nextSibling, n = 0; e;) {
          if (e.nodeType === 8) {
            var t = e.data;
            if (t === "/$") {
              if (n === 0) {
                cn = et(e.nextSibling);
                break e;
              }
              n--;
            } else (t !== "$" && t !== "$!" && t !== "$?") || n++;
          }
          e = e.nextSibling;
        }
        cn = null;
      }
    } else cn = un ? et(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Fo() {
    for (var e = cn; e;) e = et(e.nextSibling);
  }
  function Yt() {
    ((cn = un = null), (Ne = !1));
  }
  function cs(e) {
    wn === null ? (wn = [e]) : wn.push(e);
  }
  var uf = G.ReactCurrentBatchConfig;
  function $r(e, n, t) {
    if (((e = t.ref), e !== null && typeof e != "function" && typeof e != "object")) {
      if (t._owner) {
        if (((t = t._owner), t)) {
          if (t.tag !== 1) throw Error(u(309));
          var r = t.stateNode;
        }
        if (!r) throw Error(u(147, e));
        var a = r,
          s = "" + e;
        return n !== null && n.ref !== null && typeof n.ref == "function" && n.ref._stringRef === s
          ? n.ref
          : ((n = function (o) {
              var d = a.refs;
              o === null ? delete d[s] : (d[s] = o);
            }),
            (n._stringRef = s),
            n);
      }
      if (typeof e != "string") throw Error(u(284));
      if (!t._owner) throw Error(u(290, e));
    }
    return e;
  }
  function Pa(e, n) {
    throw (
      (e = Object.prototype.toString.call(n)),
      Error(
        u(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e),
      )
    );
  }
  function Ao(e) {
    var n = e._init;
    return n(e._payload);
  }
  function Uo(e) {
    function n(g, y) {
      if (e) {
        var w = g.deletions;
        w === null ? ((g.deletions = [y]), (g.flags |= 16)) : w.push(y);
      }
    }
    function t(g, y) {
      if (!e) return null;
      for (; y !== null;) (n(g, y), (y = y.sibling));
      return null;
    }
    function r(g, y) {
      for (g = new Map(); y !== null;)
        (y.key !== null ? g.set(y.key, y) : g.set(y.index, y), (y = y.sibling));
      return g;
    }
    function a(g, y) {
      return ((g = dt(g, y)), (g.index = 0), (g.sibling = null), g);
    }
    function s(g, y, w) {
      return (
        (g.index = w),
        e
          ? ((w = g.alternate),
            w !== null ? ((w = w.index), w < y ? ((g.flags |= 2), y) : w) : ((g.flags |= 2), y))
          : ((g.flags |= 1048576), y)
      );
    }
    function o(g) {
      return (e && g.alternate === null && (g.flags |= 2), g);
    }
    function d(g, y, w, _) {
      return y === null || y.tag !== 6
        ? ((y = nl(w, g.mode, _)), (y.return = g), y)
        : ((y = a(y, w)), (y.return = g), y);
    }
    function m(g, y, w, _) {
      var Y = w.type;
      return Y === H
        ? T(g, y, w.props.children, _, w.key)
        : y !== null &&
            (y.elementType === Y ||
              (typeof Y == "object" && Y !== null && Y.$$typeof === ye && Ao(Y) === y.type))
          ? ((_ = a(y, w.props)), (_.ref = $r(g, y, w)), (_.return = g), _)
          : ((_ = ti(w.type, w.key, w.props, null, g.mode, _)),
            (_.ref = $r(g, y, w)),
            (_.return = g),
            _);
    }
    function k(g, y, w, _) {
      return y === null ||
        y.tag !== 4 ||
        y.stateNode.containerInfo !== w.containerInfo ||
        y.stateNode.implementation !== w.implementation
        ? ((y = tl(w, g.mode, _)), (y.return = g), y)
        : ((y = a(y, w.children || [])), (y.return = g), y);
    }
    function T(g, y, w, _, Y) {
      return y === null || y.tag !== 7
        ? ((y = Et(w, g.mode, _, Y)), (y.return = g), y)
        : ((y = a(y, w)), (y.return = g), y);
    }
    function P(g, y, w) {
      if ((typeof y == "string" && y !== "") || typeof y == "number")
        return ((y = nl("" + y, g.mode, w)), (y.return = g), y);
      if (typeof y == "object" && y !== null) {
        switch (y.$$typeof) {
          case ue:
            return (
              (w = ti(y.type, y.key, y.props, null, g.mode, w)),
              (w.ref = $r(g, null, y)),
              (w.return = g),
              w
            );
          case se:
            return ((y = tl(y, g.mode, w)), (y.return = g), y);
          case ye:
            var _ = y._init;
            return P(g, _(y._payload), w);
        }
        if (ht(y) || K(y)) return ((y = Et(y, g.mode, w, null)), (y.return = g), y);
        Pa(g, y);
      }
      return null;
    }
    function M(g, y, w, _) {
      var Y = y !== null ? y.key : null;
      if ((typeof w == "string" && w !== "") || typeof w == "number")
        return Y !== null ? null : d(g, y, "" + w, _);
      if (typeof w == "object" && w !== null) {
        switch (w.$$typeof) {
          case ue:
            return w.key === Y ? m(g, y, w, _) : null;
          case se:
            return w.key === Y ? k(g, y, w, _) : null;
          case ye:
            return ((Y = w._init), M(g, y, Y(w._payload), _));
        }
        if (ht(w) || K(w)) return Y !== null ? null : T(g, y, w, _, null);
        Pa(g, w);
      }
      return null;
    }
    function A(g, y, w, _, Y) {
      if ((typeof _ == "string" && _ !== "") || typeof _ == "number")
        return ((g = g.get(w) || null), d(y, g, "" + _, Y));
      if (typeof _ == "object" && _ !== null) {
        switch (_.$$typeof) {
          case ue:
            return ((g = g.get(_.key === null ? w : _.key) || null), m(y, g, _, Y));
          case se:
            return ((g = g.get(_.key === null ? w : _.key) || null), k(y, g, _, Y));
          case ye:
            var ee = _._init;
            return A(g, y, w, ee(_._payload), Y);
        }
        if (ht(_) || K(_)) return ((g = g.get(w) || null), T(y, g, _, Y, null));
        Pa(y, _);
      }
      return null;
    }
    function V(g, y, w, _) {
      for (
        var Y = null, ee = null, ne = y, ie = (y = 0), He = null;
        ne !== null && ie < w.length;
        ie++
      ) {
        ne.index > ie ? ((He = ne), (ne = null)) : (He = ne.sibling);
        var he = M(g, ne, w[ie], _);
        if (he === null) {
          ne === null && (ne = He);
          break;
        }
        (e && ne && he.alternate === null && n(g, ne),
          (y = s(he, y, ie)),
          ee === null ? (Y = he) : (ee.sibling = he),
          (ee = he),
          (ne = He));
      }
      if (ie === w.length) return (t(g, ne), Ne && xt(g, ie), Y);
      if (ne === null) {
        for (; ie < w.length; ie++)
          ((ne = P(g, w[ie], _)),
            ne !== null &&
              ((y = s(ne, y, ie)), ee === null ? (Y = ne) : (ee.sibling = ne), (ee = ne)));
        return (Ne && xt(g, ie), Y);
      }
      for (ne = r(g, ne); ie < w.length; ie++)
        ((He = A(ne, g, ie, w[ie], _)),
          He !== null &&
            (e && He.alternate !== null && ne.delete(He.key === null ? ie : He.key),
            (y = s(He, y, ie)),
            ee === null ? (Y = He) : (ee.sibling = He),
            (ee = He)));
      return (
        e &&
          ne.forEach(function (ft) {
            return n(g, ft);
          }),
        Ne && xt(g, ie),
        Y
      );
    }
    function W(g, y, w, _) {
      var Y = K(w);
      if (typeof Y != "function") throw Error(u(150));
      if (((w = Y.call(w)), w == null)) throw Error(u(151));
      for (
        var ee = (Y = null), ne = y, ie = (y = 0), He = null, he = w.next();
        ne !== null && !he.done;
        ie++, he = w.next()
      ) {
        ne.index > ie ? ((He = ne), (ne = null)) : (He = ne.sibling);
        var ft = M(g, ne, he.value, _);
        if (ft === null) {
          ne === null && (ne = He);
          break;
        }
        (e && ne && ft.alternate === null && n(g, ne),
          (y = s(ft, y, ie)),
          ee === null ? (Y = ft) : (ee.sibling = ft),
          (ee = ft),
          (ne = He));
      }
      if (he.done) return (t(g, ne), Ne && xt(g, ie), Y);
      if (ne === null) {
        for (; !he.done; ie++, he = w.next())
          ((he = P(g, he.value, _)),
            he !== null &&
              ((y = s(he, y, ie)), ee === null ? (Y = he) : (ee.sibling = he), (ee = he)));
        return (Ne && xt(g, ie), Y);
      }
      for (ne = r(g, ne); !he.done; ie++, he = w.next())
        ((he = A(ne, g, ie, he.value, _)),
          he !== null &&
            (e && he.alternate !== null && ne.delete(he.key === null ? ie : he.key),
            (y = s(he, y, ie)),
            ee === null ? (Y = he) : (ee.sibling = he),
            (ee = he)));
      return (
        e &&
          ne.forEach(function (Bf) {
            return n(g, Bf);
          }),
        Ne && xt(g, ie),
        Y
      );
    }
    function _e(g, y, w, _) {
      if (
        (typeof w == "object" &&
          w !== null &&
          w.type === H &&
          w.key === null &&
          (w = w.props.children),
        typeof w == "object" && w !== null)
      ) {
        switch (w.$$typeof) {
          case ue:
            e: {
              for (var Y = w.key, ee = y; ee !== null;) {
                if (ee.key === Y) {
                  if (((Y = w.type), Y === H)) {
                    if (ee.tag === 7) {
                      (t(g, ee.sibling), (y = a(ee, w.props.children)), (y.return = g), (g = y));
                      break e;
                    }
                  } else if (
                    ee.elementType === Y ||
                    (typeof Y == "object" && Y !== null && Y.$$typeof === ye && Ao(Y) === ee.type)
                  ) {
                    (t(g, ee.sibling),
                      (y = a(ee, w.props)),
                      (y.ref = $r(g, ee, w)),
                      (y.return = g),
                      (g = y));
                    break e;
                  }
                  t(g, ee);
                  break;
                } else n(g, ee);
                ee = ee.sibling;
              }
              w.type === H
                ? ((y = Et(w.props.children, g.mode, _, w.key)), (y.return = g), (g = y))
                : ((_ = ti(w.type, w.key, w.props, null, g.mode, _)),
                  (_.ref = $r(g, y, w)),
                  (_.return = g),
                  (g = _));
            }
            return o(g);
          case se:
            e: {
              for (ee = w.key; y !== null;) {
                if (y.key === ee)
                  if (
                    y.tag === 4 &&
                    y.stateNode.containerInfo === w.containerInfo &&
                    y.stateNode.implementation === w.implementation
                  ) {
                    (t(g, y.sibling), (y = a(y, w.children || [])), (y.return = g), (g = y));
                    break e;
                  } else {
                    t(g, y);
                    break;
                  }
                else n(g, y);
                y = y.sibling;
              }
              ((y = tl(w, g.mode, _)), (y.return = g), (g = y));
            }
            return o(g);
          case ye:
            return ((ee = w._init), _e(g, y, ee(w._payload), _));
        }
        if (ht(w)) return V(g, y, w, _);
        if (K(w)) return W(g, y, w, _);
        Pa(g, w);
      }
      return (typeof w == "string" && w !== "") || typeof w == "number"
        ? ((w = "" + w),
          y !== null && y.tag === 6
            ? (t(g, y.sibling), (y = a(y, w)), (y.return = g), (g = y))
            : (t(g, y), (y = nl(w, g.mode, _)), (y.return = g), (g = y)),
          o(g))
        : t(g, y);
    }
    return _e;
  }
  var Xt = Uo(!0),
    Bo = Uo(!1),
    _a = nt(null),
    La = null,
    qt = null,
    ds = null;
  function fs() {
    ds = qt = La = null;
  }
  function ps(e) {
    var n = _a.current;
    (ze(_a), (e._currentValue = n));
  }
  function ms(e, n, t) {
    for (; e !== null;) {
      var r = e.alternate;
      if (
        ((e.childLanes & n) !== n
          ? ((e.childLanes |= n), r !== null && (r.childLanes |= n))
          : r !== null && (r.childLanes & n) !== n && (r.childLanes |= n),
        e === t)
      )
        break;
      e = e.return;
    }
  }
  function Zt(e, n) {
    ((La = e),
      (ds = qt = null),
      (e = e.dependencies),
      e !== null &&
        e.firstContext !== null &&
        ((e.lanes & n) !== 0 && (rn = !0), (e.firstContext = null)));
  }
  function hn(e) {
    var n = e._currentValue;
    if (ds !== e)
      if (((e = { context: e, memoizedValue: n, next: null }), qt === null)) {
        if (La === null) throw Error(u(308));
        ((qt = e), (La.dependencies = { lanes: 0, firstContext: e }));
      } else qt = qt.next = e;
    return n;
  }
  var wt = null;
  function hs(e) {
    wt === null ? (wt = [e]) : wt.push(e);
  }
  function Ho(e, n, t, r) {
    var a = n.interleaved;
    return (
      a === null ? ((t.next = t), hs(n)) : ((t.next = a.next), (a.next = t)),
      (n.interleaved = t),
      Dn(e, r)
    );
  }
  function Dn(e, n) {
    e.lanes |= n;
    var t = e.alternate;
    for (t !== null && (t.lanes |= n), t = e, e = e.return; e !== null;)
      ((e.childLanes |= n),
        (t = e.alternate),
        t !== null && (t.childLanes |= n),
        (t = e),
        (e = e.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var at = !1;
  function vs(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, interleaved: null, lanes: 0 },
      effects: null,
    };
  }
  function Vo(e, n) {
    ((e = e.updateQueue),
      n.updateQueue === e &&
        (n.updateQueue = {
          baseState: e.baseState,
          firstBaseUpdate: e.firstBaseUpdate,
          lastBaseUpdate: e.lastBaseUpdate,
          shared: e.shared,
          effects: e.effects,
        }));
  }
  function Fn(e, n) {
    return {
      eventTime: e,
      lane: n,
      tag: 0,
      payload: null,
      callback: null,
      next: null,
    };
  }
  function it(e, n, t) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (((r = r.shared), (pe & 2) !== 0)) {
      var a = r.pending;
      return (
        a === null ? (n.next = n) : ((n.next = a.next), (a.next = n)),
        (r.pending = n),
        Dn(e, t)
      );
    }
    return (
      (a = r.interleaved),
      a === null ? ((n.next = n), hs(r)) : ((n.next = a.next), (a.next = n)),
      (r.interleaved = n),
      Dn(e, t)
    );
  }
  function Oa(e, n, t) {
    if (((n = n.updateQueue), n !== null && ((n = n.shared), (t & 4194240) !== 0))) {
      var r = n.lanes;
      ((r &= e.pendingLanes), (t |= r), (n.lanes = t), Ti(e, t));
    }
  }
  function Wo(e, n) {
    var t = e.updateQueue,
      r = e.alternate;
    if (r !== null && ((r = r.updateQueue), t === r)) {
      var a = null,
        s = null;
      if (((t = t.firstBaseUpdate), t !== null)) {
        do {
          var o = {
            eventTime: t.eventTime,
            lane: t.lane,
            tag: t.tag,
            payload: t.payload,
            callback: t.callback,
            next: null,
          };
          (s === null ? (a = s = o) : (s = s.next = o), (t = t.next));
        } while (t !== null);
        s === null ? (a = s = n) : (s = s.next = n);
      } else a = s = n;
      ((t = {
        baseState: r.baseState,
        firstBaseUpdate: a,
        lastBaseUpdate: s,
        shared: r.shared,
        effects: r.effects,
      }),
        (e.updateQueue = t));
      return;
    }
    ((e = t.lastBaseUpdate),
      e === null ? (t.firstBaseUpdate = n) : (e.next = n),
      (t.lastBaseUpdate = n));
  }
  function Ra(e, n, t, r) {
    var a = e.updateQueue;
    at = !1;
    var s = a.firstBaseUpdate,
      o = a.lastBaseUpdate,
      d = a.shared.pending;
    if (d !== null) {
      a.shared.pending = null;
      var m = d,
        k = m.next;
      ((m.next = null), o === null ? (s = k) : (o.next = k), (o = m));
      var T = e.alternate;
      T !== null &&
        ((T = T.updateQueue),
        (d = T.lastBaseUpdate),
        d !== o && (d === null ? (T.firstBaseUpdate = k) : (d.next = k), (T.lastBaseUpdate = m)));
    }
    if (s !== null) {
      var P = a.baseState;
      ((o = 0), (T = k = m = null), (d = s));
      do {
        var M = d.lane,
          A = d.eventTime;
        if ((r & M) === M) {
          T !== null &&
            (T = T.next =
              {
                eventTime: A,
                lane: 0,
                tag: d.tag,
                payload: d.payload,
                callback: d.callback,
                next: null,
              });
          e: {
            var V = e,
              W = d;
            switch (((M = n), (A = t), W.tag)) {
              case 1:
                if (((V = W.payload), typeof V == "function")) {
                  P = V.call(A, P, M);
                  break e;
                }
                P = V;
                break e;
              case 3:
                V.flags = (V.flags & -65537) | 128;
              case 0:
                if (
                  ((V = W.payload), (M = typeof V == "function" ? V.call(A, P, M) : V), M == null)
                )
                  break e;
                P = R({}, P, M);
                break e;
              case 2:
                at = !0;
            }
          }
          d.callback !== null &&
            d.lane !== 0 &&
            ((e.flags |= 64), (M = a.effects), M === null ? (a.effects = [d]) : M.push(d));
        } else
          ((A = {
            eventTime: A,
            lane: M,
            tag: d.tag,
            payload: d.payload,
            callback: d.callback,
            next: null,
          }),
            T === null ? ((k = T = A), (m = P)) : (T = T.next = A),
            (o |= M));
        if (((d = d.next), d === null)) {
          if (((d = a.shared.pending), d === null)) break;
          ((M = d),
            (d = M.next),
            (M.next = null),
            (a.lastBaseUpdate = M),
            (a.shared.pending = null));
        }
      } while (!0);
      if (
        (T === null && (m = P),
        (a.baseState = m),
        (a.firstBaseUpdate = k),
        (a.lastBaseUpdate = T),
        (n = a.shared.interleaved),
        n !== null)
      ) {
        a = n;
        do ((o |= a.lane), (a = a.next));
        while (a !== n);
      } else s === null && (a.shared.lanes = 0);
      ((St |= o), (e.lanes = o), (e.memoizedState = P));
    }
  }
  function Go(e, n, t) {
    if (((e = n.effects), (n.effects = null), e !== null))
      for (n = 0; n < e.length; n++) {
        var r = e[n],
          a = r.callback;
        if (a !== null) {
          if (((r.callback = null), (r = t), typeof a != "function")) throw Error(u(191, a));
          a.call(r);
        }
      }
  }
  var Dr = {},
    Mn = nt(Dr),
    Fr = nt(Dr),
    Ar = nt(Dr);
  function jt(e) {
    if (e === Dr) throw Error(u(174));
    return e;
  }
  function ys(e, n) {
    switch ((Se(Ar, n), Se(Fr, e), Se(Mn, Dr), (e = n.nodeType), e)) {
      case 9:
      case 11:
        n = (n = n.documentElement) ? n.namespaceURI : pr(null, "");
        break;
      default:
        ((e = e === 8 ? n.parentNode : n),
          (n = e.namespaceURI || null),
          (e = e.tagName),
          (n = pr(n, e)));
    }
    (ze(Mn), Se(Mn, n));
  }
  function Jt() {
    (ze(Mn), ze(Fr), ze(Ar));
  }
  function Qo(e) {
    jt(Ar.current);
    var n = jt(Mn.current),
      t = pr(n, e.type);
    n !== t && (Se(Fr, e), Se(Mn, t));
  }
  function bs(e) {
    Fr.current === e && (ze(Mn), ze(Fr));
  }
  var Ee = nt(0);
  function $a(e) {
    for (var n = e; n !== null;) {
      if (n.tag === 13) {
        var t = n.memoizedState;
        if (t !== null && ((t = t.dehydrated), t === null || t.data === "$?" || t.data === "$!"))
          return n;
      } else if (n.tag === 19 && n.memoizedProps.revealOrder !== void 0) {
        if ((n.flags & 128) !== 0) return n;
      } else if (n.child !== null) {
        ((n.child.return = n), (n = n.child));
        continue;
      }
      if (n === e) break;
      for (; n.sibling === null;) {
        if (n.return === null || n.return === e) return null;
        n = n.return;
      }
      ((n.sibling.return = n.return), (n = n.sibling));
    }
    return null;
  }
  var gs = [];
  function xs() {
    for (var e = 0; e < gs.length; e++) gs[e]._workInProgressVersionPrimary = null;
    gs.length = 0;
  }
  var Da = G.ReactCurrentDispatcher,
    ws = G.ReactCurrentBatchConfig,
    kt = 0,
    Me = null,
    $e = null,
    Ue = null,
    Fa = !1,
    Ur = !1,
    Br = 0,
    cf = 0;
  function Ye() {
    throw Error(u(321));
  }
  function js(e, n) {
    if (n === null) return !1;
    for (var t = 0; t < n.length && t < e.length; t++) if (!xn(e[t], n[t])) return !1;
    return !0;
  }
  function ks(e, n, t, r, a, s) {
    if (
      ((kt = s),
      (Me = n),
      (n.memoizedState = null),
      (n.updateQueue = null),
      (n.lanes = 0),
      (Da.current = e === null || e.memoizedState === null ? mf : hf),
      (e = t(r, a)),
      Ur)
    ) {
      s = 0;
      do {
        if (((Ur = !1), (Br = 0), 25 <= s)) throw Error(u(301));
        ((s += 1), (Ue = $e = null), (n.updateQueue = null), (Da.current = vf), (e = t(r, a)));
      } while (Ur);
    }
    if (
      ((Da.current = Ba),
      (n = $e !== null && $e.next !== null),
      (kt = 0),
      (Ue = $e = Me = null),
      (Fa = !1),
      n)
    )
      throw Error(u(300));
    return e;
  }
  function Ss() {
    var e = Br !== 0;
    return ((Br = 0), e);
  }
  function Tn() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null,
    };
    return (Ue === null ? (Me.memoizedState = Ue = e) : (Ue = Ue.next = e), Ue);
  }
  function vn() {
    if ($e === null) {
      var e = Me.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = $e.next;
    var n = Ue === null ? Me.memoizedState : Ue.next;
    if (n !== null) ((Ue = n), ($e = e));
    else {
      if (e === null) throw Error(u(310));
      (($e = e),
        (e = {
          memoizedState: $e.memoizedState,
          baseState: $e.baseState,
          baseQueue: $e.baseQueue,
          queue: $e.queue,
          next: null,
        }),
        Ue === null ? (Me.memoizedState = Ue = e) : (Ue = Ue.next = e));
    }
    return Ue;
  }
  function Hr(e, n) {
    return typeof n == "function" ? n(e) : n;
  }
  function Cs(e) {
    var n = vn(),
      t = n.queue;
    if (t === null) throw Error(u(311));
    t.lastRenderedReducer = e;
    var r = $e,
      a = r.baseQueue,
      s = t.pending;
    if (s !== null) {
      if (a !== null) {
        var o = a.next;
        ((a.next = s.next), (s.next = o));
      }
      ((r.baseQueue = a = s), (t.pending = null));
    }
    if (a !== null) {
      ((s = a.next), (r = r.baseState));
      var d = (o = null),
        m = null,
        k = s;
      do {
        var T = k.lane;
        if ((kt & T) === T)
          (m !== null &&
            (m = m.next =
              {
                lane: 0,
                action: k.action,
                hasEagerState: k.hasEagerState,
                eagerState: k.eagerState,
                next: null,
              }),
            (r = k.hasEagerState ? k.eagerState : e(r, k.action)));
        else {
          var P = {
            lane: T,
            action: k.action,
            hasEagerState: k.hasEagerState,
            eagerState: k.eagerState,
            next: null,
          };
          (m === null ? ((d = m = P), (o = r)) : (m = m.next = P), (Me.lanes |= T), (St |= T));
        }
        k = k.next;
      } while (k !== null && k !== s);
      (m === null ? (o = r) : (m.next = d),
        xn(r, n.memoizedState) || (rn = !0),
        (n.memoizedState = r),
        (n.baseState = o),
        (n.baseQueue = m),
        (t.lastRenderedState = r));
    }
    if (((e = t.interleaved), e !== null)) {
      a = e;
      do ((s = a.lane), (Me.lanes |= s), (St |= s), (a = a.next));
      while (a !== e);
    } else a === null && (t.lanes = 0);
    return [n.memoizedState, t.dispatch];
  }
  function zs(e) {
    var n = vn(),
      t = n.queue;
    if (t === null) throw Error(u(311));
    t.lastRenderedReducer = e;
    var r = t.dispatch,
      a = t.pending,
      s = n.memoizedState;
    if (a !== null) {
      t.pending = null;
      var o = (a = a.next);
      do ((s = e(s, o.action)), (o = o.next));
      while (o !== a);
      (xn(s, n.memoizedState) || (rn = !0),
        (n.memoizedState = s),
        n.baseQueue === null && (n.baseState = s),
        (t.lastRenderedState = s));
    }
    return [s, r];
  }
  function Ko() {}
  function Yo(e, n) {
    var t = Me,
      r = vn(),
      a = n(),
      s = !xn(r.memoizedState, a);
    if (
      (s && ((r.memoizedState = a), (rn = !0)),
      (r = r.queue),
      Ns(Zo.bind(null, t, r, e), [e]),
      r.getSnapshot !== n || s || (Ue !== null && Ue.memoizedState.tag & 1))
    ) {
      if (((t.flags |= 2048), Vr(9, qo.bind(null, t, r, a, n), void 0, null), Be === null))
        throw Error(u(349));
      (kt & 30) !== 0 || Xo(t, n, a);
    }
    return a;
  }
  function Xo(e, n, t) {
    ((e.flags |= 16384),
      (e = { getSnapshot: n, value: t }),
      (n = Me.updateQueue),
      n === null
        ? ((n = { lastEffect: null, stores: null }), (Me.updateQueue = n), (n.stores = [e]))
        : ((t = n.stores), t === null ? (n.stores = [e]) : t.push(e)));
  }
  function qo(e, n, t, r) {
    ((n.value = t), (n.getSnapshot = r), Jo(n) && eu(e));
  }
  function Zo(e, n, t) {
    return t(function () {
      Jo(n) && eu(e);
    });
  }
  function Jo(e) {
    var n = e.getSnapshot;
    e = e.value;
    try {
      var t = n();
      return !xn(e, t);
    } catch {
      return !0;
    }
  }
  function eu(e) {
    var n = Dn(e, 1);
    n !== null && Cn(n, e, 1, -1);
  }
  function nu(e) {
    var n = Tn();
    return (
      typeof e == "function" && (e = e()),
      (n.memoizedState = n.baseState = e),
      (e = {
        pending: null,
        interleaved: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Hr,
        lastRenderedState: e,
      }),
      (n.queue = e),
      (e = e.dispatch = pf.bind(null, Me, e)),
      [n.memoizedState, e]
    );
  }
  function Vr(e, n, t, r) {
    return (
      (e = { tag: e, create: n, destroy: t, deps: r, next: null }),
      (n = Me.updateQueue),
      n === null
        ? ((n = { lastEffect: null, stores: null }),
          (Me.updateQueue = n),
          (n.lastEffect = e.next = e))
        : ((t = n.lastEffect),
          t === null
            ? (n.lastEffect = e.next = e)
            : ((r = t.next), (t.next = e), (e.next = r), (n.lastEffect = e))),
      e
    );
  }
  function tu() {
    return vn().memoizedState;
  }
  function Aa(e, n, t, r) {
    var a = Tn();
    ((Me.flags |= e), (a.memoizedState = Vr(1 | n, t, void 0, r === void 0 ? null : r)));
  }
  function Ua(e, n, t, r) {
    var a = vn();
    r = r === void 0 ? null : r;
    var s = void 0;
    if ($e !== null) {
      var o = $e.memoizedState;
      if (((s = o.destroy), r !== null && js(r, o.deps))) {
        a.memoizedState = Vr(n, t, s, r);
        return;
      }
    }
    ((Me.flags |= e), (a.memoizedState = Vr(1 | n, t, s, r)));
  }
  function ru(e, n) {
    return Aa(8390656, 8, e, n);
  }
  function Ns(e, n) {
    return Ua(2048, 8, e, n);
  }
  function au(e, n) {
    return Ua(4, 2, e, n);
  }
  function iu(e, n) {
    return Ua(4, 4, e, n);
  }
  function su(e, n) {
    if (typeof n == "function")
      return (
        (e = e()),
        n(e),
        function () {
          n(null);
        }
      );
    if (n != null)
      return (
        (e = e()),
        (n.current = e),
        function () {
          n.current = null;
        }
      );
  }
  function lu(e, n, t) {
    return ((t = t != null ? t.concat([e]) : null), Ua(4, 4, su.bind(null, n, e), t));
  }
  function Es() {}
  function ou(e, n) {
    var t = vn();
    n = n === void 0 ? null : n;
    var r = t.memoizedState;
    return r !== null && n !== null && js(n, r[1]) ? r[0] : ((t.memoizedState = [e, n]), e);
  }
  function uu(e, n) {
    var t = vn();
    n = n === void 0 ? null : n;
    var r = t.memoizedState;
    return r !== null && n !== null && js(n, r[1])
      ? r[0]
      : ((e = e()), (t.memoizedState = [e, n]), e);
  }
  function cu(e, n, t) {
    return (kt & 21) === 0
      ? (e.baseState && ((e.baseState = !1), (rn = !0)), (e.memoizedState = t))
      : (xn(t, n) || ((t = Fl()), (Me.lanes |= t), (St |= t), (e.baseState = !0)), n);
  }
  function df(e, n) {
    var t = ge;
    ((ge = t !== 0 && 4 > t ? t : 4), e(!0));
    var r = ws.transition;
    ws.transition = {};
    try {
      (e(!1), n());
    } finally {
      ((ge = t), (ws.transition = r));
    }
  }
  function du() {
    return vn().memoizedState;
  }
  function ff(e, n, t) {
    var r = ut(e);
    if (
      ((t = {
        lane: r,
        action: t,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      fu(e))
    )
      pu(n, t);
    else if (((t = Ho(e, n, t, r)), t !== null)) {
      var a = en();
      (Cn(t, e, r, a), mu(t, n, r));
    }
  }
  function pf(e, n, t) {
    var r = ut(e),
      a = {
        lane: r,
        action: t,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      };
    if (fu(e)) pu(n, a);
    else {
      var s = e.alternate;
      if (
        e.lanes === 0 &&
        (s === null || s.lanes === 0) &&
        ((s = n.lastRenderedReducer), s !== null)
      )
        try {
          var o = n.lastRenderedState,
            d = s(o, t);
          if (((a.hasEagerState = !0), (a.eagerState = d), xn(d, o))) {
            var m = n.interleaved;
            (m === null ? ((a.next = a), hs(n)) : ((a.next = m.next), (m.next = a)),
              (n.interleaved = a));
            return;
          }
        } catch {
        } finally {
        }
      ((t = Ho(e, n, a, r)), t !== null && ((a = en()), Cn(t, e, r, a), mu(t, n, r)));
    }
  }
  function fu(e) {
    var n = e.alternate;
    return e === Me || (n !== null && n === Me);
  }
  function pu(e, n) {
    Ur = Fa = !0;
    var t = e.pending;
    (t === null ? (n.next = n) : ((n.next = t.next), (t.next = n)), (e.pending = n));
  }
  function mu(e, n, t) {
    if ((t & 4194240) !== 0) {
      var r = n.lanes;
      ((r &= e.pendingLanes), (t |= r), (n.lanes = t), Ti(e, t));
    }
  }
  var Ba = {
      readContext: hn,
      useCallback: Ye,
      useContext: Ye,
      useEffect: Ye,
      useImperativeHandle: Ye,
      useInsertionEffect: Ye,
      useLayoutEffect: Ye,
      useMemo: Ye,
      useReducer: Ye,
      useRef: Ye,
      useState: Ye,
      useDebugValue: Ye,
      useDeferredValue: Ye,
      useTransition: Ye,
      useMutableSource: Ye,
      useSyncExternalStore: Ye,
      useId: Ye,
      unstable_isNewReconciler: !1,
    },
    mf = {
      readContext: hn,
      useCallback: function (e, n) {
        return ((Tn().memoizedState = [e, n === void 0 ? null : n]), e);
      },
      useContext: hn,
      useEffect: ru,
      useImperativeHandle: function (e, n, t) {
        return ((t = t != null ? t.concat([e]) : null), Aa(4194308, 4, su.bind(null, n, e), t));
      },
      useLayoutEffect: function (e, n) {
        return Aa(4194308, 4, e, n);
      },
      useInsertionEffect: function (e, n) {
        return Aa(4, 2, e, n);
      },
      useMemo: function (e, n) {
        var t = Tn();
        return ((n = n === void 0 ? null : n), (e = e()), (t.memoizedState = [e, n]), e);
      },
      useReducer: function (e, n, t) {
        var r = Tn();
        return (
          (n = t !== void 0 ? t(n) : n),
          (r.memoizedState = r.baseState = n),
          (e = {
            pending: null,
            interleaved: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: e,
            lastRenderedState: n,
          }),
          (r.queue = e),
          (e = e.dispatch = ff.bind(null, Me, e)),
          [r.memoizedState, e]
        );
      },
      useRef: function (e) {
        var n = Tn();
        return ((e = { current: e }), (n.memoizedState = e));
      },
      useState: nu,
      useDebugValue: Es,
      useDeferredValue: function (e) {
        return (Tn().memoizedState = e);
      },
      useTransition: function () {
        var e = nu(!1),
          n = e[0];
        return ((e = df.bind(null, e[1])), (Tn().memoizedState = e), [n, e]);
      },
      useMutableSource: function () {},
      useSyncExternalStore: function (e, n, t) {
        var r = Me,
          a = Tn();
        if (Ne) {
          if (t === void 0) throw Error(u(407));
          t = t();
        } else {
          if (((t = n()), Be === null)) throw Error(u(349));
          (kt & 30) !== 0 || Xo(r, n, t);
        }
        a.memoizedState = t;
        var s = { value: t, getSnapshot: n };
        return (
          (a.queue = s),
          ru(Zo.bind(null, r, s, e), [e]),
          (r.flags |= 2048),
          Vr(9, qo.bind(null, r, s, t, n), void 0, null),
          t
        );
      },
      useId: function () {
        var e = Tn(),
          n = Be.identifierPrefix;
        if (Ne) {
          var t = $n,
            r = Rn;
          ((t = (r & ~(1 << (32 - gn(r) - 1))).toString(32) + t),
            (n = ":" + n + "R" + t),
            (t = Br++),
            0 < t && (n += "H" + t.toString(32)),
            (n += ":"));
        } else ((t = cf++), (n = ":" + n + "r" + t.toString(32) + ":"));
        return (e.memoizedState = n);
      },
      unstable_isNewReconciler: !1,
    },
    hf = {
      readContext: hn,
      useCallback: ou,
      useContext: hn,
      useEffect: Ns,
      useImperativeHandle: lu,
      useInsertionEffect: au,
      useLayoutEffect: iu,
      useMemo: uu,
      useReducer: Cs,
      useRef: tu,
      useState: function () {
        return Cs(Hr);
      },
      useDebugValue: Es,
      useDeferredValue: function (e) {
        var n = vn();
        return cu(n, $e.memoizedState, e);
      },
      useTransition: function () {
        var e = Cs(Hr)[0],
          n = vn().memoizedState;
        return [e, n];
      },
      useMutableSource: Ko,
      useSyncExternalStore: Yo,
      useId: du,
      unstable_isNewReconciler: !1,
    },
    vf = {
      readContext: hn,
      useCallback: ou,
      useContext: hn,
      useEffect: Ns,
      useImperativeHandle: lu,
      useInsertionEffect: au,
      useLayoutEffect: iu,
      useMemo: uu,
      useReducer: zs,
      useRef: tu,
      useState: function () {
        return zs(Hr);
      },
      useDebugValue: Es,
      useDeferredValue: function (e) {
        var n = vn();
        return $e === null ? (n.memoizedState = e) : cu(n, $e.memoizedState, e);
      },
      useTransition: function () {
        var e = zs(Hr)[0],
          n = vn().memoizedState;
        return [e, n];
      },
      useMutableSource: Ko,
      useSyncExternalStore: Yo,
      useId: du,
      unstable_isNewReconciler: !1,
    };
  function jn(e, n) {
    if (e && e.defaultProps) {
      ((n = R({}, n)), (e = e.defaultProps));
      for (var t in e) n[t] === void 0 && (n[t] = e[t]);
      return n;
    }
    return n;
  }
  function Ms(e, n, t, r) {
    ((n = e.memoizedState),
      (t = t(r, n)),
      (t = t == null ? n : R({}, n, t)),
      (e.memoizedState = t),
      e.lanes === 0 && (e.updateQueue.baseState = t));
  }
  var Ha = {
    isMounted: function (e) {
      return (e = e._reactInternals) ? vt(e) === e : !1;
    },
    enqueueSetState: function (e, n, t) {
      e = e._reactInternals;
      var r = en(),
        a = ut(e),
        s = Fn(r, a);
      ((s.payload = n),
        t != null && (s.callback = t),
        (n = it(e, s, a)),
        n !== null && (Cn(n, e, a, r), Oa(n, e, a)));
    },
    enqueueReplaceState: function (e, n, t) {
      e = e._reactInternals;
      var r = en(),
        a = ut(e),
        s = Fn(r, a);
      ((s.tag = 1),
        (s.payload = n),
        t != null && (s.callback = t),
        (n = it(e, s, a)),
        n !== null && (Cn(n, e, a, r), Oa(n, e, a)));
    },
    enqueueForceUpdate: function (e, n) {
      e = e._reactInternals;
      var t = en(),
        r = ut(e),
        a = Fn(t, r);
      ((a.tag = 2),
        n != null && (a.callback = n),
        (n = it(e, a, r)),
        n !== null && (Cn(n, e, r, t), Oa(n, e, r)));
    },
  };
  function hu(e, n, t, r, a, s, o) {
    return (
      (e = e.stateNode),
      typeof e.shouldComponentUpdate == "function"
        ? e.shouldComponentUpdate(r, s, o)
        : n.prototype && n.prototype.isPureReactComponent
          ? !Tr(t, r) || !Tr(a, s)
          : !0
    );
  }
  function vu(e, n, t) {
    var r = !1,
      a = tt,
      s = n.contextType;
    return (
      typeof s == "object" && s !== null
        ? (s = hn(s))
        : ((a = tn(n) ? bt : Ke.current),
          (r = n.contextTypes),
          (s = (r = r != null) ? Gt(e, a) : tt)),
      (n = new n(t, s)),
      (e.memoizedState = n.state !== null && n.state !== void 0 ? n.state : null),
      (n.updater = Ha),
      (e.stateNode = n),
      (n._reactInternals = e),
      r &&
        ((e = e.stateNode),
        (e.__reactInternalMemoizedUnmaskedChildContext = a),
        (e.__reactInternalMemoizedMaskedChildContext = s)),
      n
    );
  }
  function yu(e, n, t, r) {
    ((e = n.state),
      typeof n.componentWillReceiveProps == "function" && n.componentWillReceiveProps(t, r),
      typeof n.UNSAFE_componentWillReceiveProps == "function" &&
        n.UNSAFE_componentWillReceiveProps(t, r),
      n.state !== e && Ha.enqueueReplaceState(n, n.state, null));
  }
  function Ts(e, n, t, r) {
    var a = e.stateNode;
    ((a.props = t), (a.state = e.memoizedState), (a.refs = {}), vs(e));
    var s = n.contextType;
    (typeof s == "object" && s !== null
      ? (a.context = hn(s))
      : ((s = tn(n) ? bt : Ke.current), (a.context = Gt(e, s))),
      (a.state = e.memoizedState),
      (s = n.getDerivedStateFromProps),
      typeof s == "function" && (Ms(e, n, s, t), (a.state = e.memoizedState)),
      typeof n.getDerivedStateFromProps == "function" ||
        typeof a.getSnapshotBeforeUpdate == "function" ||
        (typeof a.UNSAFE_componentWillMount != "function" &&
          typeof a.componentWillMount != "function") ||
        ((n = a.state),
        typeof a.componentWillMount == "function" && a.componentWillMount(),
        typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(),
        n !== a.state && Ha.enqueueReplaceState(a, a.state, null),
        Ra(e, t, a, r),
        (a.state = e.memoizedState)),
      typeof a.componentDidMount == "function" && (e.flags |= 4194308));
  }
  function er(e, n) {
    try {
      var t = "",
        r = n;
      do ((t += U(r)), (r = r.return));
      while (r);
      var a = t;
    } catch (s) {
      a =
        `
Error generating stack: ` +
        s.message +
        `
` +
        s.stack;
    }
    return { value: e, source: n, stack: a, digest: null };
  }
  function Is(e, n, t) {
    return { value: e, source: null, stack: t ?? null, digest: n ?? null };
  }
  function Ps(e, n) {
    try {
      console.error(n.value);
    } catch (t) {
      setTimeout(function () {
        throw t;
      });
    }
  }
  var yf = typeof WeakMap == "function" ? WeakMap : Map;
  function bu(e, n, t) {
    ((t = Fn(-1, t)), (t.tag = 3), (t.payload = { element: null }));
    var r = n.value;
    return (
      (t.callback = function () {
        (Xa || ((Xa = !0), (Qs = r)), Ps(e, n));
      }),
      t
    );
  }
  function gu(e, n, t) {
    ((t = Fn(-1, t)), (t.tag = 3));
    var r = e.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var a = n.value;
      ((t.payload = function () {
        return r(a);
      }),
        (t.callback = function () {
          Ps(e, n);
        }));
    }
    var s = e.stateNode;
    return (
      s !== null &&
        typeof s.componentDidCatch == "function" &&
        (t.callback = function () {
          (Ps(e, n),
            typeof r != "function" && (lt === null ? (lt = new Set([this])) : lt.add(this)));
          var o = n.stack;
          this.componentDidCatch(n.value, {
            componentStack: o !== null ? o : "",
          });
        }),
      t
    );
  }
  function xu(e, n, t) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new yf();
      var a = new Set();
      r.set(n, a);
    } else ((a = r.get(n)), a === void 0 && ((a = new Set()), r.set(n, a)));
    a.has(t) || (a.add(t), (e = If.bind(null, e, n, t)), n.then(e, e));
  }
  function wu(e) {
    do {
      var n;
      if (
        ((n = e.tag === 13) &&
          ((n = e.memoizedState), (n = n !== null ? n.dehydrated !== null : !0)),
        n)
      )
        return e;
      e = e.return;
    } while (e !== null);
    return null;
  }
  function ju(e, n, t, r, a) {
    return (e.mode & 1) === 0
      ? (e === n
          ? (e.flags |= 65536)
          : ((e.flags |= 128),
            (t.flags |= 131072),
            (t.flags &= -52805),
            t.tag === 1 &&
              (t.alternate === null ? (t.tag = 17) : ((n = Fn(-1, 1)), (n.tag = 2), it(t, n, 1))),
            (t.lanes |= 1)),
        e)
      : ((e.flags |= 65536), (e.lanes = a), e);
  }
  var bf = G.ReactCurrentOwner,
    rn = !1;
  function Je(e, n, t, r) {
    n.child = e === null ? Bo(n, null, t, r) : Xt(n, e.child, t, r);
  }
  function ku(e, n, t, r, a) {
    t = t.render;
    var s = n.ref;
    return (
      Zt(n, a),
      (r = ks(e, n, t, r, s, a)),
      (t = Ss()),
      e !== null && !rn
        ? ((n.updateQueue = e.updateQueue), (n.flags &= -2053), (e.lanes &= ~a), An(e, n, a))
        : (Ne && t && ss(n), (n.flags |= 1), Je(e, n, r, a), n.child)
    );
  }
  function Su(e, n, t, r, a) {
    if (e === null) {
      var s = t.type;
      return typeof s == "function" &&
        !el(s) &&
        s.defaultProps === void 0 &&
        t.compare === null &&
        t.defaultProps === void 0
        ? ((n.tag = 15), (n.type = s), Cu(e, n, s, r, a))
        : ((e = ti(t.type, null, r, n, n.mode, a)), (e.ref = n.ref), (e.return = n), (n.child = e));
    }
    if (((s = e.child), (e.lanes & a) === 0)) {
      var o = s.memoizedProps;
      if (((t = t.compare), (t = t !== null ? t : Tr), t(o, r) && e.ref === n.ref))
        return An(e, n, a);
    }
    return ((n.flags |= 1), (e = dt(s, r)), (e.ref = n.ref), (e.return = n), (n.child = e));
  }
  function Cu(e, n, t, r, a) {
    if (e !== null) {
      var s = e.memoizedProps;
      if (Tr(s, r) && e.ref === n.ref)
        if (((rn = !1), (n.pendingProps = r = s), (e.lanes & a) !== 0))
          (e.flags & 131072) !== 0 && (rn = !0);
        else return ((n.lanes = e.lanes), An(e, n, a));
    }
    return _s(e, n, t, r, a);
  }
  function zu(e, n, t) {
    var r = n.pendingProps,
      a = r.children,
      s = e !== null ? e.memoizedState : null;
    if (r.mode === "hidden")
      if ((n.mode & 1) === 0)
        ((n.memoizedState = {
          baseLanes: 0,
          cachePool: null,
          transitions: null,
        }),
          Se(tr, dn),
          (dn |= t));
      else {
        if ((t & 1073741824) === 0)
          return (
            (e = s !== null ? s.baseLanes | t : t),
            (n.lanes = n.childLanes = 1073741824),
            (n.memoizedState = {
              baseLanes: e,
              cachePool: null,
              transitions: null,
            }),
            (n.updateQueue = null),
            Se(tr, dn),
            (dn |= e),
            null
          );
        ((n.memoizedState = {
          baseLanes: 0,
          cachePool: null,
          transitions: null,
        }),
          (r = s !== null ? s.baseLanes : t),
          Se(tr, dn),
          (dn |= r));
      }
    else
      (s !== null ? ((r = s.baseLanes | t), (n.memoizedState = null)) : (r = t),
        Se(tr, dn),
        (dn |= r));
    return (Je(e, n, a, t), n.child);
  }
  function Nu(e, n) {
    var t = n.ref;
    ((e === null && t !== null) || (e !== null && e.ref !== t)) &&
      ((n.flags |= 512), (n.flags |= 2097152));
  }
  function _s(e, n, t, r, a) {
    var s = tn(t) ? bt : Ke.current;
    return (
      (s = Gt(n, s)),
      Zt(n, a),
      (t = ks(e, n, t, r, s, a)),
      (r = Ss()),
      e !== null && !rn
        ? ((n.updateQueue = e.updateQueue), (n.flags &= -2053), (e.lanes &= ~a), An(e, n, a))
        : (Ne && r && ss(n), (n.flags |= 1), Je(e, n, t, a), n.child)
    );
  }
  function Eu(e, n, t, r, a) {
    if (tn(t)) {
      var s = !0;
      Na(n);
    } else s = !1;
    if ((Zt(n, a), n.stateNode === null)) (Wa(e, n), vu(n, t, r), Ts(n, t, r, a), (r = !0));
    else if (e === null) {
      var o = n.stateNode,
        d = n.memoizedProps;
      o.props = d;
      var m = o.context,
        k = t.contextType;
      typeof k == "object" && k !== null
        ? (k = hn(k))
        : ((k = tn(t) ? bt : Ke.current), (k = Gt(n, k)));
      var T = t.getDerivedStateFromProps,
        P = typeof T == "function" || typeof o.getSnapshotBeforeUpdate == "function";
      (P ||
        (typeof o.UNSAFE_componentWillReceiveProps != "function" &&
          typeof o.componentWillReceiveProps != "function") ||
        ((d !== r || m !== k) && yu(n, o, r, k)),
        (at = !1));
      var M = n.memoizedState;
      ((o.state = M),
        Ra(n, r, o, a),
        (m = n.memoizedState),
        d !== r || M !== m || nn.current || at
          ? (typeof T == "function" && (Ms(n, t, T, r), (m = n.memoizedState)),
            (d = at || hu(n, t, d, r, M, m, k))
              ? (P ||
                  (typeof o.UNSAFE_componentWillMount != "function" &&
                    typeof o.componentWillMount != "function") ||
                  (typeof o.componentWillMount == "function" && o.componentWillMount(),
                  typeof o.UNSAFE_componentWillMount == "function" &&
                    o.UNSAFE_componentWillMount()),
                typeof o.componentDidMount == "function" && (n.flags |= 4194308))
              : (typeof o.componentDidMount == "function" && (n.flags |= 4194308),
                (n.memoizedProps = r),
                (n.memoizedState = m)),
            (o.props = r),
            (o.state = m),
            (o.context = k),
            (r = d))
          : (typeof o.componentDidMount == "function" && (n.flags |= 4194308), (r = !1)));
    } else {
      ((o = n.stateNode),
        Vo(e, n),
        (d = n.memoizedProps),
        (k = n.type === n.elementType ? d : jn(n.type, d)),
        (o.props = k),
        (P = n.pendingProps),
        (M = o.context),
        (m = t.contextType),
        typeof m == "object" && m !== null
          ? (m = hn(m))
          : ((m = tn(t) ? bt : Ke.current), (m = Gt(n, m))));
      var A = t.getDerivedStateFromProps;
      ((T = typeof A == "function" || typeof o.getSnapshotBeforeUpdate == "function") ||
        (typeof o.UNSAFE_componentWillReceiveProps != "function" &&
          typeof o.componentWillReceiveProps != "function") ||
        ((d !== P || M !== m) && yu(n, o, r, m)),
        (at = !1),
        (M = n.memoizedState),
        (o.state = M),
        Ra(n, r, o, a));
      var V = n.memoizedState;
      d !== P || M !== V || nn.current || at
        ? (typeof A == "function" && (Ms(n, t, A, r), (V = n.memoizedState)),
          (k = at || hu(n, t, k, r, M, V, m) || !1)
            ? (T ||
                (typeof o.UNSAFE_componentWillUpdate != "function" &&
                  typeof o.componentWillUpdate != "function") ||
                (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, V, m),
                typeof o.UNSAFE_componentWillUpdate == "function" &&
                  o.UNSAFE_componentWillUpdate(r, V, m)),
              typeof o.componentDidUpdate == "function" && (n.flags |= 4),
              typeof o.getSnapshotBeforeUpdate == "function" && (n.flags |= 1024))
            : (typeof o.componentDidUpdate != "function" ||
                (d === e.memoizedProps && M === e.memoizedState) ||
                (n.flags |= 4),
              typeof o.getSnapshotBeforeUpdate != "function" ||
                (d === e.memoizedProps && M === e.memoizedState) ||
                (n.flags |= 1024),
              (n.memoizedProps = r),
              (n.memoizedState = V)),
          (o.props = r),
          (o.state = V),
          (o.context = m),
          (r = k))
        : (typeof o.componentDidUpdate != "function" ||
            (d === e.memoizedProps && M === e.memoizedState) ||
            (n.flags |= 4),
          typeof o.getSnapshotBeforeUpdate != "function" ||
            (d === e.memoizedProps && M === e.memoizedState) ||
            (n.flags |= 1024),
          (r = !1));
    }
    return Ls(e, n, t, r, s, a);
  }
  function Ls(e, n, t, r, a, s) {
    Nu(e, n);
    var o = (n.flags & 128) !== 0;
    if (!r && !o) return (a && _o(n, t, !1), An(e, n, s));
    ((r = n.stateNode), (bf.current = n));
    var d = o && typeof t.getDerivedStateFromError != "function" ? null : r.render();
    return (
      (n.flags |= 1),
      e !== null && o
        ? ((n.child = Xt(n, e.child, null, s)), (n.child = Xt(n, null, d, s)))
        : Je(e, n, d, s),
      (n.memoizedState = r.state),
      a && _o(n, t, !0),
      n.child
    );
  }
  function Mu(e) {
    var n = e.stateNode;
    (n.pendingContext
      ? Io(e, n.pendingContext, n.pendingContext !== n.context)
      : n.context && Io(e, n.context, !1),
      ys(e, n.containerInfo));
  }
  function Tu(e, n, t, r, a) {
    return (Yt(), cs(a), (n.flags |= 256), Je(e, n, t, r), n.child);
  }
  var Os = { dehydrated: null, treeContext: null, retryLane: 0 };
  function Rs(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function Iu(e, n, t) {
    var r = n.pendingProps,
      a = Ee.current,
      s = !1,
      o = (n.flags & 128) !== 0,
      d;
    if (
      ((d = o) || (d = e !== null && e.memoizedState === null ? !1 : (a & 2) !== 0),
      d ? ((s = !0), (n.flags &= -129)) : (e === null || e.memoizedState !== null) && (a |= 1),
      Se(Ee, a & 1),
      e === null)
    )
      return (
        us(n),
        (e = n.memoizedState),
        e !== null && ((e = e.dehydrated), e !== null)
          ? ((n.mode & 1) === 0
              ? (n.lanes = 1)
              : e.data === "$!"
                ? (n.lanes = 8)
                : (n.lanes = 1073741824),
            null)
          : ((o = r.children),
            (e = r.fallback),
            s
              ? ((r = n.mode),
                (s = n.child),
                (o = { mode: "hidden", children: o }),
                (r & 1) === 0 && s !== null
                  ? ((s.childLanes = 0), (s.pendingProps = o))
                  : (s = ri(o, r, 0, null)),
                (e = Et(e, r, t, null)),
                (s.return = n),
                (e.return = n),
                (s.sibling = e),
                (n.child = s),
                (n.child.memoizedState = Rs(t)),
                (n.memoizedState = Os),
                e)
              : $s(n, o))
      );
    if (((a = e.memoizedState), a !== null && ((d = a.dehydrated), d !== null)))
      return gf(e, n, o, r, d, a, t);
    if (s) {
      ((s = r.fallback), (o = n.mode), (a = e.child), (d = a.sibling));
      var m = { mode: "hidden", children: r.children };
      return (
        (o & 1) === 0 && n.child !== a
          ? ((r = n.child), (r.childLanes = 0), (r.pendingProps = m), (n.deletions = null))
          : ((r = dt(a, m)), (r.subtreeFlags = a.subtreeFlags & 14680064)),
        d !== null ? (s = dt(d, s)) : ((s = Et(s, o, t, null)), (s.flags |= 2)),
        (s.return = n),
        (r.return = n),
        (r.sibling = s),
        (n.child = r),
        (r = s),
        (s = n.child),
        (o = e.child.memoizedState),
        (o =
          o === null
            ? Rs(t)
            : {
                baseLanes: o.baseLanes | t,
                cachePool: null,
                transitions: o.transitions,
              }),
        (s.memoizedState = o),
        (s.childLanes = e.childLanes & ~t),
        (n.memoizedState = Os),
        r
      );
    }
    return (
      (s = e.child),
      (e = s.sibling),
      (r = dt(s, { mode: "visible", children: r.children })),
      (n.mode & 1) === 0 && (r.lanes = t),
      (r.return = n),
      (r.sibling = null),
      e !== null &&
        ((t = n.deletions), t === null ? ((n.deletions = [e]), (n.flags |= 16)) : t.push(e)),
      (n.child = r),
      (n.memoizedState = null),
      r
    );
  }
  function $s(e, n) {
    return (
      (n = ri({ mode: "visible", children: n }, e.mode, 0, null)),
      (n.return = e),
      (e.child = n)
    );
  }
  function Va(e, n, t, r) {
    return (
      r !== null && cs(r),
      Xt(n, e.child, null, t),
      (e = $s(n, n.pendingProps.children)),
      (e.flags |= 2),
      (n.memoizedState = null),
      e
    );
  }
  function gf(e, n, t, r, a, s, o) {
    if (t)
      return n.flags & 256
        ? ((n.flags &= -257), (r = Is(Error(u(422)))), Va(e, n, o, r))
        : n.memoizedState !== null
          ? ((n.child = e.child), (n.flags |= 128), null)
          : ((s = r.fallback),
            (a = n.mode),
            (r = ri({ mode: "visible", children: r.children }, a, 0, null)),
            (s = Et(s, a, o, null)),
            (s.flags |= 2),
            (r.return = n),
            (s.return = n),
            (r.sibling = s),
            (n.child = r),
            (n.mode & 1) !== 0 && Xt(n, e.child, null, o),
            (n.child.memoizedState = Rs(o)),
            (n.memoizedState = Os),
            s);
    if ((n.mode & 1) === 0) return Va(e, n, o, null);
    if (a.data === "$!") {
      if (((r = a.nextSibling && a.nextSibling.dataset), r)) var d = r.dgst;
      return ((r = d), (s = Error(u(419))), (r = Is(s, r, void 0)), Va(e, n, o, r));
    }
    if (((d = (o & e.childLanes) !== 0), rn || d)) {
      if (((r = Be), r !== null)) {
        switch (o & -o) {
          case 4:
            a = 2;
            break;
          case 16:
            a = 8;
            break;
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            a = 32;
            break;
          case 536870912:
            a = 268435456;
            break;
          default:
            a = 0;
        }
        ((a = (a & (r.suspendedLanes | o)) !== 0 ? 0 : a),
          a !== 0 && a !== s.retryLane && ((s.retryLane = a), Dn(e, a), Cn(r, e, a, -1)));
      }
      return (Js(), (r = Is(Error(u(421)))), Va(e, n, o, r));
    }
    return a.data === "$?"
      ? ((n.flags |= 128), (n.child = e.child), (n = Pf.bind(null, e)), (a._reactRetry = n), null)
      : ((e = s.treeContext),
        (cn = et(a.nextSibling)),
        (un = n),
        (Ne = !0),
        (wn = null),
        e !== null &&
          ((pn[mn++] = Rn),
          (pn[mn++] = $n),
          (pn[mn++] = gt),
          (Rn = e.id),
          ($n = e.overflow),
          (gt = n)),
        (n = $s(n, r.children)),
        (n.flags |= 4096),
        n);
  }
  function Pu(e, n, t) {
    e.lanes |= n;
    var r = e.alternate;
    (r !== null && (r.lanes |= n), ms(e.return, n, t));
  }
  function Ds(e, n, t, r, a) {
    var s = e.memoizedState;
    s === null
      ? (e.memoizedState = {
          isBackwards: n,
          rendering: null,
          renderingStartTime: 0,
          last: r,
          tail: t,
          tailMode: a,
        })
      : ((s.isBackwards = n),
        (s.rendering = null),
        (s.renderingStartTime = 0),
        (s.last = r),
        (s.tail = t),
        (s.tailMode = a));
  }
  function _u(e, n, t) {
    var r = n.pendingProps,
      a = r.revealOrder,
      s = r.tail;
    if ((Je(e, n, r.children, t), (r = Ee.current), (r & 2) !== 0))
      ((r = (r & 1) | 2), (n.flags |= 128));
    else {
      if (e !== null && (e.flags & 128) !== 0)
        e: for (e = n.child; e !== null;) {
          if (e.tag === 13) e.memoizedState !== null && Pu(e, t, n);
          else if (e.tag === 19) Pu(e, t, n);
          else if (e.child !== null) {
            ((e.child.return = e), (e = e.child));
            continue;
          }
          if (e === n) break e;
          for (; e.sibling === null;) {
            if (e.return === null || e.return === n) break e;
            e = e.return;
          }
          ((e.sibling.return = e.return), (e = e.sibling));
        }
      r &= 1;
    }
    if ((Se(Ee, r), (n.mode & 1) === 0)) n.memoizedState = null;
    else
      switch (a) {
        case "forwards":
          for (t = n.child, a = null; t !== null;)
            ((e = t.alternate), e !== null && $a(e) === null && (a = t), (t = t.sibling));
          ((t = a),
            t === null ? ((a = n.child), (n.child = null)) : ((a = t.sibling), (t.sibling = null)),
            Ds(n, !1, a, t, s));
          break;
        case "backwards":
          for (t = null, a = n.child, n.child = null; a !== null;) {
            if (((e = a.alternate), e !== null && $a(e) === null)) {
              n.child = a;
              break;
            }
            ((e = a.sibling), (a.sibling = t), (t = a), (a = e));
          }
          Ds(n, !0, t, null, s);
          break;
        case "together":
          Ds(n, !1, null, null, void 0);
          break;
        default:
          n.memoizedState = null;
      }
    return n.child;
  }
  function Wa(e, n) {
    (n.mode & 1) === 0 &&
      e !== null &&
      ((e.alternate = null), (n.alternate = null), (n.flags |= 2));
  }
  function An(e, n, t) {
    if (
      (e !== null && (n.dependencies = e.dependencies), (St |= n.lanes), (t & n.childLanes) === 0)
    )
      return null;
    if (e !== null && n.child !== e.child) throw Error(u(153));
    if (n.child !== null) {
      for (e = n.child, t = dt(e, e.pendingProps), n.child = t, t.return = n; e.sibling !== null;)
        ((e = e.sibling), (t = t.sibling = dt(e, e.pendingProps)), (t.return = n));
      t.sibling = null;
    }
    return n.child;
  }
  function xf(e, n, t) {
    switch (n.tag) {
      case 3:
        (Mu(n), Yt());
        break;
      case 5:
        Qo(n);
        break;
      case 1:
        tn(n.type) && Na(n);
        break;
      case 4:
        ys(n, n.stateNode.containerInfo);
        break;
      case 10:
        var r = n.type._context,
          a = n.memoizedProps.value;
        (Se(_a, r._currentValue), (r._currentValue = a));
        break;
      case 13:
        if (((r = n.memoizedState), r !== null))
          return r.dehydrated !== null
            ? (Se(Ee, Ee.current & 1), (n.flags |= 128), null)
            : (t & n.child.childLanes) !== 0
              ? Iu(e, n, t)
              : (Se(Ee, Ee.current & 1), (e = An(e, n, t)), e !== null ? e.sibling : null);
        Se(Ee, Ee.current & 1);
        break;
      case 19:
        if (((r = (t & n.childLanes) !== 0), (e.flags & 128) !== 0)) {
          if (r) return _u(e, n, t);
          n.flags |= 128;
        }
        if (
          ((a = n.memoizedState),
          a !== null && ((a.rendering = null), (a.tail = null), (a.lastEffect = null)),
          Se(Ee, Ee.current),
          r)
        )
          break;
        return null;
      case 22:
      case 23:
        return ((n.lanes = 0), zu(e, n, t));
    }
    return An(e, n, t);
  }
  var Lu, Fs, Ou, Ru;
  ((Lu = function (e, n) {
    for (var t = n.child; t !== null;) {
      if (t.tag === 5 || t.tag === 6) e.appendChild(t.stateNode);
      else if (t.tag !== 4 && t.child !== null) {
        ((t.child.return = t), (t = t.child));
        continue;
      }
      if (t === n) break;
      for (; t.sibling === null;) {
        if (t.return === null || t.return === n) return;
        t = t.return;
      }
      ((t.sibling.return = t.return), (t = t.sibling));
    }
  }),
    (Fs = function () {}),
    (Ou = function (e, n, t, r) {
      var a = e.memoizedProps;
      if (a !== r) {
        ((e = n.stateNode), jt(Mn.current));
        var s = null;
        switch (t) {
          case "input":
            ((a = ke(e, a)), (r = ke(e, r)), (s = []));
            break;
          case "select":
            ((a = R({}, a, { value: void 0 })), (r = R({}, r, { value: void 0 })), (s = []));
            break;
          case "textarea":
            ((a = cr(e, a)), (r = cr(e, r)), (s = []));
            break;
          default:
            typeof a.onClick != "function" && typeof r.onClick == "function" && (e.onclick = Sa);
        }
        Ot(t, r);
        var o;
        t = null;
        for (k in a)
          if (!r.hasOwnProperty(k) && a.hasOwnProperty(k) && a[k] != null)
            if (k === "style") {
              var d = a[k];
              for (o in d) d.hasOwnProperty(o) && (t || (t = {}), (t[o] = ""));
            } else
              k !== "dangerouslySetInnerHTML" &&
                k !== "children" &&
                k !== "suppressContentEditableWarning" &&
                k !== "suppressHydrationWarning" &&
                k !== "autoFocus" &&
                (x.hasOwnProperty(k) ? s || (s = []) : (s = s || []).push(k, null));
        for (k in r) {
          var m = r[k];
          if (
            ((d = a != null ? a[k] : void 0),
            r.hasOwnProperty(k) && m !== d && (m != null || d != null))
          )
            if (k === "style")
              if (d) {
                for (o in d)
                  !d.hasOwnProperty(o) ||
                    (m && m.hasOwnProperty(o)) ||
                    (t || (t = {}), (t[o] = ""));
                for (o in m) m.hasOwnProperty(o) && d[o] !== m[o] && (t || (t = {}), (t[o] = m[o]));
              } else (t || (s || (s = []), s.push(k, t)), (t = m));
            else
              k === "dangerouslySetInnerHTML"
                ? ((m = m ? m.__html : void 0),
                  (d = d ? d.__html : void 0),
                  m != null && d !== m && (s = s || []).push(k, m))
                : k === "children"
                  ? (typeof m != "string" && typeof m != "number") || (s = s || []).push(k, "" + m)
                  : k !== "suppressContentEditableWarning" &&
                    k !== "suppressHydrationWarning" &&
                    (x.hasOwnProperty(k)
                      ? (m != null && k === "onScroll" && Ce("scroll", e), s || d === m || (s = []))
                      : (s = s || []).push(k, m));
        }
        t && (s = s || []).push("style", t);
        var k = s;
        (n.updateQueue = k) && (n.flags |= 4);
      }
    }),
    (Ru = function (e, n, t, r) {
      t !== r && (n.flags |= 4);
    }));
  function Wr(e, n) {
    if (!Ne)
      switch (e.tailMode) {
        case "hidden":
          n = e.tail;
          for (var t = null; n !== null;) (n.alternate !== null && (t = n), (n = n.sibling));
          t === null ? (e.tail = null) : (t.sibling = null);
          break;
        case "collapsed":
          t = e.tail;
          for (var r = null; t !== null;) (t.alternate !== null && (r = t), (t = t.sibling));
          r === null
            ? n || e.tail === null
              ? (e.tail = null)
              : (e.tail.sibling = null)
            : (r.sibling = null);
      }
  }
  function Xe(e) {
    var n = e.alternate !== null && e.alternate.child === e.child,
      t = 0,
      r = 0;
    if (n)
      for (var a = e.child; a !== null;)
        ((t |= a.lanes | a.childLanes),
          (r |= a.subtreeFlags & 14680064),
          (r |= a.flags & 14680064),
          (a.return = e),
          (a = a.sibling));
    else
      for (a = e.child; a !== null;)
        ((t |= a.lanes | a.childLanes),
          (r |= a.subtreeFlags),
          (r |= a.flags),
          (a.return = e),
          (a = a.sibling));
    return ((e.subtreeFlags |= r), (e.childLanes = t), n);
  }
  function wf(e, n, t) {
    var r = n.pendingProps;
    switch ((ls(n), n.tag)) {
      case 2:
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (Xe(n), null);
      case 1:
        return (tn(n.type) && za(), Xe(n), null);
      case 3:
        return (
          (r = n.stateNode),
          Jt(),
          ze(nn),
          ze(Ke),
          xs(),
          r.pendingContext && ((r.context = r.pendingContext), (r.pendingContext = null)),
          (e === null || e.child === null) &&
            (Ia(n)
              ? (n.flags |= 4)
              : e === null ||
                (e.memoizedState.isDehydrated && (n.flags & 256) === 0) ||
                ((n.flags |= 1024), wn !== null && (Xs(wn), (wn = null)))),
          Fs(e, n),
          Xe(n),
          null
        );
      case 5:
        bs(n);
        var a = jt(Ar.current);
        if (((t = n.type), e !== null && n.stateNode != null))
          (Ou(e, n, t, r, a), e.ref !== n.ref && ((n.flags |= 512), (n.flags |= 2097152)));
        else {
          if (!r) {
            if (n.stateNode === null) throw Error(u(166));
            return (Xe(n), null);
          }
          if (((e = jt(Mn.current)), Ia(n))) {
            ((r = n.stateNode), (t = n.type));
            var s = n.memoizedProps;
            switch (((r[En] = n), (r[Or] = s), (e = (n.mode & 1) !== 0), t)) {
              case "dialog":
                (Ce("cancel", r), Ce("close", r));
                break;
              case "iframe":
              case "object":
              case "embed":
                Ce("load", r);
                break;
              case "video":
              case "audio":
                for (a = 0; a < Pr.length; a++) Ce(Pr[a], r);
                break;
              case "source":
                Ce("error", r);
                break;
              case "img":
              case "image":
              case "link":
                (Ce("error", r), Ce("load", r));
                break;
              case "details":
                Ce("toggle", r);
                break;
              case "input":
                (or(r, s), Ce("invalid", r));
                break;
              case "select":
                ((r._wrapperState = { wasMultiple: !!s.multiple }), Ce("invalid", r));
                break;
              case "textarea":
                (Pt(r, s), Ce("invalid", r));
            }
            (Ot(t, s), (a = null));
            for (var o in s)
              if (s.hasOwnProperty(o)) {
                var d = s[o];
                o === "children"
                  ? typeof d == "string"
                    ? r.textContent !== d &&
                      (s.suppressHydrationWarning !== !0 && ka(r.textContent, d, e),
                      (a = ["children", d]))
                    : typeof d == "number" &&
                      r.textContent !== "" + d &&
                      (s.suppressHydrationWarning !== !0 && ka(r.textContent, d, e),
                      (a = ["children", "" + d]))
                  : x.hasOwnProperty(o) && d != null && o === "onScroll" && Ce("scroll", r);
              }
            switch (t) {
              case "input":
                (Vn(r), Jr(r, s, !0));
                break;
              case "textarea":
                (Vn(r), fr(r));
                break;
              case "select":
              case "option":
                break;
              default:
                typeof s.onClick == "function" && (r.onclick = Sa);
            }
            ((r = a), (n.updateQueue = r), r !== null && (n.flags |= 4));
          } else {
            ((o = a.nodeType === 9 ? a : a.ownerDocument),
              e === "http://www.w3.org/1999/xhtml" && (e = ea(t)),
              e === "http://www.w3.org/1999/xhtml"
                ? t === "script"
                  ? ((e = o.createElement("div")),
                    (e.innerHTML = "<script><\/script>"),
                    (e = e.removeChild(e.firstChild)))
                  : typeof r.is == "string"
                    ? (e = o.createElement(t, { is: r.is }))
                    : ((e = o.createElement(t)),
                      t === "select" &&
                        ((o = e), r.multiple ? (o.multiple = !0) : r.size && (o.size = r.size)))
                : (e = o.createElementNS(e, t)),
              (e[En] = n),
              (e[Or] = r),
              Lu(e, n, !1, !1),
              (n.stateNode = e));
            e: {
              switch (((o = mr(t, r)), t)) {
                case "dialog":
                  (Ce("cancel", e), Ce("close", e), (a = r));
                  break;
                case "iframe":
                case "object":
                case "embed":
                  (Ce("load", e), (a = r));
                  break;
                case "video":
                case "audio":
                  for (a = 0; a < Pr.length; a++) Ce(Pr[a], e);
                  a = r;
                  break;
                case "source":
                  (Ce("error", e), (a = r));
                  break;
                case "img":
                case "image":
                case "link":
                  (Ce("error", e), Ce("load", e), (a = r));
                  break;
                case "details":
                  (Ce("toggle", e), (a = r));
                  break;
                case "input":
                  (or(e, r), (a = ke(e, r)), Ce("invalid", e));
                  break;
                case "option":
                  a = r;
                  break;
                case "select":
                  ((e._wrapperState = { wasMultiple: !!r.multiple }),
                    (a = R({}, r, { value: void 0 })),
                    Ce("invalid", e));
                  break;
                case "textarea":
                  (Pt(e, r), (a = cr(e, r)), Ce("invalid", e));
                  break;
                default:
                  a = r;
              }
              (Ot(t, a), (d = a));
              for (s in d)
                if (d.hasOwnProperty(s)) {
                  var m = d[s];
                  s === "style"
                    ? ta(e, m)
                    : s === "dangerouslySetInnerHTML"
                      ? ((m = m ? m.__html : void 0), m != null && na(e, m))
                      : s === "children"
                        ? typeof m == "string"
                          ? (t !== "textarea" || m !== "") && Gn(e, m)
                          : typeof m == "number" && Gn(e, "" + m)
                        : s !== "suppressContentEditableWarning" &&
                          s !== "suppressHydrationWarning" &&
                          s !== "autoFocus" &&
                          (x.hasOwnProperty(s)
                            ? m != null && s === "onScroll" && Ce("scroll", e)
                            : m != null && te(e, s, m, o));
                }
              switch (t) {
                case "input":
                  (Vn(e), Jr(e, r, !1));
                  break;
                case "textarea":
                  (Vn(e), fr(e));
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + q(r.value));
                  break;
                case "select":
                  ((e.multiple = !!r.multiple),
                    (s = r.value),
                    s != null
                      ? Wn(e, !!r.multiple, s, !1)
                      : r.defaultValue != null && Wn(e, !!r.multiple, r.defaultValue, !0));
                  break;
                default:
                  typeof a.onClick == "function" && (e.onclick = Sa);
              }
              switch (t) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  r = !!r.autoFocus;
                  break e;
                case "img":
                  r = !0;
                  break e;
                default:
                  r = !1;
              }
            }
            r && (n.flags |= 4);
          }
          n.ref !== null && ((n.flags |= 512), (n.flags |= 2097152));
        }
        return (Xe(n), null);
      case 6:
        if (e && n.stateNode != null) Ru(e, n, e.memoizedProps, r);
        else {
          if (typeof r != "string" && n.stateNode === null) throw Error(u(166));
          if (((t = jt(Ar.current)), jt(Mn.current), Ia(n))) {
            if (
              ((r = n.stateNode),
              (t = n.memoizedProps),
              (r[En] = n),
              (s = r.nodeValue !== t) && ((e = un), e !== null))
            )
              switch (e.tag) {
                case 3:
                  ka(r.nodeValue, t, (e.mode & 1) !== 0);
                  break;
                case 5:
                  e.memoizedProps.suppressHydrationWarning !== !0 &&
                    ka(r.nodeValue, t, (e.mode & 1) !== 0);
              }
            s && (n.flags |= 4);
          } else
            ((r = (t.nodeType === 9 ? t : t.ownerDocument).createTextNode(r)),
              (r[En] = n),
              (n.stateNode = r));
        }
        return (Xe(n), null);
      case 13:
        if (
          (ze(Ee),
          (r = n.memoizedState),
          e === null || (e.memoizedState !== null && e.memoizedState.dehydrated !== null))
        ) {
          if (Ne && cn !== null && (n.mode & 1) !== 0 && (n.flags & 128) === 0)
            (Fo(), Yt(), (n.flags |= 98560), (s = !1));
          else if (((s = Ia(n)), r !== null && r.dehydrated !== null)) {
            if (e === null) {
              if (!s) throw Error(u(318));
              if (((s = n.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(u(317));
              s[En] = n;
            } else (Yt(), (n.flags & 128) === 0 && (n.memoizedState = null), (n.flags |= 4));
            (Xe(n), (s = !1));
          } else (wn !== null && (Xs(wn), (wn = null)), (s = !0));
          if (!s) return n.flags & 65536 ? n : null;
        }
        return (n.flags & 128) !== 0
          ? ((n.lanes = t), n)
          : ((r = r !== null),
            r !== (e !== null && e.memoizedState !== null) &&
              r &&
              ((n.child.flags |= 8192),
              (n.mode & 1) !== 0 &&
                (e === null || (Ee.current & 1) !== 0 ? De === 0 && (De = 3) : Js())),
            n.updateQueue !== null && (n.flags |= 4),
            Xe(n),
            null);
      case 4:
        return (Jt(), Fs(e, n), e === null && _r(n.stateNode.containerInfo), Xe(n), null);
      case 10:
        return (ps(n.type._context), Xe(n), null);
      case 17:
        return (tn(n.type) && za(), Xe(n), null);
      case 19:
        if ((ze(Ee), (s = n.memoizedState), s === null)) return (Xe(n), null);
        if (((r = (n.flags & 128) !== 0), (o = s.rendering), o === null))
          if (r) Wr(s, !1);
          else {
            if (De !== 0 || (e !== null && (e.flags & 128) !== 0))
              for (e = n.child; e !== null;) {
                if (((o = $a(e)), o !== null)) {
                  for (
                    n.flags |= 128,
                      Wr(s, !1),
                      r = o.updateQueue,
                      r !== null && ((n.updateQueue = r), (n.flags |= 4)),
                      n.subtreeFlags = 0,
                      r = t,
                      t = n.child;
                    t !== null;
                  )
                    ((s = t),
                      (e = r),
                      (s.flags &= 14680066),
                      (o = s.alternate),
                      o === null
                        ? ((s.childLanes = 0),
                          (s.lanes = e),
                          (s.child = null),
                          (s.subtreeFlags = 0),
                          (s.memoizedProps = null),
                          (s.memoizedState = null),
                          (s.updateQueue = null),
                          (s.dependencies = null),
                          (s.stateNode = null))
                        : ((s.childLanes = o.childLanes),
                          (s.lanes = o.lanes),
                          (s.child = o.child),
                          (s.subtreeFlags = 0),
                          (s.deletions = null),
                          (s.memoizedProps = o.memoizedProps),
                          (s.memoizedState = o.memoizedState),
                          (s.updateQueue = o.updateQueue),
                          (s.type = o.type),
                          (e = o.dependencies),
                          (s.dependencies =
                            e === null
                              ? null
                              : {
                                  lanes: e.lanes,
                                  firstContext: e.firstContext,
                                })),
                      (t = t.sibling));
                  return (Se(Ee, (Ee.current & 1) | 2), n.child);
                }
                e = e.sibling;
              }
            s.tail !== null &&
              Pe() > rr &&
              ((n.flags |= 128), (r = !0), Wr(s, !1), (n.lanes = 4194304));
          }
        else {
          if (!r)
            if (((e = $a(o)), e !== null)) {
              if (
                ((n.flags |= 128),
                (r = !0),
                (t = e.updateQueue),
                t !== null && ((n.updateQueue = t), (n.flags |= 4)),
                Wr(s, !0),
                s.tail === null && s.tailMode === "hidden" && !o.alternate && !Ne)
              )
                return (Xe(n), null);
            } else
              2 * Pe() - s.renderingStartTime > rr &&
                t !== 1073741824 &&
                ((n.flags |= 128), (r = !0), Wr(s, !1), (n.lanes = 4194304));
          s.isBackwards
            ? ((o.sibling = n.child), (n.child = o))
            : ((t = s.last), t !== null ? (t.sibling = o) : (n.child = o), (s.last = o));
        }
        return s.tail !== null
          ? ((n = s.tail),
            (s.rendering = n),
            (s.tail = n.sibling),
            (s.renderingStartTime = Pe()),
            (n.sibling = null),
            (t = Ee.current),
            Se(Ee, r ? (t & 1) | 2 : t & 1),
            n)
          : (Xe(n), null);
      case 22:
      case 23:
        return (
          Zs(),
          (r = n.memoizedState !== null),
          e !== null && (e.memoizedState !== null) !== r && (n.flags |= 8192),
          r && (n.mode & 1) !== 0
            ? (dn & 1073741824) !== 0 && (Xe(n), n.subtreeFlags & 6 && (n.flags |= 8192))
            : Xe(n),
          null
        );
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(u(156, n.tag));
  }
  function jf(e, n) {
    switch ((ls(n), n.tag)) {
      case 1:
        return (
          tn(n.type) && za(),
          (e = n.flags),
          e & 65536 ? ((n.flags = (e & -65537) | 128), n) : null
        );
      case 3:
        return (
          Jt(),
          ze(nn),
          ze(Ke),
          xs(),
          (e = n.flags),
          (e & 65536) !== 0 && (e & 128) === 0 ? ((n.flags = (e & -65537) | 128), n) : null
        );
      case 5:
        return (bs(n), null);
      case 13:
        if ((ze(Ee), (e = n.memoizedState), e !== null && e.dehydrated !== null)) {
          if (n.alternate === null) throw Error(u(340));
          Yt();
        }
        return ((e = n.flags), e & 65536 ? ((n.flags = (e & -65537) | 128), n) : null);
      case 19:
        return (ze(Ee), null);
      case 4:
        return (Jt(), null);
      case 10:
        return (ps(n.type._context), null);
      case 22:
      case 23:
        return (Zs(), null);
      case 24:
        return null;
      default:
        return null;
    }
  }
  var Ga = !1,
    qe = !1,
    kf = typeof WeakSet == "function" ? WeakSet : Set,
    B = null;
  function nr(e, n) {
    var t = e.ref;
    if (t !== null)
      if (typeof t == "function")
        try {
          t(null);
        } catch (r) {
          Te(e, n, r);
        }
      else t.current = null;
  }
  function As(e, n, t) {
    try {
      t();
    } catch (r) {
      Te(e, n, r);
    }
  }
  var $u = !1;
  function Sf(e, n) {
    if (((Zi = fa), (e = ho()), Vi(e))) {
      if ("selectionStart" in e) var t = { start: e.selectionStart, end: e.selectionEnd };
      else
        e: {
          t = ((t = e.ownerDocument) && t.defaultView) || window;
          var r = t.getSelection && t.getSelection();
          if (r && r.rangeCount !== 0) {
            t = r.anchorNode;
            var a = r.anchorOffset,
              s = r.focusNode;
            r = r.focusOffset;
            try {
              (t.nodeType, s.nodeType);
            } catch {
              t = null;
              break e;
            }
            var o = 0,
              d = -1,
              m = -1,
              k = 0,
              T = 0,
              P = e,
              M = null;
            n: for (;;) {
              for (
                var A;
                P !== t || (a !== 0 && P.nodeType !== 3) || (d = o + a),
                  P !== s || (r !== 0 && P.nodeType !== 3) || (m = o + r),
                  P.nodeType === 3 && (o += P.nodeValue.length),
                  (A = P.firstChild) !== null;
              )
                ((M = P), (P = A));
              for (;;) {
                if (P === e) break n;
                if (
                  (M === t && ++k === a && (d = o),
                  M === s && ++T === r && (m = o),
                  (A = P.nextSibling) !== null)
                )
                  break;
                ((P = M), (M = P.parentNode));
              }
              P = A;
            }
            t = d === -1 || m === -1 ? null : { start: d, end: m };
          } else t = null;
        }
      t = t || { start: 0, end: 0 };
    } else t = null;
    for (Ji = { focusedElem: e, selectionRange: t }, fa = !1, B = n; B !== null;)
      if (((n = B), (e = n.child), (n.subtreeFlags & 1028) !== 0 && e !== null))
        ((e.return = n), (B = e));
      else
        for (; B !== null;) {
          n = B;
          try {
            var V = n.alternate;
            if ((n.flags & 1024) !== 0)
              switch (n.tag) {
                case 0:
                case 11:
                case 15:
                  break;
                case 1:
                  if (V !== null) {
                    var W = V.memoizedProps,
                      _e = V.memoizedState,
                      g = n.stateNode,
                      y = g.getSnapshotBeforeUpdate(
                        n.elementType === n.type ? W : jn(n.type, W),
                        _e,
                      );
                    g.__reactInternalSnapshotBeforeUpdate = y;
                  }
                  break;
                case 3:
                  var w = n.stateNode.containerInfo;
                  w.nodeType === 1
                    ? (w.textContent = "")
                    : w.nodeType === 9 && w.documentElement && w.removeChild(w.documentElement);
                  break;
                case 5:
                case 6:
                case 4:
                case 17:
                  break;
                default:
                  throw Error(u(163));
              }
          } catch (_) {
            Te(n, n.return, _);
          }
          if (((e = n.sibling), e !== null)) {
            ((e.return = n.return), (B = e));
            break;
          }
          B = n.return;
        }
    return ((V = $u), ($u = !1), V);
  }
  function Gr(e, n, t) {
    var r = n.updateQueue;
    if (((r = r !== null ? r.lastEffect : null), r !== null)) {
      var a = (r = r.next);
      do {
        if ((a.tag & e) === e) {
          var s = a.destroy;
          ((a.destroy = void 0), s !== void 0 && As(n, t, s));
        }
        a = a.next;
      } while (a !== r);
    }
  }
  function Qa(e, n) {
    if (((n = n.updateQueue), (n = n !== null ? n.lastEffect : null), n !== null)) {
      var t = (n = n.next);
      do {
        if ((t.tag & e) === e) {
          var r = t.create;
          t.destroy = r();
        }
        t = t.next;
      } while (t !== n);
    }
  }
  function Us(e) {
    var n = e.ref;
    if (n !== null) {
      var t = e.stateNode;
      switch (e.tag) {
        case 5:
          e = t;
          break;
        default:
          e = t;
      }
      typeof n == "function" ? n(e) : (n.current = e);
    }
  }
  function Du(e) {
    var n = e.alternate;
    (n !== null && ((e.alternate = null), Du(n)),
      (e.child = null),
      (e.deletions = null),
      (e.sibling = null),
      e.tag === 5 &&
        ((n = e.stateNode),
        n !== null && (delete n[En], delete n[Or], delete n[rs], delete n[sf], delete n[lf])),
      (e.stateNode = null),
      (e.return = null),
      (e.dependencies = null),
      (e.memoizedProps = null),
      (e.memoizedState = null),
      (e.pendingProps = null),
      (e.stateNode = null),
      (e.updateQueue = null));
  }
  function Fu(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 4;
  }
  function Au(e) {
    e: for (;;) {
      for (; e.sibling === null;) {
        if (e.return === null || Fu(e.return)) return null;
        e = e.return;
      }
      for (
        e.sibling.return = e.return, e = e.sibling;
        e.tag !== 5 && e.tag !== 6 && e.tag !== 18;
      ) {
        if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
        ((e.child.return = e), (e = e.child));
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Bs(e, n, t) {
    var r = e.tag;
    if (r === 5 || r === 6)
      ((e = e.stateNode),
        n
          ? t.nodeType === 8
            ? t.parentNode.insertBefore(e, n)
            : t.insertBefore(e, n)
          : (t.nodeType === 8
              ? ((n = t.parentNode), n.insertBefore(e, t))
              : ((n = t), n.appendChild(e)),
            (t = t._reactRootContainer),
            t != null || n.onclick !== null || (n.onclick = Sa)));
    else if (r !== 4 && ((e = e.child), e !== null))
      for (Bs(e, n, t), e = e.sibling; e !== null;) (Bs(e, n, t), (e = e.sibling));
  }
  function Hs(e, n, t) {
    var r = e.tag;
    if (r === 5 || r === 6) ((e = e.stateNode), n ? t.insertBefore(e, n) : t.appendChild(e));
    else if (r !== 4 && ((e = e.child), e !== null))
      for (Hs(e, n, t), e = e.sibling; e !== null;) (Hs(e, n, t), (e = e.sibling));
  }
  var We = null,
    kn = !1;
  function st(e, n, t) {
    for (t = t.child; t !== null;) (Uu(e, n, t), (t = t.sibling));
  }
  function Uu(e, n, t) {
    if (Nn && typeof Nn.onCommitFiberUnmount == "function")
      try {
        Nn.onCommitFiberUnmount(sa, t);
      } catch {}
    switch (t.tag) {
      case 5:
        qe || nr(t, n);
      case 6:
        var r = We,
          a = kn;
        ((We = null),
          st(e, n, t),
          (We = r),
          (kn = a),
          We !== null &&
            (kn
              ? ((e = We),
                (t = t.stateNode),
                e.nodeType === 8 ? e.parentNode.removeChild(t) : e.removeChild(t))
              : We.removeChild(t.stateNode)));
        break;
      case 18:
        We !== null &&
          (kn
            ? ((e = We),
              (t = t.stateNode),
              e.nodeType === 8 ? ts(e.parentNode, t) : e.nodeType === 1 && ts(e, t),
              Sr(e))
            : ts(We, t.stateNode));
        break;
      case 4:
        ((r = We),
          (a = kn),
          (We = t.stateNode.containerInfo),
          (kn = !0),
          st(e, n, t),
          (We = r),
          (kn = a));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (!qe && ((r = t.updateQueue), r !== null && ((r = r.lastEffect), r !== null))) {
          a = r = r.next;
          do {
            var s = a,
              o = s.destroy;
            ((s = s.tag),
              o !== void 0 && ((s & 2) !== 0 || (s & 4) !== 0) && As(t, n, o),
              (a = a.next));
          } while (a !== r);
        }
        st(e, n, t);
        break;
      case 1:
        if (!qe && (nr(t, n), (r = t.stateNode), typeof r.componentWillUnmount == "function"))
          try {
            ((r.props = t.memoizedProps), (r.state = t.memoizedState), r.componentWillUnmount());
          } catch (d) {
            Te(t, n, d);
          }
        st(e, n, t);
        break;
      case 21:
        st(e, n, t);
        break;
      case 22:
        t.mode & 1
          ? ((qe = (r = qe) || t.memoizedState !== null), st(e, n, t), (qe = r))
          : st(e, n, t);
        break;
      default:
        st(e, n, t);
    }
  }
  function Bu(e) {
    var n = e.updateQueue;
    if (n !== null) {
      e.updateQueue = null;
      var t = e.stateNode;
      (t === null && (t = e.stateNode = new kf()),
        n.forEach(function (r) {
          var a = _f.bind(null, e, r);
          t.has(r) || (t.add(r), r.then(a, a));
        }));
    }
  }
  function Sn(e, n) {
    var t = n.deletions;
    if (t !== null)
      for (var r = 0; r < t.length; r++) {
        var a = t[r];
        try {
          var s = e,
            o = n,
            d = o;
          e: for (; d !== null;) {
            switch (d.tag) {
              case 5:
                ((We = d.stateNode), (kn = !1));
                break e;
              case 3:
                ((We = d.stateNode.containerInfo), (kn = !0));
                break e;
              case 4:
                ((We = d.stateNode.containerInfo), (kn = !0));
                break e;
            }
            d = d.return;
          }
          if (We === null) throw Error(u(160));
          (Uu(s, o, a), (We = null), (kn = !1));
          var m = a.alternate;
          (m !== null && (m.return = null), (a.return = null));
        } catch (k) {
          Te(a, n, k);
        }
      }
    if (n.subtreeFlags & 12854) for (n = n.child; n !== null;) (Hu(n, e), (n = n.sibling));
  }
  function Hu(e, n) {
    var t = e.alternate,
      r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if ((Sn(n, e), In(e), r & 4)) {
          try {
            (Gr(3, e, e.return), Qa(3, e));
          } catch (W) {
            Te(e, e.return, W);
          }
          try {
            Gr(5, e, e.return);
          } catch (W) {
            Te(e, e.return, W);
          }
        }
        break;
      case 1:
        (Sn(n, e), In(e), r & 512 && t !== null && nr(t, t.return));
        break;
      case 5:
        if ((Sn(n, e), In(e), r & 512 && t !== null && nr(t, t.return), e.flags & 32)) {
          var a = e.stateNode;
          try {
            Gn(a, "");
          } catch (W) {
            Te(e, e.return, W);
          }
        }
        if (r & 4 && ((a = e.stateNode), a != null)) {
          var s = e.memoizedProps,
            o = t !== null ? t.memoizedProps : s,
            d = e.type,
            m = e.updateQueue;
          if (((e.updateQueue = null), m !== null))
            try {
              (d === "input" && s.type === "radio" && s.name != null && ur(a, s), mr(d, o));
              var k = mr(d, s);
              for (o = 0; o < m.length; o += 2) {
                var T = m[o],
                  P = m[o + 1];
                T === "style"
                  ? ta(a, P)
                  : T === "dangerouslySetInnerHTML"
                    ? na(a, P)
                    : T === "children"
                      ? Gn(a, P)
                      : te(a, T, P, k);
              }
              switch (d) {
                case "input":
                  Pn(a, s);
                  break;
                case "textarea":
                  dr(a, s);
                  break;
                case "select":
                  var M = a._wrapperState.wasMultiple;
                  a._wrapperState.wasMultiple = !!s.multiple;
                  var A = s.value;
                  A != null
                    ? Wn(a, !!s.multiple, A, !1)
                    : M !== !!s.multiple &&
                      (s.defaultValue != null
                        ? Wn(a, !!s.multiple, s.defaultValue, !0)
                        : Wn(a, !!s.multiple, s.multiple ? [] : "", !1));
              }
              a[Or] = s;
            } catch (W) {
              Te(e, e.return, W);
            }
        }
        break;
      case 6:
        if ((Sn(n, e), In(e), r & 4)) {
          if (e.stateNode === null) throw Error(u(162));
          ((a = e.stateNode), (s = e.memoizedProps));
          try {
            a.nodeValue = s;
          } catch (W) {
            Te(e, e.return, W);
          }
        }
        break;
      case 3:
        if ((Sn(n, e), In(e), r & 4 && t !== null && t.memoizedState.isDehydrated))
          try {
            Sr(n.containerInfo);
          } catch (W) {
            Te(e, e.return, W);
          }
        break;
      case 4:
        (Sn(n, e), In(e));
        break;
      case 13:
        (Sn(n, e),
          In(e),
          (a = e.child),
          a.flags & 8192 &&
            ((s = a.memoizedState !== null),
            (a.stateNode.isHidden = s),
            !s || (a.alternate !== null && a.alternate.memoizedState !== null) || (Gs = Pe())),
          r & 4 && Bu(e));
        break;
      case 22:
        if (
          ((T = t !== null && t.memoizedState !== null),
          e.mode & 1 ? ((qe = (k = qe) || T), Sn(n, e), (qe = k)) : Sn(n, e),
          In(e),
          r & 8192)
        ) {
          if (
            ((k = e.memoizedState !== null), (e.stateNode.isHidden = k) && !T && (e.mode & 1) !== 0)
          )
            for (B = e, T = e.child; T !== null;) {
              for (P = B = T; B !== null;) {
                switch (((M = B), (A = M.child), M.tag)) {
                  case 0:
                  case 11:
                  case 14:
                  case 15:
                    Gr(4, M, M.return);
                    break;
                  case 1:
                    nr(M, M.return);
                    var V = M.stateNode;
                    if (typeof V.componentWillUnmount == "function") {
                      ((r = M), (t = M.return));
                      try {
                        ((n = r),
                          (V.props = n.memoizedProps),
                          (V.state = n.memoizedState),
                          V.componentWillUnmount());
                      } catch (W) {
                        Te(r, t, W);
                      }
                    }
                    break;
                  case 5:
                    nr(M, M.return);
                    break;
                  case 22:
                    if (M.memoizedState !== null) {
                      Gu(P);
                      continue;
                    }
                }
                A !== null ? ((A.return = M), (B = A)) : Gu(P);
              }
              T = T.sibling;
            }
          e: for (T = null, P = e; ;) {
            if (P.tag === 5) {
              if (T === null) {
                T = P;
                try {
                  ((a = P.stateNode),
                    k
                      ? ((s = a.style),
                        typeof s.setProperty == "function"
                          ? s.setProperty("display", "none", "important")
                          : (s.display = "none"))
                      : ((d = P.stateNode),
                        (m = P.memoizedProps.style),
                        (o = m != null && m.hasOwnProperty("display") ? m.display : null),
                        (d.style.display = Lt("display", o))));
                } catch (W) {
                  Te(e, e.return, W);
                }
              }
            } else if (P.tag === 6) {
              if (T === null)
                try {
                  P.stateNode.nodeValue = k ? "" : P.memoizedProps;
                } catch (W) {
                  Te(e, e.return, W);
                }
            } else if (
              ((P.tag !== 22 && P.tag !== 23) || P.memoizedState === null || P === e) &&
              P.child !== null
            ) {
              ((P.child.return = P), (P = P.child));
              continue;
            }
            if (P === e) break e;
            for (; P.sibling === null;) {
              if (P.return === null || P.return === e) break e;
              (T === P && (T = null), (P = P.return));
            }
            (T === P && (T = null), (P.sibling.return = P.return), (P = P.sibling));
          }
        }
        break;
      case 19:
        (Sn(n, e), In(e), r & 4 && Bu(e));
        break;
      case 21:
        break;
      default:
        (Sn(n, e), In(e));
    }
  }
  function In(e) {
    var n = e.flags;
    if (n & 2) {
      try {
        e: {
          for (var t = e.return; t !== null;) {
            if (Fu(t)) {
              var r = t;
              break e;
            }
            t = t.return;
          }
          throw Error(u(160));
        }
        switch (r.tag) {
          case 5:
            var a = r.stateNode;
            r.flags & 32 && (Gn(a, ""), (r.flags &= -33));
            var s = Au(e);
            Hs(e, s, a);
            break;
          case 3:
          case 4:
            var o = r.stateNode.containerInfo,
              d = Au(e);
            Bs(e, d, o);
            break;
          default:
            throw Error(u(161));
        }
      } catch (m) {
        Te(e, e.return, m);
      }
      e.flags &= -3;
    }
    n & 4096 && (e.flags &= -4097);
  }
  function Cf(e, n, t) {
    ((B = e), Vu(e));
  }
  function Vu(e, n, t) {
    for (var r = (e.mode & 1) !== 0; B !== null;) {
      var a = B,
        s = a.child;
      if (a.tag === 22 && r) {
        var o = a.memoizedState !== null || Ga;
        if (!o) {
          var d = a.alternate,
            m = (d !== null && d.memoizedState !== null) || qe;
          d = Ga;
          var k = qe;
          if (((Ga = o), (qe = m) && !k))
            for (B = a; B !== null;)
              ((o = B),
                (m = o.child),
                o.tag === 22 && o.memoizedState !== null
                  ? Qu(a)
                  : m !== null
                    ? ((m.return = o), (B = m))
                    : Qu(a));
          for (; s !== null;) ((B = s), Vu(s), (s = s.sibling));
          ((B = a), (Ga = d), (qe = k));
        }
        Wu(e);
      } else (a.subtreeFlags & 8772) !== 0 && s !== null ? ((s.return = a), (B = s)) : Wu(e);
    }
  }
  function Wu(e) {
    for (; B !== null;) {
      var n = B;
      if ((n.flags & 8772) !== 0) {
        var t = n.alternate;
        try {
          if ((n.flags & 8772) !== 0)
            switch (n.tag) {
              case 0:
              case 11:
              case 15:
                qe || Qa(5, n);
                break;
              case 1:
                var r = n.stateNode;
                if (n.flags & 4 && !qe)
                  if (t === null) r.componentDidMount();
                  else {
                    var a =
                      n.elementType === n.type ? t.memoizedProps : jn(n.type, t.memoizedProps);
                    r.componentDidUpdate(a, t.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
                  }
                var s = n.updateQueue;
                s !== null && Go(n, s, r);
                break;
              case 3:
                var o = n.updateQueue;
                if (o !== null) {
                  if (((t = null), n.child !== null))
                    switch (n.child.tag) {
                      case 5:
                        t = n.child.stateNode;
                        break;
                      case 1:
                        t = n.child.stateNode;
                    }
                  Go(n, o, t);
                }
                break;
              case 5:
                var d = n.stateNode;
                if (t === null && n.flags & 4) {
                  t = d;
                  var m = n.memoizedProps;
                  switch (n.type) {
                    case "button":
                    case "input":
                    case "select":
                    case "textarea":
                      m.autoFocus && t.focus();
                      break;
                    case "img":
                      m.src && (t.src = m.src);
                  }
                }
                break;
              case 6:
                break;
              case 4:
                break;
              case 12:
                break;
              case 13:
                if (n.memoizedState === null) {
                  var k = n.alternate;
                  if (k !== null) {
                    var T = k.memoizedState;
                    if (T !== null) {
                      var P = T.dehydrated;
                      P !== null && Sr(P);
                    }
                  }
                }
                break;
              case 19:
              case 17:
              case 21:
              case 22:
              case 23:
              case 25:
                break;
              default:
                throw Error(u(163));
            }
          qe || (n.flags & 512 && Us(n));
        } catch (M) {
          Te(n, n.return, M);
        }
      }
      if (n === e) {
        B = null;
        break;
      }
      if (((t = n.sibling), t !== null)) {
        ((t.return = n.return), (B = t));
        break;
      }
      B = n.return;
    }
  }
  function Gu(e) {
    for (; B !== null;) {
      var n = B;
      if (n === e) {
        B = null;
        break;
      }
      var t = n.sibling;
      if (t !== null) {
        ((t.return = n.return), (B = t));
        break;
      }
      B = n.return;
    }
  }
  function Qu(e) {
    for (; B !== null;) {
      var n = B;
      try {
        switch (n.tag) {
          case 0:
          case 11:
          case 15:
            var t = n.return;
            try {
              Qa(4, n);
            } catch (m) {
              Te(n, t, m);
            }
            break;
          case 1:
            var r = n.stateNode;
            if (typeof r.componentDidMount == "function") {
              var a = n.return;
              try {
                r.componentDidMount();
              } catch (m) {
                Te(n, a, m);
              }
            }
            var s = n.return;
            try {
              Us(n);
            } catch (m) {
              Te(n, s, m);
            }
            break;
          case 5:
            var o = n.return;
            try {
              Us(n);
            } catch (m) {
              Te(n, o, m);
            }
        }
      } catch (m) {
        Te(n, n.return, m);
      }
      if (n === e) {
        B = null;
        break;
      }
      var d = n.sibling;
      if (d !== null) {
        ((d.return = n.return), (B = d));
        break;
      }
      B = n.return;
    }
  }
  var zf = Math.ceil,
    Ka = G.ReactCurrentDispatcher,
    Vs = G.ReactCurrentOwner,
    yn = G.ReactCurrentBatchConfig,
    pe = 0,
    Be = null,
    Le = null,
    Ge = 0,
    dn = 0,
    tr = nt(0),
    De = 0,
    Qr = null,
    St = 0,
    Ya = 0,
    Ws = 0,
    Kr = null,
    an = null,
    Gs = 0,
    rr = 1 / 0,
    Un = null,
    Xa = !1,
    Qs = null,
    lt = null,
    qa = !1,
    ot = null,
    Za = 0,
    Yr = 0,
    Ks = null,
    Ja = -1,
    ei = 0;
  function en() {
    return (pe & 6) !== 0 ? Pe() : Ja !== -1 ? Ja : (Ja = Pe());
  }
  function ut(e) {
    return (e.mode & 1) === 0
      ? 1
      : (pe & 2) !== 0 && Ge !== 0
        ? Ge & -Ge
        : uf.transition !== null
          ? (ei === 0 && (ei = Fl()), ei)
          : ((e = ge), e !== 0 || ((e = window.event), (e = e === void 0 ? 16 : Kl(e.type))), e);
  }
  function Cn(e, n, t, r) {
    if (50 < Yr) throw ((Yr = 0), (Ks = null), Error(u(185)));
    (gr(e, t, r),
      ((pe & 2) === 0 || e !== Be) &&
        (e === Be && ((pe & 2) === 0 && (Ya |= t), De === 4 && ct(e, Ge)),
        sn(e, r),
        t === 1 && pe === 0 && (n.mode & 1) === 0 && ((rr = Pe() + 500), Ea && rt())));
  }
  function sn(e, n) {
    var t = e.callbackNode;
    od(e, n);
    var r = ua(e, e === Be ? Ge : 0);
    if (r === 0) (t !== null && Rl(t), (e.callbackNode = null), (e.callbackPriority = 0));
    else if (((n = r & -r), e.callbackPriority !== n)) {
      if ((t != null && Rl(t), n === 1))
        (e.tag === 0 ? of(Yu.bind(null, e)) : Lo(Yu.bind(null, e)),
          rf(function () {
            (pe & 6) === 0 && rt();
          }),
          (t = null));
      else {
        switch (Al(r)) {
          case 1:
            t = Ni;
            break;
          case 4:
            t = $l;
            break;
          case 16:
            t = ia;
            break;
          case 536870912:
            t = Dl;
            break;
          default:
            t = ia;
        }
        t = rc(t, Ku.bind(null, e));
      }
      ((e.callbackPriority = n), (e.callbackNode = t));
    }
  }
  function Ku(e, n) {
    if (((Ja = -1), (ei = 0), (pe & 6) !== 0)) throw Error(u(327));
    var t = e.callbackNode;
    if (ar() && e.callbackNode !== t) return null;
    var r = ua(e, e === Be ? Ge : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || n) n = ni(e, r);
    else {
      n = r;
      var a = pe;
      pe |= 2;
      var s = qu();
      (Be !== e || Ge !== n) && ((Un = null), (rr = Pe() + 500), zt(e, n));
      do
        try {
          Mf();
          break;
        } catch (d) {
          Xu(e, d);
        }
      while (!0);
      (fs(), (Ka.current = s), (pe = a), Le !== null ? (n = 0) : ((Be = null), (Ge = 0), (n = De)));
    }
    if (n !== 0) {
      if ((n === 2 && ((a = Ei(e)), a !== 0 && ((r = a), (n = Ys(e, a)))), n === 1))
        throw ((t = Qr), zt(e, 0), ct(e, r), sn(e, Pe()), t);
      if (n === 6) ct(e, r);
      else {
        if (
          ((a = e.current.alternate),
          (r & 30) === 0 &&
            !Nf(a) &&
            ((n = ni(e, r)),
            n === 2 && ((s = Ei(e)), s !== 0 && ((r = s), (n = Ys(e, s)))),
            n === 1))
        )
          throw ((t = Qr), zt(e, 0), ct(e, r), sn(e, Pe()), t);
        switch (((e.finishedWork = a), (e.finishedLanes = r), n)) {
          case 0:
          case 1:
            throw Error(u(345));
          case 2:
            Nt(e, an, Un);
            break;
          case 3:
            if ((ct(e, r), (r & 130023424) === r && ((n = Gs + 500 - Pe()), 10 < n))) {
              if (ua(e, 0) !== 0) break;
              if (((a = e.suspendedLanes), (a & r) !== r)) {
                (en(), (e.pingedLanes |= e.suspendedLanes & a));
                break;
              }
              e.timeoutHandle = ns(Nt.bind(null, e, an, Un), n);
              break;
            }
            Nt(e, an, Un);
            break;
          case 4:
            if ((ct(e, r), (r & 4194240) === r)) break;
            for (n = e.eventTimes, a = -1; 0 < r;) {
              var o = 31 - gn(r);
              ((s = 1 << o), (o = n[o]), o > a && (a = o), (r &= ~s));
            }
            if (
              ((r = a),
              (r = Pe() - r),
              (r =
                (120 > r
                  ? 120
                  : 480 > r
                    ? 480
                    : 1080 > r
                      ? 1080
                      : 1920 > r
                        ? 1920
                        : 3e3 > r
                          ? 3e3
                          : 4320 > r
                            ? 4320
                            : 1960 * zf(r / 1960)) - r),
              10 < r)
            ) {
              e.timeoutHandle = ns(Nt.bind(null, e, an, Un), r);
              break;
            }
            Nt(e, an, Un);
            break;
          case 5:
            Nt(e, an, Un);
            break;
          default:
            throw Error(u(329));
        }
      }
    }
    return (sn(e, Pe()), e.callbackNode === t ? Ku.bind(null, e) : null);
  }
  function Ys(e, n) {
    var t = Kr;
    return (
      e.current.memoizedState.isDehydrated && (zt(e, n).flags |= 256),
      (e = ni(e, n)),
      e !== 2 && ((n = an), (an = t), n !== null && Xs(n)),
      e
    );
  }
  function Xs(e) {
    an === null ? (an = e) : an.push.apply(an, e);
  }
  function Nf(e) {
    for (var n = e; ;) {
      if (n.flags & 16384) {
        var t = n.updateQueue;
        if (t !== null && ((t = t.stores), t !== null))
          for (var r = 0; r < t.length; r++) {
            var a = t[r],
              s = a.getSnapshot;
            a = a.value;
            try {
              if (!xn(s(), a)) return !1;
            } catch {
              return !1;
            }
          }
      }
      if (((t = n.child), n.subtreeFlags & 16384 && t !== null)) ((t.return = n), (n = t));
      else {
        if (n === e) break;
        for (; n.sibling === null;) {
          if (n.return === null || n.return === e) return !0;
          n = n.return;
        }
        ((n.sibling.return = n.return), (n = n.sibling));
      }
    }
    return !0;
  }
  function ct(e, n) {
    for (
      n &= ~Ws, n &= ~Ya, e.suspendedLanes |= n, e.pingedLanes &= ~n, e = e.expirationTimes;
      0 < n;
    ) {
      var t = 31 - gn(n),
        r = 1 << t;
      ((e[t] = -1), (n &= ~r));
    }
  }
  function Yu(e) {
    if ((pe & 6) !== 0) throw Error(u(327));
    ar();
    var n = ua(e, 0);
    if ((n & 1) === 0) return (sn(e, Pe()), null);
    var t = ni(e, n);
    if (e.tag !== 0 && t === 2) {
      var r = Ei(e);
      r !== 0 && ((n = r), (t = Ys(e, r)));
    }
    if (t === 1) throw ((t = Qr), zt(e, 0), ct(e, n), sn(e, Pe()), t);
    if (t === 6) throw Error(u(345));
    return (
      (e.finishedWork = e.current.alternate),
      (e.finishedLanes = n),
      Nt(e, an, Un),
      sn(e, Pe()),
      null
    );
  }
  function qs(e, n) {
    var t = pe;
    pe |= 1;
    try {
      return e(n);
    } finally {
      ((pe = t), pe === 0 && ((rr = Pe() + 500), Ea && rt()));
    }
  }
  function Ct(e) {
    ot !== null && ot.tag === 0 && (pe & 6) === 0 && ar();
    var n = pe;
    pe |= 1;
    var t = yn.transition,
      r = ge;
    try {
      if (((yn.transition = null), (ge = 1), e)) return e();
    } finally {
      ((ge = r), (yn.transition = t), (pe = n), (pe & 6) === 0 && rt());
    }
  }
  function Zs() {
    ((dn = tr.current), ze(tr));
  }
  function zt(e, n) {
    ((e.finishedWork = null), (e.finishedLanes = 0));
    var t = e.timeoutHandle;
    if ((t !== -1 && ((e.timeoutHandle = -1), tf(t)), Le !== null))
      for (t = Le.return; t !== null;) {
        var r = t;
        switch ((ls(r), r.tag)) {
          case 1:
            ((r = r.type.childContextTypes), r != null && za());
            break;
          case 3:
            (Jt(), ze(nn), ze(Ke), xs());
            break;
          case 5:
            bs(r);
            break;
          case 4:
            Jt();
            break;
          case 13:
            ze(Ee);
            break;
          case 19:
            ze(Ee);
            break;
          case 10:
            ps(r.type._context);
            break;
          case 22:
          case 23:
            Zs();
        }
        t = t.return;
      }
    if (
      ((Be = e),
      (Le = e = dt(e.current, null)),
      (Ge = dn = n),
      (De = 0),
      (Qr = null),
      (Ws = Ya = St = 0),
      (an = Kr = null),
      wt !== null)
    ) {
      for (n = 0; n < wt.length; n++)
        if (((t = wt[n]), (r = t.interleaved), r !== null)) {
          t.interleaved = null;
          var a = r.next,
            s = t.pending;
          if (s !== null) {
            var o = s.next;
            ((s.next = a), (r.next = o));
          }
          t.pending = r;
        }
      wt = null;
    }
    return e;
  }
  function Xu(e, n) {
    do {
      var t = Le;
      try {
        if ((fs(), (Da.current = Ba), Fa)) {
          for (var r = Me.memoizedState; r !== null;) {
            var a = r.queue;
            (a !== null && (a.pending = null), (r = r.next));
          }
          Fa = !1;
        }
        if (
          ((kt = 0),
          (Ue = $e = Me = null),
          (Ur = !1),
          (Br = 0),
          (Vs.current = null),
          t === null || t.return === null)
        ) {
          ((De = 1), (Qr = n), (Le = null));
          break;
        }
        e: {
          var s = e,
            o = t.return,
            d = t,
            m = n;
          if (
            ((n = Ge),
            (d.flags |= 32768),
            m !== null && typeof m == "object" && typeof m.then == "function")
          ) {
            var k = m,
              T = d,
              P = T.tag;
            if ((T.mode & 1) === 0 && (P === 0 || P === 11 || P === 15)) {
              var M = T.alternate;
              M
                ? ((T.updateQueue = M.updateQueue),
                  (T.memoizedState = M.memoizedState),
                  (T.lanes = M.lanes))
                : ((T.updateQueue = null), (T.memoizedState = null));
            }
            var A = wu(o);
            if (A !== null) {
              ((A.flags &= -257), ju(A, o, d, s, n), A.mode & 1 && xu(s, k, n), (n = A), (m = k));
              var V = n.updateQueue;
              if (V === null) {
                var W = new Set();
                (W.add(m), (n.updateQueue = W));
              } else V.add(m);
              break e;
            } else {
              if ((n & 1) === 0) {
                (xu(s, k, n), Js());
                break e;
              }
              m = Error(u(426));
            }
          } else if (Ne && d.mode & 1) {
            var _e = wu(o);
            if (_e !== null) {
              ((_e.flags & 65536) === 0 && (_e.flags |= 256), ju(_e, o, d, s, n), cs(er(m, d)));
              break e;
            }
          }
          ((s = m = er(m, d)),
            De !== 4 && (De = 2),
            Kr === null ? (Kr = [s]) : Kr.push(s),
            (s = o));
          do {
            switch (s.tag) {
              case 3:
                ((s.flags |= 65536), (n &= -n), (s.lanes |= n));
                var g = bu(s, m, n);
                Wo(s, g);
                break e;
              case 1:
                d = m;
                var y = s.type,
                  w = s.stateNode;
                if (
                  (s.flags & 128) === 0 &&
                  (typeof y.getDerivedStateFromError == "function" ||
                    (w !== null &&
                      typeof w.componentDidCatch == "function" &&
                      (lt === null || !lt.has(w))))
                ) {
                  ((s.flags |= 65536), (n &= -n), (s.lanes |= n));
                  var _ = gu(s, d, n);
                  Wo(s, _);
                  break e;
                }
            }
            s = s.return;
          } while (s !== null);
        }
        Ju(t);
      } catch (Y) {
        ((n = Y), Le === t && t !== null && (Le = t = t.return));
        continue;
      }
      break;
    } while (!0);
  }
  function qu() {
    var e = Ka.current;
    return ((Ka.current = Ba), e === null ? Ba : e);
  }
  function Js() {
    ((De === 0 || De === 3 || De === 2) && (De = 4),
      Be === null || ((St & 268435455) === 0 && (Ya & 268435455) === 0) || ct(Be, Ge));
  }
  function ni(e, n) {
    var t = pe;
    pe |= 2;
    var r = qu();
    (Be !== e || Ge !== n) && ((Un = null), zt(e, n));
    do
      try {
        Ef();
        break;
      } catch (a) {
        Xu(e, a);
      }
    while (!0);
    if ((fs(), (pe = t), (Ka.current = r), Le !== null)) throw Error(u(261));
    return ((Be = null), (Ge = 0), De);
  }
  function Ef() {
    for (; Le !== null;) Zu(Le);
  }
  function Mf() {
    for (; Le !== null && !Jc();) Zu(Le);
  }
  function Zu(e) {
    var n = tc(e.alternate, e, dn);
    ((e.memoizedProps = e.pendingProps), n === null ? Ju(e) : (Le = n), (Vs.current = null));
  }
  function Ju(e) {
    var n = e;
    do {
      var t = n.alternate;
      if (((e = n.return), (n.flags & 32768) === 0)) {
        if (((t = wf(t, n, dn)), t !== null)) {
          Le = t;
          return;
        }
      } else {
        if (((t = jf(t, n)), t !== null)) {
          ((t.flags &= 32767), (Le = t));
          return;
        }
        if (e !== null) ((e.flags |= 32768), (e.subtreeFlags = 0), (e.deletions = null));
        else {
          ((De = 6), (Le = null));
          return;
        }
      }
      if (((n = n.sibling), n !== null)) {
        Le = n;
        return;
      }
      Le = n = e;
    } while (n !== null);
    De === 0 && (De = 5);
  }
  function Nt(e, n, t) {
    var r = ge,
      a = yn.transition;
    try {
      ((yn.transition = null), (ge = 1), Tf(e, n, t, r));
    } finally {
      ((yn.transition = a), (ge = r));
    }
    return null;
  }
  function Tf(e, n, t, r) {
    do ar();
    while (ot !== null);
    if ((pe & 6) !== 0) throw Error(u(327));
    t = e.finishedWork;
    var a = e.finishedLanes;
    if (t === null) return null;
    if (((e.finishedWork = null), (e.finishedLanes = 0), t === e.current)) throw Error(u(177));
    ((e.callbackNode = null), (e.callbackPriority = 0));
    var s = t.lanes | t.childLanes;
    if (
      (ud(e, s),
      e === Be && ((Le = Be = null), (Ge = 0)),
      ((t.subtreeFlags & 2064) === 0 && (t.flags & 2064) === 0) ||
        qa ||
        ((qa = !0),
        rc(ia, function () {
          return (ar(), null);
        })),
      (s = (t.flags & 15990) !== 0),
      (t.subtreeFlags & 15990) !== 0 || s)
    ) {
      ((s = yn.transition), (yn.transition = null));
      var o = ge;
      ge = 1;
      var d = pe;
      ((pe |= 4),
        (Vs.current = null),
        Sf(e, t),
        Hu(t, e),
        Yd(Ji),
        (fa = !!Zi),
        (Ji = Zi = null),
        (e.current = t),
        Cf(t),
        ed(),
        (pe = d),
        (ge = o),
        (yn.transition = s));
    } else e.current = t;
    if (
      (qa && ((qa = !1), (ot = e), (Za = a)),
      (s = e.pendingLanes),
      s === 0 && (lt = null),
      rd(t.stateNode),
      sn(e, Pe()),
      n !== null)
    )
      for (r = e.onRecoverableError, t = 0; t < n.length; t++)
        ((a = n[t]), r(a.value, { componentStack: a.stack, digest: a.digest }));
    if (Xa) throw ((Xa = !1), (e = Qs), (Qs = null), e);
    return (
      (Za & 1) !== 0 && e.tag !== 0 && ar(),
      (s = e.pendingLanes),
      (s & 1) !== 0 ? (e === Ks ? Yr++ : ((Yr = 0), (Ks = e))) : (Yr = 0),
      rt(),
      null
    );
  }
  function ar() {
    if (ot !== null) {
      var e = Al(Za),
        n = yn.transition,
        t = ge;
      try {
        if (((yn.transition = null), (ge = 16 > e ? 16 : e), ot === null)) var r = !1;
        else {
          if (((e = ot), (ot = null), (Za = 0), (pe & 6) !== 0)) throw Error(u(331));
          var a = pe;
          for (pe |= 4, B = e.current; B !== null;) {
            var s = B,
              o = s.child;
            if ((B.flags & 16) !== 0) {
              var d = s.deletions;
              if (d !== null) {
                for (var m = 0; m < d.length; m++) {
                  var k = d[m];
                  for (B = k; B !== null;) {
                    var T = B;
                    switch (T.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Gr(8, T, s);
                    }
                    var P = T.child;
                    if (P !== null) ((P.return = T), (B = P));
                    else
                      for (; B !== null;) {
                        T = B;
                        var M = T.sibling,
                          A = T.return;
                        if ((Du(T), T === k)) {
                          B = null;
                          break;
                        }
                        if (M !== null) {
                          ((M.return = A), (B = M));
                          break;
                        }
                        B = A;
                      }
                  }
                }
                var V = s.alternate;
                if (V !== null) {
                  var W = V.child;
                  if (W !== null) {
                    V.child = null;
                    do {
                      var _e = W.sibling;
                      ((W.sibling = null), (W = _e));
                    } while (W !== null);
                  }
                }
                B = s;
              }
            }
            if ((s.subtreeFlags & 2064) !== 0 && o !== null) ((o.return = s), (B = o));
            else
              e: for (; B !== null;) {
                if (((s = B), (s.flags & 2048) !== 0))
                  switch (s.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Gr(9, s, s.return);
                  }
                var g = s.sibling;
                if (g !== null) {
                  ((g.return = s.return), (B = g));
                  break e;
                }
                B = s.return;
              }
          }
          var y = e.current;
          for (B = y; B !== null;) {
            o = B;
            var w = o.child;
            if ((o.subtreeFlags & 2064) !== 0 && w !== null) ((w.return = o), (B = w));
            else
              e: for (o = y; B !== null;) {
                if (((d = B), (d.flags & 2048) !== 0))
                  try {
                    switch (d.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Qa(9, d);
                    }
                  } catch (Y) {
                    Te(d, d.return, Y);
                  }
                if (d === o) {
                  B = null;
                  break e;
                }
                var _ = d.sibling;
                if (_ !== null) {
                  ((_.return = d.return), (B = _));
                  break e;
                }
                B = d.return;
              }
          }
          if (((pe = a), rt(), Nn && typeof Nn.onPostCommitFiberRoot == "function"))
            try {
              Nn.onPostCommitFiberRoot(sa, e);
            } catch {}
          r = !0;
        }
        return r;
      } finally {
        ((ge = t), (yn.transition = n));
      }
    }
    return !1;
  }
  function ec(e, n, t) {
    ((n = er(t, n)),
      (n = bu(e, n, 1)),
      (e = it(e, n, 1)),
      (n = en()),
      e !== null && (gr(e, 1, n), sn(e, n)));
  }
  function Te(e, n, t) {
    if (e.tag === 3) ec(e, e, t);
    else
      for (; n !== null;) {
        if (n.tag === 3) {
          ec(n, e, t);
          break;
        } else if (n.tag === 1) {
          var r = n.stateNode;
          if (
            typeof n.type.getDerivedStateFromError == "function" ||
            (typeof r.componentDidCatch == "function" && (lt === null || !lt.has(r)))
          ) {
            ((e = er(t, e)),
              (e = gu(n, e, 1)),
              (n = it(n, e, 1)),
              (e = en()),
              n !== null && (gr(n, 1, e), sn(n, e)));
            break;
          }
        }
        n = n.return;
      }
  }
  function If(e, n, t) {
    var r = e.pingCache;
    (r !== null && r.delete(n),
      (n = en()),
      (e.pingedLanes |= e.suspendedLanes & t),
      Be === e &&
        (Ge & t) === t &&
        (De === 4 || (De === 3 && (Ge & 130023424) === Ge && 500 > Pe() - Gs)
          ? zt(e, 0)
          : (Ws |= t)),
      sn(e, n));
  }
  function nc(e, n) {
    n === 0 &&
      ((e.mode & 1) === 0
        ? (n = 1)
        : ((n = oa), (oa <<= 1), (oa & 130023424) === 0 && (oa = 4194304)));
    var t = en();
    ((e = Dn(e, n)), e !== null && (gr(e, n, t), sn(e, t)));
  }
  function Pf(e) {
    var n = e.memoizedState,
      t = 0;
    (n !== null && (t = n.retryLane), nc(e, t));
  }
  function _f(e, n) {
    var t = 0;
    switch (e.tag) {
      case 13:
        var r = e.stateNode,
          a = e.memoizedState;
        a !== null && (t = a.retryLane);
        break;
      case 19:
        r = e.stateNode;
        break;
      default:
        throw Error(u(314));
    }
    (r !== null && r.delete(n), nc(e, t));
  }
  var tc;
  tc = function (e, n, t) {
    if (e !== null)
      if (e.memoizedProps !== n.pendingProps || nn.current) rn = !0;
      else {
        if ((e.lanes & t) === 0 && (n.flags & 128) === 0) return ((rn = !1), xf(e, n, t));
        rn = (e.flags & 131072) !== 0;
      }
    else ((rn = !1), Ne && (n.flags & 1048576) !== 0 && Oo(n, Ta, n.index));
    switch (((n.lanes = 0), n.tag)) {
      case 2:
        var r = n.type;
        (Wa(e, n), (e = n.pendingProps));
        var a = Gt(n, Ke.current);
        (Zt(n, t), (a = ks(null, n, r, e, a, t)));
        var s = Ss();
        return (
          (n.flags |= 1),
          typeof a == "object" &&
          a !== null &&
          typeof a.render == "function" &&
          a.$$typeof === void 0
            ? ((n.tag = 1),
              (n.memoizedState = null),
              (n.updateQueue = null),
              tn(r) ? ((s = !0), Na(n)) : (s = !1),
              (n.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null),
              vs(n),
              (a.updater = Ha),
              (n.stateNode = a),
              (a._reactInternals = n),
              Ts(n, r, e, t),
              (n = Ls(null, n, r, !0, s, t)))
            : ((n.tag = 0), Ne && s && ss(n), Je(null, n, a, t), (n = n.child)),
          n
        );
      case 16:
        r = n.elementType;
        e: {
          switch (
            (Wa(e, n),
            (e = n.pendingProps),
            (a = r._init),
            (r = a(r._payload)),
            (n.type = r),
            (a = n.tag = Of(r)),
            (e = jn(r, e)),
            a)
          ) {
            case 0:
              n = _s(null, n, r, e, t);
              break e;
            case 1:
              n = Eu(null, n, r, e, t);
              break e;
            case 11:
              n = ku(null, n, r, e, t);
              break e;
            case 14:
              n = Su(null, n, r, jn(r.type, e), t);
              break e;
          }
          throw Error(u(306, r, ""));
        }
        return n;
      case 0:
        return (
          (r = n.type),
          (a = n.pendingProps),
          (a = n.elementType === r ? a : jn(r, a)),
          _s(e, n, r, a, t)
        );
      case 1:
        return (
          (r = n.type),
          (a = n.pendingProps),
          (a = n.elementType === r ? a : jn(r, a)),
          Eu(e, n, r, a, t)
        );
      case 3:
        e: {
          if ((Mu(n), e === null)) throw Error(u(387));
          ((r = n.pendingProps),
            (s = n.memoizedState),
            (a = s.element),
            Vo(e, n),
            Ra(n, r, null, t));
          var o = n.memoizedState;
          if (((r = o.element), s.isDehydrated))
            if (
              ((s = {
                element: r,
                isDehydrated: !1,
                cache: o.cache,
                pendingSuspenseBoundaries: o.pendingSuspenseBoundaries,
                transitions: o.transitions,
              }),
              (n.updateQueue.baseState = s),
              (n.memoizedState = s),
              n.flags & 256)
            ) {
              ((a = er(Error(u(423)), n)), (n = Tu(e, n, r, t, a)));
              break e;
            } else if (r !== a) {
              ((a = er(Error(u(424)), n)), (n = Tu(e, n, r, t, a)));
              break e;
            } else
              for (
                cn = et(n.stateNode.containerInfo.firstChild),
                  un = n,
                  Ne = !0,
                  wn = null,
                  t = Bo(n, null, r, t),
                  n.child = t;
                t;
              )
                ((t.flags = (t.flags & -3) | 4096), (t = t.sibling));
          else {
            if ((Yt(), r === a)) {
              n = An(e, n, t);
              break e;
            }
            Je(e, n, r, t);
          }
          n = n.child;
        }
        return n;
      case 5:
        return (
          Qo(n),
          e === null && us(n),
          (r = n.type),
          (a = n.pendingProps),
          (s = e !== null ? e.memoizedProps : null),
          (o = a.children),
          es(r, a) ? (o = null) : s !== null && es(r, s) && (n.flags |= 32),
          Nu(e, n),
          Je(e, n, o, t),
          n.child
        );
      case 6:
        return (e === null && us(n), null);
      case 13:
        return Iu(e, n, t);
      case 4:
        return (
          ys(n, n.stateNode.containerInfo),
          (r = n.pendingProps),
          e === null ? (n.child = Xt(n, null, r, t)) : Je(e, n, r, t),
          n.child
        );
      case 11:
        return (
          (r = n.type),
          (a = n.pendingProps),
          (a = n.elementType === r ? a : jn(r, a)),
          ku(e, n, r, a, t)
        );
      case 7:
        return (Je(e, n, n.pendingProps, t), n.child);
      case 8:
        return (Je(e, n, n.pendingProps.children, t), n.child);
      case 12:
        return (Je(e, n, n.pendingProps.children, t), n.child);
      case 10:
        e: {
          if (
            ((r = n.type._context),
            (a = n.pendingProps),
            (s = n.memoizedProps),
            (o = a.value),
            Se(_a, r._currentValue),
            (r._currentValue = o),
            s !== null)
          )
            if (xn(s.value, o)) {
              if (s.children === a.children && !nn.current) {
                n = An(e, n, t);
                break e;
              }
            } else
              for (s = n.child, s !== null && (s.return = n); s !== null;) {
                var d = s.dependencies;
                if (d !== null) {
                  o = s.child;
                  for (var m = d.firstContext; m !== null;) {
                    if (m.context === r) {
                      if (s.tag === 1) {
                        ((m = Fn(-1, t & -t)), (m.tag = 2));
                        var k = s.updateQueue;
                        if (k !== null) {
                          k = k.shared;
                          var T = k.pending;
                          (T === null ? (m.next = m) : ((m.next = T.next), (T.next = m)),
                            (k.pending = m));
                        }
                      }
                      ((s.lanes |= t),
                        (m = s.alternate),
                        m !== null && (m.lanes |= t),
                        ms(s.return, t, n),
                        (d.lanes |= t));
                      break;
                    }
                    m = m.next;
                  }
                } else if (s.tag === 10) o = s.type === n.type ? null : s.child;
                else if (s.tag === 18) {
                  if (((o = s.return), o === null)) throw Error(u(341));
                  ((o.lanes |= t),
                    (d = o.alternate),
                    d !== null && (d.lanes |= t),
                    ms(o, t, n),
                    (o = s.sibling));
                } else o = s.child;
                if (o !== null) o.return = s;
                else
                  for (o = s; o !== null;) {
                    if (o === n) {
                      o = null;
                      break;
                    }
                    if (((s = o.sibling), s !== null)) {
                      ((s.return = o.return), (o = s));
                      break;
                    }
                    o = o.return;
                  }
                s = o;
              }
          (Je(e, n, a.children, t), (n = n.child));
        }
        return n;
      case 9:
        return (
          (a = n.type),
          (r = n.pendingProps.children),
          Zt(n, t),
          (a = hn(a)),
          (r = r(a)),
          (n.flags |= 1),
          Je(e, n, r, t),
          n.child
        );
      case 14:
        return ((r = n.type), (a = jn(r, n.pendingProps)), (a = jn(r.type, a)), Su(e, n, r, a, t));
      case 15:
        return Cu(e, n, n.type, n.pendingProps, t);
      case 17:
        return (
          (r = n.type),
          (a = n.pendingProps),
          (a = n.elementType === r ? a : jn(r, a)),
          Wa(e, n),
          (n.tag = 1),
          tn(r) ? ((e = !0), Na(n)) : (e = !1),
          Zt(n, t),
          vu(n, r, a),
          Ts(n, r, a, t),
          Ls(null, n, r, !0, e, t)
        );
      case 19:
        return _u(e, n, t);
      case 22:
        return zu(e, n, t);
    }
    throw Error(u(156, n.tag));
  };
  function rc(e, n) {
    return Ol(e, n);
  }
  function Lf(e, n, t, r) {
    ((this.tag = e),
      (this.key = t),
      (this.sibling =
        this.child =
        this.return =
        this.stateNode =
        this.type =
        this.elementType =
          null),
      (this.index = 0),
      (this.ref = null),
      (this.pendingProps = n),
      (this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null),
      (this.mode = r),
      (this.subtreeFlags = this.flags = 0),
      (this.deletions = null),
      (this.childLanes = this.lanes = 0),
      (this.alternate = null));
  }
  function bn(e, n, t, r) {
    return new Lf(e, n, t, r);
  }
  function el(e) {
    return ((e = e.prototype), !(!e || !e.isReactComponent));
  }
  function Of(e) {
    if (typeof e == "function") return el(e) ? 1 : 0;
    if (e != null) {
      if (((e = e.$$typeof), e === Fe)) return 11;
      if (e === Oe) return 14;
    }
    return 2;
  }
  function dt(e, n) {
    var t = e.alternate;
    return (
      t === null
        ? ((t = bn(e.tag, n, e.key, e.mode)),
          (t.elementType = e.elementType),
          (t.type = e.type),
          (t.stateNode = e.stateNode),
          (t.alternate = e),
          (e.alternate = t))
        : ((t.pendingProps = n),
          (t.type = e.type),
          (t.flags = 0),
          (t.subtreeFlags = 0),
          (t.deletions = null)),
      (t.flags = e.flags & 14680064),
      (t.childLanes = e.childLanes),
      (t.lanes = e.lanes),
      (t.child = e.child),
      (t.memoizedProps = e.memoizedProps),
      (t.memoizedState = e.memoizedState),
      (t.updateQueue = e.updateQueue),
      (n = e.dependencies),
      (t.dependencies = n === null ? null : { lanes: n.lanes, firstContext: n.firstContext }),
      (t.sibling = e.sibling),
      (t.index = e.index),
      (t.ref = e.ref),
      t
    );
  }
  function ti(e, n, t, r, a, s) {
    var o = 2;
    if (((r = e), typeof e == "function")) el(e) && (o = 1);
    else if (typeof e == "string") o = 5;
    else
      e: switch (e) {
        case H:
          return Et(t.children, a, s, n);
        case de:
          ((o = 8), (a |= 8));
          break;
        case be:
          return ((e = bn(12, t, n, a | 2)), (e.elementType = be), (e.lanes = s), e);
        case je:
          return ((e = bn(13, t, n, a)), (e.elementType = je), (e.lanes = s), e);
        case Ze:
          return ((e = bn(19, t, n, a)), (e.elementType = Ze), (e.lanes = s), e);
        case me:
          return ri(t, a, s, n);
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case Qe:
                o = 10;
                break e;
              case fn:
                o = 9;
                break e;
              case Fe:
                o = 11;
                break e;
              case Oe:
                o = 14;
                break e;
              case ye:
                ((o = 16), (r = null));
                break e;
            }
          throw Error(u(130, e == null ? e : typeof e, ""));
      }
    return ((n = bn(o, t, n, a)), (n.elementType = e), (n.type = r), (n.lanes = s), n);
  }
  function Et(e, n, t, r) {
    return ((e = bn(7, e, r, n)), (e.lanes = t), e);
  }
  function ri(e, n, t, r) {
    return (
      (e = bn(22, e, r, n)),
      (e.elementType = me),
      (e.lanes = t),
      (e.stateNode = { isHidden: !1 }),
      e
    );
  }
  function nl(e, n, t) {
    return ((e = bn(6, e, null, n)), (e.lanes = t), e);
  }
  function tl(e, n, t) {
    return (
      (n = bn(4, e.children !== null ? e.children : [], e.key, n)),
      (n.lanes = t),
      (n.stateNode = {
        containerInfo: e.containerInfo,
        pendingChildren: null,
        implementation: e.implementation,
      }),
      n
    );
  }
  function Rf(e, n, t, r, a) {
    ((this.tag = n),
      (this.containerInfo = e),
      (this.finishedWork = this.pingCache = this.current = this.pendingChildren = null),
      (this.timeoutHandle = -1),
      (this.callbackNode = this.pendingContext = this.context = null),
      (this.callbackPriority = 0),
      (this.eventTimes = Mi(0)),
      (this.expirationTimes = Mi(-1)),
      (this.entangledLanes =
        this.finishedLanes =
        this.mutableReadLanes =
        this.expiredLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Mi(0)),
      (this.identifierPrefix = r),
      (this.onRecoverableError = a),
      (this.mutableSourceEagerHydrationData = null));
  }
  function rl(e, n, t, r, a, s, o, d, m) {
    return (
      (e = new Rf(e, n, t, d, m)),
      n === 1 ? ((n = 1), s === !0 && (n |= 8)) : (n = 0),
      (s = bn(3, null, null, n)),
      (e.current = s),
      (s.stateNode = e),
      (s.memoizedState = {
        element: r,
        isDehydrated: t,
        cache: null,
        transitions: null,
        pendingSuspenseBoundaries: null,
      }),
      vs(s),
      e
    );
  }
  function $f(e, n, t) {
    var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: se,
      key: r == null ? null : "" + r,
      children: e,
      containerInfo: n,
      implementation: t,
    };
  }
  function ac(e) {
    if (!e) return tt;
    e = e._reactInternals;
    e: {
      if (vt(e) !== e || e.tag !== 1) throw Error(u(170));
      var n = e;
      do {
        switch (n.tag) {
          case 3:
            n = n.stateNode.context;
            break e;
          case 1:
            if (tn(n.type)) {
              n = n.stateNode.__reactInternalMemoizedMergedChildContext;
              break e;
            }
        }
        n = n.return;
      } while (n !== null);
      throw Error(u(171));
    }
    if (e.tag === 1) {
      var t = e.type;
      if (tn(t)) return Po(e, t, n);
    }
    return n;
  }
  function ic(e, n, t, r, a, s, o, d, m) {
    return (
      (e = rl(t, r, !0, e, a, s, o, d, m)),
      (e.context = ac(null)),
      (t = e.current),
      (r = en()),
      (a = ut(t)),
      (s = Fn(r, a)),
      (s.callback = n ?? null),
      it(t, s, a),
      (e.current.lanes = a),
      gr(e, a, r),
      sn(e, r),
      e
    );
  }
  function ai(e, n, t, r) {
    var a = n.current,
      s = en(),
      o = ut(a);
    return (
      (t = ac(t)),
      n.context === null ? (n.context = t) : (n.pendingContext = t),
      (n = Fn(s, o)),
      (n.payload = { element: e }),
      (r = r === void 0 ? null : r),
      r !== null && (n.callback = r),
      (e = it(a, n, o)),
      e !== null && (Cn(e, a, o, s), Oa(e, a, o)),
      o
    );
  }
  function ii(e) {
    if (((e = e.current), !e.child)) return null;
    switch (e.child.tag) {
      case 5:
        return e.child.stateNode;
      default:
        return e.child.stateNode;
    }
  }
  function sc(e, n) {
    if (((e = e.memoizedState), e !== null && e.dehydrated !== null)) {
      var t = e.retryLane;
      e.retryLane = t !== 0 && t < n ? t : n;
    }
  }
  function al(e, n) {
    (sc(e, n), (e = e.alternate) && sc(e, n));
  }
  function Df() {
    return null;
  }
  var lc =
    typeof reportError == "function"
      ? reportError
      : function (e) {
          console.error(e);
        };
  function il(e) {
    this._internalRoot = e;
  }
  ((si.prototype.render = il.prototype.render =
    function (e) {
      var n = this._internalRoot;
      if (n === null) throw Error(u(409));
      ai(e, n, null, null);
    }),
    (si.prototype.unmount = il.prototype.unmount =
      function () {
        var e = this._internalRoot;
        if (e !== null) {
          this._internalRoot = null;
          var n = e.containerInfo;
          (Ct(function () {
            ai(null, e, null, null);
          }),
            (n[Ln] = null));
        }
      }));
  function si(e) {
    this._internalRoot = e;
  }
  si.prototype.unstable_scheduleHydration = function (e) {
    if (e) {
      var n = Hl();
      e = { blockedOn: null, target: e, priority: n };
      for (var t = 0; t < qn.length && n !== 0 && n < qn[t].priority; t++);
      (qn.splice(t, 0, e), t === 0 && Gl(e));
    }
  };
  function sl(e) {
    return !(!e || (e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11));
  }
  function li(e) {
    return !(
      !e ||
      (e.nodeType !== 1 &&
        e.nodeType !== 9 &&
        e.nodeType !== 11 &&
        (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "))
    );
  }
  function oc() {}
  function Ff(e, n, t, r, a) {
    if (a) {
      if (typeof r == "function") {
        var s = r;
        r = function () {
          var k = ii(o);
          s.call(k);
        };
      }
      var o = ic(n, r, e, 0, null, !1, !1, "", oc);
      return (
        (e._reactRootContainer = o),
        (e[Ln] = o.current),
        _r(e.nodeType === 8 ? e.parentNode : e),
        Ct(),
        o
      );
    }
    for (; (a = e.lastChild);) e.removeChild(a);
    if (typeof r == "function") {
      var d = r;
      r = function () {
        var k = ii(m);
        d.call(k);
      };
    }
    var m = rl(e, 0, !1, null, null, !1, !1, "", oc);
    return (
      (e._reactRootContainer = m),
      (e[Ln] = m.current),
      _r(e.nodeType === 8 ? e.parentNode : e),
      Ct(function () {
        ai(n, m, t, r);
      }),
      m
    );
  }
  function oi(e, n, t, r, a) {
    var s = t._reactRootContainer;
    if (s) {
      var o = s;
      if (typeof a == "function") {
        var d = a;
        a = function () {
          var m = ii(o);
          d.call(m);
        };
      }
      ai(n, o, e, a);
    } else o = Ff(t, n, e, a, r);
    return ii(o);
  }
  ((Ul = function (e) {
    switch (e.tag) {
      case 3:
        var n = e.stateNode;
        if (n.current.memoizedState.isDehydrated) {
          var t = br(n.pendingLanes);
          t !== 0 && (Ti(n, t | 1), sn(n, Pe()), (pe & 6) === 0 && ((rr = Pe() + 500), rt()));
        }
        break;
      case 13:
        (Ct(function () {
          var r = Dn(e, 1);
          if (r !== null) {
            var a = en();
            Cn(r, e, 1, a);
          }
        }),
          al(e, 1));
    }
  }),
    (Ii = function (e) {
      if (e.tag === 13) {
        var n = Dn(e, 134217728);
        if (n !== null) {
          var t = en();
          Cn(n, e, 134217728, t);
        }
        al(e, 134217728);
      }
    }),
    (Bl = function (e) {
      if (e.tag === 13) {
        var n = ut(e),
          t = Dn(e, n);
        if (t !== null) {
          var r = en();
          Cn(t, e, n, r);
        }
        al(e, n);
      }
    }),
    (Hl = function () {
      return ge;
    }),
    (Vl = function (e, n) {
      var t = ge;
      try {
        return ((ge = e), n());
      } finally {
        ge = t;
      }
    }),
    (le = function (e, n, t) {
      switch (n) {
        case "input":
          if ((Pn(e, t), (n = t.name), t.type === "radio" && n != null)) {
            for (t = e; t.parentNode;) t = t.parentNode;
            for (
              t = t.querySelectorAll("input[name=" + JSON.stringify("" + n) + '][type="radio"]'),
                n = 0;
              n < t.length;
              n++
            ) {
              var r = t[n];
              if (r !== e && r.form === e.form) {
                var a = Ca(r);
                if (!a) throw Error(u(90));
                (Zr(r), Pn(r, a));
              }
            }
          }
          break;
        case "textarea":
          dr(e, t);
          break;
        case "select":
          ((n = t.value), n != null && Wn(e, !!t.multiple, n, !1));
      }
    }),
    (El = qs),
    (Ml = Ct));
  var Af = { usingClientEntryPoint: !1, Events: [Rr, Vt, Ca, _n, Nl, qs] },
    Xr = {
      findFiberByHostInstance: yt,
      bundleType: 0,
      version: "18.3.1",
      rendererPackageName: "react-dom",
    },
    Uf = {
      bundleType: Xr.bundleType,
      version: Xr.version,
      rendererPackageName: Xr.rendererPackageName,
      rendererConfig: Xr.rendererConfig,
      overrideHookState: null,
      overrideHookStateDeletePath: null,
      overrideHookStateRenamePath: null,
      overrideProps: null,
      overridePropsDeletePath: null,
      overridePropsRenamePath: null,
      setErrorHandler: null,
      setSuspenseHandler: null,
      scheduleUpdate: null,
      currentDispatcherRef: G.ReactCurrentDispatcher,
      findHostInstanceByFiber: function (e) {
        return ((e = _l(e)), e === null ? null : e.stateNode);
      },
      findFiberByHostInstance: Xr.findFiberByHostInstance || Df,
      findHostInstancesForRefresh: null,
      scheduleRefresh: null,
      scheduleRoot: null,
      setRefreshHandler: null,
      getCurrentFiber: null,
      reconcilerVersion: "18.3.1-next-f1338f8080-20240426",
    };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var ui = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!ui.isDisabled && ui.supportsFiber)
      try {
        ((sa = ui.inject(Uf)), (Nn = ui));
      } catch {}
  }
  return (
    (ln.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Af),
    (ln.createPortal = function (e, n) {
      var t = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!sl(n)) throw Error(u(200));
      return $f(e, n, null, t);
    }),
    (ln.createRoot = function (e, n) {
      if (!sl(e)) throw Error(u(299));
      var t = !1,
        r = "",
        a = lc;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (t = !0),
          n.identifierPrefix !== void 0 && (r = n.identifierPrefix),
          n.onRecoverableError !== void 0 && (a = n.onRecoverableError)),
        (n = rl(e, 1, !1, null, null, t, !1, r, a)),
        (e[Ln] = n.current),
        _r(e.nodeType === 8 ? e.parentNode : e),
        new il(n)
      );
    }),
    (ln.findDOMNode = function (e) {
      if (e == null) return null;
      if (e.nodeType === 1) return e;
      var n = e._reactInternals;
      if (n === void 0)
        throw typeof e.render == "function"
          ? Error(u(188))
          : ((e = Object.keys(e).join(",")), Error(u(268, e)));
      return ((e = _l(n)), (e = e === null ? null : e.stateNode), e);
    }),
    (ln.flushSync = function (e) {
      return Ct(e);
    }),
    (ln.hydrate = function (e, n, t) {
      if (!li(n)) throw Error(u(200));
      return oi(null, e, n, !0, t);
    }),
    (ln.hydrateRoot = function (e, n, t) {
      if (!sl(e)) throw Error(u(405));
      var r = (t != null && t.hydratedSources) || null,
        a = !1,
        s = "",
        o = lc;
      if (
        (t != null &&
          (t.unstable_strictMode === !0 && (a = !0),
          t.identifierPrefix !== void 0 && (s = t.identifierPrefix),
          t.onRecoverableError !== void 0 && (o = t.onRecoverableError)),
        (n = ic(n, null, e, 1, t ?? null, a, !1, s, o)),
        (e[Ln] = n.current),
        _r(e),
        r)
      )
        for (e = 0; e < r.length; e++)
          ((t = r[e]),
            (a = t._getVersion),
            (a = a(t._source)),
            n.mutableSourceEagerHydrationData == null
              ? (n.mutableSourceEagerHydrationData = [t, a])
              : n.mutableSourceEagerHydrationData.push(t, a));
      return new si(n);
    }),
    (ln.render = function (e, n, t) {
      if (!li(n)) throw Error(u(200));
      return oi(null, e, n, !1, t);
    }),
    (ln.unmountComponentAtNode = function (e) {
      if (!li(e)) throw Error(u(40));
      return e._reactRootContainer
        ? (Ct(function () {
            oi(null, null, e, !1, function () {
              ((e._reactRootContainer = null), (e[Ln] = null));
            });
          }),
          !0)
        : !1;
    }),
    (ln.unstable_batchedUpdates = qs),
    (ln.unstable_renderSubtreeIntoContainer = function (e, n, t, r) {
      if (!li(t)) throw Error(u(200));
      if (e == null || e._reactInternals === void 0) throw Error(u(38));
      return oi(e, n, t, !1, r);
    }),
    (ln.version = "18.3.1-next-f1338f8080-20240426"),
    ln
  );
}
var vc;
function Yf() {
  if (vc) return ul.exports;
  vc = 1;
  function l() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(l);
      } catch (c) {
        console.error(c);
      }
  }
  return (l(), (ul.exports = Kf()), ul.exports);
}
var yc;
function Xf() {
  if (yc) return ci;
  yc = 1;
  var l = Yf();
  return ((ci.createRoot = l.createRoot), (ci.hydrateRoot = l.hydrateRoot), ci);
}
var qf = Xf(),
  C = gl();
const bc = "gugu-embedded-fonts",
  Zf = [
    '"Noto Sans Gugu"',
    '"Noto Sans Gurmukhi Gugu"',
    '"Noto Sans Symbols 2 Gugu"',
    '"Segoe UI Symbol"',
    '"Segoe UI Emoji"',
    '"Nirmala UI"',
    '"Microsoft YaHei UI"',
    "sans-serif",
  ];
function Jf(l) {
  if (l.trim() === "system-ui") return "system-ui";
  const c = l.trim().replace(/"/gu, '\\"');
  return c ? `"${c}"` : '"Microsoft YaHei UI"';
}
function ep(l) {
  return [Jf(l), ...Zf].join(", ");
}
function np(l) {
  let c = document.getElementById(bc);
  (c || ((c = document.createElement("style")), (c.id = bc), document.head.appendChild(c)),
    (c.textContent = `
@font-face {
  font-family: "Noto Sans Gugu";
  src: url("${l}/NotoSans-Regular.ttf") format("truetype");
  font-display: swap;
}

@font-face {
  font-family: "Noto Sans Gurmukhi Gugu";
  src: url("${l}/NotoSansGurmukhi-Regular.ttf") format("truetype");
  font-display: swap;
}

@font-face {
  font-family: "Noto Sans Symbols 2 Gugu";
  src: url("${l}/NotoSansSymbols2-Regular.ttf") format("truetype");
  font-display: swap;
}
`));
}
const tp = "http://dzw.ddns.net:23333",
  rp = {
    tier: "基础主题",
    whiteFox: "咕咕主题",
    frostGlass: "冰晶玻璃",
    sakura: "樱桃苏打",
    cyber: "赛博霓虹",
    fullscreenRandom: "全屏随机",
    fullscreenRandomII: "全屏随机II",
    christmas: "圣诞主题",
    transparent: "透明模版",...newSkinNames,
  },
  mi = {
    ...redesignedThemeCss,
    fullscreenRandom: `:root {
  --fullscreen-random-bg-rgb: 24, 24, 26;
  --fullscreen-random-bg-alpha: 0.78;
  --fullscreen-random-border-rgb: 226, 218, 207;
  --fullscreen-random-border-alpha: 0.18;
  --fullscreen-random-name: #e7d1af;
  --fullscreen-random-text: #f8fafc;
  --fullscreen-random-message: #f8fafc;
  --fullscreen-random-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
}`,
    transparent: `.danmakuCard.skin-transparent {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
.danmakuCard.skin-transparent.isGlow { box-shadow: none !important; }
.danmakuCard.skin-transparent:not(.skin-whiteFox):not(.customThemeCard)::before { content: none !important; }
.danmakuCard.skin-transparent .skinMark { display: none !important; }`,
  },
  y1 = {
    nickname: {
      color: "#ffffff",
      fontFamily: "Microsoft YaHei UI",
      fontSize: 18,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      outlineColor: "#000000",
      outlineWidth: 0,
    },
    badges: {
      color: "#ffffff",
      fontFamily: "Microsoft YaHei UI",
      fontSize: 18,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      outlineColor: "#000000",
      outlineWidth: 0,
    },
    content: {
      color: "#f8fafc",
      fontFamily: "Microsoft YaHei UI",
      fontSize: 18,
      fontWeight: 400,
      fontStyle: "normal",
      textDecoration: "none",
      outlineColor: "#000000",
      outlineWidth: 0,
    },
    giftLabel: {
      color: "#f8fafc",
      fontFamily: "Microsoft YaHei UI",
      fontSize: 18,
      fontWeight: 400,
      fontStyle: "normal",
      textDecoration: "none",
      outlineColor: "#000000",
      outlineWidth: 0,
    },
    giftCount: {
      color: "#f7d777",
      fontFamily: "Microsoft YaHei UI",
      fontSize: 18,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      outlineColor: "#000000",
      outlineWidth: 0,
    },
  },
  randomIIStyles = {
    ...y1, nickname:{...y1.nickname,...randomIIText.nickname}, content:{...y1.content,...randomIIText.content}
  },
  ip = Object.keys(rp),
  p1 = Object.fromEntries(ip.map((l) => [l, structuredClone(l === "fullscreenRandomII" ? randomIIStyles : y1)])),
  themeVisualDefaults = {
    opacity: 1, avatarOpacity: 1, labelOpacity: 1, borderOpacity: 1, contentOpacity: 1,
    cardWidth: 420, scale: 1, gap: 12, maxVisible: 8, displayDurationEnabled: !1,
    displayDurationSeconds: 12, fullscreenRandomSize: 18, fullscreenRandomHoldSeconds: 1,
    badgeSize: 12, labelTextPercent: 100, avatarSize: 70, consumeBadgeSize: 32, memberEmojiScale: 400,
    nicknameMode: "full", nicknameLimit: 3, giftActionText: "赠送", fullscreenRandomShowAvatar: !1, fullscreenRandomShowConsumeBadge: !1,
  },
  themeVisualSettings = Object.fromEntries(ip.map((l) => [l, l==="christmas" ? { opacity:0 } : { ...themeVisualDefaults }]));
const ap = "localhost",
  mt = {
    roomId: "",
    douyinId: "",
    douyinIdHistory: [],
    resolvedRoomId: "",
    socketUrl: `ws://${ap}:1088/ws`,
    cloudServiceBaseUrl: tp,
    controlScale: 1,
    mouseIgnore: !1,
    showOverlay: !0,
    messages: {
      chat: !0,
      gift: !1,
      starGuard: !1,
      member: !1,
      like: !1,
      enter: !1,
      follow: !1,
      other: !1,
    },
    visual: {
      nicknameMode: "full", nicknameLimit: 3, giftActionText: "赠送", fullscreenRandomShowAvatar: !1, fullscreenRandomShowConsumeBadge: !1,
      fontFamily: "Microsoft YaHei UI",
      fontSize: 18,
      cardWidth: 420,
      opacity: 1,
      avatarOpacity: 1,
      labelOpacity: 1,
      borderOpacity: 1,
      contentOpacity: 1,
      scale: 1,
      gap: 12,
      maxVisible: 8,
      displayDurationEnabled: !1,
      displayDurationSeconds: 12,
      fullscreenRandomSize: 18,
      fullscreenRandomHoldSeconds: 1,
      fullscreenRandomBadgeEffects: createFullscreenRandomBadgeEffects(),
      exclusiveRocket: normalizeExclusiveRocket(),
      exclusiveMoon: normalizeExclusiveMoon(),
      exclusiveCrown: normalizeExclusiveCrown(),
      exclusiveMoonBoat: normalizeExclusiveMoonBoat(),
      exclusiveFlower: normalizeExclusiveFlower(),
      dualFormBorder: normalizeDualFormBorder(),
      themeEffects: {},
      badgeSize: 12,
      labelTextPercent: 100,
      avatarSize: 70,
      consumeBadgeSize: 32,
      memberEmojiScale: 400,
      memberEmojiBoxScale: 70,
      showIdentityBadges: !0,
      cardSkin: "tier",
      themeTextStyles: p1,
      themeVisualSettings,
      themeCss: mi,
      customThemes: [],
    },
    fanTiers: [
      {
        id: "none",
        name: "路过",
        minLevel: 0,
        maxLevel: 1,
        accentColor: "#7c8897",
        backgroundColor: "rgba(35, 42, 55, 0.82)",
        borderColor: "rgba(148, 163, 184, 0.35)",
        textColor: "#f8fafc",
        glow: !1,
        enableEffects: !0,
        animation: "float",
      },
      {
        id: "bronze",
        name: "咕咕团",
        minLevel: 2,
        maxLevel: 8,
        accentColor: "#18a999",
        backgroundColor: "rgba(10, 63, 61, 0.82)",
        borderColor: "rgba(45, 212, 191, 0.42)",
        textColor: "#ecfeff",
        glow: !1,
        enableEffects: !0,
        animation: "float",
      },
      {
        id: "silver",
        name: "星光团",
        minLevel: 9,
        maxLevel: 15,
        accentColor: "#f59e0b",
        backgroundColor: "rgba(79, 47, 8, 0.86)",
        borderColor: "rgba(251, 191, 36, 0.55)",
        textColor: "#fff7ed",
        glow: !0,
        enableEffects: !0,
        animation: "slide",
      },
      {
        id: "gold",
        name: "闪耀舰队",
        minLevel: 16,
        maxLevel: 30,
        accentColor: "#e11d48",
        backgroundColor: "rgba(83, 19, 42, 0.88)",
        borderColor: "rgba(244, 63, 94, 0.62)",
        textColor: "#fff1f2",
        glow: !0,
        enableEffects: !0,
        animation: "flash",
      },
    ],
    specialUsers: [],
  },
  gc = "gugu-custom-css";
function xi(l) {
  let c = document.getElementById(gc);
  if (!l.trim()) {
    c == null || c.remove();
    return;
  }
  (c || ((c = document.createElement("style")), (c.id = gc), document.head.appendChild(c)),
    (c.textContent = l));
}
const Mt = 5,
  Lc = {
    chat: "普通弹幕",
    gift: "礼物",
    memberOpen: "会员开通",
    starGuardOpen: "星守护开通",
  },
  xl = {
    avatar: "头像",
    nickname: "昵称",
    badges: "用户标签",
    content: "弹幕正文",
    consumeBadge: "消费等级图",
    giftLabel: "赠送文字",
    giftIcon: "礼物图标",
    giftCount: "礼物数量",
  },
  sp = Object.keys(xl),
  lp = {
    avatar: {
      mode: "grid",
      column: 1,
      span: 2,
      row: 1,
      x: 0,
      y: 0,
      z: 3,
      hidden: !1,
    },
    nickname: {
      mode: "grid",
      column: 3,
      span: 3,
      row: 1,
      x: 0,
      y: 0,
      z: 2,
      hidden: !1,
    },
    badges: {
      mode: "grid",
      column: 6,
      span: 7,
      row: 1,
      x: 0,
      y: 0,
      z: 2,
      hidden: !1,
    },
    content: {
      mode: "grid",
      column: 3,
      span: 10,
      row: 2,
      x: 0,
      y: 0,
      z: 2,
      hidden: !1,
    },
    consumeBadge: {
      mode: "grid",
      column: 1,
      span: 2,
      row: 1,
      x: 0,
      y: 0,
      z: 5,
      hidden: !0,
    },
    giftLabel: {
      mode: "grid",
      column: 3,
      span: 2,
      row: 2,
      x: 0,
      y: 0,
      z: 2,
      hidden: !1,
    },
    giftIcon: {
      mode: "grid",
      column: 5,
      span: 2,
      row: 2,
      x: 0,
      y: 0,
      z: 2,
      hidden: !1,
    },
    giftCount: {
      mode: "grid",
      column: 7,
      span: 3,
      row: 2,
      x: 0,
      y: 0,
      z: 2,
      hidden: !1,
    },
  },
  fl = {
    chat: {
      backgroundColor: "#16242a",
      backgroundColor2: "#0d151c",
      accentColor: "#59e4d2",
      borderColor: "#59e4d2",
    },
    gift: {
      backgroundColor: "#2c2515",
      backgroundColor2: "#17130c",
      accentColor: "#f7d777",
      borderColor: "#d6b75b",
    },
    memberOpen: {
      backgroundColor: "#112a3b",
      backgroundColor2: "#0c1725",
      accentColor: "#60a5fa",
      borderColor: "#38bdf8",
    },
    starGuardOpen: {
      backgroundColor: "#302338",
      backgroundColor2: "#18111e",
      accentColor: "#f9a8d4",
      borderColor: "#f472b6",
    },
  };
function op() {
  return Object.fromEntries(sp.map((l) => [l, { ...lp[l] }]));
}
function di(l) {
  return {
    ...fl[l],
    textColor: "#f8fafc",
    nicknameColor: "#ffffff",
    textStyles: structuredClone(y1),
    borderWidth: 2,
    radius: 12,
    paddingX: 16,
    paddingY: 14,
    columnGap: 8,
    rowGap: 6,
    minHeight: 92,
    shadowColor: "#000000",
    shadowBlur: 24,
    textureAssetId: "",
    textureOpacity: 0.28,
    materialAssetId: "",
    materialOpacity: 1,
    materialOutsetX: 24,
    materialOutsetY: 16,
    materialOffsetX: 0,
    materialOffsetY: 0,
    materialHideDefaultSurface: !1,
    materialOutlineEnabled: !1,
    materialOutlineWidth: 4,
    materialOutlineColor: fl[l].borderColor,
    avatarShape: "circle",
    avatarScale: 100,
    avatarBorderColor: fl[l].accentColor,
    avatarBorderWidth: 2,
    avatarDecorationAssetId: "",
    alternateSides: !1,
    fontAssetId: "",
    enterAnimation: l === "gift" ? "springPop" : "float",
    updateAnimation: "bounce",
    exitAnimation: "fade",
    elements: op(),
  };
}
function xc(l, c = "我的主题", u = Date.now()) {
  return {
    schemaVersion: 1,
    id: l,
    name: c,
    author: "",
    description: "",
    createdAt: u,
    updatedAt: u,
    assets: [],
    styles: {
      chat: di("chat"),
      gift: di("gift"),
      memberOpen: di("memberOpen"),
      starGuardOpen: di("starGuardOpen"),
    },
    customCss: "",
  };
}
function ir(l) {
  return ip.includes(l);
}
function wl(l) {
  return l.visual.customThemes.find((c) => c.id === l.visual.cardSkin);
}
function up(l) {
  if (l.type !== "gift") return "chat";
  const c = `${l.giftName ?? ""} ${l.content ?? ""}`;
  return /会员开通|开通会员|月度会员/iu.test(c)
    ? "memberOpen"
    : /星守护开通|开通星守护/iu.test(c)
      ? "starGuardOpen"
      : "gift";
}
function Oc() {
  return new URLSearchParams(window.location.search).get("view") === "browser-overlay";
}
function sr(l, c, u = Oc()) {
  const j = l.assets.find((h) => h.id === c);
  if (!j) return "";
  const x = encodeURIComponent(l.id),
    p = encodeURIComponent(j.fileName);
  return u ? `/custom-theme/${x}/${p}` : `gugu-theme://${x}/${p}`;
}
function Rc(l, c) {
  return l.assets.some((u) => u.id === c && u.kind === "font")
    ? `GuguThemeFont-${l.id.replace(/[^a-z0-9]/giu, "")}-${c.replace(/[^a-z0-9]/giu, "")}`
    : "";
}
function cp(l, c) {
  return c
    ? l.replace(
        /theme:\/\/([^/)"']+)\/([^)"]+)/gu,
        (u, j, x) => `/theme/${encodeURIComponent(j)}/${encodeURI(x)}`,
      )
    : l;
}
function dp(l, c, u) {
  return l.replace(/asset:\/\/([a-z0-9-]+)/giu, (j, x) => sr(c, x, u) || "about:blank");
}
function wi(l, c = Oc()) {
  var x;
  if (ir(l.visual.cardSkin))
    return cp(refreshBuiltInThemeCss(l.visual.themeCss)[l.visual.cardSkin] ?? "", c);
  const u = wl(l);
  return u
    ? `${u.assets
        .filter((p) => p.kind === "font")
        .map((p) => {
          const h = Rc(u, p.id),
            z = sr(u, p.id, c);
          return `@font-face { font-family: "${h}"; src: url("${z}"); font-display: swap; }`;
        }).join(`
`)}
${dp(u.customCss, u, c)}`
    : "";
}
function vi(l) {
  return Number.isFinite(l) ? Math.min(1, Math.max(0, l)) : 1;
}
function b1(l, fallback = {}) {
  const c = l && typeof l === "object" ? l : y1;
  const u = (j) => c[j] ?? y1[j];
  const createOutlineShadow = (x) => {
    const p = Math.max(0, Math.min(12, Number(x.outlineWidth) || 0));
    return roundedTextOutline(p, x.outlineColor || "#000000");
  };
  return Object.fromEntries(
    Object.entries({
      nickname: u("nickname"),
      badges: u("badges"),
      content: u("content"),
      giftLabel: u("giftLabel"),
      giftCount: u("giftCount"),
    }).flatMap(([key, x]) => [
      [`--text-${key}-color`, x.color],
      [`--text-${key}-font-family`, x.fontFamily ?? fallback.fontFamily ?? y1[key].fontFamily],
      [`--text-${key}-font-size`, `${x.fontSize ?? fallback.fontSize ?? y1[key].fontSize}px`],
      [`--text-${key}-weight`, String(x.fontWeight)],
      [`--text-${key}-style`, x.fontStyle],
      [`--text-${key}-decoration`, x.textDecoration],
      [`--text-${key}-outline-color`, x.outlineColor],
      [`--text-${key}-outline-width`, `${x.outlineWidth}px`],
      [`--text-${key}-outline-shadow`, createOutlineShadow(x)],
    ]),
  );
}
function getThemeTextStyles(l) {
  const c = l?.themeTextStyles?.[l?.cardSkin];
  return c && typeof c === "object" ? c : l?.cardSkin === "fullscreenRandomII" ? randomIIStyles : y1;
}
function Tt(l, c) {
  const u = vi(c),
    j = l.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/iu);
  if (j) {
    const p = j[1].length === 3 ? j[1].replace(/./gu, (z) => z + z) : j[1],
      h = Number.parseInt(p, 16);
    return `rgba(${(h >> 16) & 255}, ${(h >> 8) & 255}, ${h & 255}, ${u})`;
  }
  const x = l
    .trim()
    .match(/^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)$/iu);
  if (x) {
    const p = x[4] === void 0 ? 1 : Number(x[4]);
    return `rgba(${x[1]}, ${x[2]}, ${x[3]}, ${vi(p) * u})`;
  }
  return l;
}
function $c(l, c) {
  const u = l.fanBadgeLevel ?? 0;
  return c.fanTiers.find((j) => u >= j.minLevel && u <= j.maxLevel) ?? c.fanTiers[0];
}
function fp(l, c) {
  return findSpecialUser(l, c.specialUsers);
}
function pp(l) {
  return `anim-${l}`;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const mp = (l) => l.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
  Dc = (...l) =>
    l
      .filter((c, u, j) => !!c && c.trim() !== "" && j.indexOf(c) === u)
      .join(" ")
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var hp = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const vp = C.forwardRef(
  (
    {
      color: l = "currentColor",
      size: c = 24,
      strokeWidth: u = 2,
      absoluteStrokeWidth: j,
      className: x = "",
      children: p,
      iconNode: h,
      ...z
    },
    E,
  ) =>
    C.createElement(
      "svg",
      {
        ref: E,
        ...hp,
        width: c,
        height: c,
        stroke: l,
        strokeWidth: j ? (Number(u) * 24) / Number(c) : u,
        className: Dc("lucide", x),
        ...z,
      },
      [...h.map(([F, S]) => C.createElement(F, S)), ...(Array.isArray(p) ? p : [p])],
    ),
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ve = (l, c) => {
  const u = C.forwardRef(({ className: j, ...x }, p) =>
    C.createElement(vp, {
      ref: p,
      iconNode: c,
      className: Dc(`lucide-${mp(l)}`, j),
      ...x,
    }),
  );
  return ((u.displayName = `${l}`), u);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wc = ve("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Fc = ve("Copy", [
  [
    "rect",
    {
      width: "14",
      height: "14",
      x: "8",
      y: "8",
      rx: "2",
      ry: "2",
      key: "17jyea",
    },
  ],
  [
    "path",
    {
      d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      key: "zix9uf",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ac = ve("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const yp = ve("EyeOff", [
  [
    "path",
    {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      key: "ct8e1f",
    },
  ],
  ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
  [
    "path",
    {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      key: "13bj9a",
    },
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const bp = ve("Eye", [
  [
    "path",
    {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      key: "1nclc0",
    },
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Uc = ve("Gift", [
  ["rect", { x: "3", y: "8", width: "18", height: "4", rx: "1", key: "bkv52" }],
  ["path", { d: "M12 8v13", key: "1c76mn" }],
  ["path", { d: "M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7", key: "6wjy6b" }],
  [
    "path",
    {
      d: "M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5",
      key: "1ihvrl",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const gp = ve("HeartHandshake", [
  [
    "path",
    {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
      key: "c3ymky",
    },
  ],
  [
    "path",
    {
      d: "M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66",
      key: "4oyue0",
    },
  ],
  ["path", { d: "m18 15-2-2", key: "60u0ii" }],
  ["path", { d: "m15 18-2-2", key: "6p76be" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Bc = ve("Heart", [
  [
    "path",
    {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
      key: "c3ymky",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const xp = ve("ImagePlus", [
  ["path", { d: "M16 5h6", key: "1vod17" }],
  ["path", { d: "M19 2v6", key: "4bpg5p" }],
  [
    "path",
    {
      d: "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",
      key: "1ue2ih",
    },
  ],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wp = ve("KeyRound", [
  [
    "path",
    {
      d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
      key: "1s6t7t",
    },
  ],
  ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jp = ve("Layers", [
  [
    "path",
    {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
      key: "zw3jo",
    },
  ],
  [
    "path",
    {
      d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
      key: "1wduqc",
    },
  ],
  [
    "path",
    {
      d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
      key: "kqbvx6",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const kp = ve("LogIn", [
  ["path", { d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4", key: "u53s6r" }],
  ["polyline", { points: "10 17 15 12 10 7", key: "1ail0h" }],
  ["line", { x1: "15", x2: "3", y1: "12", y2: "12", key: "v6grx8" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Hc = ve("MessageCircle", [
  ["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z", key: "vv11sd" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Sp = ve("MessageSquareHeart", [
  [
    "path",
    {
      d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
      key: "1lielz",
    },
  ],
  [
    "path",
    {
      d: "M14.8 7.5a1.84 1.84 0 0 0-2.6 0l-.2.3-.3-.3a1.84 1.84 0 1 0-2.4 2.8L12 13l2.7-2.7c.9-.9.8-2.1.1-2.8",
      key: "1blaws",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Cp = ve("MousePointer2", [
  [
    "path",
    {
      d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
      key: "edeuup",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zp = ve("Palette", [
  ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }],
  ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }],
  ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }],
  ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }],
  [
    "path",
    {
      d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",
      key: "12rzf8",
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Np = ve("Play", [["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const yi = ve("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const fi = ve("Radio", [
  ["path", { d: "M4.9 19.1C1 15.2 1 8.8 4.9 4.9", key: "1vaf9d" }],
  ["path", { d: "M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5", key: "u1ii0m" }],
  ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }],
  ["path", { d: "M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5", key: "1j5fej" }],
  ["path", { d: "M19.1 4.9C23 8.8 23 15.1 19.1 19", key: "10b0cb" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jc = ve("RefreshCw", [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const hi = ve("RotateCcw", [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Vc = ve("Save", [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476",
    },
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ep = ve("Settings2", [
  ["path", { d: "M20 7h-9", key: "3s1dr2" }],
  ["path", { d: "M14 17H5", key: "gfn3mx" }],
  ["circle", { cx: "17", cy: "17", r: "3", key: "18b49y" }],
  ["circle", { cx: "7", cy: "7", r: "3", key: "dfmy0x" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Mp = ve("Share2", [
  ["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }],
  ["circle", { cx: "6", cy: "12", r: "3", key: "w7nqdw" }],
  ["circle", { cx: "18", cy: "19", r: "3", key: "1xt0gg" }],
  ["line", { x1: "8.59", x2: "15.42", y1: "13.51", y2: "17.49", key: "47mynk" }],
  ["line", { x1: "15.41", x2: "8.59", y1: "6.51", y2: "10.49", key: "1n3mei" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Tp = ve("ShieldCheck", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y",
    },
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const kc = ve("SlidersHorizontal", [
  ["line", { x1: "21", x2: "14", y1: "4", y2: "4", key: "obuewd" }],
  ["line", { x1: "10", x2: "3", y1: "4", y2: "4", key: "1q6298" }],
  ["line", { x1: "21", x2: "12", y1: "12", y2: "12", key: "1iu8h1" }],
  ["line", { x1: "8", x2: "3", y1: "12", y2: "12", key: "ntss68" }],
  ["line", { x1: "21", x2: "16", y1: "20", y2: "20", key: "14d8ph" }],
  ["line", { x1: "12", x2: "3", y1: "20", y2: "20", key: "m0wm8r" }],
  ["line", { x1: "14", x2: "14", y1: "2", y2: "6", key: "14e1ph" }],
  ["line", { x1: "8", x2: "8", y1: "10", y2: "14", key: "1i6ji0" }],
  ["line", { x1: "16", x2: "16", y1: "18", y2: "22", key: "1lctlv" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jl = ve("Sparkles", [
  [
    "path",
    {
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      key: "4pj2yx",
    },
  ],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }],
  ["path", { d: "M4 17v2", key: "vumght" }],
  ["path", { d: "M5 18H3", key: "zchphs" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ip = ve("Square", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const bi = ve("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Pp = ve("UserPlus", [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
  ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const _p = ve("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }],
]);
function Wc({
  src: l,
  name: c,
  consumeBadgeImageUrl: u,
  consumeLevel: j,
  showConsumeBadge: x = !0,
  showAvatar: showAvatar = !0,
}) {
  const [p, h] = C.useState(!1),
    [z, E] = C.useState(!1);
  if (!showAvatar && (!x || !u || z)) return null;
  return i.jsxs("div", {
    className: `avatarWrap ${showAvatar ? "" : "consumeOnly"} ${x && u && !z ? "hasConsumeBadge" : ""}`,
    children: [
      showAvatar && (l && !p
        ? i.jsx("img", {
            className: "avatar",
            src: l,
            alt: c,
            referrerPolicy: "no-referrer",
            onError: () => h(!0),
          })
        : i.jsx("div", {
            className: "avatar avatarFallback",
            "aria-label": c,
            children: i.jsx(_p, { size: 20 }),
          })),
      x &&
        u &&
        !z &&
        i.jsx("img", {
          className: "avatarConsumeBadge",
          src: u,
          alt: j ? `消费等级 ${j}` : "消费等级",
          referrerPolicy: "no-referrer",
          onError: () => E(!0),
        }),
    ],
  });
}
function kl({ message: l, config: c }) {
  if (!c.visual.showIdentityBadges) return null;
  const visual=c.visual,design=badgeDesign(visual.identityBadges);
  if (visual.cardSkin==="fullscreenRandomII") return compactIcons(i,l,design);
  const u=$c(l,c),j=fp(l,c),settings=(l.guard||l.member)&&normalizeIdentityBadges(visual.identityBadges),
    scale=isRandomSkin(visual.cardSkin)?visual.fullscreenRandomSize/18:1;
  return i.jsxs("div", {
    className: "badges", "data-design":design,
    children: [
      (l.fanBadgeLevel ?? 0)>0 && identityTag(i,"fan",u.name,{"--id-base":u.accentColor,color:u.textColor},l.fanBadgeLevel),
      l.guard && identityTag(i,"guard",settings.guard.text,identityBadgeStyle(settings,"guard",scale)),
      l.member && identityTag(i,"member",settings.member.text,identityBadgeStyle(settings,"member",scale)),
      j &&
        i.jsx("span", {
          className: j.gradientEnabled ? "badge specialUserGradient" : "badge",
          style: j.gradientEnabled
            ? {
                backgroundImage: "linear-gradient(90deg,#ff5f6d,#ffc371,#48dbfb,#a55eea,#ff5f6d)",
                backgroundSize: "300% 100%",
                color: "#fff",
              }
            : { backgroundColor: j.color },
          children: j.label,
        }),
    ],
  });
}
const Lp = {
    "obj/tos-cn-i-tsj2vxp0zn/27a1d35dea9748ac8c14f6c2c9829965":
      "douyin-basic/001-de0f91c5e28e.webp",
    "obj/tos-cn-i-tsj2vxp0zn/88ebe7b3f2e24729aa4de3ff33ae5731":
      "douyin-basic/002-bd48783f596a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0fac43466165409a805b3b6e3547ccef":
      "douyin-basic/003-9a5a1e5d4059.webp",
    "obj/tos-cn-i-tsj2vxp0zn/accde8fa9fe04c5e8fa3f25d1ddb5584":
      "douyin-basic/004-bb9bb23a4f4e.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2d8dc1e2bb8a417cab4130df2d10e478":
      "douyin-basic/005-18348448424b.webp",
    "obj/tos-cn-i-tsj2vxp0zn/357ac72b9b6449f7bd3005ff66678822":
      "douyin-basic/006-e53f19a3e7fb.webp",
    "obj/tos-cn-i-tsj2vxp0zn/54a0f69dc150401a85ba8c20c1a05db1":
      "douyin-basic/007-d79b354c1a6a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/156352b6879b4b5f96fd80434ff72c8e":
      "douyin-basic/008-18e23f3457ef.webp",
    "obj/tos-cn-i-tsj2vxp0zn/17bc9c4501784279b8e7d886832b0f28":
      "douyin-basic/009-cf50c87f5454.webp",
    "obj/tos-cn-i-tsj2vxp0zn/96744c9a302345d1b14d7e0a9951c7b9":
      "douyin-basic/010-aff8dbf6de52.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d05cee2608fe4f998fef3f90de9466df":
      "douyin-basic/011-307c523f9a79.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a921fa28653043c1bbf162abe017c99a":
      "douyin-basic/012-9fa3ab910e48.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d99bd102d422484188b98e8889c0c330":
      "douyin-basic/013-11be2dbb2401.webp",
    "obj/tos-cn-i-tsj2vxp0zn/87c2ae45679c4cc4a35bd7182fd76935":
      "douyin-basic/014-a93f681fba21.webp",
    "obj/tos-cn-i-tsj2vxp0zn/427b632213784532a4076c3b0ab269fb":
      "douyin-basic/015-7ec40b4d089a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/75b4e7e2405447959578f54d87811e35":
      "douyin-basic/016-193531cdb588.webp",
    "obj/tos-cn-i-tsj2vxp0zn/1a09f79a0e7e433eb2bc143c9f026d65":
      "douyin-basic/017-c22605cef9e3.webp",
    "obj/tos-cn-i-tsj2vxp0zn/15d1258bec8e4c9ea9687f1134bd5f65":
      "douyin-basic/018-810305e9015e.webp",
    "obj/tos-cn-i-tsj2vxp0zn/fabab8b14ec64f669283287a4b7041cb":
      "douyin-basic/019-5b8491c7e97f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/299f50b8f96640d5b349cc6cb4a76030":
      "douyin-basic/020-2ac587dc94a7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/683fcd46faf148af99c90e36ccc4c013":
      "douyin-basic/021-d3cc04aace80.webp",
    "obj/tos-cn-i-tsj2vxp0zn/160eca1320584e2e87122e7d7ba72a53":
      "douyin-basic/022-ebfe77e32469.webp",
    "obj/tos-cn-i-tsj2vxp0zn/4268c0b885ec4eae8e95dab8635ca215":
      "douyin-basic/023-21cf0d26622d.webp",
    "obj/tos-cn-i-tsj2vxp0zn/007064f99b694041a1890e52ff8c5768":
      "douyin-basic/024-e8ef095b5eaa.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ed5fb68598cf4741b3e7f2affd825650":
      "douyin-basic/025-54932c83d32c.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a0a1e35991334532b142572d93f38ac5":
      "douyin-basic/026-009fcc80cc17.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c0cf6b7d6a144b68b6045fd92bfe9fe2":
      "douyin-basic/027-95b409dfe730.webp",
    "obj/tos-cn-i-tsj2vxp0zn/36cf73734e9c49d48b3e9a5bbe2affaf":
      "douyin-basic/028-9c04885964bd.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2cffc18234074d20acb0c6334c76f04a":
      "douyin-basic/029-5354146865a2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/3f67722d0c694372b7023deda01bd91c":
      "douyin-basic/030-f72d1d01ac63.webp",
    "obj/tos-cn-i-tsj2vxp0zn/dbd68a1183b344648759f5971cbc6238":
      "douyin-basic/031-fca5968a75d0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/3c34da0d65db47c6933e6b66cc17e5aa":
      "douyin-basic/032-65cd30ad7227.webp",
    "obj/tos-cn-i-tsj2vxp0zn/49b00fcf022d4c36ba86bb19c7358ec6": "douyin-basic/033-984a28840b7d.png",
    "obj/tos-cn-i-tsj2vxp0zn/6ffc70d8850b4e5eb6c7a5aa9e7b1782":
      "douyin-basic/034-e20255c18f2a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/67f5a31e2895499dbfff97ff81efb0f8":
      "douyin-basic/035-c1b7bb06c192.webp",
    "obj/tos-cn-i-tsj2vxp0zn/1da1cd2598ba48a78cf07dc7eea09338":
      "douyin-basic/036-e3fdcc811f9e.webp",
    "obj/tos-cn-i-tsj2vxp0zn/3bb9834bd95d4a5ba305ca2d788bd62e":
      "douyin-basic/037-d99809676263.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c380b32e707b43a2967ee7b492771c0f":
      "douyin-basic/038-55eafacbcf7f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e4fb11ce2e2b432483ef58e058be6e0d":
      "douyin-basic/039-a0e3221e43e4.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ff736698b03446d19ae05cbd6cc45256":
      "douyin-basic/040-c2ec57e96132.webp",
    "obj/tos-cn-i-tsj2vxp0zn/7f50f1d4d0c74571b1a60eba9b41a4d7":
      "douyin-basic/041-a33473f43c97.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c3dee11223784da3a2ed524d94bb2ce8":
      "douyin-basic/042-71595cb36084.webp",
    "obj/tos-cn-i-tsj2vxp0zn/801127f060844405b0f5e00bd01cb8ba":
      "douyin-basic/043-537a125d81fc.webp",
    "obj/tos-cn-i-tsj2vxp0zn/f00c1c8054ff41768994256236d305b1":
      "douyin-basic/044-3425568cb45d.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d00f39c3d5d54144a395ad4d7f8d4489":
      "douyin-basic/045-453e6a85c583.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ce993ad237174993a2ed8de550a63772":
      "douyin-basic/046-05bf65e757d6.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ca113e21412d4609ae38032b3befddb9":
      "douyin-basic/047-cad6c903cea3.webp",
    "obj/tos-cn-i-tsj2vxp0zn/72211d3eadb64791a967f43ab340a55a":
      "douyin-basic/048-6dc71ec4c771.webp",
    "obj/tos-cn-i-tsj2vxp0zn/11a083f1a213461f859370ccbce074df":
      "douyin-basic/049-6637950b7313.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d32f14b5edfd4489a4ea736a8ad39741":
      "douyin-basic/050-d4b8fa449bba.webp",
    "obj/tos-cn-i-tsj2vxp0zn/27059cc0891649a8b2b0860b5b08f540":
      "douyin-basic/051-025386bec5e7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/632214f7625a41ec8b558961929153f8":
      "douyin-basic/052-d5fa5e9e9074.webp",
    "obj/tos-cn-i-tsj2vxp0zn/8ef4e9f6ef36449dab4c5ecde36f7d6b":
      "douyin-basic/053-d82b573f2237.webp",
    "obj/tos-cn-i-tsj2vxp0zn/7181d20e807f4c5787f484531d1d8468":
      "douyin-basic/054-b5da740234e2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2af8cb49d2854197b7dd9b87f9dd106b":
      "douyin-basic/055-d8e22fd3a8f8.webp",
    "obj/tos-cn-i-tsj2vxp0zn/aa5c7f4a1d0c430a94934287cacd3c17":
      "douyin-basic/056-22cdf6e3622b.webp",
    "obj/tos-cn-i-tsj2vxp0zn/23cdce75a6d64bd8bb7ff87037db1be0":
      "douyin-basic/057-c111c77e96fc.webp",
    "obj/tos-cn-i-tsj2vxp0zn/9ea78ef420fa4bf1b7e544a01e75b830":
      "douyin-basic/058-4f0290d6fae1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/7fb67c323a0d410ea5573d4825e347eb":
      "douyin-basic/059-aed17396719a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/8f19f0db21324c7f9ce7b2dca984a309":
      "douyin-basic/060-8c914c6975c4.webp",
    "obj/tos-cn-i-tsj2vxp0zn/b94090121f3e4549a3bee84e00515ed0":
      "douyin-basic/061-967ddb4aaf01.webp",
    "obj/tos-cn-i-tsj2vxp0zn/817c931baafa4d06a120a8d67973b6f0":
      "douyin-basic/062-78258849afee.webp",
    "obj/tos-cn-i-tsj2vxp0zn/88746458dcbd47b1aa801e3823e6c9a2":
      "douyin-basic/063-19ca80efbe52.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c3e345069adf42f58036c349ecc20a00":
      "douyin-basic/064-637fc02e254c.webp",
    "obj/tos-cn-i-tsj2vxp0zn/331299e25af844a38800ec75d8dd0a16":
      "douyin-basic/065-6446a2c93fff.webp",
    "obj/tos-cn-i-tsj2vxp0zn/1369a30daa7d45d6b3fa5ab241938fd2":
      "douyin-basic/066-deb8f103c585.webp",
    "obj/tos-cn-i-tsj2vxp0zn/7c02d77ba7b44cfda223941529ccb2e6":
      "douyin-basic/067-f8e8ee7e0136.webp",
    "obj/tos-cn-i-tsj2vxp0zn/784ef77ac9de4e4990a607166856cd38":
      "douyin-basic/068-5a5053283c1d.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e4f0c86449754bab8ae2cefe6317ceee":
      "douyin-basic/069-810013843300.webp",
    "obj/tos-cn-i-tsj2vxp0zn/6ac6247beb3a41d9b9e0e982e0225506":
      "douyin-basic/070-ec07a41d7749.webp",
    "obj/tos-cn-i-tsj2vxp0zn/b1b52b6e940a4ef8907819eb8e871c21":
      "douyin-basic/071-24e685520070.webp",
    "obj/tos-cn-i-tsj2vxp0zn/fceeae50c04b4343b44055ba9f9bb1a3":
      "douyin-basic/072-e8545556361a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/eab59a94674f40358b412586f148aac6":
      "douyin-basic/073-0f98a3fb2f18.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e7ffd9db28e3455195872ebf666d2c66":
      "douyin-basic/074-472fba8723f1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/20dbe8334dd64d028f943abc2ccde4d9":
      "douyin-basic/075-3634198a6dd0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/9a45bb9c0b8a4963b858846b079cfe2f":
      "douyin-basic/076-474105757f28.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c12d025f50a047c2b064ce5f1a196f94":
      "douyin-basic/077-4fd0a9468bda.webp",
    "obj/tos-cn-i-tsj2vxp0zn/62266cefe5fe4422aceaeaeed9072b3b":
      "douyin-basic/078-2f7a61c94109.webp",
    "obj/tos-cn-i-tsj2vxp0zn/79df79563eaf424e9eb7a26558236ff7":
      "douyin-basic/079-1c4dd3b46d44.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0e40da06368145848f7585edc937f34e":
      "douyin-basic/080-af6f715ecd70.webp",
    "obj/tos-cn-i-tsj2vxp0zn/cb46843009fe47808953af2c9ab2fb9a":
      "douyin-basic/081-ce4bc5ab60f0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/95d5d919b99c43f29d2fbc660ec873f0":
      "douyin-basic/082-d98bbe3e5754.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2f7509f2cbe248889f279d19ea3fd649":
      "douyin-basic/083-67e7949a1da4.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5c13cbb44f334122a9cd7cf4bcc6598e":
      "douyin-basic/084-fa44320c9a64.webp",
    "obj/tos-cn-i-tsj2vxp0zn/6dcb7560c1c84d45b4abe2cb37ae7afb":
      "douyin-basic/085-6a0de77735b2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/cae63f89c3eb478f8d1cca893b1b1a0c":
      "douyin-basic/086-f22edc8b175f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/1d921b6eff48473f872fa7d278d26926":
      "douyin-basic/087-a156735a0c10.webp",
    "obj/tos-cn-i-tsj2vxp0zn/82bed7a3182b4c6db21ca39417359fa1":
      "douyin-basic/088-bcecaeedc0c2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/de99b54c6be24f73a5aaef8366a55e99":
      "douyin-basic/089-218d93236264.webp",
    "obj/tos-cn-i-tsj2vxp0zn/19f6a9449e714d85bb393794daaf6d58":
      "douyin-basic/090-2b9930b52ca9.webp",
    "obj/tos-cn-i-tsj2vxp0zn/b7b842ba92e14fb8a8f328f25db91276":
      "douyin-basic/091-0bda98136728.webp",
    "obj/tos-cn-i-tsj2vxp0zn/626f19e473d94e95b21b67f098599281":
      "douyin-basic/092-a108dc87a659.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e8c40bd4201e4afda065c55688971a2f":
      "douyin-basic/093-be5fa13a14e7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0b0adfdffaea4c62a73302ae44d67a66":
      "douyin-basic/094-22c49afca71f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/9c1325e3650a4a4d96d8e299406d9d68":
      "douyin-basic/095-29fc1625fcd0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e577535321324e68a0cc8fcff1a2f421":
      "douyin-basic/096-b8761020f10b.webp",
    "obj/tos-cn-i-tsj2vxp0zn/98c368cc39b74b94bf7923b6d9c479b9":
      "douyin-basic/097-97303b9f2abc.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a9d1ba597042412f9275369807147bee":
      "douyin-basic/098-a9e097b7b156.webp",
    "obj/tos-cn-i-tsj2vxp0zn/4296ea156ee6479e9ad5c1381ec73cca":
      "douyin-basic/099-11f4f2e4a226.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ba1d020f28a749e388fb1d15e52ac4ae":
      "douyin-basic/100-39ab3a729c09.webp",
    "obj/tos-cn-i-tsj2vxp0zn/3cf77301823a4e969cc4c0a04d245f3d":
      "douyin-basic/101-3201e2b0c2c9.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2ddc8ae48fae4a4fb3767f666bb79d95":
      "douyin-basic/102-7b48f0f3aee7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/62baecf5a0084194ac383d3d199ab597":
      "douyin-basic/103-83f46271731c.webp",
    "obj/tos-cn-i-tsj2vxp0zn/b96c76ac689f44d09537583ca2357672":
      "douyin-basic/104-21606820f265.webp",
    "obj/tos-cn-i-tsj2vxp0zn/30f0c01ef9d24144a8ae05351485fe18":
      "douyin-basic/105-4e81fcabb224.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d336f83b827b407d872bc48861a44c70":
      "douyin-basic/106-047801105f3e.webp",
    "obj/tos-cn-i-tsj2vxp0zn/764a5db2a67242c189f5fdabb1c75648":
      "douyin-basic/107-19a017a180c3.webp",
    "obj/tos-cn-i-tsj2vxp0zn/10790e118cbc4d13b48cdc19c1eecb96":
      "douyin-basic/108-29490ba629a9.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d143738426054c9f88657ee97b779643":
      "douyin-basic/109-c9a91aeb2e1d.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0f7be11419c44d1ab158bbafa666101c":
      "douyin-basic/110-07aec5b6742b.webp",
    "obj/tos-cn-i-tsj2vxp0zn/15efff0277f74e5b9e2b12c984eac159":
      "douyin-basic/111-694cb0b39559.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e8d099b1dc5b41b0b8535b47747a94f4":
      "douyin-basic/112-079272d22cb7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0b815bcdb647471b9281e3105d8d6c8e":
      "douyin-basic/113-2c8b3575f39f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/dd44ccdacbe6444a9515bdca3fb56d5f":
      "douyin-basic/114-873c8ddece07.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c0157bfb1fc548d097933c039d6952ae":
      "douyin-basic/115-c3a74bf8b5b9.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e718e4d7913c4bcf9c49560ff96386e9":
      "douyin-basic/116-79bfbb3be870.webp",
    "obj/tos-cn-i-tsj2vxp0zn/8067eb30b0d74ad29c15a8c5c7b11230":
      "douyin-basic/117-c8a0cb732a4a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/fb3fb08ab5204f2a83086d782944882d":
      "douyin-basic/118-20113201b4a7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0878b09fe3fa4d4a8f47c63748cf7762":
      "douyin-basic/119-04b419cb49eb.webp",
    "obj/tos-cn-i-tsj2vxp0zn/53246f7d51fa42e5b48b99c8074ca607":
      "douyin-basic/120-92009ae78603.webp",
    "obj/tos-cn-i-tsj2vxp0zn/af4e2e63b51f4d66a060ff0a42d0098b":
      "douyin-basic/121-e96fa613db66.webp",
    "obj/tos-cn-i-tsj2vxp0zn/fd2f5745edbd4dadb6014096965d1c6c":
      "douyin-basic/122-7e1657570c34.webp",
    "obj/tos-cn-i-tsj2vxp0zn/4cd5a1e2c43341a9b4ac95ace6ed913e":
      "douyin-basic/123-0e1841059fc1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/697dc91cd453495d988628058582fed3":
      "douyin-basic/124-26ee7ba88190.webp",
    "obj/tos-cn-i-tsj2vxp0zn/63a00ad586eb4f9e81369a7e693b778b":
      "douyin-basic/125-aa4e351730de.webp",
    "obj/tos-cn-i-tsj2vxp0zn/628bc8956092489399730d0c8178de5b":
      "douyin-basic/126-8196c008f8d8.webp",
    "obj/tos-cn-i-tsj2vxp0zn/989818a338bd4d718f0afc47f7c76a4c":
      "douyin-basic/127-a943a22ff0a8.webp",
    "obj/tos-cn-i-tsj2vxp0zn/44802ec1a8bd4ff2aac38cfcf97201cb":
      "douyin-basic/128-6259594129cd.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2e2059714acb489483735cbe63ff7dbc":
      "douyin-basic/129-eeefc029e9aa.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d23e058bab744349ac636c45e9a3687f":
      "douyin-basic/130-e0da1215f1a1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/38b34096e69c41119b8d50cfd3a66882":
      "douyin-basic/131-57174ddfe9a0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/3b99deef770044d79182c18a854f4f27":
      "douyin-basic/132-bb1c53997972.webp",
    "obj/tos-cn-i-tsj2vxp0zn/daf0e01ed3404b8e88898f690533bb76":
      "douyin-basic/133-333793044e7f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d7c541c323de4272acf862f77bb8b8a2":
      "douyin-basic/134-8326a4441bc8.webp",
    "obj/tos-cn-i-tsj2vxp0zn/9b931359a63a42f693fdabe5934e95a9":
      "douyin-basic/135-b338bd011ad5.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a854fc87af894fddb1e36f97867c8169":
      "douyin-basic/136-69bb6c5f15e2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/93ffc02b07174d15a0d602b7a4cbb87f":
      "douyin-basic/137-6fb0c17e75c6.webp",
    "obj/tos-cn-i-tsj2vxp0zn/25625ce0678448fc9c556bd1ebcf638c":
      "douyin-basic/138-a70197eb0652.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ea89e25c77dd423d8403d20740f23bb7":
      "douyin-basic/139-22ebb6ab5551.webp",
    "obj/tos-cn-i-tsj2vxp0zn/b4845baf417a404488e955464208cc3c":
      "douyin-basic/140-b26c7f439fe5.webp",
    "obj/tos-cn-i-tsj2vxp0zn/db393c6b9bba40f3b37d4e079d1cbf1e":
      "douyin-basic/141-47f07c7d8f67.webp",
    "obj/tos-cn-i-tsj2vxp0zn/f971f6f859b24829a15196c5a0738df1":
      "douyin-basic/142-923e98a185d0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0f2d07ea48a94bf0a57818056392bb42":
      "douyin-basic/143-1ab802cc4b16.webp",
    "obj/tos-cn-i-tsj2vxp0zn/af75834bf58e44c88b1825f85d50b7da":
      "douyin-basic/144-44ca2da9f81f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/561341b97e7844148b6f040241357122":
      "douyin-basic/145-cbbc4ad03d2c.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e72ce46a6ab640b38c7686f4b77fb7e4":
      "douyin-basic/146-a03e524f8e86.webp",
    "obj/tos-cn-i-tsj2vxp0zn/67b9bcd2e1d64888bf57fa433e5b4717":
      "douyin-basic/147-dd8bc5dc8737.webp",
    "obj/tos-cn-i-tsj2vxp0zn/66e8109018b64af1b87ce68ff2bfc18e":
      "douyin-basic/148-efddd61bab4d.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ec3d99650c114cb49f22cda9ce06d25f":
      "douyin-basic/149-818c0599e3b7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/8e7e1b35d32b4623a0240552dc784b0f":
      "douyin-basic/150-e9f3a4b3332a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/8d72402dd91a4a3a8cf4591b266ddb14":
      "douyin-basic/151-de98656edf75.webp",
    "obj/tos-cn-i-tsj2vxp0zn/41a493d326e7475fb8f1ef0c614dbf25":
      "douyin-basic/152-9102ac06a3f1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2bba2a8b361e467288d796c1581fec60":
      "douyin-basic/153-e53eb1b86da8.webp",
    "obj/tos-cn-i-tsj2vxp0zn/28dd2b330ea74d4cac2388f617177fe1":
      "douyin-basic/154-c0451d36c75c.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d3f83268e073468fbe8759638beb42ef":
      "douyin-basic/155-f3c2c553bdb2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/cf670dd2a4c2487181ee834aa0b048fa":
      "douyin-basic/156-59f4b8a20432.webp",
    "obj/tos-cn-i-tsj2vxp0zn/4550a48b841144d7b37fff3d02ec8a25":
      "douyin-basic/157-8945f85927fd.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5c6a7e331b7441ecb615e0adab43935a":
      "douyin-basic/158-9d2410a3cf10.webp",
    "obj/tos-cn-i-tsj2vxp0zn/6db49f314c1d4754a8205c3231edd396":
      "douyin-basic/159-a5586fde891f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5bede8c4134b4be798c924faee784650":
      "douyin-basic/160-a9b2b23244e3.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5028f8d3638a488b987008c384745afc":
      "douyin-basic/161-00ae10e1e250.webp",
    "obj/tos-cn-i-tsj2vxp0zn/85abaf2fa4b940879a7b3bfdb45c3299":
      "douyin-basic/162-1d47ea3889e5.webp",
    "obj/tos-cn-i-tsj2vxp0zn/11aadc9ed7b643279c38f94e8ed347c0":
      "douyin-basic/163-1707b5b57ee7.webp",
    "obj/tos-cn-i-tsj2vxp0zn/bed344e70c214bf281db6a7944ef909a":
      "douyin-basic/164-ad906e39a27e.webp",
    "obj/tos-cn-i-tsj2vxp0zn/b1b3824e7b6c482b8d52b1c3b5577849":
      "douyin-basic/165-fb882eb8f355.webp",
    "obj/tos-cn-i-tsj2vxp0zn/371bb866809f454597ef538f604bd25a":
      "douyin-basic/166-7f25ed9458cc.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c93a47ad594b4be3a8c288aff0d7543b":
      "douyin-basic/167-c1714e31275c.webp",
    "obj/tos-cn-i-tsj2vxp0zn/6dd1d010b5fd4f5197c1ecad3ce6796b":
      "douyin-basic/168-29c4449b986f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/d7d09280091445aabfd912bcca4d9a89":
      "douyin-basic/169-d258b3b1f5b5.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a8ae1c4c2e0f467dbff1ba0964e0175d":
      "douyin-basic/170-ae223d4cb342.webp",
    "obj/tos-cn-i-tsj2vxp0zn/dcbcf5d7ca07490a950a37ff66a5be74":
      "douyin-basic/171-2decbadca6eb.webp",
    "obj/tos-cn-i-tsj2vxp0zn/1153a12fbb514977b3a5349d3dcc509b":
      "douyin-basic/172-6932a417a9d0.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e8e086e0f6544f9b87117abebd96e840":
      "douyin-basic/173-fd980c3e3ebc.webp",
    "obj/tos-cn-i-tsj2vxp0zn/8cefd1b8c16b412298657b6e1d81f8ab":
      "douyin-basic/174-eea981cfb3cc.webp",
    "obj/tos-cn-i-tsj2vxp0zn/496076e82fd74be793ab16d2940e8f8c":
      "douyin-basic/175-45572142b1d5.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ffc25006163e4ecfa70968744d1be61e":
      "douyin-basic/176-09cb43c95f4a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/9309aa3f9bed475b88538346f56fc6e6":
      "douyin-basic/177-c9d860826489.webp",
    "obj/tos-cn-i-tsj2vxp0zn/cddffb522b2d421d81eb9da0f7f3cbb1":
      "douyin-basic/178-a2286b13dda5.webp",
    "obj/tos-cn-i-tsj2vxp0zn/f1e1a02468b7420c841733c780ec2576":
      "douyin-basic/179-8e94d7dd6f86.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5387fc1361634b579946fbac7c4ea5f4":
      "douyin-basic/180-6debbe248f08.webp",
    "obj/tos-cn-i-tsj2vxp0zn/3e78d79aa4964404bb78b445f34c78fd":
      "douyin-basic/181-31ce429e6ede.webp",
    "obj/tos-cn-i-tsj2vxp0zn/eae0730620d644bdbb91985bd9cfff4e":
      "douyin-basic/182-dce792d43398.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ee4f3e944a62429e8e963bd187d00536":
      "douyin-basic/183-d812f6c7b113.webp",
    "obj/tos-cn-i-tsj2vxp0zn/40724dd5538c474693ec54d34a14c613":
      "douyin-basic/184-bb7f34dc9a61.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a309a1e9a10049d88b1c9848f5f7b287":
      "douyin-basic/185-f5fdda7539ca.webp",
    "obj/tos-cn-i-tsj2vxp0zn/39ca333313da4187bd5651a5404aed26":
      "douyin-basic/186-3060adb5b114.webp",
    "obj/tos-cn-i-tsj2vxp0zn/1391aac43d004af986f2202f43253f94":
      "douyin-basic/187-667b999c8174.webp",
    "obj/tos-cn-i-tsj2vxp0zn/966210d6153146e8b58686aa1cc763ca":
      "douyin-basic/188-c71b75ead2f1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5c9e5b67fc524f14b4ae49b5977afd9d":
      "douyin-basic/189-50437b5a5407.webp",
    "obj/tos-cn-i-tsj2vxp0zn/cfa03e7f7b534eb2a9bc16fec54ed23f":
      "douyin-basic/190-9df958a242d4.webp",
    "obj/tos-cn-i-tsj2vxp0zn/21d2a8bbe630496d88c03fa9179b17cb":
      "douyin-basic/191-da1b274cac18.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ac2d04da5bf54c8bb12628510d8718ba":
      "douyin-basic/192-cc88b4406200.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e6121879b6de4bd08d35a312574f6563":
      "douyin-basic/193-3c0ac9da549a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5f3bb76347cd49e4935300b507353f68":
      "douyin-basic/194-c0a59805cc11.webp",
    "obj/tos-cn-i-tsj2vxp0zn/31a1efcf7c97414fae43d1d08058b0ee":
      "douyin-basic/195-7474dae7d374.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a948fa11ae344a1d91276235ab6bf70b":
      "douyin-basic/196-e18bfd7bcfae.webp",
    "obj/tos-cn-i-tsj2vxp0zn/5144febc02ad42c082b83980d9159e13":
      "douyin-basic/197-f18616cad19f.webp",
    "obj/tos-cn-i-tsj2vxp0zn/9d3184f19a0042f2886922fd6d1b6823":
      "douyin-basic/198-ae9398d2bc61.webp",
    "obj/tos-cn-i-tsj2vxp0zn/0855a7b63f1f437db4eaa3519d5dd4d5":
      "douyin-basic/199-fef8732ff79a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/71d0ea5435d443519eafc2d72eee07c7":
      "douyin-basic/200-19121b2a7e5b.webp",
    "obj/tos-cn-i-tsj2vxp0zn/2eb779c7734345979bd3f866989a167f":
      "douyin-basic/201-c8f5a4d63615.webp",
    "obj/tos-cn-i-tsj2vxp0zn/e679017985b54d19b23668fc3437a1a1":
      "douyin-basic/202-f10cf617ca55.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c5dd439d89754e4aa6c553a244aacc4b":
      "douyin-basic/203-3b46b82dcf84.webp",
    "obj/tos-cn-i-tsj2vxp0zn/cce110c8f9f74a898a21ab413fb6cc63":
      "douyin-basic/204-c1dd570cbad2.webp",
    "obj/tos-cn-i-tsj2vxp0zn/f99e62388e6c4553974f1fe44f602456":
      "douyin-basic/205-07c72501919a.webp",
    "obj/tos-cn-i-tsj2vxp0zn/237a828fd0964b2b9510c15de33383ad":
      "douyin-basic/206-514e73102332.webp",
    "obj/tos-cn-i-tsj2vxp0zn/6c0ebb50021a4b9e84cb5908be4eb5ef":
      "douyin-basic/207-3733101438d1.webp",
    "obj/tos-cn-i-tsj2vxp0zn/a7a43e8805fc425990fed26d8be5b7b6":
      "douyin-basic/208-9ceab425bd03.webp",
    "obj/tos-cn-i-tsj2vxp0zn/f88e3e8d639b438aaa084549086fbb46":
      "douyin-basic/209-313f7591a586.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c6db9180292c47779624a865d80f67e7":
      "douyin-basic/210-1ef924d61c02.webp",
    "obj/tos-cn-i-tsj2vxp0zn/f8eb6c5b5d6640cc82de8ecd4acd33d0":
      "douyin-basic/211-3499fee9dd9b.webp",
    "obj/tos-cn-i-tsj2vxp0zn/ce5e59e1376d440b98bb738c90e1a6e1":
      "douyin-basic/212-64eee1b2c599.webp",
    "obj/tos-cn-i-tsj2vxp0zn/38fd079e306a40e4953bdf4a5d8a16db":
      "douyin-basic/213-830465263818.webp",
    "obj/tos-cn-i-tsj2vxp0zn/c0e6de9ee9d646d0a0d01831f3870787":
      "douyin-basic/214-4026214e607a.webp",
  },
  Op = {
    微笑: "douyin-basic/007-d79b354c1a6a.webp",
    色: "douyin-basic/001-de0f91c5e28e.webp",
    发呆: "douyin-basic/002-bd48783f596a.webp",
    酷拽: "douyin-basic/003-9a5a1e5d4059.webp",
    抠鼻: "douyin-basic/004-bb9bb23a4f4e.webp",
    流泪: "douyin-basic/005-18348448424b.webp",
    捂脸: "douyin-basic/006-e53f19a3e7fb.webp",
    发怒: "douyin-basic/008-18e23f3457ef.webp",
    呲牙: "douyin-basic/009-cf50c87f5454.webp",
    尬笑: "douyin-basic/010-aff8dbf6de52.webp",
    害羞: "douyin-basic/011-307c523f9a79.webp",
    调皮: "douyin-basic/012-9fa3ab910e48.webp",
    舔屏: "douyin-basic/013-11be2dbb2401.webp",
    看: "douyin-basic/014-a93f681fba21.webp",
    爱心: "douyin-basic/015-7ec40b4d089a.webp",
    比心: "douyin-basic/016-193531cdb588.webp",
    赞: "douyin-basic/017-c22605cef9e3.webp",
    鼓掌: "douyin-basic/018-810305e9015e.webp",
    感谢: "douyin-basic/019-5b8491c7e97f.webp",
    抱抱你: "douyin-basic/020-2ac587dc94a7.webp",
    玫瑰: "douyin-basic/021-d3cc04aace80.webp",
    尴尬流汗: "douyin-basic/022-ebfe77e32469.webp",
    戳手手: "douyin-basic/023-21cf0d26622d.webp",
    星星眼: "douyin-basic/024-e8ef095b5eaa.webp",
    杀马特: "douyin-basic/025-54932c83d32c.webp",
    黄脸干杯: "douyin-basic/026-009fcc80cc17.webp",
    抱紧自己: "douyin-basic/027-95b409dfe730.webp",
    拜拜: "douyin-basic/028-9c04885964bd.webp",
    热化了: "douyin-basic/029-5354146865a2.webp",
    黄脸祈祷: "douyin-basic/030-f72d1d01ac63.webp",
    懵: "douyin-basic/031-fca5968a75d0.webp",
    举手: "douyin-basic/032-65cd30ad7227.webp",
    加功德: "douyin-basic/033-984a28840b7d.png",
    摊手: "douyin-basic/034-e20255c18f2a.webp",
    无语流汗: "douyin-basic/035-c1b7bb06c192.webp",
    续火花吧: "douyin-basic/036-e3fdcc811f9e.webp",
    点火: "douyin-basic/037-d99809676263.webp",
    哭哭: "douyin-basic/038-55eafacbcf7f.webp",
    吐舌小狗: "douyin-basic/039-a0e3221e43e4.webp",
    送花: "douyin-basic/040-c2ec57e96132.webp",
    爱心手: "douyin-basic/041-a33473f43c97.webp",
    贴贴: "douyin-basic/042-71595cb36084.webp",
    灵机一动: "douyin-basic/043-537a125d81fc.webp",
    耶: "douyin-basic/044-3425568cb45d.webp",
    打脸: "douyin-basic/045-453e6a85c583.webp",
    大笑: "douyin-basic/046-05bf65e757d6.webp",
    机智: "douyin-basic/047-cad6c903cea3.webp",
    送心: "douyin-basic/048-6dc71ec4c771.webp",
    666: "douyin-basic/049-6637950b7313.webp",
    闭嘴: "douyin-basic/050-d4b8fa449bba.webp",
    来看我: "douyin-basic/051-025386bec5e7.webp",
    一起加油: "douyin-basic/052-d5fa5e9e9074.webp",
    哈欠: "douyin-basic/053-d82b573f2237.webp",
    震惊: "douyin-basic/054-b5da740234e2.webp",
    晕: "douyin-basic/055-d8e22fd3a8f8.webp",
    衰: "douyin-basic/056-22cdf6e3622b.webp",
    困: "douyin-basic/057-c111c77e96fc.webp",
    疑问: "douyin-basic/058-4f0290d6fae1.webp",
    泣不成声: "douyin-basic/059-aed17396719a.webp",
    小鼓掌: "douyin-basic/060-8c914c6975c4.webp",
    大金牙: "douyin-basic/061-967ddb4aaf01.webp",
    偷笑: "douyin-basic/062-78258849afee.webp",
    石化: "douyin-basic/063-19ca80efbe52.webp",
    思考: "douyin-basic/064-637fc02e254c.webp",
    吐血: "douyin-basic/065-6446a2c93fff.webp",
    可怜: "douyin-basic/066-deb8f103c585.webp",
    嘘: "douyin-basic/067-f8e8ee7e0136.webp",
    撇嘴: "douyin-basic/068-5a5053283c1d.webp",
    笑哭: "douyin-basic/069-810013843300.webp",
    奸笑: "douyin-basic/070-ec07a41d7749.webp",
    得意: "douyin-basic/071-24e685520070.webp",
    憨笑: "douyin-basic/072-e8545556361a.webp",
    坏笑: "douyin-basic/073-0f98a3fb2f18.webp",
    抓狂: "douyin-basic/074-472fba8723f1.webp",
    泪奔: "douyin-basic/075-3634198a6dd0.webp",
    钱: "douyin-basic/076-474105757f28.webp",
    恐惧: "douyin-basic/077-4fd0a9468bda.webp",
    愉快: "douyin-basic/078-2f7a61c94109.webp",
    快哭了: "douyin-basic/079-1c4dd3b46d44.webp",
    翻白眼: "douyin-basic/080-af6f715ecd70.webp",
    互粉: "douyin-basic/081-ce4bc5ab60f0.webp",
    我想静静: "douyin-basic/082-d98bbe3e5754.webp",
    委屈: "douyin-basic/083-67e7949a1da4.webp",
    鄙视: "douyin-basic/084-fa44320c9a64.webp",
    飞吻: "douyin-basic/085-6a0de77735b2.webp",
    再见: "douyin-basic/086-f22edc8b175f.webp",
    紫薇别走: "douyin-basic/087-a156735a0c10.webp",
    听歌: "douyin-basic/088-bcecaeedc0c2.webp",
    求抱抱: "douyin-basic/089-218d93236264.webp",
    绝望的凝视: "douyin-basic/090-2b9930b52ca9.webp",
    不失礼貌的微笑: "douyin-basic/091-0bda98136728.webp",
    不看: "douyin-basic/092-a108dc87a659.webp",
    裂开: "douyin-basic/093-be5fa13a14e7.webp",
    干饭人: "douyin-basic/094-22c49afca71f.webp",
    庆祝: "douyin-basic/095-29fc1625fcd0.webp",
    吐舌: "douyin-basic/096-b8761020f10b.webp",
    呆无辜: "douyin-basic/097-97303b9f2abc.webp",
    白眼: "douyin-basic/098-a9e097b7b156.webp",
    猪头: "douyin-basic/099-11f4f2e4a226.webp",
    冷漠: "douyin-basic/100-39ab3a729c09.webp",
    暗中观察: "douyin-basic/101-3201e2b0c2c9.webp",
    二哈: "douyin-basic/102-7b48f0f3aee7.webp",
    菜狗: "douyin-basic/103-83f46271731c.webp",
    黑脸: "douyin-basic/104-21606820f265.webp",
    展开说说: "douyin-basic/105-4e81fcabb224.webp",
    蜜蜂狗: "douyin-basic/106-047801105f3e.webp",
    柴犬: "douyin-basic/107-19a017a180c3.webp",
    摸头: "douyin-basic/108-29490ba629a9.webp",
    皱眉: "douyin-basic/109-c9a91aeb2e1d.webp",
    擦汗: "douyin-basic/110-07aec5b6742b.webp",
    红脸: "douyin-basic/111-694cb0b39559.webp",
    做鬼脸: "douyin-basic/112-079272d22cb7.webp",
    强: "douyin-basic/113-2c8b3575f39f.webp",
    如花: "douyin-basic/114-873c8ddece07.webp",
    吐: "douyin-basic/115-c3a74bf8b5b9.webp",
    惊喜: "douyin-basic/116-79bfbb3be870.webp",
    敲打: "douyin-basic/117-c8a0cb732a4a.webp",
    奋斗: "douyin-basic/118-20113201b4a7.webp",
    吐彩虹: "douyin-basic/119-04b419cb49eb.webp",
    大哭: "douyin-basic/120-92009ae78603.webp",
    嘿哈: "douyin-basic/121-e96fa613db66.webp",
    惊恐: "douyin-basic/122-7e1657570c34.webp",
    囧: "douyin-basic/123-0e1841059fc1.webp",
    难过: "douyin-basic/124-26ee7ba88190.webp",
    斜眼: "douyin-basic/125-aa4e351730de.webp",
    阴险: "douyin-basic/126-8196c008f8d8.webp",
    悠闲: "douyin-basic/127-a943a22ff0a8.webp",
    咒骂: "douyin-basic/128-6259594129cd.webp",
    吃瓜群众: "douyin-basic/129-eeefc029e9aa.webp",
    绿帽子: "douyin-basic/130-e0da1215f1a1.webp",
    敢怒不敢言: "douyin-basic/131-57174ddfe9a0.webp",
    求求了: "douyin-basic/132-bb1c53997972.webp",
    眼含热泪: "douyin-basic/133-333793044e7f.webp",
    叹气: "douyin-basic/134-8326a4441bc8.webp",
    好开心: "douyin-basic/135-b338bd011ad5.webp",
    不是吧: "douyin-basic/136-69bb6c5f15e2.webp",
    鞠躬: "douyin-basic/137-6fb0c17e75c6.webp",
    躺平: "douyin-basic/138-a70197eb0652.webp",
    九转大肠: "douyin-basic/139-22ebb6ab5551.webp",
    不你不想: "douyin-basic/140-b26c7f439fe5.webp",
    一头乱麻: "douyin-basic/141-47f07c7d8f67.webp",
    kisskiss: "douyin-basic/142-923e98a185d0.webp",
    你不大行: "douyin-basic/143-1ab802cc4b16.webp",
    噢买尬: "douyin-basic/144-44ca2da9f81f.webp",
    宕机: "douyin-basic/145-cbbc4ad03d2c.webp",
    苦涩: "douyin-basic/146-a03e524f8e86.webp",
    逞强落泪: "douyin-basic/147-dd8bc5dc8737.webp",
    "求机位-黄脸": "douyin-basic/148-efddd61bab4d.webp",
    求机位3: "douyin-basic/149-818c0599e3b7.webp",
    点赞: "douyin-basic/150-e9f3a4b3332a.webp",
    精选: "douyin-basic/151-de98656edf75.webp",
    强壮: "douyin-basic/152-9102ac06a3f1.webp",
    碰拳: "douyin-basic/153-e53eb1b86da8.webp",
    OK: "douyin-basic/154-c0451d36c75c.webp",
    击掌: "douyin-basic/155-f3c2c553bdb2.webp",
    左上: "douyin-basic/156-59f4b8a20432.webp",
    握手: "douyin-basic/157-8945f85927fd.webp",
    抱拳: "douyin-basic/158-9d2410a3cf10.webp",
    勾引: "douyin-basic/159-a5586fde891f.webp",
    拳头: "douyin-basic/160-a9b2b23244e3.webp",
    弱: "douyin-basic/161-00ae10e1e250.webp",
    胜利: "douyin-basic/162-1d47ea3889e5.webp",
    右边: "douyin-basic/163-1707b5b57ee7.webp",
    左边: "douyin-basic/164-ad906e39a27e.webp",
    嘴唇: "douyin-basic/165-fb882eb8f355.webp",
    心碎: "douyin-basic/166-7f25ed9458cc.webp",
    凋谢: "douyin-basic/167-c1714e31275c.webp",
    愤怒: "douyin-basic/168-29c4449b986f.webp",
    垃圾: "douyin-basic/169-d258b3b1f5b5.webp",
    啤酒: "douyin-basic/170-ae223d4cb342.webp",
    咖啡: "douyin-basic/171-2decbadca6eb.webp",
    蛋糕: "douyin-basic/172-6932a417a9d0.webp",
    礼物: "douyin-basic/173-fd980c3e3ebc.webp",
    撒花: "douyin-basic/174-eea981cfb3cc.webp",
    加一: "douyin-basic/175-45572142b1d5.webp",
    减一: "douyin-basic/176-09cb43c95f4a.webp",
    okk: "douyin-basic/177-c9d860826489.webp",
    V5: "douyin-basic/178-a2286b13dda5.webp",
    绝: "douyin-basic/179-8e94d7dd6f86.webp",
    给力: "douyin-basic/180-6debbe248f08.webp",
    红包: "douyin-basic/181-31ce429e6ede.webp",
    屎: "douyin-basic/182-dce792d43398.webp",
    发: "douyin-basic/183-d812f6c7b113.webp",
    "18禁": "douyin-basic/184-bb7f34dc9a61.webp",
    炸弹: "douyin-basic/185-f5fdda7539ca.webp",
    西瓜: "douyin-basic/186-3060adb5b114.webp",
    加鸡腿: "douyin-basic/187-667b999c8174.webp",
    握爪: "douyin-basic/188-c71b75ead2f1.webp",
    太阳: "douyin-basic/189-50437b5a5407.webp",
    月亮: "douyin-basic/190-9df958a242d4.webp",
    给跪了: "douyin-basic/191-da1b274cac18.webp",
    蕉绿: "douyin-basic/192-cc88b4406200.webp",
    扎心: "douyin-basic/193-3c0ac9da549a.webp",
    胡瓜: "douyin-basic/194-c0a59805cc11.webp",
    打call: "douyin-basic/195-7474dae7d374.webp",
    栓Q: "douyin-basic/196-e18bfd7bcfae.webp",
    雪花: "douyin-basic/197-f18616cad19f.webp",
    圣诞树: "douyin-basic/198-ae9398d2bc61.webp",
    平安果: "douyin-basic/199-fef8732ff79a.webp",
    圣诞帽: "douyin-basic/200-19121b2a7e5b.webp",
    气球: "douyin-basic/201-c8f5a4d63615.webp",
    烟花: "douyin-basic/202-f10cf617ca55.webp",
    福: "douyin-basic/203-3b46b82dcf84.webp",
    candy: "douyin-basic/204-c1dd570cbad2.webp",
    糖葫芦: "douyin-basic/205-07c72501919a.webp",
    鞭炮: "douyin-basic/206-514e73102332.webp",
    元宝: "douyin-basic/207-3733101438d1.webp",
    灯笼: "douyin-basic/208-9ceab425bd03.webp",
    锦鲤: "douyin-basic/209-313f7591a586.webp",
    巧克力: "douyin-basic/210-1ef924d61c02.webp",
    戒指: "douyin-basic/211-3499fee9dd9b.webp",
    棒棒糖: "douyin-basic/212-64eee1b2c599.webp",
    纸飞机: "douyin-basic/213-830465263818.webp",
    粽子: "douyin-basic/214-4026214e607a.webp",
  };
function Rp(l) {
  if (l)
    try {
      const c = new URL(l),
        u = decodeURIComponent(c.pathname.replace(/^\/+/, ""));
      return Lp[u];
    } catch {
      return;
    }
}
function Sc(l) {
  const c = l == null ? void 0 : l.match(/\[([^\]]{1,16})\]/u);
  if (c) return Op[c[1].trim()];
}
function $p(l, c, composite, category) {
  if (isCompositeEmoji({src:l,alt:c,composite}) && /^https?:\/\//iu.test(l)) return {src:l,memberSized:!1,composite:!0};
  const u = Rp(l) ?? (/^https?:/iu.test(l) ? undefined : Sc(c) ?? Sc(l));
  if (u) {
    const j = u
      .split("/")
      .map((p) => encodeURIComponent(p))
      .join("/");
    return {
      src:
        /^https?:$/u.test(window.location.protocol)
          ? `/emoji/${j}`
          : `emoji:///${j}`,
      memberSized: !1,
    };
  }
  if (/^https?:\/\//iu.test(l)) return { src: l, memberSized: isMemberEmoji({ src: l, alt: c, category, composite }) };
}
const recentMemberEmojiKey = "gugu-recent-member-emoji";
const recentMemberEmoji = new Map();
function warmMemberEmoji(src, remember = false) {
  if (!/^https?:\/\//iu.test(src) || recentMemberEmoji.has(src)) return;
  const loader = new Image();
  loader.referrerPolicy = "no-referrer";
  recentMemberEmoji.set(src, loader);
  if (recentMemberEmoji.size > 64) recentMemberEmoji.delete(recentMemberEmoji.keys().next().value);
  loader.onerror = () => { if (recentMemberEmoji.get(src) === loader) recentMemberEmoji.delete(src); };
  loader.src = src;
  if (remember) {
    try { localStorage.setItem(recentMemberEmojiKey, JSON.stringify([...recentMemberEmoji.keys()])); } catch {}
  }
}
function warmMessageEmoji(message) {
  for (const part of message?.contentParts ?? message?.emojiImageItems ?? []) {
    if (isMemberEmoji(part)) warmMemberEmoji(part.src, true);
  }
}
try {
  const remembered = JSON.parse(localStorage.getItem(recentMemberEmojiKey) || "[]");
  if (Array.isArray(remembered)) for (const src of remembered.slice(-64)) warmMemberEmoji(src);
} catch {}

function Cc({ src: l, alt: c, composite, category }) {
  const [u, j] = C.useState(!1),
    x = $p(l, c, composite, category);
  return !x || u
    ? null
    : i.jsx("img", {
        draggable: !1,
        className: `danmakuEmoji ${x.composite ? "isCompositeEmoji" : x.memberSized ? "isMemberEmoji" : ""}`,
        src: x.src,
        alt: c ?? "[表情]",
        loading: "eager",
        referrerPolicy: "no-referrer",
        onError: () => j(!0),
      });
}
function Sl({ src: l, alt: c }) {
  const [u, j] = C.useState(!1);
  return !l || u
    ? i.jsx("span", {
        className: "giftInlineIcon isFallback",
        "aria-label": c ?? "礼物",
        children: i.jsx(Uc, { size: 18 }),
      })
    : i.jsx("img", {
        draggable: !1,
        className: "giftInlineIcon",
        src: l,
        alt: c ?? "礼物",
        referrerPolicy: "no-referrer",
        onError: () => j(!0),
      });
}
function Cl({ message: l }) {
  var u, j;
  const c =
    (u = l.emojiImageItems) != null && u.length
      ? l.emojiImageItems
      : (l.emojiImages ?? []).map((x) => ({ src: x }));
  return (j = l.contentParts) != null && j.length
    ? l.contentParts.map((x, p) =>
        x.type === "text"
          ? i.jsx("span", { className: "cardTextPart", children: x.text }, `text-${p}`)
          : i.jsx(Cc, { src: x.src, alt: x.alt, composite: x.composite, category: x.category }, `${x.src}-${x.alt ?? ""}-${p}`),
      )
    : i.jsxs(i.Fragment, {
        children: [
          l.content && i.jsx("span", { className: "cardTextPart", children: l.content }),
          c.map((x, p) => i.jsx(Cc, { src: x.src, alt: x.alt, composite: x.composite, category: x.category }, `${x.src}-${p}`)),
        ],
      });
}
const Dp = {
    bounce: "giftBounce",
    pulse: "themeUpdatePulse",
    shake: "themeUpdateShake",
    spin: "themeUpdateSpin",
    flash: "themeUpdateFlash",
  },
  Fp = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.72, 0.72],
    [-0.72, 0.72],
    [0.72, -0.72],
    [-0.72, -0.72],
  ];
function Ap(l, c, u, j, x) {
  const p = Math.round(Math.max(0, Math.min(24, c)));
  return {
    backgroundColor: u,
    transform: `translate(${Math.round(p * j)}px, ${Math.round(p * x)}px)`,
    WebkitMaskImage: `url("${l}")`,
    maskImage: `url("${l}")`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };
}
function Up(l) {
  return { backgroundImage: `url("${l}")` };
}
function Bp(l, c, u) {
  if (l.mode === "absolute")
    return {
      position: "absolute",
      left: c ? void 0 : l.x,
      right: c ? l.x : void 0,
      top: l.y,
      width: `${(Math.max(1, Math.min(12, l.span)) / 12) * 100}%`,
      zIndex: l.z,
      display: l.hidden ? "none" : void 0,
    };
  const j = Math.max(1, Math.min(12, l.column)),
    x = Math.max(1, Math.min(12, l.span)),
    p = Math.max(1, 13 - x),
    h = Math.max(1, Math.min(p, c ? 14 - j - x : j)),
    z = Math.max(1, Math.min(p, Math.floor(h))),
    E = Math.round((h - z) * 10) / 10,
    F = Math.max(1, Math.min(8, l.row)),
    S = Math.max(1, Math.floor(F)),
    O = Math.round((F - S) * 10) / 10,
    I = S === 1 ? u.first : u.normal,
    Z = (E / x) * 100,
    oe = `translate(calc(${c ? -l.x : l.x}px + ${Z}%), ${l.y + O * I}px)`;
  return {
    gridColumn: `${z} / span ${Math.min(x, 13 - z)}`,
    gridRow: S,
    transform: oe,
    zIndex: l.z,
    display: l.hidden ? "none" : void 0,
  };
}
function pt({ name: l, layout: c, mirrored: u, rowUnits: j, children: x }) {
  return i.jsx("div", {
    className: `customThemeElement element-${l}`,
    "data-theme-element": l,
    style: Bp(c, u, j),
    children: x,
  });
}
function Hp({ message: l, config: c, theme: u, index: j, bounceVersion: x, exiting: p,createdAt,removeAt }) {
  const h = C.useRef(null),
    [z, E] = C.useState(!1),
    F = up(l),
    cardEffects=useCardEffects(c,l,{exiting:p,createdAt,removeAt}),
    S = u.styles[F],
    O = S.alternateSides && j % 2 === 1,
    inlineAvatar = !S.elements.avatar.hidden && S.elements.avatar.mode === "grid" &&
      S.elements.avatar.column === 1 && S.elements.avatar.span === 2 &&
      S.elements.avatar.row === 1 && S.elements.avatar.x === 0 && S.elements.avatar.y === 0,
    I = sr(u, S.textureAssetId),
    Z = sr(u, S.materialAssetId),
    oe = sr(u, S.avatarDecorationAssetId),
    Q = Rc(u, S.fontAssetId),
    $ = S.enterAnimation === "none" ? "" : `anim-${S.enterAnimation}`,
    X = !S.elements.consumeBadge.hidden,
    ae = S.materialHideDefaultSurface,
    te = {
      first: c.visual.avatarSize * (S.avatarScale / 100) + S.rowGap,
      normal: (S.textStyles?.content?.fontSize ?? c.visual.fontSize) * 1.45 + S.rowGap,
    },
    G = {
      "--card-width": `${c.visual.cardWidth}px`,
      ...b1(S.textStyles, c.visual),
      "--custom-avatar-scale": String(S.avatarScale / 100),
      "--custom-avatar-border": `${S.avatarBorderWidth}px`,
      "--custom-avatar-border-color": Tt(S.avatarBorderColor, c.visual.borderOpacity),
      "--custom-update-animation": Dp[S.updateAnimation],
      minHeight: S.minHeight,
      padding: `${S.paddingY}px ${S.paddingX}px`,
      border: ae
        ? "0 solid transparent"
        : `${S.borderWidth}px solid ${Tt(S.borderColor, c.visual.borderOpacity)}`,
      borderRadius: S.radius,
      background: ae
        ? "transparent"
        : `linear-gradient(135deg, ${Tt(S.backgroundColor, c.visual.opacity)}, ${Tt(S.backgroundColor2, c.visual.opacity)})`,
      boxShadow:
        !ae && S.shadowBlur ? `0 12px ${S.shadowBlur}px ${Tt(S.shadowColor, 0.45)}` : "none",
      color: S.textColor,
      fontFamily: Q || void 0,
    },
    ue = {
      inset: `${-S.materialOutsetY}px ${-S.materialOutsetX}px`,
      opacity: S.materialOpacity * c.visual.opacity,
      transform: `translate(${S.materialOffsetX}px, ${S.materialOffsetY}px)`,
    },
    se = !!Z && S.materialOutlineEnabled && S.materialOutlineWidth > 0,
    H = {
      "--custom-avatar-radius":
        S.avatarShape === "circle" ? "50%" : S.avatarShape === "rounded" ? "22%" : "0px",
      "--custom-avatar-clip":
        S.avatarShape === "hexagon"
          ? "polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0 50%)"
          : S.avatarShape === "diamond"
            ? "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)"
            : "none",
    };
  return (
    C.useEffect(() => {
      const de = h.current;
      if (!de || x === void 0) return;
      (de.classList.remove("giftBounce"), de.offsetWidth, de.classList.add("giftBounce"));
      const be = window.setTimeout(() => de.classList.remove("giftBounce"), 720);
      return () => window.clearTimeout(be);
    }, [x]),
    i.jsxs("article", {
      ref: h,
      className: `danmakuCard customThemeCard ${O ? "ear-right" : "ear-left"} ${$} ${p ? `isExiting customExit-${S.exitAnimation}` : ""} ${cardEffects.className}`,
      style: {...G,...cardEffects.frame.style},
      "data-theme-id": u.id,
      "data-message-type": l.type,
      "data-theme-variant": F,
      "data-member": l.member ? "true" : "false",
      "data-guard": l.guard ? "true" : "false",
      "data-side": O ? "right" : "left",
      children: [
        cardEffects.children,
        I &&
          i.jsx("img", {
            className: "customThemeTexture",
            src: I,
            alt: "",
            style: { opacity: S.textureOpacity * c.visual.opacity },
            "aria-hidden": "true",
          }),
        Z &&
          i.jsxs("div", {
            className: "customThemeMaterialLayer",
            style: ue,
            "aria-hidden": "true",
            children: [
              se &&
                Fp.map(([de, be]) =>
                  i.jsx(
                    "span",
                    {
                      className: "customThemeMaterialOutline",
                      style: Ap(Z, S.materialOutlineWidth, S.materialOutlineColor, de, be),
                    },
                    `${de}-${be}`,
                  ),
                ),
              i.jsx("span", {
                className: "customThemeMaterialImage",
                style: Up(Z),
              }),
            ],
          }),
        i.jsxs("div", {
          className: "customThemeElements",
          "data-inline-avatar": inlineAvatar ? O ? "right" : "left" : void 0,
          style: {
            columnGap: S.columnGap,
            rowGap: S.rowGap,
            "--custom-row-gap": `${S.rowGap}px`,
          },
          children: [
            i.jsx(pt, {
              name: "avatar",
              layout: S.elements.avatar,
              mirrored: O,
              rowUnits: te,
              children: i.jsxs("div", {
                className: "customThemeAvatar",
                style: H,
                children: [
                  i.jsx(Wc, {
                    src: l.avatarUrl,
                    name: l.nickname,
                    consumeBadgeImageUrl: l.consumeBadgeImageUrl,
                    consumeLevel: l.consumeLevel,
                    showConsumeBadge: !X,
                  }),
                  oe &&
                    i.jsx("img", {
                      className: "customThemeAvatarDecoration",
                      src: oe,
                      alt: "",
                    }),
                ],
              }),
            }),
            i.jsxs("div", {
              className: "customThemeHeader",
              style: {
                gridColumn: inlineAvatar ? "1 / -1" : O ? "1 / span 10" : "3 / span 10",
                gridRow: 1,
                // The default avatar has a pixel size; proportional grid tracks cannot reserve it on narrow cards.
                paddingLeft: inlineAvatar && !O ? `calc(var(--avatar-size, 70px) * var(--custom-avatar-scale, 1) + ${S.columnGap}px)` : void 0,
                paddingRight: inlineAvatar && O ? `calc(var(--avatar-size, 70px) * var(--custom-avatar-scale, 1) + ${S.columnGap}px)` : void 0,
              },
              children: [
                !S.elements.nickname.hidden && c.visual.nicknameMode !== "hidden" && i.jsx("strong", { className: "customThemeNickname", style: { color: S.nicknameColor }, children: displayedNickname(l.nickname, c.visual) }),
                !S.elements.badges.hidden && i.jsx(kl, { message: l, config: c }),
              ],
            }),
            X &&
              i.jsx(pt, {
                name: "consumeBadge",
                layout: S.elements.consumeBadge,
                mirrored: O,
                rowUnits: te,
                children:
                  l.consumeBadgeImageUrl &&
                  !z &&
                  i.jsx("img", {
                    className: "customThemeConsumeBadge",
                    src: l.consumeBadgeImageUrl,
                    alt: l.consumeLevel ? `消费等级 ${l.consumeLevel}` : "消费等级",
                    onError: () => E(!0),
                  }),
              }),
            F === "chat"
              ? i.jsx(pt, {
                  name: "content",
                  layout: { ...S.elements.content, mode: "grid", row: 2 },
                  mirrored: O,
                  rowUnits: te,
                  children: i.jsx("p", {
                    className: "cardText customThemeMessage",
                    style: { color: S.textColor },
                    children: i.jsx(Cl, { message: l }),
                  }),
                })
              : i.jsxs(i.Fragment, {
                  children: [
                    i.jsx(pt, {
                      name: "giftLabel",
                      layout: S.elements.giftLabel,
                      mirrored: O,
                      rowUnits: te,
                      children: i.jsx("span", {
                        className: "customThemeGiftLabel",
                        children: c.visual.giftActionText ?? "赠送",
                      }),
                    }),
                    i.jsx(pt, {
                      name: "giftIcon",
                      layout: S.elements.giftIcon,
                      mirrored: O,
                      rowUnits: te,
                      children: i.jsxs("span", {
                        className: "customThemeGiftIdentity",
                        children: [i.jsx(Sl, { src: l.giftImageUrl, alt: l.giftName }), i.jsx("span", { className: "giftName", children: l.giftName })],
                      }),
                    }),
                    i.jsx(pt, {
                      name: "giftCount",
                      layout: S.elements.giftCount,
                      mirrored: O,
                      rowUnits: te,
                      children: i.jsxs("span", {
                        className: "customThemeGiftCount",
                        style: { color: S.accentColor },
                        children: ["x", l.giftCount ?? 1],
                      }),
                    }),
                  ],
                }),
          ],
        }),
      ],
    })
  );
}
const gi = 80,
  pl = 3,
  Vp = 29.5,
  Wp = 90,
  Gp = 0.9,
  Qp = 1,
  Kp = [
    [29.5, 90],
    [41.5, 57],
    [53.5, 36],
    [62.5, 23],
    [76, 13.5],
    [78.5, 14],
    [80.5, 32],
    [86.5, 50],
    [94, 89.5],
    [114.5, 87],
    [120.5, 57],
    [129.5, 28],
    [130.5, 15],
    [133, 13.5],
    [148.5, 25],
    [157.5, 39],
    [172.5, 73],
    [178.5, 77],
    [175.5, 81],
    [177, 84.5],
    [181.5, 86],
    [178.5, 90],
  ];
function Yp(l, c, u, j) {
  return { x: l + 5 + (u - Vp) * Gp, y: c - (Wp - j) * Qp };
}
function Xp(l, c) {
  const u = pl,
    j = Math.max(l - pl, 120),
    x = gi,
    p = gi + Math.max(c, 72) - pl,
    h = Math.min(20, (p - x) / 2, (j - u) / 2),
    z = Kp.map(([E, F]) => {
      const S = Yp(u, x, E, F);
      return `L ${S.x.toFixed(1)} ${S.y.toFixed(1)}`;
    }).join(`
    `);
  return `
    M ${u + h} ${x}
    ${z}
    L ${j - h} ${x}
    Q ${j} ${x} ${j} ${x + h}
    L ${j} ${p - h}
    Q ${j} ${p} ${j - h} ${p}
    L ${u + h} ${p}
    Q ${u} ${p} ${u} ${p - h}
    L ${u} ${x + h}
    Q ${u} ${x} ${u + h} ${x}
    Z
  `;
}
function qp({ side: l, size: c }) {
  const u = Math.max(Math.round(c.width), 220),
    j = Math.max(Math.round(c.height), 72),
    x = j + gi,
    h = l === "ear-right" ? `translate(${u} 0) scale(-1 1)` : void 0;
  return i.jsx("svg", {
    className: "guguFrame",
    viewBox: `0 0 ${u} ${x}`,
    preserveAspectRatio: "none",
    style: { height: x, top: -gi },
    "aria-hidden": "true",
    children: i.jsx("g", {
      transform: h,
      children: i.jsx("path", { className: "guguFrameShape", d: Xp(u, j) }),
    }),
  });
}
function themeEffectFrame({frame}) {
 const ref=C.useRef(null);
 C.useLayoutEffect(()=>{const node=ref.current,card=node?.parentElement;if(!card)return;const sync=()=>{const s=getComputedStyle(card);node.style.inset=[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth].map(v=>-parseFloat(v)+'px').join(' ');};sync();const observer=new ResizeObserver(sync);observer.observe(card);return()=>observer.disconnect();},[]);
 return i.jsx('span',{ref,className:'themeEffectFrame '+frame.className,style:frame.style,'aria-hidden':'true'});
}
function useCardEffects(config,message,{exiting=false,createdAt,removeAt,onLayout,active=true}={}) {
 const effective=messageThemeEffects(config,message),[,refresh]=C.useState(0);
 const dualFormEnabled=active&&effective.dualFormEnabled,state=effective.dualFormState;
 const cowboyEnabled=active&&effective.cowboyEnabled;
 C.useEffect(()=>{
  const remaining=state.changedAt+state.duration-Date.now();
  if(!dualFormEnabled||remaining<=0)return;
  const timer=setTimeout(()=>refresh(n=>n+1),remaining+30);
  return()=>clearTimeout(timer);
 },[dualFormEnabled,state.form,state.previousForm,state.changedAt,state.duration]);
 const settings=effective,decorated=active&&effective.decorated;
 const frame=active&&effective.borderEffectsEnabled?getFullscreenRandomBadgeFrame(message,config,effective.user):{className:'',style:{}};
 const rocketEnabled=active&&effective.rocketEnabled,moonEnabled=active&&effective.moonEnabled;
 const crownEnabled=active&&effective.crownEnabled,moonBoatEnabled=active&&effective.moonBoatEnabled;
 const rocketSettings=normalizeExclusiveRocket(config.visual.exclusiveRocket),moonSettings=normalizeExclusiveMoon(config.visual.exclusiveMoon);
 const crownSettings=normalizeExclusiveCrown(config.visual.exclusiveCrown),moonBoatSettings=normalizeExclusiveMoonBoat(config.visual.exclusiveMoonBoat);
 const dualFormSettings=normalizeDualFormBorder(personalDualColors(effective.user,config.visual.dualFormBorder));
 const cowboySettings=normalizeCowboyBorder(config.visual.cowboyBorder);
 const full=isRandomSkin(config.visual.cardSkin),custom=!!wl(config),tier=$c(message,config);
 const tierGlow=active&&settings.tierEffectsEnabled&&!decorated&&tier?.glow&&(full||custom);
 const flowerEnabled=active && effective.flowerEnabled;
  const flower=flowerEnabled ? normalizeExclusiveFlower(config.visual.exclusiveFlower) : null;
  const children=[
    flowerEnabled && flowerArtwork(i,flower),
  dualFormEnabled&&i.jsx(exclusiveDualFormOrnament,{settings:dualFormSettings,state,onLayout},'dual'),
  cowboyEnabled&&i.jsx(exclusiveCowboyOrnament,{settings:cowboySettings,onLayout,exiting,createdAt,removeAt},'cowboy'),
  full&&config.visual.cardSkin!=='fullscreenRandomII'&&frame.className&&frame.className!=='randomBadgeGold'&&
    i.jsx('span',{className:'rimLight','aria-hidden':true},'rimLight'),
  !full&&frame.className&&!frame.heartbeat&&i.jsx(themeEffectFrame,{frame},'frame'),
  tierGlow&&i.jsx('span',{className:'themeTierEffect '+((tier.enableEffects??true)?pp(tier.animation):''),style:{'--tier-effect-accent':tier.accentColor},'aria-hidden':'true'},'tier'),
  frame.obfuscated&&i.jsx(fullscreenRandomObfuscatedBorder,{createdAt,exiting,removeAt,...frame.obfuscated},'obfuscated'),
  frame.heartbeat&&i.jsx(fullscreenRandomHeartbeat,{settings:{...frame.heartbeat,surfaceFill:full},appearanceKey:JSON.stringify([config.visual.opacity,config.visual.borderOpacity,config.visual.cardSkin,config.visual.themeCss,config.visual.customThemes])},'heartbeat'),
  rocketEnabled&&i.jsx('span',{className:'exclusiveRocket',style:exclusiveRocketStyle(rocketSettings),'aria-hidden':'true'},'rocket'),
  moonEnabled&&i.jsx('span',{className:'exclusiveMoon',style:exclusiveMoonStyle(moonSettings),'aria-hidden':'true'},'moon'),
  crownEnabled&&i.jsx('span',{className:'exclusiveCrown',style:exclusiveCrownStyle(crownSettings),'aria-hidden':'true'},'crown'),
  moonBoatEnabled&&i.jsx(exclusiveMoonBoatOrnament,{settings:moonBoatSettings,exiting,createdAt,removeAt},'boat'),
 ].filter(Boolean);
 const className=[!full&&children.length?'themeEffectCard':'',full?frame.className:'',frame.heartbeat?'hasHeartbeat':'',frame.obfuscated?'hasObfuscatedBorder':'',
  rocketEnabled?'hasExclusiveRocket':'',moonEnabled?'hasExclusiveMoon':'',crownEnabled?'hasExclusiveCrown':'',
  flowerEnabled ? "hasExclusiveFlower" : "", moonBoatEnabled?'hasExclusiveMoonBoat':'',dualFormEnabled?'hasExclusiveDualForm':'',cowboyEnabled?'hasExclusiveCowboy':'',decorated?'hasDualFormVisual':'',cowboyEnabled?'hasCowboyVisual':''].filter(Boolean).join(' ');
 return {settings,decorated,dualFormEnabled,cowboyEnabled,rocketEnabled,moonEnabled,crownEnabled,moonBoatEnabled,flower,
  rocketSettings,moonSettings,crownSettings,moonBoatSettings,dualFormSettings,cowboySettings,frame,className,children};
}
function themeEffectsSettings({visual,onChange}) {
 const settings=themeEffectSettings(visual),name=visual.customThemes?.find(t=>t.id===visual.cardSkin)?.name??rp[visual.cardSkin]??visual.cardSkin;
 const toggle=(key,label,disabled=false)=>i.jsxs('label',{className:'switchLine',children:[
  i.jsx('input',{type:'checkbox',checked:settings[key],disabled,'data-theme-effect':key,
   onChange:e=>onChange(updateThemeEffects(visual,{[key]:e.target.checked}).themeEffects)}),
  i.jsx('span',{children:label})]},key);
 return i.jsxs('details',{className:'panel themeEffectsPanel','data-gugu-collapse-id':'theme-effects-settings','data-gugu-collapse-stable':'true',children:[
  i.jsxs('summary',{className:'panelTitle',children:[i.jsx('h2',{children:'当前主题挂件与特效'}),i.jsx('span',{className:'panelHint',children:name})]}),
  i.jsx('p',{className:'panelHint',children:'仅控制当前主题，切换主题独立保存。挂件与双形态仍需为专属用户开启权限；大小、位置和动画参数沿用下方设置。'}),
  i.jsxs('div',{className:'themeEffectsSwitches',children:[
   toggle('ornamentsEnabled','启用挂件'),
   i.jsx('div',{className:'themeEffectsOrnaments',children:[
    toggle('rocketEnabled','火箭',!settings.ornamentsEnabled),toggle('moonEnabled','月亮',!settings.ornamentsEnabled),
    toggle('crownEnabled','皇冠',!settings.ornamentsEnabled),toggle('moonBoatEnabled','月亮船',!settings.ornamentsEnabled),toggle('flowerEnabled','花花',!settings.ornamentsEnabled)]}),
   toggle('tierEffectsEnabled','灯牌等级光效与动效'),
   toggle('borderEffectsEnabled','等级／专属外圈与心跳'),
   toggle('dualFormEnabled','天使／恶魔双形态（可单独关闭）'),
   toggle('cowboyEnabled','西部牛仔外圈'),
  ]}),
  i.jsx('p',{className:'panelHint',children:'普通主题开启等级外圈时默认启用双形态。天使／恶魔形态自动隐藏普通外圈和心跳，西部牛仔外圈启用后与双形态互斥；其他主题的新增特效需手动开启。'}),
 ]});
}


function Zp({ message: l, config: c, index: u = 0, bounceVersion: j, exiting: x = !1, createdAt, removeAt }) {
  const p = C.useRef(null),
    [h, z] = C.useState({ width: c.visual.cardWidth, height: 96 }),
    E = $c(l, c),
    F = c.visual.cardSkin ?? "tier",
    S = u % 2 === 0 ? "ear-left" : "ear-right",
    O = (E.enableEffects ?? !0) && themeEffectSettings(c.visual).tierEffectsEnabled ? pp(E.animation) : "",
    I = l.type === "gift",
    Z = wl(c),
    cardEffects=useCardEffects(c,l,{exiting:x,createdAt,removeAt,active:!Z}),
    oe = vi(c.visual.opacity),
    Q = vi(c.visual.borderOpacity),
    $ = {
      "--card-width": `${c.visual.cardWidth}px`,
      "--card-opacity": String(oe),
      "--tier-bg": Tt(E.backgroundColor, oe),
      "--tier-border": Tt(E.borderColor, Q),
      "--tier-accent": E.accentColor,
      ...b1(getThemeTextStyles(c.visual), c.visual),
      color: E.textColor,
    };
  return (
    C.useEffect(() => {
      if (F !== "whiteFox" || !p.current) return;
      const X = p.current,
        ae = () => {
          const G = Math.round(X.offsetWidth),
            ue = Math.round(X.offsetHeight);
          z((se) => (se.width === G && se.height === ue ? se : { width: G, height: ue }));
        };
      ae();
      const te = new ResizeObserver(ae);
      return (te.observe(X), () => te.disconnect());
    }, [F, l.content, l.contentParts, c.visual.cardWidth, c.visual.themeTextStyles]),
    C.useEffect(() => {
      const X = p.current;
      if (!X || j === void 0) return;
      (X.classList.remove("giftBounce"), X.offsetWidth, X.classList.add("giftBounce"));
      const ae = window.setTimeout(() => {
        X.classList.remove("giftBounce");
      }, 520);
      return () => window.clearTimeout(ae);
    }, [j]),
    Z
      ? i.jsx(Hp, {
          message: l,
          config: c,
          theme: Z,
          index: u,
          bounceVersion: j,
          exiting: x,createdAt,removeAt,
        })
      : i.jsxs("article", {
          ref: p,
          className: `danmakuCard skin-${F} ${S} ${E.glow&&cardEffects.settings.tierEffectsEnabled&&!cardEffects.decorated ? "isGlow" : ""} ${x ? "isExiting" : ""} ${O} ${cardEffects.className}`,
          style: {...$,...cardEffects.frame.style},
          children: [
            cardEffects.children,
            F === "whiteFox"
              ? i.jsx(qp, { side: S, size: h })
              : i.jsx("span", { className: "skinMark", "aria-hidden": "true" }),
            i.jsx(Wc, {
              src: l.avatarUrl,
              name: l.nickname,
              consumeBadgeImageUrl: l.consumeBadgeImageUrl,
              consumeLevel: l.consumeLevel,
            }),
            i.jsxs("div", {
              className: "cardBody",
              children: [
                i.jsxs("div", {
                  className: "cardMeta",
                  children: [
                    c.visual.nicknameMode !== "hidden" && i.jsx("strong", { children: displayedNickname(l.nickname, c.visual) }),
                    i.jsx(kl, { message: l, config: c }),
                  ],
                }),
                I
                  ? i.jsxs("div", {
                      className: "giftInlineLine",
                      children: [
                        i.jsx("span", {
                          className: "giftInlineText",
                          children: c.visual.giftActionText ?? "赠送",
                        }),
                        i.jsx(Sl, { src: l.giftImageUrl, alt: l.giftName }),
                        i.jsx("span", { className: "giftName", children: l.giftName }),
                        i.jsxs("span", {
                          className: "giftInlineCount",
                          children: ["x", l.giftCount ?? 1],
                        }),
                      ],
                    })
                  : i.jsx("p", {
                      className: "cardText",
                      children: i.jsx(Cl, { message: l }),
                    }),
              ],
            }),
          ],
        })
  );
}
const Jp = { width: 0, height: 0 },
  vl = ["topLeft", "topRight", "bottomLeft", "bottomRight"];
function yl(l) {
  let c = 2166136261;
  for (let u = 0; u < l.length; u += 1) ((c ^= l.charCodeAt(u)), (c = Math.imul(c, 16777619)));
  return (c >>> 0) / 4294967295;
}
function zc(l, c, u) {
  return Math.min(u, Math.max(c, l));
}
function e0(l) {
  const c = [...vl];
  for (let u = c.length - 1; u > 0; u -= 1) {
    const j = Math.floor(yl(`fullscreen-random-cycle:${l}:${u}`) * (u + 1));
    [c[u], c[j]] = [c[j], c[u]];
  }
  return c;
}
function n0(l) {
  const c = Math.max(0, Math.floor(l)),
    u = Math.floor(c / vl.length);
  return e0(u)[c % vl.length];
}
function t0(l, c, u) {
  const j = Math.max(1, c.width),
    x = Math.max(1, c.height),
    p = Math.min(64, Math.max(16, Math.min(j, x) * 0.035)),
    h = u.width || Math.min(520, j * 0.5),
    z = u.height || 54,
    E = Math.max(p, j - p - h),
    F = Math.max(p, x - p - z),
    S = j / 2,
    O = x / 2,
    I = n0(l.earIndex),
    Z = I === "topLeft" || I === "bottomLeft" ? p : S,
    oe = I === "topLeft" || I === "bottomLeft" ? S - h : E,
    Q = I === "topLeft" || I === "topRight" ? p : O,
    $ = I === "topLeft" || I === "topRight" ? O - z : F,
    X = l.queueId,
    ae = Z + yl(`${X}:x`) * Math.max(1, oe - Z),
    te = Q + yl(`${X}:y`) * Math.max(1, $ - Q);
  return { left: Math.round(zc(ae, p, E)), top: Math.round(zc(te, p, F)) };
}
const randomCardPlacements = new WeakMap();
function layoutFullscreenRandomCards(l) {
  if (!l) return;
  // Reserve existing cards first so a new message cannot displace an older one.
  const c = [...l.querySelectorAll(".fullscreenRandomCard")].sort((a, b) => Number(a.dataset.placementOrder) - Number(b.dataset.placementOrder));
  const measured = c.map(node => {
    const width = node.offsetWidth, height = node.offsetHeight;
    const borderOutset = parseFloat(node.style.getPropertyValue("--fullscreen-random-border-outset")) || 0;
    const drift = parseFloat(node.style.getPropertyValue("--fullscreen-random-motion")) || 0;
    const growth = randomCardPeakScale(node.classList.contains("isGift")) - 1;
    let left = 0, top = 0, right = width, bottom = height;
    for (const [selector, prefix] of [[".exclusiveRocket", "--exclusive-rocket"], [".exclusiveMoon", "--exclusive-moon"], [".exclusiveCrown", "--exclusive-crown"], [".exclusiveFlower","--exclusive-flower"], [".exclusiveMoonBoat", "--exclusive-moon-boat"]]) {
      const ornament = node.querySelector(selector);
      if (!ornament) continue;
      const style = getComputedStyle(ornament), scale = parseFloat(style.scale) || 1,
        flightX = parseFloat(style.getPropertyValue(prefix + "-flight-x")) || 0,
        flightY = parseFloat(style.getPropertyValue(prefix + "-flight-y")) || 0,
        hoverRise = parseFloat(style.getPropertyValue(prefix + "-hover-rise")) || 0,
        x = ornament.offsetLeft + ornament.offsetWidth * (1 - scale) / 2,
        y = ornament.offsetTop + ornament.offsetHeight * (1 - scale) / 2;
      left = Math.min(left, x);
      top = Math.min(top, y - hoverRise * scale);
      right = Math.max(right, x + (ornament.offsetWidth + flightX) * scale);
      bottom = Math.max(bottom, y + (ornament.offsetHeight + flightY) * scale);
    }
    const dualBounds=node.querySelector('.exclusiveDualForm')?.dualFormEffect?.bounds;
    if(dualBounds){left=Math.min(left,dualBounds.left);top=Math.min(top,dualBounds.top);right=Math.max(right,dualBounds.right);bottom=Math.max(bottom,dualBounds.bottom);}
    const cowboyBounds=node.querySelector('.exclusiveCowboy')?.cowboyEffect?.bounds;
    if(cowboyBounds){left=Math.min(left,cowboyBounds.left);top=Math.min(top,cowboyBounds.top);right=Math.max(right,cowboyBounds.right);bottom=Math.max(bottom,cowboyBounds.bottom);}
    // The outer frame follows the card as it drifts, scales, and enters or exits.
    const outerLeft = Math.min(left, -borderOutset), outerRight = Math.max(right, width + borderOutset);
    const outerTop = Math.min(top, -borderOutset), outerBottom = Math.max(bottom, height + borderOutset);
    const edge = {
      left: Math.ceil(left - outerLeft + (width / 2 - outerLeft) * growth + drift),
      right: Math.ceil(outerRight - right + (outerRight - width / 2) * growth + drift),
      top: Math.ceil(top - outerTop + (height / 2 - outerTop) * growth + drift * .65 + 10),
      bottom: Math.ceil(outerBottom - bottom + (outerBottom - height / 2) * growth + drift * .65 + 12),
    };
    return { node, width: right - left + 1, height: bottom - top + 1, offsetX: -left, offsetY: -top, edge };
  });
  const viewport = { width: l.clientWidth, height: l.clientHeight };
  const occupied = [], pending = [];
  const place = ({node, width, height, offsetX, offsetY}, key, left, top) => {
    randomCardPlacements.set(node, {key, left, top});
    if (node.style.left !== left + "px") node.style.left = left + "px";
    if (node.style.top !== top + "px") node.style.top = top + "px";
    occupied.push({left: left - offsetX, top: top - offsetY, right: left - offsetX + width, bottom: top - offsetY + height});
  };
  for (const card of measured) {
    const {node, width, height, offsetX, offsetY, edge} = card;
    const key = [viewport.width, viewport.height, width, height, offsetX, offsetY, edge.left, edge.right, edge.top, edge.bottom].join("/");
    const previous = randomCardPlacements.get(node);
    if (previous && (previous.key === key || node.classList.contains("isExiting")))
      place(card, key, previous.left, previous.top);
    else pending.push({card, key, previous});
  }
  for (const {card, key, previous} of pending) {
    const {node, width, height, offsetX, offsetY, edge} = card;
    const insetX = Math.min(16, Math.max(0, Math.floor((viewport.width - width) / 2) - 1));
    const insetY = Math.min(16, Math.max(0, Math.floor((viewport.height - height) / 2) - 1));
    const paddedEdge = {
      left: Math.max(insetX, edge.left), right: Math.max(insetX, edge.right),
      top: Math.max(insetY, edge.top), bottom: Math.max(insetY, edge.bottom),
    };
    const preferred = {
      left: (previous?.left ?? Number(node.style.getPropertyValue("--random-preferred-x"))) - offsetX,
      top: (previous?.top ?? Number(node.style.getPropertyValue("--random-preferred-y"))) - offsetY,
    };
    const point = placeRandomCard(preferred, card, viewport, occupied, 16, paddedEdge);
    place(card, key, point.left + offsetX, point.top + offsetY);
  }
}
function randomCardPeakScale(isGift) {
  return isGift ? 1.06 : 1.01;
}
function getFullscreenRandomBadgeFrame(l, c, user) {
  const u = Math.floor(Number(l.fanBadgeLevel) || 0),
    j = renderedRanges(c.visual.fullscreenRandomBadgeEffects),
    rangeKey = resolveFullscreenRandomBadgeRange(u, j, { normalized: true }),
    x = personalBadge(user,rangeKey ? j[rangeKey] : null);
  if (!x || x.enabled === !1 || Number(x.width) <= 0) return { className: "", style: {} };
  const p = Math.min(12, Math.max(0, Number(x.width) || 0)),
    paired = ["duo","cycle","swap"].includes(x.mode),
    h = paired ? "randomBadgeDuo" + (x.mode === "cycle" ? " badgeCycle" : x.mode === "swap" ? " badgeSwap" : "") : x.mode === "gold" ? "randomBadgeGold" : (rangeKey === "level9to15" || rangeKey === "custom_level9to15") ? "randomBadgeGradientMid" : "randomBadgeGradientHigh";
  const obfuscated = x.obfuscatedEnabled ? { size: x.obfuscatedSize, gap: x.obfuscatedGap } : null;
  const heartbeat = x.heartbeatEnabled ? {
    interval: x.heartbeatInterval, strength: x.heartbeatStrength, heartSize: x.heartbeatHeartSize,
    colorMode: x.mode, colorStart: paired || x.mode==="gold" ? x.color : null, colorEnd: paired ? x.colorEnd : null,
    width: p, gradientSpeed: Math.min(12, Math.max(.5, x.speed || 2.4)),
  } : null;
  return {
    className: obfuscated && !heartbeat ? "" : h,
    heartbeat, obfuscated,
    style: {
      "--fullscreen-random-badge-width": `${p}px`,
      "--badge-color-end": x.colorEnd,
      "--fullscreen-random-badge-color": typeof x.color === "string" ? x.color : "#f6c453",
      "--fullscreen-random-badge-speed": `${Math.min(12, Math.max(0.5, Number(x.speed) || 1.8))}s`,
    },
  };
}
function fullscreenRandomObfuscatedBorder({ createdAt, exiting, removeAt, size, gap }) {
  const canvas = C.useRef(null), effect = C.useRef(null);
  C.useLayoutEffect(() => {
    const instance = new ObfuscatedBorderEffect(canvas.current, { size, gap });
    effect.current = instance;
    return () => { instance.dispose(); effect.current = null; };
  }, []);
  C.useLayoutEffect(() => { effect.current?.configure({createdAt, exiting, removeAt, size, gap}); }, [createdAt, exiting, removeAt, size, gap]);
  return i.jsx("canvas", { ref: canvas, className: "fullscreenRandomObfuscatedBorder", "aria-hidden": true });
}
function fullscreenRandomHeartbeat({ settings, appearanceKey }) {
  const canvas = C.useRef(null), effect = C.useRef(null);
  C.useLayoutEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const instance = new HeartbeatEffect(node, node.parentElement, { settings });
    effect.current = instance; node.heartbeatEffect = instance;
    const motion = matchMedia("(prefers-reduced-motion: reduce)"), sync = () => instance.setPlaying(!motion.matches);
    sync(); motion.addEventListener("change", sync);
    return () => { motion.removeEventListener("change", sync); instance.dispose(); effect.current = null; delete node.heartbeatEffect; };
  }, []);
  C.useEffect(() => { effect.current?.configure(settings); }, [settings.interval, settings.strength, settings.heartSize, settings.width, settings.gradientSpeed, settings.colorMode, settings.colorStart, settings.colorEnd, settings.surfaceFill, appearanceKey]);
  return i.jsx("canvas", { ref: canvas, className: "fullscreenRandomHeartbeat", "aria-hidden": true });
}
function Gc() {
  const l = C.useRef(null),
    [c, u] = C.useState(Jp);
  return (
    C.useEffect(() => {
      const j = l.current;
      if (!j) return;
      const x = () => {
        const h = {
          width: Math.round(j.offsetWidth),
          height: Math.round(j.offsetHeight),
        };
        u((z) => (z.width === h.width && z.height === h.height ? z : h));
      };
      x();
      const p = new ResizeObserver(x);
      return (p.observe(j), () => p.disconnect());
    }, []),
    { ref: l, size: c }
  );
}
function exclusiveMoonBoatOrnament({settings,exiting,createdAt,removeAt}) {
 const host=C.useRef(null),effect=C.useRef(null);
 C.useLayoutEffect(()=>{const node=host.current;if(!node)return;const instance=new MoonBoatEffect(node,{age:Math.max(0,Date.now()-(createdAt||Date.now()))});effect.current=instance;node.moonBoatEffect=instance;return()=>{instance.dispose();effect.current=null;delete node.moonBoatEffect};},[]);
 C.useLayoutEffect(()=>{effect.current?.setExiting(exiting,exiting&&removeAt?Math.max(0,Date.now()-(removeAt-1560)):0)},[exiting,removeAt]);
 return i.jsx("span",{ref:host,className:"exclusiveMoonBoat",style:exclusiveMoonBoatStyle(settings),"aria-hidden":"true"});
}
function exclusiveDualFormOrnament({settings,state,onLayout}) {
 const host=C.useRef(null),effect=C.useRef(null);
 C.useLayoutEffect(()=>{const node=host.current;if(!node)return;const instance=new DualFormEffect(node,{settings,state,onBoundsChange:onLayout});effect.current=instance;node.dualFormEffect=instance;return()=>{instance.dispose();effect.current=null;delete node.dualFormEffect};},[]);
 C.useLayoutEffect(()=>{effect.current?.configure(settings,state)},[settings,state]);
 return i.jsx("span",{ref:host,className:"exclusiveDualForm","aria-hidden":"true"});
}
function exclusiveCowboyOrnament({settings,onLayout,exiting,createdAt,removeAt}) {
 const host=C.useRef(null),effect=C.useRef(null);
 C.useLayoutEffect(()=>{const node=host.current;if(!node)return;const instance=new CowboyEffect(node,{settings,age:Math.max(0,Date.now()-(createdAt||Date.now())),onBoundsChange:onLayout});effect.current=instance;node.cowboyEffect=instance;return()=>{instance.dispose();effect.current=null;delete node.cowboyEffect};},[]);
 C.useLayoutEffect(()=>{effect.current?.configure(settings)},[JSON.stringify(settings)]);
 C.useLayoutEffect(()=>{effect.current?.setExiting(exiting,exiting&&removeAt?Math.max(0,Date.now()-(removeAt-1560)):0)},[exiting,removeAt]);
 return i.jsx("span",{ref:host,className:"exclusiveCowboy","aria-hidden":"true"});
}
function legacyRandomStyle(css) {
  // Refresh only the untouched former default at render time. Edited CSS and
  // persisted configuration are deliberately left alone.
  const legacyCss = `:root {
  --fullscreen-random-bg-rgb: 8, 13, 22;
  --fullscreen-random-bg-alpha: 0.56;
  --fullscreen-random-border-rgb: 214, 183, 91;
  --fullscreen-random-border-alpha: 0.2;
  --fullscreen-random-name: #f7d777;
  --fullscreen-random-text: #dce7f6;
  --fullscreen-random-message: #c9f7ef;
  --fullscreen-random-shadow: 0 14px 34px rgba(0, 0, 0, 0.2);
}`;
  return (css ?? "").replace(/\s+/g, "") === legacyCss.replace(/\s+/g, "")
    ? {
        "--fullscreen-random-bg-rgb": "24, 24, 26",
        "--fullscreen-random-bg-alpha": "0.78",
        "--fullscreen-random-border-rgb": "226, 218, 207",
        "--fullscreen-random-border-alpha": "0.18",
        "--fullscreen-random-name": "#e7d1af",
        "--fullscreen-random-text": "#f8fafc",
        "--fullscreen-random-message": "#f8fafc",
        "--fullscreen-random-shadow": "0 8px 24px rgba(0, 0, 0, 0.24)",
      }
    : {};
}
function r0({ item: l, config: c, containerSize: u, onLayout: scheduleLayout }) {
  const festive=c.visual.cardSkin==="christmas", randomII=c.visual.cardSkin==="fullscreenRandomII";
  const tintKey=C.useRef(l.message.id || l.queueId);
  const tint=randomII && messageTint(c.visual.randomIIPalette,tintKey.current);
  const css = c.visual.themeCss?.[c.visual.cardSkin];

  const legacyPresentation = C.useMemo(() => legacyRandomStyle(css),[css]);
  const { ref: j, size: x } = Gc(),
    p = l.message,
    body = p.type === "gift" ? i.jsx(i0, { message: p, config: c }) : i.jsx(a0, { message: p }),
    h = C.useMemo(() => t0(l, u, x), [u, l, x]),
    cardEffects=useCardEffects(c,p,{exiting:l.exiting===true,createdAt:l.createdAt,removeAt:l.removeAt,onLayout:scheduleLayout}),
    {dualFormEnabled,cowboyEnabled,rocketEnabled,rocketSettings,moonEnabled,moonSettings,crownEnabled,crownSettings,moonBoatEnabled,moonBoatSettings,dualFormSettings,cowboySettings}=cardEffects,
    z0=cardEffects.frame,
    z = Math.max(1, c.visual.fullscreenRandomSize),
    E = c.visual.badgeSize * z / 18,
    F = (E * c.visual.labelTextPercent) / 100,
    motion = Math.max(0, Number(c.visual.fullscreenRandomMotion) || 0),
    badgeWidth = parseFloat(z0.style["--fullscreen-random-badge-width"]) || 0,
    scale = randomCardPeakScale(p.type === "gift"),
    holidaySize=festive?Math.max(22,Math.min(48,z*1.68)):0,
    borderOutset = Math.max(holidaySize*.67,z0.obfuscated ? obfuscatedBorderOutset(z0.obfuscated.size, z0.obfuscated.gap) : 0, z0.heartbeat
      ? z0.heartbeat.strength * 2.5 + (badgeWidth + 8) / 2
      : z0.className.includes("randomBadgeGold") ? badgeWidth + 1 : 0),
    sideReserve = Math.max(16, motion + borderOutset * scale + 2),
    // Account for the 148px rocket's centred scaling and 48px launch travel before wrapping long text.
    rocketReach = rocketEnabled ? -parseFloat(exclusiveRocketStyle(rocketSettings).right) + 74 * (rocketSettings.scale - 1) + 48 * rocketSettings.scale : 0,
    rocketExtra = Math.max(0, (rocketReach - borderOutset) * scale),
    S = {
      // Honor existing hand-edited template colors until the user selects a different palette.
      ...(randomII && (tint==="#6bbbff" && css && css!==redesignedThemeCss.fullscreenRandomII
        ? {"--ii-tint":"rgb(var(--random-ii-glow,107,187,255))","--ii-legacy-edge":"rgb(var(--random-ii-edge,221,247,255))"}
        : {"--ii-tint":tint})),
      ...(festive&&{"--festive-size":holidaySize+"px","--festive-delay":-(l.earIndex%17)*.51+"s"}),
      "--random-preferred-x": h.left,
      "--random-preferred-y": h.top,
      fontSize: z,
      ...legacyPresentation,
      ...b1(Object.fromEntries(Object.entries(getThemeTextStyles(c.visual)).map(([key, style]) => [key, {
        ...style,
        fontSize: (style.fontSize ?? c.visual.fontSize) * z / 18 * (key === "badges" ? c.visual.badgeSize / 12 * c.visual.labelTextPercent / 100 : 1),
      }])), c.visual),
      "--avatar-size": `${c.visual.avatarSize * z / 18}px`,
      "--consume-badge-size": `${c.visual.consumeBadgeSize * z / 18}px`,
      "--badge-size": `${E}px`,
      "--label-text-size": `${F}px`,
      "--card-opacity": String(c.visual.opacity),
      "--border-opacity": String(c.visual.borderOpacity),
      "--content-opacity": String(c.visual.contentOpacity),
      "--member-emoji-scale": String(c.visual.memberEmojiScale / 100),
      "--fullscreen-random-motion": `${motion}px`,
      "--fullscreen-random-border-outset": `${borderOutset}px`,
      "--fullscreen-random-fit-width": `max(1px, calc((100% - ${sideReserve * 2}px - min(45%, ${rocketExtra}px)) / ${scale}))`,
    };
  return (
    C.useEffect(() => {
      const card = j.current, strength = Math.max(0, Number(c.visual.fullscreenRandomMotion) || 0);
      if (!card || l.exiting || typeof requestAnimationFrame !== "function") return;
      if (!strength || matchMedia("(prefers-reduced-motion: reduce)").matches) { card.style.translate = ""; return; }
      let frame, started = performance.now();
      const move = now => { const phase = (now - started) / 1000; card.style.translate = `${Math.sin(phase * 2.1) * strength}px ${Math.cos(phase * 1.7) * strength * .65}px`; frame = requestAnimationFrame(move); };
      frame = requestAnimationFrame(move);
      return () => cancelAnimationFrame(frame);
    }, [c.visual.fullscreenRandomMotion, l.exiting]),
    C.useLayoutEffect(() => {
      // Card measurements can update after the parent's observer has fired.
      scheduleLayout();
    }, [h, motion, borderOutset, scheduleLayout, rocketEnabled, rocketSettings.scale, rocketSettings.offsetX, rocketSettings.offsetY, moonEnabled, moonSettings.scale, moonSettings.offsetX, moonSettings.offsetY, crownEnabled, crownSettings.scale, crownSettings.offsetX, crownSettings.offsetY, moonBoatEnabled, moonBoatSettings.scale, moonBoatSettings.offsetX, moonBoatSettings.offsetY, cardEffects.flower?.scale,cardEffects.flower?.offsetX,cardEffects.flower?.offsetY, dualFormEnabled, cowboyEnabled, JSON.stringify(dualFormSettings), JSON.stringify(cowboySettings)]),
    C.useEffect(() => {
      const O = j.current;
      if (!O || l.bounceVersion === void 0) return;
      (O.classList.remove("randomGiftBounce"), O.offsetWidth, O.classList.add("randomGiftBounce"));
      const I = window.setTimeout(() => O.classList.remove("randomGiftBounce"), 560);
      return () => window.clearTimeout(I);
    }, [l.bounceVersion, j]),
    i.jsxs("article", {
      ref: j,
      className: "fullscreenRandomCard "+(festive?"christmasCard ":randomII?"randomII ":"randomClassic ")+(p.type==="gift"?"isGift ":"isChat ")+cardEffects.className+(l.exiting?" isExiting":""),
      style: { ...S, ...z0.style },
      "data-message-type": p.type,
      "data-gift-update": l.bounceVersion || undefined,
      "data-queue-id": l.queueId,
      "data-placement-order": l.earIndex,
      children: [
        festive&&i.jsx("span",{className:"xmasSnow","aria-hidden":true}),
        festive&&i.jsxs("span",{className:"xmasTrim","aria-hidden":true,children:[
          i.jsx("span",{className:"xmasHolly"}),i.jsx("span",{className:"xmasBauble"}),i.jsx("span",{className:"xmasCane"}),i.jsx("span",{className:"xmasStar"})
        ]}),
        cardEffects.children,
        i.jsxs("header", {
          className: "fullscreenRandomHeader",
          children: [
            i.jsxs("div", {
              className: "fullscreenRandomName",
              children: [
                !randomII && (c.visual.fullscreenRandomShowAvatar || c.visual.fullscreenRandomShowConsumeBadge) && i.jsx(Wc, {
                  src: p.avatarUrl, name: p.nickname, consumeBadgeImageUrl: p.consumeBadgeImageUrl, consumeLevel: p.consumeLevel,
                  showAvatar: c.visual.fullscreenRandomShowAvatar === true, showConsumeBadge: c.visual.fullscreenRandomShowConsumeBadge === true,
                }),
                c.visual.nicknameMode !== "hidden" && i.jsx("b", { children: displayedNickname(p.nickname, c.visual) }),
              ],
            }),
            i.jsx(kl, { message: p, config: c }),
          ],
        }),
        randomII ? i.jsx("div", { className:"randomIIFrame", children:body }) : body,
      ],
    })
  );
}
function a0({ message: l }) {
  return i.jsx("em", {
    className: "fullscreenRandomMessage",
    children: i.jsx(Cl, { message: l }),
  });
}
function i0({ message: l, config: c }) {
  return i.jsxs("span", {
    className: "fullscreenRandomGiftLine",
    children: [
      i.jsx("span", { children: c.visual.giftActionText ?? "赠送" }),
      i.jsx(Sl, { src: l.giftImageUrl, alt: l.giftName }),
      i.jsx("span", { className: "giftName", children: l.giftName }),
      i.jsxs("strong", { children: ["x", l.giftCount ?? 1] }),
    ],
  });
}
function s0({ config: l, messages: c }) {
  const { ref: u, size: j } = Gc(), pendingLayout = C.useRef(0),
    scheduleLayout = C.useCallback(() => {
      if (pendingLayout.current) return;
      pendingLayout.current = requestAnimationFrame(() => {
        pendingLayout.current = 0;
        layoutFullscreenRandomCards(u.current);
      });
    }, []);
  C.useEffect(() => () => cancelAnimationFrame(pendingLayout.current), []);
  C.useLayoutEffect(() => {
    const x = u.current;
    if (!x) return;
    layoutFullscreenRandomCards(x);
    const p = new ResizeObserver(scheduleLayout);
    for (const h of x.children) p.observe(h);
    return () => p.disconnect();
  }, [c, l, j.width, j.height, scheduleLayout]);
  return i.jsx("section", {
    ref: u,
    className: "fullscreenRandomLayer",
    "aria-live": "polite",
    children: c.map((x) => i.jsx(r0, { item: x, config: l, containerSize: j, onLayout: scheduleLayout }, x.queueId)),
  });
}
function zl({ config: l, messages: c, children: u, className: j, style: x, ...p }) {
  const h = l.visual,
    z = isRandomSkin(h.cardSkin),
    F = getThemeTextStyles(h),
    E = {
      fontFamily: ep(F.content?.fontFamily ?? h.fontFamily),
      fontSize: `${F.content?.fontSize ?? h.fontSize}px`,
      gap: `${h.gap}px`,
      zoom: z ? 1 : h.scale,
      "--body-enter": bodyEntrySeconds(h)+"s",
      "--badge-size": `${h.badgeSize}px`,
      "--label-text-size": `${(h.badgeSize * h.labelTextPercent) / 100}px`,
      "--avatar-size": `${h.avatarSize}px`,
      "--gugu-avatar-size": `${h.avatarSize}px`,
      "--consume-badge-size": `${h.consumeBadgeSize}px`,
      "--avatar-opacity": String(h.avatarOpacity),
      "--label-opacity": String(h.labelOpacity),
      "--border-opacity": String(h.borderOpacity),
      "--content-opacity": String(h.contentOpacity),
      "--member-emoji-scale": String(h.memberEmojiScale / 100),
      "--member-emoji-box-scale": String(h.memberEmojiBoxScale / 100),
      ...b1(F, h),
      ...x,
    };
  return i.jsxs("main", {
    className: ["overlayRoot", z ? "isFullscreenRandom" : "", j].filter(Boolean).join(" "),
    style: E,
    ...p,
    children: [
      u,
      z
        ? i.jsx(s0, { config: l, messages: c })
        : c.map((F) =>
            i.jsx(
              Zp,
              {
                message: F.message,
                config: l,
                index: F.earIndex,
                bounceVersion: F.bounceVersion,
                exiting: F.exiting,createdAt:F.createdAt,removeAt:F.removeAt,
              },
              F.queueId,
            ),
          ),
    ],
  });
}
function Ec(l, c) {
  return l.length === c.length && l.every((u, j) => u === c[j]);
}
function Qc(l, c = !1, u = 12, timingConfig) {
  const [j, x] = C.useState([]),
    p = C.useRef(0),
    h = C.useRef(0),
    z = C.useRef(l),
    E = C.useRef(c),
    F = C.useRef(u),
    timingRef = C.useRef(timingConfig),
    S = C.useCallback(($,message) => {
      if(timingRef.current)return displayMessageTiming(timingRef.current,message,$).expireAt;
      if (E.current) return $ + Math.max(0.2, F.current) * 1e3;
    }, []),
    I = C.useCallback(($, X = Date.now()) => pruneDisplayMessages($, z.current, X), []);
  timingRef.current=timingConfig;
  (C.useEffect(() => {
    ((z.current = l),
      (E.current = c),
      (F.current = u),
      x(($) => {
        const X = Date.now(),
          ae = I(
            $.map((te) => ({ ...te, expireAt: S(te.createdAt,te.message), ...(timingRef.current?{exitDuration:displayMessageTiming(timingRef.current,te.message,te.createdAt).exitDuration}:{}) })),
            X,
          );
        return Ec($, ae) ? $ : ae;
      }));
  }, [l, c, u, S, I, timingConfig]),
    C.useEffect(() => {
      const $ = window.setInterval(() => {
        x((X) => {
          const ae = Date.now();
          if (!X.some((G) => G.removeAt || (G.expireAt && G.expireAt <= ae))) return X;
          const te = I(X, ae);
          return Ec(X, te) ? X : te;
        });
      }, 120);
      return () => window.clearInterval($);
    }, [I]));
  const Z = C.useCallback(
      ($) => {
        const X = Date.now(),
          ae = p.current;
        p.current += 1;
        const te = X,
          G = `${te}-${h.current}`;
        h.current += 1;
        const ue = S(te,$);
        x((se) => appendDisplayMessage(se, $, {
          queueId: G, earIndex: ae, createdAt: te, expireAt: ue, ...(timingRef.current?{exitDuration:displayMessageTiming(timingRef.current,$,te).exitDuration}:{})
        }, z.current, X));
      },
      [S],
    ),
    oe = C.useCallback(() => {
      ((p.current = 0), (h.current = 0), x([]));
    }, []),
    Q = C.useCallback(
      ($) => {
        const firstOrder = p.current, firstKey = h.current, now = Date.now();
        p.current += $.length;
        h.current += $.length;
        x(previous => {
          const existing = new Map(previous.filter(row => row.message.id != null).map(row => [row.message.id, row]));
          return I($.map((message, index) => {
            const prior = existing.get(message.id), display = message.danmakuDisplay;
            const createdAt = display?.createdAt ?? prior?.createdAt ?? now;
            const order = $.length - 1 - index;
            return {
              queueId: prior?.queueId ?? "snapshot-" + now + "-" + (firstKey + order),
              earIndex: prior?.earIndex ?? firstOrder + order,
              message, createdAt,
              expireAt: display ? display.expireAt : prior?.expireAt ?? S(createdAt, message),
              exitDuration: display?.exitDuration ?? (timingRef.current ? displayMessageTiming(timingRef.current, message, createdAt).exitDuration : undefined),
              removeAt: display?.removeAt ?? prior?.removeAt,
              exiting: display?.exiting ?? prior?.exiting,
              bounceVersion: display?.bounceVersion ?? prior?.bounceVersion,
            };
          }), now);
        });
      },
      [S, I],
    );
  return { messages: j, addMessage: Z, clearMessages: oe, replaceMessages: Q };
}
function l0() {
  const [l, c] = C.useState(mt),
    u = isRandomSkin(l.visual.cardSkin),
    {
      messages: j,
      addMessage: x,
      clearMessages: p,
      replaceMessages: h,
    } = Qc(
      l.visual.maxVisible,
      u || l.visual.displayDurationEnabled,
      l.visual.displayDurationEnabled
        ? l.visual.displayDurationSeconds
        : u
          ? l.visual.fullscreenRandomHoldSeconds + bodyEntrySeconds(l.visual)
          : l.visual.displayDurationSeconds,
      l,
    );
  return (
    C.useEffect(() => {
      fetch("/api/config")
        .then((E) => E.json())
        .then((E) => {
          c(E);
        })
        .catch(() => {});
      const z = new EventSource("/events");
      return (
        z.addEventListener("config", (E) => {
          const F = JSON.parse(E.data);
          c(F);
        }),
        z.addEventListener("message", (E) => {
          const F = JSON.parse(E.data);
          warmMessageEmoji(F);
          x(F);
        }),
        z.addEventListener("snapshot", (E) => {
          const F = JSON.parse(E.data);
          h(F);
        }),
        z.addEventListener("clear", p),
        () => {
          z.close();
        }
      );
    }, [x, p, h]),
    C.useEffect(() => {
      xi(wi(l, !0));
    }, [l]),
    i.jsx(zl, { config: l, messages: j })
  );
}
const lr = "2.1.2",
  bl = "咕咕的弹幕姬",
  o0 = "作者 Oni_Soup",
  u0 = "QQ群 766873009",
  c0 = [
    ["float", "上浮"],
    ["bounce", "弹跳"],
    ["slide", "侧滑"],
    ["flip", "翻转"],
    ["flash", "闪爆"],
    ["swingDrop", "钟摆坠入"],
    ["springPop", "弹簧炸开"],
    ["zoomSpin", "旋转放大"],
    ["neonPulse", "霓虹脉冲"],
    ["comet", "彗星冲入"],
  ];
function useRangeEditor(ranges, onChange, badge=false) {
  const [drafts, setDrafts] = C.useState({});
  const [error, setError] = C.useState("");

  const commitLevels = () => {
    if (!Object.keys(drafts).length) return;
    const next = Object.fromEntries(Object.keys(ranges).map(key => [
      key,
      { ...ranges[key], ...Object.fromEntries(Object.entries(drafts[key] ?? {}).map(([field, text]) => [
        field, text.trim() ? Number(text) : NaN,
      ])) },
    ]));
    const result = validateFullscreenRandomBadgeEffects(next);
    setError(result.message);
    if (!result.valid) return;
    setDrafts({});
    onChange(next);
  };
  const levelField = (key, field, label) => i.jsxs("label", { children: [
    i.jsx("span", { children: label }),
    i.jsx("input", {
      type: "number", min: 0, step: 1, "data-level-bound": field,
      value: drafts[key]?.[field] ?? ranges[key][field],
      onChange: event => {
        const text = event.target.value;
        setDrafts(current => ({ ...current, [key]: { ...current[key], [field]: text } }));
        if (error) setError("");
      },
      onBlur: event => { if (!event.relatedTarget?.matches("[data-level-bound]") || event.currentTarget.closest(".tierList") !== event.relatedTarget.closest(".tierList")) commitLevels(); },
      onKeyDown: event => { if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur(); },
    }),
  ] });

  function resize(next) {
    setDrafts({}); setError("");
    const sorted = Object.entries(next).sort((a,b)=>a[1].minLevel-b[1].minLevel);
    onChange(Object.fromEntries(sorted.map(([k,v])=>[badge&&!k.startsWith("custom_")?"custom_"+k:k,v])));
  }
  const add=()=>{
    const id="custom_"+crypto.randomUUID();
    const next=extendRanges(ranges,id);
    next[id].name=badge?"新外圈":"新等级";
    if(!badge) next[id].id=id;
    resize(next);
    requestAnimationFrame(()=>{
      const panel=document.querySelector('[data-gugu-collapse-id="'+(badge?'level-border-':'fan-tier-')+id+'"]');
      if(panel){panel.open=true;panel.scrollIntoView({block:"nearest"});}
    });
  };
  const remove=key=>i.jsx("button",{type:"button",className:"rangeDelete",disabled:Object.keys(ranges).length<2,
    onClick:()=>{const next={...ranges};delete next[key];resize(next)},children:"删除此分级"});
  const toolbar=i.jsxs("div",{className:"rangeToolbar",children:[
    i.jsx("span",{className:error?"fullscreenRandomBadgeError":"panelHint",children:error||("共 "+Object.keys(ranges).length+" 档 · 优先补空档，否则平分最宽区间")}),
    i.jsx("button",{type:"button",disabled:!!error,onClick:add,children:"＋ 添加分级"})
  ]});
  return {levelField,toolbar,remove};
}
function d0({ config: l, onConfig: c, onBadgeChange }) {
  const {levelField,toolbar,remove}=useRangeEditor(Object.fromEntries(l.fanTiers.map(t=>[t.id,t])),next=>c({...l,fanTiers:Object.values(next)}));
  const x = (id, patch) => c({...l, fanTiers:l.fanTiers.map(t=>t.id===id?{...t,...patch}:t)});
  return i.jsxs(i.Fragment, { children: [
    i.jsxs("section", {
      className: "panel fanPanel",
      children: [
      i.jsx("div", {
        className: "panelTitle",
        children: i.jsx("h2", { children: "灯牌等级" }),
      }),toolbar,
      i.jsx("div", {
        className: "tierList",
        children: l.fanTiers.map((h) =>
          i.jsxs(
            "details",
            {
              className: "tierEditor", "data-gugu-collapse-id":"fan-tier-"+h.id, "data-gugu-collapse-stable":"true",
              children: [
                i.jsxs("summary", {
                  className: "tierHeader",
                  children: [
                    i.jsxs("span", {
                      className: "tierLevel",
                      children: [
                        "Lv.",
                        h.minLevel,
                        h.maxLevel !== h.minLevel ? `-${h.maxLevel}` : "",
                      ],
                    }),
                    i.jsx("span", {
                      className: "tierNamePreview",
                      children: h.name,
                    }),
                    i.jsx("span", {
                      className: `tierGlowState ${h.glow ? "enabled" : ""}`,
                      children: h.glow ? "光效开" : "光效关",
                    }),
                  ],
                }),
                i.jsxs("div", {
                  className: "tierFields",
                  children: [
                    i.jsxs("label", {
                      children: [
                        i.jsx("span", { children: "等级名称" }),
                        i.jsx("input", {
                          value: h.name,
                          onChange: (z) => x(h.id, { name: z.target.value }),
                        }),
                      ],
                    }),
                    levelField(h.id,"minLevel","起始等级"),
                    levelField(h.id,"maxLevel","结束等级"),
                    remove(h.id),
                    i.jsxs("label", {
                      children: [
                        i.jsx("span", { children: "主题色" }),
                        i.jsx("input", {
                          type: "color",
                          value: h.accentColor,
                          onChange: (z) => x(h.id, { accentColor: z.target.value }),
                        }),
                      ],
                    }),
                    i.jsxs("label", {
                      children: [
                        i.jsx("span", { children: "背景" }),
                        i.jsx("input", {
                          value: h.backgroundColor,
                          onChange: (z) => x(h.id, { backgroundColor: z.target.value }),
                        }),
                      ],
                    }),
                    i.jsxs("label", {
                      children: [
                        i.jsx("span", { children: "边框" }),
                        i.jsx("input", {
                          value: h.borderColor,
                          onChange: (z) => x(h.id, { borderColor: z.target.value }),
                        }),
                      ],
                    }),
                    i.jsxs("label", {
                      children: [
                        i.jsx("span", { children: "文字" }),
                        i.jsx("input", {
                          type: "color",
                          value: h.textColor,
                          onChange: (z) => x(h.id, { textColor: z.target.value }),
                        }),
                      ],
                    }),
                    i.jsxs("label", {
                      className: "switchLine tierGlowToggle",
                      children: [
                        i.jsx("input", {
                          type: "checkbox",
                          checked: h.glow,
                          onChange: (z) => x(h.id, { glow: z.target.checked }),
                        }),
                        i.jsx("span", { children: "启用光效" }),
                      ],
                    }),
                    i.jsxs("label", {
                      className: "switchLine tierEffectToggle",
                      children: [
                        i.jsx("input", {
                          type: "checkbox",
                          checked: h.enableEffects ?? !0,
                          onChange: (z) => x(h.id, { enableEffects: z.target.checked }),
                        }),
                        i.jsx("span", { children: "启用动效" }),
                      ],
                    }),
                    i.jsxs("label", {
                      children: [
                        i.jsx("span", { children: "动画" }),
                        i.jsx("select", {
                          value: h.animation,
                          onChange: (z) => x(h.id, { animation: z.target.value }),
                          children: c0.map(([z, E]) =>
                            i.jsx("option", { value: z, children: E }, z),
                          ),
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            },
            h.id,
          ),
        ),
      }),
      ],
    }),
    i.jsx(fullscreenRandomBadgeSettings, {
      effects: l.visual.fullscreenRandomBadgeEffects,
      onChange: onBadgeChange,
    }),
  ] });
}
function exclusiveRocketSettings({ value, onChange }) {
  const settings = normalizeExclusiveRocket(value);
  return i.jsxs("details", {
    className: "panel exclusiveRocketPanel ornamentSettingsPanel",
    "data-gugu-collapse-id": "exclusive-rocket-settings",
    children: [
      i.jsxs("summary", { className: "panelTitle", children: [
        i.jsx("h2", { children: "火箭挂件设置" }),
        i.jsx("span", { className: "panelHint", children: "在当前主题开启对应特效，并为专属用户授予权限" }),
      ] }),
      i.jsx("div", { className: "simpleSliderStack", children: [
        ["scale", "火箭大小", .1, 5, .1, "倍"],
        ["offsetX", "水平偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
        ["offsetY", "垂直偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
      ].map(([key, label, min, max, step, suffix]) => i.jsx(Ve, {
        label, min, max, step, suffix, value: settings[key],
        onInput: number => onChange({ ...settings, [key]: number }),
        onSlide: number => onChange({ ...settings, [key]: number }),
      }, key)) }),
      i.jsx("p", { className: "panelHint", children: "默认大小 1 倍、水平偏移 25、垂直偏移 0。水平正数向右、负数向左；垂直正数向下、负数向上。请在对应专属用户中开启火箭。" }),
    ],
  });
}
function exclusiveMoonSettings({ value, onChange }) {
  const settings = normalizeExclusiveMoon(value);
  return i.jsxs("details", {
    className: "panel exclusiveMoonPanel ornamentSettingsPanel",
    "data-gugu-collapse-id": "exclusive-moon-settings",
    children: [
      i.jsxs("summary", { className: "panelTitle", children: [
        i.jsx("h2", { children: "月亮挂件设置" }),
        i.jsx("span", { className: "panelHint", children: "在当前主题开启对应特效，并为专属用户授予权限" }),
      ] }),
      i.jsx("div", { className: "simpleSliderStack", children: [
        ["scale", "月亮大小", .1, 5, .1, "倍"],
        ["offsetX", "水平偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
        ["offsetY", "垂直偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
      ].map(([key, label, min, max, step, suffix]) => i.jsx(Ve, {
        label, min, max, step, suffix, value: settings[key],
        onInput: number => onChange({ ...settings, [key]: number }),
        onSlide: number => onChange({ ...settings, [key]: number }),
      }, key)) }),
      i.jsx("p", { className: "panelHint", children: "默认大小 0.6 倍、水平偏移 50、垂直偏移 -7。12 秒完成一次月相循环。水平正数向右、负数向左；垂直正数向下、负数向上。可与火箭同时开启，分别调整。" }),
    ],
  });
}
function exclusiveCrownSettings({ value, onChange }) {
  const settings = normalizeExclusiveCrown(value);
  return i.jsxs("details", {
    className: "panel exclusiveCrownPanel ornamentSettingsPanel",
    "data-gugu-collapse-id": "exclusive-crown-settings",
    children: [
      i.jsxs("summary", { className: "panelTitle", children: [
        i.jsx("h2", { children: "皇冠挂件设置" }),
        i.jsx("span", { className: "panelHint", children: "在当前主题开启对应特效，并为专属用户授予权限" }),
      ] }),
      i.jsx("div", { className: "simpleSliderStack", children: [
        ["scale", "皇冠大小", .1, 5, .1, "倍"],
        ["offsetX", "水平偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
        ["offsetY", "垂直偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
      ].map(([key, label, min, max, step, suffix]) => i.jsx(Ve, {
        label, min, max, step, suffix, value: settings[key],
        onInput: number => onChange({ ...settings, [key]: number }),
        onSlide: number => onChange({ ...settings, [key]: number }),
      }, key)) }),
      i.jsx("p", { className: "panelHint", children: "默认大小 0.8 倍、水平偏移 35、垂直偏移 -25。4 秒完成一次立体旋转。水平正数向右、负数向左；垂直正数向下、负数向上。可与火箭、月亮同时开启，分别调整。" }),
    ],
  });
}
function personalBorderFields(user,visual,update,dual) {
 const colors=personalColors(user),mode=colors.randomBadgeMode,base=visual.dualFormBorder;
 if(dual){
  const field=(key,label,fallback)=>i.jsxs('div',{className:'personalTint',children:[
   colorChip(i,label,colors[key]||base?.[key]||fallback,color=>update({[key]:color})),
   i.jsx('button',{type:'button',className:'secondary',disabled:!colors[key],onClick:()=>update({[key]:''}),children:colors[key]?'跟随全局':'已跟随全局'})
  ]},key);
  return i.jsxs('div',{className:'personalColors personalDual',children:[
   field('angelColor','专属天使外框','#efdaac'),field('devilColor','专属恶魔外框','#de496a')
  ]});
 }
 const paired=mode!=='gold',speed=colors.randomBadgeSpeed,first=user.randomBadgeColor||'#f6c453';
 return i.jsxs('div',{className:'personalColors',children:[
  i.jsxs('label',{children:['外圈样式',i.jsx('select',{'aria-label':'专属外圈样式',value:mode,onChange:e=>update({randomBadgeMode:e.target.value}),
    children:[['gold','纯色'],['duo','双色渐变'],['cycle','双色轮换'],['swap','双色换边']].map(([value,children])=>i.jsx('option',{value,children},value))})]}),
  paired&&i.jsxs('label',{children:[mode==='duo'?'渐变速度（秒）':mode==='cycle'?'轮换间隔（秒）':'换边间隔（秒）',
   i.jsx('input',{type:'number','aria-label':'专属外圈时间',min:.5,max:12,step:.1,defaultValue:speed,
    onBlur:e=>{const t=e.target.valueAsNumber,v=Number.isFinite(t)?Math.max(.5,Math.min(12,t)):speed;e.target.value=v;if(v!==speed)update({randomBadgeSpeed:v});},
    onKeyDown:e=>{if(e.key==='Enter')e.currentTarget.blur();}},user.id+'-'+speed)]}),
  colorChip(i,'专属外圈颜色',first,randomBadgeColor=>update({randomBadgeColor})),
  paired&&colorChip(i,'专属结束颜色',colors.randomBadgeColorEnd,randomBadgeColorEnd=>update({randomBadgeColorEnd})),
  paired&&i.jsx('span',{className:'badgeColorPreview'+(mode==='cycle'?' badgeCycle':mode==='swap'?' badgeSwap':''),
   style:{'--fullscreen-random-badge-color':first,'--badge-color-end':colors.randomBadgeColorEnd,'--fullscreen-random-badge-speed':speed+'s'},'aria-hidden':true})
 ]});
}
function dualFormBorderSettings({value,onChange}) {
 const settings=normalizeDualFormBorder(value);
 return i.jsxs("details",{className:"panel dualFormBorderPanel ornamentSettingsPanel","data-gugu-collapse-id":"dual-form-border-settings",children:[
  i.jsxs("summary",{className:"panelTitle",children:[i.jsx("h2",{children:"天使／恶魔双形态边框"}),i.jsx("span",{className:"panelHint",children:"在当前主题开启对应特效，并为专属用户授予权限"})]}),
  i.jsxs("div",{className:"effectColorRow",children:[
        colorChip(i,"天使外框",settings.angelColor||"#efdaac",angelColor=>onChange({...settings,angelColor})),
        colorChip(i,"恶魔外框",settings.devilColor||"#de496a",devilColor=>onChange({...settings,devilColor})),
        i.jsx("button",{type:"button",className:"secondary",onClick:()=>onChange({...settings,angelColor:"",devilColor:""}),children:"恢复原配色"})
      ]}),
      i.jsx("div",{className:"simpleSliderStack",children:dualFormSettingFields.map(([key,label,min,max,step,suffix])=>i.jsx(Ve,{label,min,max,step,suffix,value:settings[key],onInput:n=>onChange({...settings,[key]:n}),onSlide:n=>onChange({...settings,[key]:n})},key))}),
  i.jsx("p",{className:"panelHint",children:"在下方专属用户中打开天使／恶魔边框。开关只授予切换权限，首次为正常；该观众发送“切换”，或在前／后单侧多一个字（如“切换吧”“好切换”），按“正常 → 天使 → 恶魔 → 正常”循环，当前所有卡片同步并长期记住形态。变身中重复口令仅展示，不再次触发。天使／恶魔形态隐藏等级外圈和心跳，正常形态恢复；其他挂件独立显示。顶部装饰高度正数向上；三叉戟偏移正数向右、向下。"})
 ]});
}
function cowboyBorderSettings({value,onChange}) {
 const settings=normalizeCowboyBorder(value);
 return i.jsxs("details",{className:"panel cowboyBorderPanel ornamentSettingsPanel","data-gugu-collapse-id":"cowboy-border-settings",children:[
  i.jsxs("summary",{className:"panelTitle",children:[i.jsx("h2",{children:"西部牛仔外圈"}),i.jsx("span",{className:"panelHint",children:"在当前主题开启，并为专属用户授予权限"})]}),
  i.jsx("div",{className:"simpleSliderStack",children:cowboySettingFields.map(([key,label,min,max,step,suffix])=>i.jsx(Ve,{label,min,max,step,suffix,value:settings[key],onInput:n=>onChange({...settings,[key]:n}),onSlide:n=>onChange({...settings,[key]:n})},key))}),
  i.jsx("p",{className:"panelHint",children:"默认牛仔帽和盘鞭均为 65%。帽子挂在卡片左上角，皮鞭在右侧轻摆；西部牛仔外圈启用后替换等级外圈、彩虹心跳和天使／恶魔双形态，其他挂件仍可独立叠加。"})
 ]});
}
function exclusiveMoonBoatSettings({ value, onChange }) {
  const settings = normalizeExclusiveMoonBoat(value);
  return i.jsxs("details", {
    className: "panel exclusiveMoonBoatPanel ornamentSettingsPanel",
    "data-gugu-collapse-id": "exclusive-moon-boat-settings",
    children: [
      i.jsxs("summary", { className: "panelTitle", children: [
        i.jsx("h2", { children: "月亮船挂件设置" }),
        i.jsx("span", { className: "panelHint", children: "在当前主题开启对应特效，并为专属用户授予权限" }),
      ] }),
      i.jsx("div", { className: "simpleSliderStack", children: [
        ["scale", "月亮船大小", .1, 5, .1, "倍"],
        ["offsetX", "水平偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
        ["offsetY", "垂直偏移", -ornamentOffsetLimit, ornamentOffsetLimit, 1, "px"],
      ].map(([key, label, min, max, step, suffix]) => i.jsx(Ve, {
        label, min, max, step, suffix, value: settings[key],
        onInput: number => onChange({ ...settings, [key]: number }),
        onSlide: number => onChange({ ...settings, [key]: number }),
      }, key)) }),
      i.jsx("p", { className: "panelHint", children: "默认大小 0.6 倍、水平偏移 66、垂直偏移 -13。月牙、小船、狐狸依次入场，持续垂钓；狐狸、小船、月亮依次退场。水平正数向右、负数向左；垂直正数向下、负数向上。可与火箭、月亮、皇冠同时开启，分别调整。短停留弹幕会自动补足入场和退场时间。" }),
    ],
  });
}
function fullscreenRandomBadgeSettings({ effects, onChange }) {
  const ranges = renderedRanges(effects);
  const update = (key, patch) => onChange({ ...ranges, [key]: { ...ranges[key], ...patch } });
  const {levelField,toolbar,remove} = useRangeEditor(ranges,onChange,true);
  const effectSwitch = (key, field, label) => i.jsxs("label", { className: "switchLine", children: [
    i.jsx("input", { type: "checkbox", checked: ranges[key][field], onChange: event => update(key, { [field]: event.target.checked }), "aria-label": label }),
    i.jsx("span", { children: "启用" }),
  ] });
  return i.jsxs("section", {
    className: "panel fullscreenRandomBadgePanel",
    children: [
      i.jsxs("div", {
        className: "panelTitle",
        children: [
          i.jsx("h2", { children: "随机弹幕外圈" }),
          i.jsx("span", { className: "panelHint", children: "在当前主题开启外圈后生效" }),
        ],
      }),
      toolbar,
      i.jsx("div", {
        className: "tierList",
        children: Object.keys(ranges).map(key => {
          const h = ranges[key], gradient = h.mode !== "gold", tipId = `heartbeat-badge-tip-${key}`;
          return i.jsxs("details", {
            className: "tierEditor fullscreenRandomBadgeEditor",
            "data-badge-range": key, "data-gugu-collapse-id": "level-border-" + key, "data-gugu-collapse-stable": "true",
            children: [
              i.jsxs("summary", {
                className: "tierHeader",
                children: [
                  i.jsx("span", { className: "tierLevel", children: `Lv.${h.minLevel}-${h.maxLevel}` }),
                  i.jsx("span", { className: "tierNamePreview", children: h.name }),
                  i.jsxs("label", {
                    className: "switchLine tierEffectToggle",
                    children: [
                      i.jsx("input", { type: "checkbox", checked: h.enabled !== !1, onChange: (z) => update(key, { enabled: z.target.checked }) }),
                      i.jsx("span", { children: "启用" }),
                    ],
                  }),
                ],
              }),
              i.jsxs("div", {
                className: "tierFields",
                children: [
                  i.jsxs("label", {
                    children: [i.jsx("span", { children: "名称" }), i.jsx("input", { type: "text", value: h.name, maxLength: 80, onChange: (z) => update(key, { name: z.target.value }) })],
                  }),
                  levelField(key, "minLevel", "起始等级"),
                  levelField(key, "maxLevel", "结束等级"),
                  i.jsxs("label",{children:[i.jsx("span",{children:"外圈样式"}),i.jsxs("select",{value:h.mode,onChange:e=>update(key,{mode:e.target.value,speed:h.speed||1.8}),children:[
                    i.jsx("option",{value:"gold",children:"纯色"}),i.jsx("option",{value:"gradient",children:"流动渐变"}),i.jsx("option",{value:"duo",children:"双色渐变"}),
                    i.jsx("option",{value:"cycle",children:"双色轮换"}),i.jsx("option",{value:"swap",children:"双色换边"})
                  ]})]}),
                  i.jsxs("label", {
                    children: [i.jsx("span", { children: "外圈宽度" }), i.jsx("input", { type: "number", min: 0, max: 12, step: 1, value: h.width, onChange: (z) => update(key, { width: Number(z.target.value) }) })],
                  }),
                  gradient
                    ? i.jsxs("label", {
                        children: [i.jsx("span", { children: h.mode==="cycle" ? "轮换间隔（秒）" : h.mode==="swap" ? "换边间隔（秒）" : "渐变速度（秒）" }), i.jsx("input", { type: "number", min: 0.5, max: 12, step: 0.1, value: h.speed, onChange: (z) => update(key, { speed: Number(z.target.value) }) })],
                      })
                    : i.jsxs("label", {
                        children: [i.jsx("span", { children: "外圈颜色" }), i.jsx("input", { type: "color", value: h.color, onChange: (z) => update(key, { color: z.target.value }) })],
                      }),
                  ["duo","cycle","swap"].includes(h.mode) && i.jsxs("div",{className:"effectColorRow",style:{gridColumn:"1 / -1",padding:"4px 0"},children:[
                    colorChip(i,"起始颜色",h.color,color=>update(key,{color})),
                    colorChip(i,"结束颜色",h.colorEnd,colorEnd=>update(key,{colorEnd})),
                    i.jsx("span",{className:h.mode==="cycle"?"badgeColorPreview badgeCycle":h.mode==="swap"?"badgeColorPreview badgeSwap":"badgeColorPreview",
                      style:{"--fullscreen-random-badge-color":h.color,"--badge-color-end":h.colorEnd,"--fullscreen-random-badge-speed":h.speed+"s"},"aria-hidden":true})
                  ]}),
                  remove(key),
                  i.jsxs("div", { className: "badgeMotionSettings", children: [
                    i.jsxs("details", {
                      className: "badgeMotionCard heartbeatBadgeSettings",
                      "data-gugu-collapse-id": "heartbeat-border-" + key,
                      "data-gugu-collapse-stable": "true",
                      children: [
                        i.jsxs("summary", { className: "badgeMotionRow", children: [
                          i.jsx("span", { className: "badgeMotionTitle", children: "心跳外圈" }),
                          effectSwitch(key, "heartbeatEnabled", "心跳外圈"),
                          i.jsx("button", { type: "button", className: "heartbeatBadgeHelp", "aria-label": "心跳外圈帮助", "aria-describedby": tipId, children: "?" }),
                          i.jsx("span", { id: tipId, className: "heartbeatBadgeTip", role: "tooltip", children: "如果没有跳动，打开「Windows设置 → 辅助功能 → 视觉效果 → 动画效果」" }),
                        ] }),
                        i.jsxs("div", { className: "simpleSliderStack", children: [
                          ...[["heartbeatInterval", "心跳间隔", .65, 2.5, .05, "秒"], ["heartbeatStrength", "震荡强度", 3, 54, 1, "px"], ["heartbeatHeartSize", "爱心大小", 6, 60, 1, "px"]].map(([field, label, min, max, step, suffix]) => i.jsx(Ve, {
                            label, value: h[field], min, max, step, suffix,
                            onInput: value => update(key, { [field]: value }), onSlide: value => update(key, { [field]: value }),
                          }, field)),
                          i.jsx("p", { className: "panelHint", children: "四边随机心电震荡，回落后弹出两颗彩色爱心。" }),
                        ] }),
                      ],
                    }),
                    i.jsxs("details", {
                      className: "badgeMotionCard obfuscatedBadgeSettings",
                      "data-gugu-collapse-id": "obfuscated-border-" + key,
                      "data-gugu-collapse-stable": "true",
                      children: [
                        i.jsxs("summary", { className: "badgeMotionRow", children: [
                          i.jsx("span", { className: "badgeMotionTitle", children: "黑白乱码外圈" }),
                          effectSwitch(key, "obfuscatedEnabled", "黑白乱码外圈"),
                        ] }),
                        i.jsx("div", { className: "simpleSliderStack", children:
                          obfuscatedBorderFields.map(([field, label, min, max]) => i.jsx(Ve, {
                            label, value: h[field], min, max, step: 1, suffix: "px",
                            onInput: value => update(key, { [field]: value }), onSlide: value => update(key, { [field]: value }),
                          }, field)),
                        }),
                      ],
                    }),
                  ] }),

                ],
              }),
            ],
          }, key);
        }),
      }),
    ],
  });
}
const f0 = {
    running: !1,
    mode: "idle",
    roomId: "",
    socketUrl: "",
    connected: !1,
  },
  p0 = { running: !1, url: "", clients: 0 },
  m0 = {
    connected: !1,
    source: "unconfigured",
    message: "在线统计未连接",
    detail: "在线统计未连接",
  },
  h0 = {
    connected: !1,
    available: !1,
    currentVersion: lr,
    source: "unconfigured",
    message: "自动更新未连接",
  },
  v0 = [
    { key: "chat", label: "弹幕", hint: "文字与表情", Icon: Hc },
    {
      key: "gift",
      label: "礼物",
      hint: "礼物、会员开通、星守护开通",
      Icon: Uc,
    },
    { key: "enter", label: "进房", hint: "观众进入直播间", Icon: kp },
    { key: "like", label: "点赞", hint: "120 秒冷却", Icon: Bc },
    { key: "follow", label: "关注", hint: "关注提醒", Icon: Pp },
  ],
  Tc = rp,
  ml = [
    { name: "咕咕", amount: 0, message: "咕咕是世界上最厉害的灰狐狸" },
    { name: "雾野咕咕", amount: 6.6, message: "今天的弹幕也要闪闪发光" },
    { name: "Oni_Soup", amount: 18, message: "给咕咕加一份热乎乎的夜宵" },
    { name: "灰狐观察员", amount: 33, message: "这只咕咕值得一个漂亮的边框" },
  ];
function Ic(l) {
  return l.map((c) => `${c.id ?? ""}|${c.name}|${c.amount}|${c.message}`).join(`
`);
}
function Ve({
  label: l,
  value: c,
  inputValue: u = c,
  min: j,
  max: x,
  step: p = 1,
  suffix: h,
  inputOnly: D = !1,
  onInput: z,
  onSlide: E,
}) {
  const F = Number.isFinite(c) ? c : j,
    S = Number.isFinite(u) ? u : j,
    O = p < 1 ? Math.max(1, Math.ceil(Math.log10(1 / p))) : 0,
    I = O > 0 ? S.toFixed(O).replace(/\.0+$/u, "") : String(Math.round(S)),
    Z = h ? `${I}${h}` : I;
  const [N, re] = C.useState(I),
    [f, me] = C.useState(!1),
    $ = (oe) => {
      const Q = Number(oe.currentTarget.value);
      (Number.isFinite(Q) ? z(Math.min(x ?? Infinity, Math.max(j, Q))) : re(I), me(!1));
    };
  C.useEffect(() => {
    f || re(I);
  }, [I, f]);
  return i.jsxs("label", {
    className: "simpleSlider",
    children: [
      i.jsxs("span", {
        children: [i.jsx("b", { children: l }), i.jsx("em", { children: Z })],
      }),
      i.jsxs("div", {
        className: D ? "simpleNumberControl" : void 0,
        children: [
          !D &&
            i.jsx("input", {
              className: "visualRange",
              type: "range",
              min: j,
              max: x,
              step: p,
              value: F,
              onChange: (oe) => E(Number(oe.target.value)),
            }),
          i.jsx("input", {
            className: "visualNumber",
            type: "number",
            min: j,
            max: x,
            step: p,
            value: N,
            onFocus: () => me(!0),
            onChange: (oe) => re(oe.target.value),
            onBlur: (oe) => $(oe),
            onKeyDown: (oe) => {
              oe.key === "Enter" && oe.currentTarget.blur();
            },
          }),
        ],
      }),
    ],
  });
}
const z1 = [
  ["nickname", "昵称"],
  ["badges", "用户标签"],
  ["content", "弹幕正文"],
  ["giftLabel", "礼物文字"],
  ["giftCount", "礼物数量"],
];
function W1() {
  const l = document.activeElement;
  return l?.tagName === "INPUT" || l?.tagName === "TEXTAREA";
}
function DanmakuFontSelect(props) {
  const select = C.useRef(null);
  C.useLayoutEffect(() => {
    const element = select.current;
    return () => removeFontPicker(element);
  }, []);
  C.useLayoutEffect(() => { refreshFontPicker(select.current); });
  return i.jsx("select", { ...props, ref: select });
}
function k1({ label: l, value: c, onChange: u, fontOptions: j }) {
  const x = c ?? y1.content;
  return i.jsxs("section", {
    className: "textStyleEditor",
    children: [
      i.jsx("h4", { children: l }),
      i.jsxs("div", {
        className: "textStyleEditorBody",
        children: [
          i.jsxs("label", {
            className: "textStyleSelect",
            children: [
              i.jsx("span", { children: "字体" }),
              i.jsxs(DanmakuFontSelect, {
                value: x.fontFamily,
                onChange: (h) => u({ fontFamily: h.target.value }),
                children: [
                  i.jsx("option", { value: x.fontFamily, children: x.fontFamily === "system-ui" ? "系统默认" : x.fontFamily }),
                  j
                    .filter((h) => h.name !== x.fontFamily)
                    .map((h) => i.jsx("option", { value: h.name, children: h.name === "system-ui" ? "系统默认" : h.name }, h.name)),
                ],
              }),
            ],
          }),
          i.jsxs("label", {
            className: "textStyleFontSize",
            children: [
              i.jsx("span", { children: "字号" }),
              i.jsx("input", {
                type: "number",
                min: 1,
                max: 128,
                step: 1,
                value: x.fontSize,
                onChange: (h) => u({ fontSize: Number(h.target.value) }),
              }),
            ],
          }),
          i.jsx(Hn, { label: "文字颜色", value: x.color, onChange: (h) => u({ color: h }) }),
          i.jsxs("div", {
            className: "textStyleToggles",
            children: [
              i.jsx("button", {
                className: x.fontWeight >= 700 ? "selected" : "",
                onClick: () => u({ fontWeight: x.fontWeight >= 700 ? 400 : 700 }),
                children: "加粗",
              }),
              i.jsx("button", {
                className: x.fontStyle === "italic" ? "selected" : "",
                onClick: () => u({ fontStyle: x.fontStyle === "italic" ? "normal" : "italic" }),
                children: "斜体",
              }),
              i.jsx("button", {
                className: x.textDecoration === "underline" ? "selected" : "",
                onClick: () =>
                  u({ textDecoration: x.textDecoration === "underline" ? "none" : "underline" }),
                children: "下划线",
              }),
            ],
          }),
          i.jsx(Hn, {
            label: "描边颜色",
            value: x.outlineColor,
            onChange: (h) => u({ outlineColor: h }),
          }),
          i.jsxs("label", {
            className: "textStyleOutlineWidth",
            children: [
              i.jsx("span", { children: "描边宽度" }),
              i.jsx("input", {
                type: "number",
                min: 0,
                max: 12,
                step: 1,
                value: x.outlineWidth,
                onChange: (h) => u({ outlineWidth: Number(h.target.value) }),
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function y0(l) {
  return l.connected ? "已连接" : l.running ? "连接中" : "未连接";
}
function b0(l) {
  const c = l.extraInfo;
  return c
    ? Date.now() - c.updatedAt > 18e3
      ? "状态超时"
      : ({
          idle: "未启动",
          opening: "打开中",
          loading: "准备中",
          signing: "签名中",
          connecting: "连接中",
          connected: "已连接",
          disconnected: "已断开",
          error: "异常",
        }[c.state] ?? c.text)
    : "未启动";
}
function g0(l) {
  const c = l.extraInfo;
  return c
    ? Date.now() - c.updatedAt > 18e3
      ? "error"
      : c.state === "connected"
        ? "online"
        : ["opening", "loading", "signing", "connecting"].includes(c.state)
          ? "busy"
          : ["disconnected", "error"].includes(c.state)
            ? "error"
            : "idle"
    : "idle";
}
function x0(l) {
  const c = l.extraInfo;
  if (!c) return "开启礼物后会显示真实连接状态";
  const u = [c.text];
  return (
    c.messageCount && u.push(`已收到 ${c.messageCount} 条`),
    c.lastMessageAt && u.push(`最后 ${new Date(c.lastMessageAt).toLocaleTimeString()}`),
    u.join(" · ")
  );
}
function w0(l, c) {
  if (!l.running || !c.messages.gift) return !1;
  const u = l.extraInfo;
  return !u || Date.now() - u.updatedAt > 18e3
    ? !0
    : ["disconnected", "error", "idle"].includes(u.state);
}
function specialUserEntryMedia({ user, rules, onChange }) {
  const ruleId = user.entryMediaRuleId ?? "";
  const missing = ruleId && !rules.some(rule => rule.id === ruleId);
  return i.jsxs("div", { className: "specialUserEntryMedia", children: [
    i.jsxs("label", { children: [
      i.jsx("span", { children: "进场触发礼物媒体" }),
      i.jsxs("select", { value: ruleId, "aria-label": "进场触发礼物媒体",
        onChange: event => onChange({ entryMediaRuleId: event.target.value }), children: [
          i.jsx("option", { value: "", children: "不触发" }),
          missing && i.jsx("option", { value: ruleId, children: "已选规则不可用" }),
          ...rules.map(rule => i.jsx("option", { value: rule.id, children: rule.name + (rule.enabled ? "" : "（已关闭）") }, rule.id)),
        ],
      }),
    ] }),
    ruleId && i.jsx(Ve, { label: "进场冷却", value: user.entryMediaCooldown ?? defaultEntryMediaCooldown,
      min: 0, max: 1440, step: .1, suffix: "分钟", inputOnly: true,
      onInput: value => onChange({ entryMediaCooldown: normalizeEntryMediaCooldown(value) }),
    }),
  ] });
}
function j0() {
  var Rt;
  const [l, c] = C.useState(mt),
    [u, j] = C.useState(f0),
    [x, p] = C.useState([]),
    [h, z] = C.useState(""),
    [E, F] = C.useState(p0),
    [S, O] = C.useState(!1),
    [I, Z] = C.useState(!1),
    [ae, te] = C.useState(0),
    [G, ue] = C.useState(ml),
    [se, H] = C.useState(m0),
    [de, be] = C.useState(h0),
    [entryMediaRules, setEntryMediaRules] = C.useState([]),
    [Qe, fn] = C.useState(!1),
    [Fe, je] = C.useState("idle"),
    [Ze, Oe] = C.useState("登录后可采集礼物等额外信息"),
    ye = C.useRef(mt),
    me = C.useRef(mt),
    L = C.useRef(!1),
    K = C.useRef(),
    R = C.useRef(),
    b = C.useRef(0),
    N = C.useRef(Ic(ml)),
    re = C.useRef(!1),
    f = C.useRef(0);
  (C.useEffect(() => {
    let composing = false;
    const beginComposition = () => { composing = true; };
    const endComposition = () => { composing = false; };
    document.addEventListener("compositionstart", beginComposition, true);
    document.addEventListener("compositionend", endComposition, true);
    let awaitingRuleOptions = true;
    const unsubscribeRuleOptions = window.gugu.onGiftMediaRuleOptions?.(options => {
      awaitingRuleOptions = false;
      setEntryMediaRules(options);
    });
    window.gugu.giftMediaRuleOptions?.().then(options => {
      if (awaitingRuleOptions) setEntryMediaRules(options);
    }).catch(() => {});
    const initialConfig = window.gugu.getConfig().then((Ie) => {
      ((ye.current = Ie), (me.current = Ie), c(Ie));
    });
    window.guguFlushConfiguration = async () => {
      if (composing) throw new Error("请先完成弹幕姬设置中的输入法输入。");
      document.activeElement?.blur();
      await initialConfig;
      const saved = await flushDanmakuConfiguration({ timer: K, pending: R, draft: ye, revision: b, save: value => window.gugu.saveConfig(value) });
      ye.current = saved;
      me.current = saved;
      L.current = false;
      c(saved);
      O(false);
    };
    (
      window.gugu.getCaptureStatus().then(j),
      window.gugu.listFonts().then(p),
      window.gugu.getBrowserCaptureUrl().then(z),
      window.gugu.getBrowserCaptureStatus().then(F));
    const v = setInterval(() => {
        window.gugu
          .getBrowserCaptureStatus()
          .then(F)
          .catch(() => {});
      }, 5e3),
      le = window.gugu.onConfigChanged((Ie) => {
        ((me.current = Ie), !R.current && !L.current && !W1() && ((ye.current = Ie), c(Ie)));
      }),
      xe = window.gugu.onCaptureStatus(j);
    return () => {
      awaitingRuleOptions = false;
      unsubscribeRuleOptions?.();
      (le(), xe(), clearInterval(v), K.current && clearTimeout(K.current));
      delete window.guguFlushConfiguration;
      document.removeEventListener("compositionstart", beginComposition, true);
      document.removeEventListener("compositionend", endComposition, true);
    };
  }, []),
    C.useEffect(() => {
      xi(wi(l, !1));
    }, [l]),
    C.useEffect(() => {
      const v = setInterval(() => {
        te((le) => (le + 1) % Math.max(1, G.length));
      }, 7600);
      return () => clearInterval(v);
    }, [G.length]),
    C.useEffect(() => {
      ae >= G.length && te(0);
    }, [ae, G.length]),
    C.useEffect(() => {
      let v = !1;
      const le = (Ae) => {
          if (v || Ae.length === 0) return;
          const _n = Ic(Ae);
          _n !== N.current && ((N.current = _n), ue(Ae), te(0));
        },
        xe = () => {
          window.gugu
            .getSponsorMessages(!0)
            .then((Ae) => {
              Ae.messages.length > 0 && le(Ae.messages);
            })
            .catch(() => {});
        };
      xe();
      const Ie = setInterval(xe, 15 * 1e3);
      return () => {
        ((v = !0), clearInterval(Ie));
      };
    }, []),
    C.useEffect(() => {
      const v = () => {
        window.gugu
          .getOnlineUsageStatus()
          .then(H)
          .catch(() => {
            H({
              connected: !1,
              source: "error",
              message: "在线统计连接失败",
              detail: "在线统计连接失败",
              updatedAt: Date.now(),
            });
          });
      };
      v();
      const le = setInterval(v, 1e4);
      return () => clearInterval(le);
    }, []));
  // Toolbox console owns announcement checks.

  const U = C.useCallback((v) => {
      K.current && clearTimeout(K.current);
      R.current = void 0;
      ((ye.current = v), c(v));
      const le = b.current + 1;
      b.current = le;
      void window.gugu.saveConfig(v).then((xe) => {
        le === b.current && ((me.current = xe), !W1() && ((ye.current = xe), c(xe)));
      });
    }, []),
    D = C.useCallback(async () => {
      Z(!0);
      const v = await window.gugu.saveConfig(ye.current);
      return (
        window.gugu
          .getBrowserCaptureStatus()
          .then(F)
          .catch(() => {}),
        (ye.current = v),
        (me.current = v),
        (L.current = !1),
        c(v),
        O(!1),
        Z(!1),
        window.gugu
          .getOnlineUsageStatus()
          .then(H)
          .catch(() => {}),
        window.gugu
          .checkForUpdates(!0)
          .then(be)
          .catch(() => {}),
        v
      );
    }, []),
    J = C.useCallback(async (v) => {
      ((ye.current = v), c(v), Z(!0));
      const le = await window.gugu.saveConfig(v);
      return (
        window.gugu
          .getBrowserCaptureStatus()
          .then(F)
          .catch(() => {}),
        (ye.current = le),
        (me.current = le),
        (L.current = !1),
        c(le),
        O(!1),
        Z(!1),
        le
      );
    }, []),
    q = C.useCallback((v) => {
      b.current += 1;
      const le = { ...ye.current, visual: updateThemeVisual(ye.current.visual, v, themeVisualDefaults) };
      ((ye.current = le), c(le));
      ((R.current = le),
        K.current && clearTimeout(K.current),
        (K.current = setTimeout(async () => {
          const Ie = R.current;
          if (!Ie) return;
          R.current = void 0;
          const Ae = b.current + 1;
          b.current = Ae;
          const _n = await window.gugu.saveConfig(Ie);
          Ae === b.current && ((me.current = _n), !L.current && !W1() && ((ye.current = _n), c(_n), O(!1)));
        }, 400)));
    }, []),
    fe = C.useCallback(async () => {
      (L.current && (await D()), j(await window.gugu.startCapture()));
    }, [D]),
    Re = C.useCallback(async () => {
      (L.current && (await D()), j(await window.gugu.retryExtraInfoCapture()));
    }, [D]),
    Zr = C.useCallback(async () => {
      if (!re.current) {
        ((re.current = !0), je("busy"), Oe("正在打开浏览器并检测登录态"));
        try {
          const v = await window.gugu.openDouyinLogin();
          (Oe(v.message),
            v.ok
              ? ((f.current = 0), je("ok"))
              : v.pending
                ? ((f.current = Date.now() + 300 * 1e3), je("pending"))
                : je("idle"));
        } catch (v) {
          (Oe(v instanceof Error ? v.message : "登录态获取失败"), je("error"));
        } finally {
          re.current = !1;
        }
      }
    }, []);
  C.useEffect(() => {
    let v = !1;
    const le = (Ie) => {
      re.current ||
        (Ie && (je("busy"), Oe("正在读取当前浏览器登录态")),
        window.gugu
          .getDouyinLoginStatus()
          .then((Ae) => {
            if (!(v || re.current)) {
              if ((Oe(Ae.message), Ae.ok)) {
                ((f.current = 0), je("ok"));
                return;
              }
              if (Date.now() < f.current) {
                je("pending");
                return;
              }
              je("idle");
            }
          })
          .catch((Ae) => {
            v ||
              re.current ||
              (Oe(Ae instanceof Error ? Ae.message : "未读到真实抖音登录 cookie"),
              je(Date.now() < f.current ? "pending" : "idle"));
          }));
    };
    le(!0);
    const xe = setInterval(() => le(!1), 5e3);
    return () => {
      ((v = !0), clearInterval(xe));
    };
  }, []);
  const It = C.useCallback(async () => {
      if (!Qe) {
        fn(!0);
        try {
          const v = await window.gugu.checkForUpdates(!0);
          if ((be(v), v.available && v.downloadUrl)) {
            const le = await window.gugu.downloadUpdate(v.downloadUrl, v.latestVersion ?? "latest");
            be({ ...v, message: le.message });
          }
        } catch (v) {
          be({
            connected: !1,
            available: !1,
            currentVersion: lr,
            source: "error",
            message: v instanceof Error ? v.message : "更新处理失败",
            updatedAt: Date.now(),
          });
        } finally {
          fn(!1);
        }
      }
    }, [Qe]),
    ke = (v) => q(v),
    or = C.useCallback(
      (v) => {
        const le = Math.min(1.25, Math.max(0.7, v / 100));
        J({ ...ye.current, controlScale: le });
      },
      [J],
    ),
    ur = (v) => {
      ke({ themeCss: { ...mi, ...l.visual.themeCss, [l.visual.cardSkin]: v } });
    },
    Pn = u.connected === !0,
    Jr = Pn ? String(u.roomId || "").trim() : "",
    zn = u.extraInfo,
    ht = zn ? Date.now() - zn.updatedAt <= 18e3 : !1,
    Wn = zn !== void 0 && ht && (zn.connected || zn.relayConnected || zn.socketConnected),
    cr = E.running && E.clients > 0,
    Pt = u.running && (cr || Wn),
    dr = Pn ? "直播间已连接" : "直播间未连接",
    fr = Pt ? "浏览器已采集" : "浏览器未采集",
    ea =
      Fe === "busy"
        ? "登录抖音号 检测中"
        : Fe === "pending"
          ? "登录抖音号 等待登录"
          : Fe === "ok"
            ? "登录抖音号 已登录"
            : "登录抖音号 未登录",
    pr = Pn ? "已连接直播间 " + (Jr || "") : "未连接",
    _t = !Pn && !u.running ? "没有开始连接。" : Pt ? "浏览器已采集。" : "正在连接采集页。",
    na = E.running
      ? E.clients > 0
        ? "运行中 · " + E.clients + " 个连接"
        : "运行中 · 等待 OBS 连接"
      : E.lastError
        ? "异常 · " + E.lastError
        : "未启动",
    Gn = x.filter((v) => v.source === "user"),
    Qn = x.filter((v) => v.source !== "user"),
    ji = ir(l.visual.cardSkin)
      ? (refreshBuiltInThemeCss(l.visual.themeCss)[l.visual.cardSkin] ?? mi[l.visual.cardSkin])
      : "",
    Lt = G[ae % Math.max(1, G.length)] ?? ml[0],
    ta = se.connected && se.online !== void 0 ? se.online : "--",
    ki = se.detail || se.message || "在线统计",
    Ot = Math.round((l.controlScale ?? mt.controlScale) * 100),
    mr = Qe
      ? "更新中"
      : de.available
        ? `可更新 v${de.latestVersion ?? ""}`
        : de.connected
          ? "已是最新"
          : "检查更新";
  const currentCustomTheme = l.visual.customThemes.find((theme) => theme.id === l.visual.cardSkin);
  const randomII = l.visual.cardSkin === "fullscreenRandomII";
  const m1 = Object.fromEntries(
    z1.map(([v]) => [
      v,
      { ...y1[v], ...(currentCustomTheme
        ? currentCustomTheme.styles.chat.textStyles?.[v]
        : getThemeTextStyles(l.visual)[v]) },
    ]),
  );
  const n1 = (v, h) =>
    ke({
      themeTextStyles: {
        ...l.visual.themeTextStyles,
        [l.visual.cardSkin]: { ...m1, [v]: { ...m1[v], ...h } },
      },
      ...(currentCustomTheme ? {
        customThemes: l.visual.customThemes.map((theme) => theme.id === currentCustomTheme.id ? {
          ...theme,
          styles: Object.fromEntries(Object.entries(theme.styles).map(([variant, style]) => [variant, {
            ...style,
            textStyles: { ...style.textStyles, [v]: { ...style.textStyles?.[v], ...h } },
          }])),
        } : theme),
      } : {}),
    });
  return i.jsxs("main", {
    className: "controlRoot simpleControlRoot",
    children: [
      i.jsxs("header", {
        className: "simpleHeader",
        children: [
          i.jsxs("div", {
            className: "simpleBrand",
            children: [
              i.jsxs("div", {
                children: [
                  i.jsx("h1", { children: bl }),
                  i.jsxs("span", { children: ["v", lr] }),
                  i.jsxs("div", {
                    className: "brandSignalRow",
                    children: [
                      i.jsxs("button", {
                        className: `brandUpdateButton ${de.available ? "hasUpdate" : ""}`,
                        onClick: It,
                        disabled: Qe,
                        title: de.message || "检查更新",
                        children: [
                          de.available ? i.jsx(Ac, { size: 13 }) : i.jsx(jc, { size: 13 }),
                          i.jsx("span", { children: mr }),
                        ],
                      }),
                      i.jsxs("span", {
                        className: `brandOnlineMetric state-${se.connected ? "online" : "offline"}`,
                        title: ki,
                        children: [
                          i.jsx(fi, { size: 12 }),
                          i.jsx("b", { children: ta }),
                          i.jsx("em", { children: "人正在使用" }),
                        ],
                      }),
                      i.jsxs("button", {
                        className: "brandDonateButton",
                        onClick: () => void window.gugu.openDonateWindow(),
                        title: "\\u6253\\u5f00\\u6295\\u5582\\u7559\\u8a00",
                        children: [
                          i.jsx(Bc, { size: 13 }),
                          i.jsx("span", { children: "投喂留言" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              i.jsxs("p", { children: [o0, i.jsx("i", { children: u0 })] }),
            ],
          }),
          i.jsxs("div", {
            className: "simpleTopActions",
            children: [
              i.jsxs("div", {
                className: `simpleStatus state-${u.connected ? "online" : u.running ? "busy" : "idle"}`,
                children: [i.jsx(fi, { size: 16 }), i.jsx("b", { children: y0(u) })],
              }),
            ],
          }),
        ],
      }),
      i.jsxs("section", {
        className: "connectionPanel",
        children: [
          i.jsxs("div", {
            className: "connectionStatusRow",
            children: [
              i.jsxs("span", {
                className: `connectionTag ${Pn ? "isOn" : "isOff"}`,
                title: dr,
                children: [i.jsx(fi, { size: 12 }), i.jsx("b", { children: dr })],
              }),
              i.jsxs("span", {
                className: `connectionTag ${Pt ? "isOn" : "isOff"}`,
                title: fr,
                children: [i.jsx(jc, { size: 12 }), i.jsx("b", { children: fr })],
              }),
              i.jsxs("button", {
                id: "openLogin",
                className: `connectionLoginButton state-${Fe}`,
                onClick: Zr,
                title: Ze,
                children: [
                  i.jsx(wp, { size: 13 }),
                  i.jsxs("span", {
                    children: [
                      i.jsx("b", { children: "登录抖音号" }),
                      i.jsx("em", { children: ea.replace("登录抖音号 ", "") }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          i.jsx("div", {
            className: "connectionHero",
            children: i.jsxs("div", {
              children: [
                i.jsx("span", {
                  className: "stepBadge",
                  children: "直播间连接",
                }),
                i.jsx("strong", { children: pr }),
                i.jsx("p", { id: "roomSub", children: _t }),
              ],
            }),
          }),
          i.jsxs("div", {
            className: "connectionCard",
            children: [
              i.jsxs("div", {
                className: "connectionCardTitle",
                children: [
                  i.jsx("h2", { children: "直播间连接" }),
                  i.jsx("p", { children: "支持分享链接、抖音号、房间号。" }),
                ],
              }),
              i.jsxs("div", {
                className: "connectGrid",
                children: [
                  i.jsxs("label", {
                    children: [
                      i.jsx("span", {
                        children: "主播抖音号 / 分享链接 / 房间号",
                      }),
                      i.jsx("input", {
                        value: l.douyinId,
                        onChange: (v) => U({ ...l, douyinId: v.target.value }),
                        placeholder: "*Grey_Fox*",
                      }),
                    ],
                  }),
                  i.jsxs("label", {
                    children: [
                      i.jsx("span", { children: "历史记录" }),
                      i.jsxs("select", {
                        value: "",
                        disabled: l.douyinIdHistory.length === 0,
                        onChange: (v) => {
                          v.target.value && U({ ...l, douyinId: v.target.value });
                        },
                        children: [
                          i.jsx("option", { value: "", children: "选择历史" }),
                          l.douyinIdHistory.map((v) =>
                            i.jsx("option", { value: v, children: v }, v),
                          ),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              i.jsxs("div", {
                className: "connectionActions",
                children: [
                  i.jsxs("button", {
                    className: "heroStart",
                    onClick: fe,
                    disabled: u.running,
                    children: [i.jsx(Np, { size: 20 }), "开始采集"],
                  }),
                  i.jsxs("button", {
                    className: "heroStop",
                    onClick: () => window.gugu.stopCapture().then(j),
                    disabled: !u.running,
                    children: [i.jsx(Ip, { size: 18 }), "取消连接"],
                  }),
                ],
              }),
              i.jsx("p", {
                className: "connectionNotice",
                id: "connectionNotice",
                children: u.lastError || "输入抖音号、分享链接或房间号后，点击开始采集即可。",
              }),
            ],
          }),
        ],
      }),
      i.jsxs("div", {
        className: "simpleLayout",
        children: [
          i.jsxs("section", {
            className: "simpleMain danmakuWorkspaceMain",
            children: [
              i.jsxs("div", {
                className: "simpleCard captureCard contentCard",
                children: [
                  i.jsxs("div", {
                    className: "simpleCardTitle",
                    children: [
                      i.jsx("span", { children: i.jsx(Hc, { size: 16 }) }),
                      i.jsxs("div", {
                        children: [
                          i.jsx("h2", { children: "展示内容" }),
                          i.jsx("p", {
                            children: "选择需要出现在弹幕窗口中的直播间信息。",
                          }),
                        ],
                      }),
                    ],
                  }),
                  i.jsx("div", {
                    className: "simpleCaptureGrid",
                    children: v0.map((v) => {
                      const le = l.messages[v.key];
                      return i.jsxs(
                        "button",
                        {
                          className: le ? "selected" : "",
                          onClick: () =>
                            J({
                              ...l,
                              messages: { ...l.messages, [v.key]: !le },
                            }),
                          children: [
                            i.jsx(v.Icon, { size: 18 }),
                            i.jsxs("span", {
                              children: [
                                i.jsx("b", { children: v.label }),
                                i.jsx("em", { children: v.hint }),
                              ],
                            }),
                            le && i.jsx(wc, { size: 16 }),
                          ],
                        },
                        v.key,
                      );
                    }),
                  }),
                  i.jsxs("div", {
                    className: `extraInfoState state-${g0(u)}`,
                    children: [
                      i.jsx(fi, { size: 15 }),
                      i.jsxs("span", {
                        children: [
                          i.jsx("b", { children: `额外信息抓取：${b0(u)}` }),
                          i.jsx("em", { children: x0(u) }),
                        ],
                      }),
                      i.jsxs("button", {
                        className: "extraInfoRetry",
                        onClick: Re,
                        disabled: !w0(u, l),
                        title: l.messages.gift ? "重新连接额外信息抓取页" : "请先开启礼物采集",
                        children: [i.jsx(hi, { size: 14 }), "重试"],
                      }),
                    ],
                  }),
                ],
              }),
              i.jsxs("div", {
                className: "simpleCard outputCard",
                children: [
                  i.jsxs("div", {
                    className: "simpleCardTitle",
                    children: [
                      i.jsx("span", { children: i.jsx(jp, { size: 16 }) }),
                      i.jsxs("div", {
                        children: [
                          i.jsx("h2", { children: "窗口与浏览器源" }),
                          i.jsx("p", {
                            children: "控制弹幕窗口和 OBS 浏览器源。",
                          }),
                        ],
                      }),
                    ],
                  }),
                  i.jsxs("div", {
                    className: "windowTools",
                    children: [
                      i.jsxs("button", {
                        className: l.showOverlay ? "selected" : "",
                        onClick: () => J({ ...l, showOverlay: !l.showOverlay }),
                        children: [
                          l.showOverlay ? i.jsx(yp, { size: 17 }) : i.jsx(bp, { size: 17 }),
                          l.showOverlay ? "隐藏弹幕窗口" : "显示弹幕窗口",
                        ],
                      }),
                      i.jsxs("button", {
                        className: l.mouseIgnore ? "selected" : "",
                        onClick: () => J({ ...l, mouseIgnore: !l.mouseIgnore }),
                        children: [
                          i.jsx(Cp, { size: 17 }),
                          l.mouseIgnore ? "关闭鼠标穿透" : "开启鼠标穿透",
                        ],
                      }),
                    ],
                  }),
                                    i.jsx("p", {
                    className: "captureNotice",
                    children:
                      "透明底建议使用直播伴侣的游戏采集；窗口采集在 Win10 上可能出现黑底或黑边。",
                  }),
                  i.jsxs("label", {
                    children: [
                      i.jsxs("span", {
                        className: "browserCaptureLabel",
                        children: [
                          "浏览器捕获地址",
                          i.jsx("em", {
                            className: E.running ? "isOnline" : "isOffline",
                            children: na,
                          }),
                        ],
                      }),
                      i.jsxs("div", {
                        className: "copyField",
                        children: [
                          i.jsx("input", { value: h, readOnly: !0 }),
                          i.jsx("button", {
                            onClick: () => {
                              var v;
                              (window.gugu
                                .getBrowserCaptureStatus()
                                .then(F)
                                .catch(() => {}),
                                (v = navigator.clipboard) == null || v.writeText(h));
                            },
                            title: "复制地址",
                            children: i.jsx(Fc, { size: 16 }),
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          i.jsxs("aside", {
            className: "simpleSide danmakuWorkspaceSide",
            children: [
              i.jsxs("div", {
                className: "simpleCard themeCard appearanceCard",
                children: [
                  i.jsxs("div", {
                    className: "simpleCardTitle",
                    children: [
                      i.jsx("span", { children: i.jsx(zp, { size: 16 }) }),
                      i.jsxs("div", {
                        children: [
                          i.jsx("h2", { children: "选择主题" }),
                          i.jsxs("p", { className: "currentThemeHint", children: ["当前主题：", Tc[l.visual.cardSkin] ?? l.visual.customThemes.find((v) => v.id === l.visual.cardSkin)?.name ?? l.visual.cardSkin, " · 外观按主题保存，专属用户共用。"] }),
                        ],
                      }),
                    ],
                  }),
                  [false,true].map(full => i.jsxs("section", {
                    className: "skinCategory",
                    "aria-label": full ? "全屏主题" : "固定主题",
                    children: [
                      i.jsx("h3", { children: full ? "全屏主题" : "固定主题" }),
                      i.jsxs("div", {className:"simpleSkinGrid", children:[
                        ip.filter(skin => isRandomSkin(skin) === full).map(skin =>
                          i.jsx("button", {
                            className: l.visual.cardSkin === skin ? "selected" : "",
                            "data-skin":skin, "aria-pressed":l.visual.cardSkin===skin,
                            onClick: () => ke({ cardSkin: skin }),
                            children: Tc[skin],
                          },skin)
                        ),
                        !full && l.visual.customThemes.map((v) =>
                          i.jsx(
                            "button",
                            {
                              className: l.visual.cardSkin === v.id ? "selected" : "",
                              onClick: () => {
                                if (l.visual.cardSkin === v.id) {
                                  window.gugu.openThemeStudio();
                                  return;
                                }
                                ke({ cardSkin: v.id });
                              },
                              title: v.description || v.name,
                              children: v.name,
                            },
                            v.id,
                          ),
                        ),
                        !full && i.jsx("button", {
                          className: "skinCreateTile",
                          onClick: () => void window.gugu.openThemeStudio(),
                          title: "打开自定义主题工作室",
                          "aria-label": "打开自定义主题工作室",
                          children: i.jsx(yi, { size: 22 }),
                        }),
                      ]}),
                    ],
                  },full ? "fullscreen" : "fixed")),
                  i.jsxs("div", {
                    className: "objectSettingsGrid",
                    children: [
                      randomII && i.jsx(paletteSettings, { runtime:i,value:l.visual.randomIIPalette,
                        design:badgeDesign(l.visual.identityBadges),onChange:randomIIPalette=>ke({randomIIPalette}) }),
                      i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "整体画面" }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              !isRandomSkin(l.visual.cardSkin) && i.jsx(Ve, {
                                label: "卡片宽度", suffix:"px",
                                value: l.visual.cardWidth,
                                min: 100,
                                max: 1200,
                                inputOnly: !0,
                                onInput: (v) => ke({ cardWidth: v }),
                                onSlide: (v) => q({ cardWidth: v }),
                              }),
                              isRandomSkin(l.visual.cardSkin) &&
                                i.jsx(Ve, {
                                  label: "全屏随机字号", suffix:"px",
                                  value: l.visual.fullscreenRandomSize,
                                  min: 1,
                                  max: 128,
                                  onInput: (v) => ke({ fullscreenRandomSize: v }),
                                  onSlide: (v) => q({ fullscreenRandomSize: v }),
                                }),
                              !isRandomSkin(l.visual.cardSkin) && i.jsx(Ve, {
                                label: "整体缩放",
                                value: Math.round(l.visual.scale * 100),
                                inputValue: Math.round(l.visual.scale * 100),
                                min: 1,
                                max: 600,
                                suffix: "%",
                                onInput: (v) => ke({ scale: v / 100 }),
                                onSlide: (v) => q({ scale: v / 100 }),
                              }),
                              i.jsx(Ve, {
                                label: "弹幕间距", suffix:"px",
                                value: l.visual.gap,
                                min: 1,
                                max: 128,
                                onInput: (v) => ke({ gap: v }),
                                onSlide: (v) => q({ gap: v }),
                              }),
                              i.jsx(Ve, {
                                label: "背景不透明度",
                                value: Math.round(l.visual.opacity * 100),
                                inputValue: Math.round(l.visual.opacity * 100),
                                min: 0,
                                max: 100,
                                suffix: "%",
                                onInput: (v) => ke({ opacity: v / 100 }),
                                onSlide: (v) => q({ opacity: v / 100 }),
                              }),
                              i.jsx(Ve, {
                                label: "边框不透明度",
                                value: Math.round(l.visual.borderOpacity * 100),
                                inputValue: Math.round(l.visual.borderOpacity * 100),
                                min: 0,
                                max: 100,
                                suffix: "%",
                                onInput: (v) => ke({ borderOpacity: v / 100 }),
                                onSlide: (v) => q({ borderOpacity: v / 100 }),
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "显示数量与时长" }),
                          i.jsx("p", {
                            className: "objectSettingsHint",
                            children: "超过显示上限时，最早出现的弹幕会先退出。",
                          }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              i.jsx(Ve, {
                                label: "最多同时显示", suffix:"条",
                                value: l.visual.maxVisible,
                                min: 1,
                                max: 40,
                                inputOnly: !0,
                                onInput: (v) => ke({ maxVisible: v }),
                                onSlide: (v) => q({ maxVisible: v }),
                              }),
                              i.jsx("button", {
                                className: `durationToggle ${l.visual.displayDurationEnabled ? "selected" : ""}`,
                                onClick: () => ke({ displayDurationEnabled: !l.visual.displayDurationEnabled }),
                                children: l.visual.displayDurationEnabled
                                  ? "已启用弹幕消失时间"
                                  : "启用弹幕消失时间",
                              }),
                              i.jsx(Ve, {
                                label: "弹幕消失时间",
                                value: l.visual.displayDurationSeconds,
                                min: 1,
                                suffix: "秒",
                                inputOnly: !0,
                                onInput: (v) => ke({ displayDurationEnabled: !0, displayDurationSeconds: v }),
                                onSlide: (v) => q({ displayDurationEnabled: !0, displayDurationSeconds: v }),
                              }),
                              isRandomSkin(l.visual.cardSkin) &&
                                i.jsx(Ve, {
                                  label: "全屏随机等待",
                                  value: l.visual.fullscreenRandomHoldSeconds,
                                  min: 0.2,
                                  step: 0.1,
                                  suffix: "秒",
                                  inputOnly: !0,
                                  onInput: (v) => ke({ fullscreenRandomHoldSeconds: v }),
                                  onSlide: (v) => q({ fullscreenRandomHoldSeconds: v }),
                                }),
                              isRandomSkin(l.visual.cardSkin) && i.jsx(Ve, {
                                label: "全屏随机晃动强度",
                                value: l.visual.fullscreenRandomMotion,
                                min: 0,
                                max: 12,
                                step: 1,
                                suffix: "像素",
                                onInput: (v) => ke({ fullscreenRandomMotion: v }),
                                onSlide: (v) => q({ fullscreenRandomMotion: v }),
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "昵称显示与样式" }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              i.jsxs("div", { className: "nicknameModeRow", children: [
                                i.jsx("span",{children:"昵称显示"}),
                                i.jsx("select",{ "aria-label":"昵称显示", value:l.visual.nicknameMode || "full",onChange:e=>ke({nicknameMode:e.target.value}),
                                  children:[["full","完整显示"],["limit","限制字数"],["hidden","隐藏昵称"]].map(([value,children])=>i.jsx("option",{value,children},value)) }),
                                l.visual.nicknameMode==="limit" && i.jsxs("label",{children:["前 ",i.jsx("input",{type:"number", min:1, max:999, "aria-label":"显示字数",defaultValue:l.visual.nicknameLimit || 3,
                                  onChange:e=>{if(e.target.validity.valid && e.target.value) q({nicknameLimit:Number(e.target.value)})},
                                  onBlur:e=>e.target.value=l.visual.nicknameLimit||3}, l.visual.cardSkin)," 字 + …"]})
                              ]}),
                              l.visual.nicknameMode !== "hidden" && i.jsx(k1, {
                                label: "昵称",
                                value: m1.nickname,
                                fontOptions: [...Gn, ...Qn],
                                onChange: (x) => n1("nickname", x),
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "弹幕正文" }),
                          i.jsx("p", {
                            className: "objectSettingsHint",
                            children:
                              "弹幕信息透明度影响全部弹幕信息；全屏随机字号在“整体画面”中单独调整。",
                          }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              i.jsx(k1, {
                                label: "弹幕正文",
                                value: m1.content,
                                fontOptions: [...Gn, ...Qn],
                                onChange: (x) => n1("content", x),
                              }),
                              i.jsx(Ve, {
                                label: "弹幕信息透明度",
                                value: Math.round(l.visual.contentOpacity * 100),
                                inputValue: Math.round(l.visual.contentOpacity * 100),
                                min: 0,
                                max: 100,
                                suffix: "%",
                                onInput: (v) => ke({ contentOpacity: v / 100 }),
                                onSlide: (v) => q({ contentOpacity: v / 100 }),
                              }),

                            ],
                          }),
                        ],
                      }),
                      !randomII && i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "头像" }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              isRandomSkin(l.visual.cardSkin) && i.jsxs("label", {
                                className: "switchLine",
                                children: [
                                  i.jsx("input", { type: "checkbox", checked: l.visual.fullscreenRandomShowAvatar === true, onChange: (v) => ke({ fullscreenRandomShowAvatar: v.target.checked }) }),
                                  i.jsx("span", { children: "显示用户头像" }),
                                ],
                              }),
                              i.jsx(Ve, {
                                label: "头像大小",
                                value: l.visual.avatarSize,
                                min: 32,
                                max: 160,
                                onInput: (v) => ke({ avatarSize: v }),
                                onSlide: (v) => q({ avatarSize: v }),
                              }),
                              i.jsx(Ve, {
                                label: "头像透明度",
                                value: Math.round(l.visual.avatarOpacity * 100),
                                inputValue: Math.round(l.visual.avatarOpacity * 100),
                                min: 0,
                                max: 100,
                                suffix: "%",
                                onInput: (v) => ke({ avatarOpacity: v / 100 }),
                                onSlide: (v) => q({ avatarOpacity: v / 100 }),
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "用户标签与身份图标" }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              i.jsx(identityDesignPicker, {runtime:i,settings:l.visual.identityBadges,onChange:design=>ke({identityBadges:{...l.visual.identityBadges,design}})}),
                              !randomII && isRandomSkin(l.visual.cardSkin) && i.jsxs("label", {
                                className: "switchLine",
                                children: [
                                  i.jsx("input", { type: "checkbox", checked: l.visual.fullscreenRandomShowConsumeBadge === true, onChange: (v) => ke({ fullscreenRandomShowConsumeBadge: v.target.checked }) }),
                                  i.jsx("span", { children: "显示消费等级图标" }),
                                ],
                              }),
                              !randomII && i.jsx(k1, {
                                label: "用户标签",
                                value: m1.badges,
                                fontOptions: [...Gn, ...Qn],
                                onChange: (x) => n1("badges", x),
                              }),
                              i.jsx(Ve, {
                                label: "标签大小",
                                value: l.visual.badgeSize,
                                min: 1,
                                max: 64,
                                onInput: (v) => ke({ badgeSize: v }),
                                onSlide: (v) => q({ badgeSize: v }),
                              }),
                              !randomII && i.jsx(Ve, {
                                label: "标签文字占标签框百分比",
                                value: l.visual.labelTextPercent,
                                min: 0,
                                max: 150,
                                suffix: "%",
                                onInput: (v) => ke({ labelTextPercent: v }),
                                onSlide: (v) => q({ labelTextPercent: v }),
                              }),
                              i.jsx(Ve, {
                                label: "标签透明度",
                                value: Math.round(l.visual.labelOpacity * 100),
                                inputValue: Math.round(l.visual.labelOpacity * 100),
                                min: 0,
                                max: 100,
                                suffix: "%",
                                onInput: (v) => ke({ labelOpacity: v / 100 }),
                                onSlide: (v) => q({ labelOpacity: v / 100 }),
                              }),
                              !randomII && i.jsx(Ve, {
                                label: "消费等级图",
                                value: l.visual.consumeBadgeSize,
                                min: 10,
                                max: 160,
                                onInput: (v) => ke({ consumeBadgeSize: v }),
                                onSlide: (v) => q({ consumeBadgeSize: v }),
                              }),
                              i.jsx(Ve, {
                                label: "会员表情",
                                value: l.visual.memberEmojiScale,
                                inputValue: l.visual.memberEmojiScale,
                                min: 100,
                                max: 800,
                                suffix: "%",
                                onInput: (v) => ke({ memberEmojiScale: v }),
                                onSlide: (v) => q({ memberEmojiScale: v }),
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsxs("details", {
                        className: "objectSettingsGroup danmaku-appearance-details",
                        children: [
                          i.jsx("summary", { children: "礼物文字与数量" }),
                          i.jsxs("div", {
                            className: "objectSettingsFields simpleSliderStack",
                            children: [
                              i.jsxs("label", {
                                className: "giftActionField",
                                children: [
                                  i.jsx("span", { children: "赠送文字" }),
                                  i.jsx("input", { type: "text", "aria-label": "赠送文字", maxLength: 80, value: l.visual.giftActionText ?? "赠送", onChange: (v) => ke({ giftActionText: v.target.value }) }),
                                ],
                              }),
                              i.jsx(k1, {
                                label: "礼物文字",
                                value: m1.giftLabel,
                                fontOptions: [...Gn, ...Qn],
                                onChange: (x) => n1("giftLabel", x),
                              }),
                              i.jsx(k1, {
                                label: "礼物数量",
                                value: m1.giftCount,
                                fontOptions: [...Gn, ...Qn],
                                onChange: (x) => n1("giftCount", x),
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  ir(l.visual.cardSkin) &&
                    i.jsxs("details", {
                      className: "cssBox",
                      children: [
                        i.jsx("summary", { children: "自定义当前主题 CSS" }),
                        i.jsxs("div", {
                          className: "cssEditor",
                          children: [
                            i.jsxs("div", {
                              className: "cssEditorHeader",
                              children: [
                                i.jsxs("span", {
                                  children: [
                                    ir(l.visual.cardSkin) ? Tc[l.visual.cardSkin] : "自定义主题",
                                    " CSS",
                                  ],
                                }),
                                i.jsx("button", {
                                  disabled: !ir(l.visual.cardSkin),
                                  onClick: () => {
                                    ir(l.visual.cardSkin) && ur(mi[l.visual.cardSkin]);
                                  },
                                  children: "恢复模板",
                                }),
                              ],
                            }),
                            i.jsx("textarea", {
                              spellCheck: !1,
                              value: ji,
                              onChange: (v) => ur(v.target.value),
                            }),
                          ],
                        }),
                      ],
                    }),
                ],
              }),
              i.jsxs("details", {
                className: "advancedBox audienceSettingsBox",
                "data-gugu-collapse-id": "audience-level-effects-settings",
                children: [
                  i.jsx("summary", { children: "灯牌等级与外圈" }),
                  !randomII && i.jsx(identityBadgeSettings,{runtime:i,Slider:Ve,FontSelect:DanmakuFontSelect,settings:l.visual.identityBadges,onChange:identityBadges=>ke({identityBadges}),fontOptions:[...Gn,...Qn]}),
                  i.jsx(themeEffectsSettings,{visual:l.visual,onChange:themeEffects=>ke({themeEffects})}),
                  i.jsx("div", { className: "advancedStack", children: i.jsx(d0, {
                    config: l, onConfig: U,
                    onBadgeChange: (v) => ke({ fullscreenRandomBadgeEffects: v }),
                  }) }),
                ],
              }),
              i.jsxs("details", {
                className: "advancedBox advancedSettingsBox",
                "data-gugu-collapse-id": "exclusive-users-settings",
                children: [
                  i.jsxs("summary", {
                    className: "simpleCardTitle advancedSettingsSummary",
                    children: [
                      i.jsx("span", { children: i.jsx(Ep, { size: 17 }) }),
                      i.jsxs("div", {
                        children: [
                          i.jsx("h2", { children: "专属用户" }),
                          i.jsx("p", { children: "所有主题通用：专属用户标签、个人外圈与挂件。" }),
                        ],
                      }),
                    ],
                  }),
                  i.jsxs("div", {
                    className: "advancedStack",
                    children: [
                      i.jsx(exclusiveRocketSettings, { value: l.visual.exclusiveRocket, onChange: (v) => ke({ exclusiveRocket: v }) }),
                      i.jsx(exclusiveMoonSettings, { value: l.visual.exclusiveMoon, onChange: (v) => ke({ exclusiveMoon: v }) }),
                      i.jsx(exclusiveCrownSettings, { value: l.visual.exclusiveCrown, onChange: (v) => ke({ exclusiveCrown: v }) }),
                      i.jsx(exclusiveMoonBoatSettings, { value:l.visual.exclusiveMoonBoat,onChange:v=>ke({exclusiveMoonBoat:v}) }),
                      i.jsx(flowerSettings,{runtime:i,Slider:Ve,value:l.visual.exclusiveFlower,onChange:v=>ke({exclusiveFlower:v})}),
                      i.jsx(dualFormBorderSettings,{value:l.visual.dualFormBorder,onChange:v=>ke({dualFormBorder:v})}),
                      i.jsx(cowboyBorderSettings,{value:l.visual.cowboyBorder,onChange:v=>ke({cowboyBorder:v})}),
                      i.jsxs("div", {
                        className: "panel",
                        children: [
                          i.jsxs("div", {
                            className: "panelTitle",
                            children: [
                              i.jsx("h2", { children: "专属用户" }),
                              i.jsx("button", {
                                className: "iconOnly",
                                title: "新增",
                                onClick: () =>
                                  U({
                                    ...l,
                                    specialUsers: [
                                      {
                                        id: crypto.randomUUID(),
                                        match: "",
                                        label: "专属",
                                        color: "#f59e0b",
                                        randomBadgeEnabled: false,
                                        rocketEnabled: false,
                                        moonEnabled: false,
                                        crownEnabled: false,
                                        moonBoatEnabled: false, flowerEnabled:false,
                                        cowboyEnabled: false,
                                        randomBadgeColor: "#f6c453",
                                      },
                                      ...l.specialUsers,
                                    ],
                                  }),
                                children: i.jsx(yi, { size: 16 }),
                              }),
                            ],
                          }),
                          i.jsxs("div", {
                            className: "specialList",
                            children: [
                              l.specialUsers.map((v) =>
                                i.jsxs(
                                  "details",
                                  {
                                    className: "specialUserSettings",
                                    "data-gugu-collapse-id": "special-user:" + v.id,
                                    "data-gugu-collapse-stable": "true",
                                    "data-gugu-default-open": !v.match ? "true" : void 0,
                                    children: [
                                      i.jsx("summary", { children: [v.match || "未填写抖音号", v.label || "未填写标签"].join(" · ") }),
                                      i.jsxs("div", { className: "specialRow specialUserFields", children: [
                                      i.jsx("input", {
                                        value: v.match,
                                        placeholder: "抖音号（精确匹配）",
                                        "aria-label": "专属用户抖音号",
                                        onChange: (le) =>
                                          U({
                                            ...l,
                                            specialUsers: l.specialUsers.map((xe) =>
                                              xe.id === v.id
                                                ? {
                                                    ...xe,
                                                    match: le.target.value,
                                                  }
                                                : xe,
                                            ),
                                          }),
                                      }),
                                      i.jsx("input", {
                                        value: v.label,
                                        "aria-label": "专属标签",
                                        onChange: (le) =>
                                          U({
                                            ...l,
                                            specialUsers: l.specialUsers.map((xe) =>
                                              xe.id === v.id
                                                ? {
                                                    ...xe,
                                                    label: le.target.value,
                                                  }
                                                : xe,
                                            ),
                                          }),
                                      }),
                                      i.jsx("input", {
                                        type: "color",
                                        value: v.color,
                                        "aria-label": "专属标签颜色",
                                        onChange: (le) =>
                                          U({
                                            ...l,
                                            specialUsers: l.specialUsers.map((xe) =>
                                              xe.id === v.id
                                                ? {
                                                    ...xe,
                                                    color: le.target.value,
                                                  }
                                                : xe,
                                            ),
                                          }),
                                      }),
                                      i.jsx("button", {
                                        className: "iconOnly",
                                        title: "删除",
                                        onClick: () =>
                                          U({
                                            ...l,
                                            specialUsers: l.specialUsers.filter(
                                              (le) => le.id !== v.id,
                                            ),
                                          }),
                                        children: i.jsx(bi, { size: 16 }),
                                      }),
                                      i.jsxs("div", {
                                        className: "specialBadgeOptions",
                                        children: [
                                          i.jsxs("label", {
                                            className: "switchLine",
                                            children: [
                                              i.jsx("input", {
                                                type: "checkbox", checked: v.randomBadgeEnabled === true,
                                                onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, randomBadgeEnabled: le.target.checked, randomBadgeColor: xe.randomBadgeColor || "#f6c453" } : xe) }),
                                              }),
                                              i.jsx("span", { children: "专属外圈（在当前主题开启外圈后生效）" }),
                                            ],
                                          }),
                                          ],
                                      }),
                                      v.randomBadgeEnabled && personalBorderFields(v,l.visual,patch=>U({...l,specialUsers:l.specialUsers.map(xe=>xe.id===v.id?{...xe,...patch}:xe)}),false),
                                      i.jsx("div", { className: "specialBadgeOptions", children: i.jsxs("label", { className: "switchLine", children: [i.jsx("input", { type: "checkbox", checked: v.gradientEnabled === true, "aria-label": "专属用户标签彩色渐变", onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, gradientEnabled: le.target.checked } : xe) }) }), i.jsx("span", { children: "标签彩色渐变循环" })] }) }),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.rocketEnabled === true,
                                              "aria-label": "专属用户火箭",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, rocketEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "火箭挂件（需开启当前主题对应的挂件开关）" }),
                                          ],
                                        }),
                                      }),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.moonEnabled === true,
                                              "aria-label": "专属用户月亮",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, moonEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "月亮挂件（需开启当前主题对应的挂件开关）" }),
                                          ],
                                        }),
                                      }),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.crownEnabled === true,
                                              "aria-label": "专属用户皇冠",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, crownEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "皇冠挂件（需开启当前主题对应的挂件开关）" }),
                                          ],
                                        }),
                                      }),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.moonBoatEnabled === true,
                                              "aria-label": "专属用户月亮船",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, moonBoatEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "月亮船挂件（需开启当前主题对应的挂件开关）" }),
                                          ],
                                        }),
                                      }),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.flowerEnabled === true,
                                              "aria-label": "专属用户花花",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, flowerEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "花花挂件（需开启当前主题对应的挂件开关）" }),
                                          ],
                                        }),
                                      }),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.dualFormEnabled === true,
                                              "aria-label": "专属用户天使恶魔边框",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, dualFormEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "正常／天使／恶魔切换权限（需开启当前主题双形态开关）" }),
                                          ],
                                        }),
                                      }),
                                      v.dualFormEnabled && personalBorderFields(v,l.visual,patch=>U({...l,specialUsers:l.specialUsers.map(xe=>xe.id===v.id?{...xe,...patch}:xe)}),true),
                                      i.jsx("div", {
                                        className: "specialBadgeOptions",
                                        children: i.jsxs("label", {
                                          className: "switchLine",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox", checked: v.cowboyEnabled === true,
                                              "aria-label": "专属用户西部牛仔外圈",
                                              onChange: (le) => U({ ...l, specialUsers: l.specialUsers.map((xe) => xe.id === v.id ? { ...xe, cowboyEnabled: le.target.checked } : xe) }),
                                            }),
                                            i.jsx("span", { children: "西部牛仔外圈（需开启当前主题牛仔特效开关）" }),
                                          ],
                                        }),
                                      }),
                                      i.jsx(specialUserEntryMedia, {
                                        user: v, rules: entryMediaRules,
                                        onChange: patch => U({ ...l, specialUsers: l.specialUsers.map(user => user.id === v.id ? { ...user, ...patch } : user) }),
                                      }),
                                      ] }),
                                    ],
                                  },
                                  v.id,
                                ),
                              ),
                              l.specialUsers.length === 0 &&
                                i.jsx("p", {
                                  className: "emptyText",
                                  children: "暂无专属用户",
                                }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      i.jsx("aside", {
        className: "bottomInfoDock",
        "aria-hidden": "true",
        children: i.jsx("div", {
          className: "sponsorTicker",
          children: i.jsxs(
            "div",
            {
              className: "sponsorTickerCard",
              children: [
                i.jsxs("span", {
                  children: [
                    i.jsx("b", { children: Lt.name }),
                    " 投喂了 ",
                    i.jsx("strong", { children: Lt.amount }),
                    " 元",
                  ],
                }),
                i.jsx("em", { children: `留言：${Lt.message}` }),
              ],
            },
            ae,
          ),
        }),
      }),
    ],
  });
}
const k0 = [
    {
      key: "wechat",
      title: "微信支付",
      desc: "推荐使用微信支付",
      image: "theme://donate/wechat.jpg",
    },
    {
      key: "alipay",
      title: "支付宝",
      desc: "打开支付宝扫一扫",
      image: "theme://donate/alipay.jpg",
    },
  ],
  S0 = [
    { name: "咕咕", amount: 10, message: "姑姑大王万岁" },
    { name: "Oni_Soup", amount: 6.6, message: "给咕咕加一份热乎乎的夜宵" },
    { name: "雾野咕咕", amount: 0, message: "咕咕是世界上最厉害的灰狐狸" },
  ];
function C0(l) {
  return Number.isInteger(l) ? String(l) : l.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
function z0() {
  const [l, c] = C.useState(S0);
  C.useEffect(() => {
    window.gugu
      .getSponsorMessages(!0)
      .then((j) => {
        j.messages.length > 0 && c(j.messages);
      })
      .catch(() => {});
  }, []);
  const u = C.useMemo(
    () => [...l].sort((j, x) => (Number(x.amount) || 0) - (Number(j.amount) || 0)),
    [l],
  );
  return i.jsxs("main", {
    className: "donateRoot",
    children: [
      i.jsxs("section", {
        className: "donateHero",
        children: [
          i.jsx("span", {
            className: "donateHeroIcon",
            children: i.jsx(gp, { size: 26 }),
          }),
          i.jsxs("div", {
            children: [
              i.jsx("h1", { children: "投喂留言" }),
              i.jsx("p", { children: "感谢每一位支持百宝箱的朋友。" }),
            ],
          }),
        ],
      }),
      i.jsxs("section", {
        className: "donateNotice",
        children: [
          i.jsx(Tp, { size: 18 }),
          i.jsxs("div", {
            children: [
              i.jsx("p", {
                children: "投喂完全自愿，感谢你支持百宝箱的持续开发。",
              }),
              i.jsx("strong", { children: "所有功能均可免费使用。" }),
            ],
          }),
        ],
      }),
      i.jsx("section", {
        className: "donateQrGrid",
        children: k0.map((j) =>
          i.jsxs(
            "article",
            {
              className: `donateQrCard donateQrCard-${j.key}`,
              children: [
                i.jsxs("div", {
                  children: [i.jsx("h2", { children: j.title }), i.jsx("p", { children: j.desc })],
                }),
                i.jsx("img", { src: j.image, alt: j.title, draggable: !1 }),
              ],
            },
            j.key,
          ),
        ),
      }),
      i.jsxs("section", {
        className: "donateMessageTip",
        children: [
          i.jsx(Sp, { size: 18 }),
          i.jsxs("div", {
            children: [
              i.jsx("b", { children: "留言展示" }),
              i.jsx("p", {
                children:
                  "投喂后可将昵称和留言发给 Oni_Soup，收录后将在工作台轮播。",
              }),
            ],
          }),
        ],
      }),
      i.jsxs("section", {
        className: "donateSponsorList",
        children: [
          i.jsxs("div", {
            className: "donateSponsorHeader",
            children: [i.jsx(jl, { size: 18 }), i.jsx("h2", { children: "赞助名单" })],
          }),
          i.jsx("div", {
            className: "donateSponsorRows",
            children: u.map((j, x) =>
              i.jsxs(
                "p",
                {
                  children: [
                    i.jsx("b", { children: j.name }),
                    i.jsxs("span", {
                      children: [
                        "投喂 ",
                        i.jsx("em", { children: C0(Number(j.amount) || 0) }),
                        " 元  ·  ",
                        j.message,
                      ],
                    }),
                  ],
                },
                `${j.id ?? j.name}-${x}`,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function N0() {
  const [l, c] = C.useState(mt),
    [, j] = C.useState({
      running: !1,
      mode: "idle",
      roomId: "",
      socketUrl: "",
      connected: !1,
    }),
    x = isRandomSkin(l.visual.cardSkin),
    {
      messages: p,
      addMessage: h,
      clearMessages: z,
    } = Qc(
      l.visual.maxVisible,
      x || l.visual.displayDurationEnabled,
      l.visual.displayDurationEnabled
        ? l.visual.displayDurationSeconds
        : x
          ? l.visual.fullscreenRandomHoldSeconds + bodyEntrySeconds(l.visual)
          : l.visual.displayDurationSeconds,
      l,
    );
  C.useEffect(() => {
    (window.gugu.getConfig().then(($) => {
      c($);
    }),
      window.gugu
        .getCaptureStatus()
        .then(j)
        .catch(() => {}));
    const I = window.gugu.onConfigChanged(($) => {
        c($);
      }),
      Z = window.gugu.onCaptureStatus(j),
      oe = window.gugu.onLiveMessage(($) => {
        warmMessageEmoji($);
        h($);
      }),
      Q = window.gugu.onClearDanmaku(z);
    return () => {
      (I(), Z(), oe(), Q());
    };
  }, [h, z]);
  C.useEffect(() => {
    xi(wi(l, !1));
  }, [l]);
  const F = (I) => {
      if (I.button !== 0) return;
      const Z = 12,
        oe = I.currentTarget.getBoundingClientRect();
      I.clientX - oe.left < Z ||
        oe.right - I.clientX < Z ||
        I.clientY - oe.top < Z ||
        oe.bottom - I.clientY < Z ||
        (I.currentTarget.setPointerCapture(I.pointerId), window.gugu.beginOverlayDrag());
    },
    S = (I) => {
      I.currentTarget.hasPointerCapture(I.pointerId) && window.gugu.moveOverlayDrag();
    },
    O = (I) => {
      (I.currentTarget.hasPointerCapture(I.pointerId) &&
        I.currentTarget.releasePointerCapture(I.pointerId),
        window.gugu.endOverlayDrag());
    };
  return i.jsx(zl, {
    config: l,
    messages: p,
    onPointerDown: F,
    onPointerMove: S,
    onPointerUp: O,
    onPointerCancel: O,
  });
}
const hl = Object.keys(Lc),
  E0 = Object.keys(xl),
  Pc = {
    short: "短弹幕",
    long: "长弹幕",
    badges: "多标签",
    emoji: "文字表情",
    gift: "礼物",
    memberOpen: "会员开通",
    starGuardOpen: "星守护",
  },
  _c = {
    none: "无动画",
    float: "柔和浮入",
    bounce: "弹性落入",
    slide: "侧滑进入",
    flip: "空间翻转",
    flash: "闪光显现",
    swingDrop: "摇摆坠落",
    springPop: "弹簧爆出",
    zoomSpin: "旋转推进",
    neonPulse: "霓虹脉冲",
    comet: "彗星冲入",
  };
function M0(l) {
  const c = {
    id: `preview-${l}`,
    userId: "preview-user",
    nickname: "雾野咕咕🍁/•᷅•᷄\\୭",
    timestamp: Date.now(),
    rawType: "WebcastChatMessage",
    fanBadgeName: "咕咕团",
    fanBadgeLevel: 12,
    consumeLevel: 38,
    consumeBadgeImageUrl: "theme://preview/consume-level-36.png",
  };
  if (l === "gift" || l === "memberOpen" || l === "starGuardOpen") {
    const u = l === "memberOpen" ? "会员开通" : l === "starGuardOpen" ? "星守护开通" : "小心心";
    return {
      ...c,
      type: "gift",
      content: u,
      giftName: u,
      giftCount: l === "gift" ? 18 : 1,
      giftImageUrl: "theme://preview/gift-heart.png",
      rawType: "WebcastGiftMessage",
      member: l === "memberOpen",
      guard: l === "starGuardOpen",
    };
  }
  return l === "long"
    ? {
        ...c,
        type: "chat",
        content:
          "这是一条用于检查自动高度与异形边框拉伸效果的超长弹幕，文字换行以后背景、边框、头像和标签都应该保持稳定。",
      }
    : l === "badges"
      ? { ...c, type: "chat", content: "多标签状态预览", member: !0, guard: !0 }
      : l === "emoji"
        ? {
            ...c,
            type: "chat",
            content: "表情预览",
            contentParts: [
              { type: "text", text: "今天也要开心 " },
              { type: "emoji", src: "[捂脸]", alt: "[捂脸]" },
              { type: "text", text: " 咕咕！" },
            ],
          }
        : { ...c, type: "chat", content: "晚上好，咕咕！" };
}
function Bn({ label: l, children: c }) {
  return i.jsxs("label", {
    className: "themeStudioField",
    children: [i.jsx("span", { children: l }), c],
  });
}
function we({ label: l, value: c, min: u, max: j, step: x = 1, suffix: p = "", onChange: h }) {
  return i.jsxs("label", {
    className: "themeStudioRange",
    children: [
      i.jsxs("span", {
        children: [
          i.jsx("b", { children: l }),
          i.jsxs("em", { children: [Math.round(c * 100) / 100, p] }),
        ],
      }),
      i.jsxs("div", {
        children: [
          i.jsx("input", {
            type: "range",
            min: u,
            max: j,
            step: x,
            value: c,
            onChange: (z) => h(Number(z.target.value)),
          }),
          i.jsx("input", {
            type: "number",
            min: u,
            max: j,
            step: x,
            value: c,
            onChange: (z) => h(Number(z.target.value)),
          }),
        ],
      }),
    ],
  });
}
function Hn({ label: l, value: c, onChange: u }) {
  const j = /^#[0-9a-f]{6}$/iu.test(c) ? c : "#ffffff";
  return i.jsxs("label", {
    className: "themeColorField",
    children: [
      i.jsx("span", { children: l }),
      i.jsxs("div", {
        children: [
          i.jsx("input", {
            type: "color",
            value: j,
            onChange: (x) => u(x.target.value),
          }),
          i.jsx("input", { value: c, onChange: (x) => u(x.target.value) }),
        ],
      }),
    ],
  });
}
function pi({ title: l, children: c }) {
  return i.jsxs("details", {
    className: "themeEditorSection",
    children: [
      i.jsxs("summary", {
        children: [i.jsx("h3", { children: l }), i.jsx("span", { children: "展开" })],
      }),
      i.jsx("div", { className: "themeEditorSectionBody", children: c }),
    ],
  });
}
function T0({ config: l, onChange: c, onCommit: u, standalone: j = !1, defaultOpen: x }) {
  const p = wl(l),
    [h, z] = C.useState("chat"),
    [E, F] = C.useState("avatar"),
    [S, O] = C.useState("short"),
    [I, Z] = C.useState(!1),
    [oe, Q] = C.useState("主题修改将在点击“应用更改”后保存"),
    [$, X] = C.useState(x ?? !1),
    ae = l.visual.customThemes.length,
    te = ae < Mt;
  const G = async (f) => {
      if (!l.visual.customThemes.some((U) => U.id === f)) return;
      const U = { ...l, visual: { ...l.visual, cardSkin: f } };
      c(U);
      await u(U);
    },
    ue = (f, U = !1) => {
      const D = { ...f, updatedAt: Date.now() },
        J = l.visual.customThemes.findIndex((Re) => Re.id === f.id);
      if (J < 0 && l.visual.customThemes.length >= Mt)
        return (Q(`最多只能添加 ${Mt} 个自定义主题，请先删除一个再继续`), l);
      const q =
          J >= 0
            ? l.visual.customThemes.map((Re, Vn) => (Vn === J ? D : Re))
            : [...l.visual.customThemes, D],
        fe = {
          ...l,
          visual: {
            ...l.visual,
            cardSkin: U ? f.id : l.visual.cardSkin,
            customThemes: q,
          },
        };
      return (c(fe), fe);
    },
    se = (f) => {
      p && ue({ ...p, ...f, updatedAt: Date.now() });
    },
    H = (f) => {
      p && ue({ ...p, styles: { ...p.styles, [h]: { ...p.styles[h], ...f } } });
    },
    de = (f) => {
      c({ ...l, visual: { ...l.visual, ...f } });
    },
    be = (f) => {
      if (!p) return;
      const U = p.styles[h];
      H({ elements: { ...U.elements, [E]: { ...U.elements[E], ...f } } });
    },
    Qe = async (f) => {
      if (!p || !(f != null && f.length)) return;
      const U = p;
      Z(!0);
      try {
        const D = [];
        for (const J of Array.from(f)) {
          const q = new Uint8Array(await J.arrayBuffer()),
            fe = await window.gugu.uploadThemeAsset({
              themeId: U.id,
              name: J.name,
              mimeType: J.type || "application/octet-stream",
              kind: "frame",
              data: q,
            });
          D.push(fe);
        }
        if (!D.length) return;
        (ue({
          ...U,
          assets: [...U.assets, ...D],
          styles: {
            ...U.styles,
            [h]: { ...U.styles[h], materialAssetId: D[0].id },
          },
        }),
          Q(`已上传 ${D.length} 个素材，并选中第一个作为边框背景`));
      } catch (D) {
        Q(D instanceof Error ? D.message : "素材上传失败");
      } finally {
        Z(!1);
      }
    },
    fn = async (f) => {
      if (!p) return;
      const U = p;
      Z(!0);
      try {
        (await window.gugu.removeThemeAsset(U.id, f.fileName),
          ue({
            ...U,
            assets: U.assets.filter((D) => D.id !== f.id),
            styles: Object.fromEntries(
              hl.map((D) => {
                const J = U.styles[D];
                return [
                  D,
                  {
                    ...J,
                    textureAssetId: J.textureAssetId === f.id ? "" : J.textureAssetId,
                    materialAssetId: J.materialAssetId === f.id ? "" : J.materialAssetId,
                    avatarDecorationAssetId:
                      J.avatarDecorationAssetId === f.id ? "" : J.avatarDecorationAssetId,
                    fontAssetId: J.fontAssetId === f.id ? "" : J.fontAssetId,
                  },
                ];
              }),
            ),
          }),
          Q("素材已删除"));
      } catch (D) {
        Q(D instanceof Error ? D.message : "素材删除失败");
      } finally {
        Z(!1);
      }
    },
    Fe = () => {
      if (!te) {
        Q(`最多只能添加 ${Mt} 个自定义主题，请先删除一个再继续`);
        return;
      }
      const f = xc(
        `custom-${crypto.randomUUID()}`,
        `自定义主题 ${l.visual.customThemes.length + 1}`,
      );
      (ue(f, !0), Q("已创建主题，可以从普通弹幕样式开始编辑"));
    },
    je = async () => {
      if (!te) {
        Q(`最多只能添加 ${Mt} 个自定义主题，请先删除一个再导入`);
        return;
      }
      Z(!0);
      try {
        const f = await window.gugu.importTheme();
        f.theme && (ue(f.theme, !0), Q(`已导入：${f.theme.name}`));
      } catch (f) {
        Q(f instanceof Error ? f.message : "主题导入失败");
      } finally {
        Z(!1);
      }
    },
    Ze = async () => {
      if (p) {
        Z(!0);
        try {
          const f = await window.gugu.exportTheme(p);
          f.canceled || Q(`主题包已导出：${f.path ?? "完成"}`);
        } catch (f) {
          Q(f instanceof Error ? f.message : "主题导出失败");
        } finally {
          Z(!1);
        }
      }
    },
    Oe = async () => {
      if (p) {
        if (!te) {
          Q(`最多只能添加 ${Mt} 个自定义主题，请先删除一个再复制`);
          return;
        }
        Z(!0);
        try {
          const f = await window.gugu.duplicateTheme(p);
          (ue(f, !0), Q(`已复制为：${f.name}`));
        } catch (f) {
          Q(f instanceof Error ? f.message : "主题复制失败");
        } finally {
          Z(!1);
        }
      }
    },
    ye = () => {
      if (!p) return;
      const f = xc(p.id, p.name, p.createdAt);
      (ue({
        ...f,
        author: p.author,
        description: p.description,
        assets: p.assets,
      }),
        Q("已恢复视觉参数，已上传素材仍然保留"));
    },
    me = async () => {
      if (!(!p || !window.confirm(`确定删除主题“${p.name}”吗？`))) {
        Z(!0);
        try {
          const f = {
            ...l,
            visual: {
              ...l.visual,
              cardSkin: "tier",
              customThemes: l.visual.customThemes.filter((U) => U.id !== p.id),
            },
          };
          (await u(f), await window.gugu.removeThemeFiles(p.id), Q("主题已删除"));
        } finally {
          Z(!1);
        }
      }
    },
    L = () => {
      if (!p) return;
      const f = p.styles[h];
      (ue({
        ...p,
        styles: Object.fromEntries(
          hl.map((U) => [U, { ...f, elements: structuredClone(f.elements) }]),
        ),
      }),
        Q("当前样式已同步到四种消息类型"));
    },
    K = (f) => {
      if (!p) return;
      const U = p.styles[h],
        D = structuredClone(U.elements);
      if (f === "left" || f === "right") {
        const J = f === "left" ? 1 : 11,
          q = f === "left" ? 3 : 1,
          fe = f === "left" ? 6 : 4;
        ((D.avatar = {
          ...D.avatar,
          mode: "grid",
          column: J,
          span: 2,
          row: 1,
          x: 0,
          y: 0,
        }),
          (D.nickname = {
            ...D.nickname,
            mode: "grid",
            column: q,
            span: 3,
            row: 1,
          }),
          (D.badges = {
            ...D.badges,
            mode: "grid",
            column: fe,
            span: 7,
            row: 1,
          }),
          (D.content = {
            ...D.content,
            mode: "grid",
            column: q,
            span: 10,
            row: 2,
          }),
          (D.consumeBadge = { ...D.consumeBadge, hidden: !0 }));
      } else
        D.avatar = {
          ...D.avatar,
          mode: "absolute",
          x: f === "floating" ? -24 : 12,
          y: f === "floating" ? -28 : 12,
          span: 3,
          z: 6,
        };
      H({ elements: D });
    },
    R = C.useMemo(() => M0(S), [S]),
    b = C.useMemo(
      () => [
        {
          queueId: `theme-preview-${S}`,
          message: R,
          earIndex: 0,
          createdAt: Date.now(),
        },
      ],
      [R, S],
    ),
    N = C.useMemo(
      () => ({
        ...l,
        visual: {
          ...l.visual,
          fontFamily: "Microsoft YaHei UI",
          fontSize: 20,
          cardWidth: 520,
          opacity: l.visual.opacity,
          avatarOpacity: l.visual.avatarOpacity,
          labelOpacity: l.visual.labelOpacity,
          borderOpacity: l.visual.borderOpacity,
          contentOpacity: l.visual.contentOpacity,
          scale: 1,
          gap: 12,
          badgeSize: 12,
          labelTextPercent: 100,
          avatarSize: 70,
          consumeBadgeSize: l.visual.consumeBadgeSize,
          memberEmojiScale: 400,
          memberEmojiBoxScale: 70,
          cardSkin: (p == null ? void 0 : p.id) ?? l.visual.cardSkin,
        },
      }),
      [l, p == null ? void 0 : p.id],
    ),
    re = (p == null ? void 0 : p.assets.filter((f) => f.kind !== "font")) ?? [];
  return i.jsxs("details", {
    className: `themeStudio${j ? " themeStudioStandalone" : ""}`,
    open: $,
    onToggle: (f) => X(f.currentTarget.open),
    children: [
      i.jsxs("summary", {
        children: [
          i.jsx("span", { children: i.jsx(jp, { size: 18 }) }),
          i.jsxs("div", {
            children: [
              i.jsx("h2", { children: "自定义主题工作室" }),
              i.jsx("p", {
                children: "素材、布局、消息变体、自定义边框背景、动画与高级 CSS",
              }),
            ],
          }),
        ],
      }),
      i.jsxs("div", {
        className: "themeStudioBody",
        children: [
          i.jsxs("div", {
            className: "themeStudioToolbar",
            children: [
              i.jsxs("button", {
                onClick: Fe,
                disabled: I,
                children: [i.jsx(yi, { size: 15 }), "新建"],
              }),
              i.jsxs("button", {
                onClick: je,
                disabled: I,
                children: [i.jsx(Ac, { size: 15 }), "导入"],
              }),
              i.jsxs("button", {
                onClick: Oe,
                disabled: I || !p,
                children: [i.jsx(Fc, { size: 15 }), "复制"],
              }),
              i.jsxs("button", {
                onClick: Ze,
                disabled: I || !p,
                children: [i.jsx(Mp, { size: 15 }), "导出分享"],
              }),
              i.jsxs("button", {
                onClick: ye,
                disabled: I || !p,
                children: [i.jsx(hi, { size: 15 }), "恢复"],
              }),
              i.jsxs("button", {
                className: "danger",
                onClick: me,
                disabled: I || !p,
                children: [i.jsx(bi, { size: 15 }), "删除"],
              }),
              i.jsx("span", { children: I ? "正在处理主题文件" : oe }),
            ],
          }),
          i.jsxs("div", {
            className: "themeStudioThemeBar",
            children: [
              i.jsx("span", { children: `${ae}/${Mt}` }),
              l.visual.customThemes.map((f, U) =>
                i.jsxs(
                  "button",
                  {
                    className: l.visual.cardSkin === f.id ? "selected" : "",
                    onClick: () => G(f.id),
                    title: f.description || f.name,
                    children: [i.jsx("b", { children: U + 1 }), i.jsx("em", { children: f.name })],
                  },
                  f.id,
                ),
              ),
              i.jsx("button", {
                className: "themeStudioAddSlot",
                onClick: Fe,
                disabled: I || !te,
                children: i.jsx(yi, { size: 15 }),
              }),
            ],
          }),
          p
            ? i.jsxs(i.Fragment, {
                children: [
                  i.jsxs("div", {
                    className: "themeStudioMeta",
                    children: [
                      i.jsx(Bn, {
                        label: "主题名称",
                        children: i.jsx("input", {
                          value: p.name,
                          onChange: (f) => se({ name: f.target.value }),
                        }),
                      }),
                      i.jsx(Bn, {
                        label: "作者",
                        children: i.jsx("input", {
                          value: p.author,
                          onChange: (f) => se({ author: f.target.value }),
                        }),
                      }),
                      i.jsx(Bn, {
                        label: "说明",
                        children: i.jsx("input", {
                          value: p.description,
                          onChange: (f) => se({ description: f.target.value }),
                        }),
                      }),
                    ],
                  }),
                  i.jsxs("section", {
                    className: "themePreviewSection",
                    children: [
                      i.jsxs("div", {
                        className: "themePreviewHeader",
                        children: [
                          i.jsx("div", {
                            className: "themePreviewCases",
                            children: Object.keys(Pc).map((f) =>
                              i.jsx(
                                "button",
                                {
                                  className: S === f ? "selected" : "",
                                  onClick: () => O(f),
                                  children: Pc[f],
                                },
                                f,
                              ),
                            ),
                          }),
                          i.jsx("span", { children: "实时预览" }),
                        ],
                      }),
                      i.jsx("div", {
                        className: "themePreviewStage",
                        children: i.jsx(zl, {
                          className: "themePreviewCanvas",
                          config: N,
                          messages: b,
                        }),
                      }),
                    ],
                  }),
                  i.jsxs("div", {
                    className: "themeVariantTabs",
                    children: [
                      hl.map((f) =>
                        i.jsx(
                          "button",
                          {
                            className: h === f ? "selected" : "",
                            onClick: () => z(f),
                            children: Lc[f],
                          },
                          f,
                        ),
                      ),
                      i.jsx("button", {
                        onClick: L,
                        children: "同步当前样式到全部",
                      }),
                    ],
                  }),
                  i.jsxs("div", {
                    className: "themeEditorGrid",
                    children: [
                      i.jsxs(pi, {
                        title: "颜色与卡片",
                        children: [
                          i.jsxs("div", {
                            className: "themeColorGrid",
                            children: [
                              i.jsx(Hn, {
                                label: "背景色 A",
                                value: p.styles[h].backgroundColor,
                                onChange: (f) => H({ backgroundColor: f }),
                              }),
                              i.jsx(Hn, {
                                label: "背景色 B",
                                value: p.styles[h].backgroundColor2,
                                onChange: (f) => H({ backgroundColor2: f }),
                              }),
                              i.jsx(Hn, {
                                label: "正文",
                                value: p.styles[h].textColor,
                                onChange: (f) => H({ textColor: f }),
                              }),
                              i.jsx(Hn, {
                                label: "昵称",
                                value: p.styles[h].nicknameColor,
                                onChange: (f) => H({ nicknameColor: f }),
                              }),
                              i.jsx(Hn, {
                                label: "强调色",
                                value: p.styles[h].accentColor,
                                onChange: (f) => H({ accentColor: f }),
                              }),
                              i.jsx(Hn, {
                                label: "边框",
                                value: p.styles[h].borderColor,
                                onChange: (f) => H({ borderColor: f }),
                              }),
                              i.jsx(Hn, {
                                label: "阴影",
                                value: p.styles[h].shadowColor,
                                onChange: (f) => H({ shadowColor: f }),
                              }),
                            ],
                          }),
                          i.jsxs("div", {
                            className: "themeRangeGrid",
                            children: [
                              i.jsx(we, {
                                label: "圆角",
                                value: p.styles[h].radius,
                                min: 0,
                                max: 96,
                                onChange: (f) => H({ radius: f }),
                              }),
                              i.jsx(we, {
                                label: "边框宽度",
                                value: p.styles[h].borderWidth,
                                min: 0,
                                max: 32,
                                onChange: (f) => H({ borderWidth: f }),
                              }),
                              i.jsx(we, {
                                label: "水平内边距",
                                value: p.styles[h].paddingX,
                                min: 0,
                                max: 120,
                                onChange: (f) => H({ paddingX: f }),
                              }),
                              i.jsx(we, {
                                label: "垂直内边距",
                                value: p.styles[h].paddingY,
                                min: 0,
                                max: 120,
                                onChange: (f) => H({ paddingY: f }),
                              }),
                              i.jsx(we, {
                                label: "列间距",
                                value: p.styles[h].columnGap,
                                min: 0,
                                max: 64,
                                onChange: (f) => H({ columnGap: f }),
                              }),
                              i.jsx(we, {
                                label: "行间距",
                                value: p.styles[h].rowGap,
                                min: 0,
                                max: 64,
                                onChange: (f) => H({ rowGap: f }),
                              }),
                              i.jsx(we, {
                                label: "最小高度",
                                value: p.styles[h].minHeight,
                                min: 40,
                                max: 800,
                                onChange: (f) => H({ minHeight: f }),
                              }),
                              i.jsx(we, {
                                label: "阴影强度",
                                value: p.styles[h].shadowBlur,
                                min: 0,
                                max: 120,
                                onChange: (f) => H({ shadowBlur: f }),
                              }),
                            ],
                          }),
                          i.jsxs("details", {
                            className: "themeSubPanel themeOpacityPanel",
                            children: [
                              i.jsx("summary", { children: "透明度调节" }),
                              i.jsxs("div", {
                                className: "themeRangeGrid",
                                children: [
                                  i.jsx(we, {
                                    label: "头像透明度",
                                    value: Math.round(l.visual.avatarOpacity * 100),
                                    min: 0,
                                    max: 100,
                                    suffix: "%",
                                    onChange: (f) => de({ avatarOpacity: f / 100 }),
                                  }),
                                  i.jsx(we, {
                                    label: "标签透明度",
                                    value: Math.round(l.visual.labelOpacity * 100),
                                    min: 0,
                                    max: 100,
                                    suffix: "%",
                                    onChange: (f) => de({ labelOpacity: f / 100 }),
                                  }),
                                  i.jsx(we, {
                                    label: "背景不透明度",
                                    value: Math.round(l.visual.opacity * 100),
                                    min: 0,
                                    max: 100,
                                    suffix: "%",
                                    onChange: (f) => de({ opacity: f / 100 }),
                                  }),
                                  i.jsx(we, {
                                    label: "边框不透明度",
                                    value: Math.round(l.visual.borderOpacity * 100),
                                    min: 0,
                                    max: 100,
                                    suffix: "%",
                                    onChange: (f) => de({ borderOpacity: f / 100 }),
                                  }),
                                  i.jsx(we, {
                                    label: "弹幕信息透明度",
                                    value: Math.round(l.visual.contentOpacity * 100),
                                    min: 0,
                                    max: 100,
                                    suffix: "%",
                                    onChange: (f) => de({ contentOpacity: f / 100 }),
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsxs(pi, {
                        title: "头像与布局",
                        children: [
                          i.jsxs("div", {
                            className: "themePresetRow",
                            children: [
                              i.jsx("button", {
                                onClick: () => K("left"),
                                children: "贴左",
                              }),
                              i.jsx("button", {
                                onClick: () => K("right"),
                                children: "贴右",
                              }),
                              i.jsx("button", {
                                onClick: () => K("floating"),
                                children: "悬浮",
                              }),
                              i.jsx("button", {
                                onClick: () => K("overlap"),
                                children: "重叠",
                              }),
                              i.jsx("button", {
                                className: p.styles[h].alternateSides ? "selected" : "",
                                onClick: () =>
                                  H({
                                    alternateSides: !p.styles[h].alternateSides,
                                  }),
                                children: "左右交替",
                              }),
                            ],
                          }),
                          i.jsxs("div", {
                            className: "themeFieldGrid",
                            children: [
                              i.jsx(Bn, {
                                label: "头像形状",
                                children: i.jsxs("select", {
                                  value: p.styles[h].avatarShape,
                                  onChange: (f) => H({ avatarShape: f.target.value }),
                                  children: [
                                    i.jsx("option", {
                                      value: "circle",
                                      children: "圆形",
                                    }),
                                    i.jsx("option", {
                                      value: "rounded",
                                      children: "圆角方形",
                                    }),
                                    i.jsx("option", {
                                      value: "square",
                                      children: "方形",
                                    }),
                                    i.jsx("option", {
                                      value: "hexagon",
                                      children: "六边形",
                                    }),
                                    i.jsx("option", {
                                      value: "diamond",
                                      children: "菱形",
                                    }),
                                  ],
                                }),
                              }),
                              i.jsx(Hn, {
                                label: "头像边框",
                                value: p.styles[h].avatarBorderColor,
                                onChange: (f) => H({ avatarBorderColor: f }),
                              }),
                            ],
                          }),
                          i.jsxs("div", {
                            className: "themeRangeGrid",
                            children: [
                              i.jsx(we, {
                                label: "主题头像比例",
                                value: p.styles[h].avatarScale,
                                min: 25,
                                max: 300,
                                suffix: "%",
                                onChange: (f) => H({ avatarScale: f }),
                              }),
                              i.jsx(we, {
                                label: "头像边框宽度",
                                value: p.styles[h].avatarBorderWidth,
                                min: 0,
                                max: 24,
                                onChange: (f) => H({ avatarBorderWidth: f }),
                              }),
                            ],
                          }),
                          i.jsx("div", {
                            className: "themeElementTabs",
                            children: E0.map((f) =>
                              i.jsx(
                                "button",
                                {
                                  className: E === f ? "selected" : "",
                                  onClick: () => F(f),
                                  children: xl[f],
                                },
                                f,
                              ),
                            ),
                          }),
                          i.jsxs("div", {
                            className: "themeFieldGrid",
                            children: [
                              i.jsx(Bn, {
                                label: "定位模式",
                                children: i.jsxs("select", {
                                  value: p.styles[h].elements[E].mode,
                                  onChange: (f) => be({ mode: f.target.value }),
                                  children: [
                                    i.jsx("option", {
                                      value: "grid",
                                      children: "12 列网格",
                                    }),
                                    i.jsx("option", {
                                      value: "absolute",
                                      children: "绝对定位",
                                    }),
                                  ],
                                }),
                              }),
                              i.jsx("button", {
                                className: `themeVisibility ${p.styles[h].elements[E].hidden ? "" : "selected"}`,
                                onClick: () =>
                                  be({
                                    hidden: !p.styles[h].elements[E].hidden,
                                  }),
                                children: p.styles[h].elements[E].hidden ? "已隐藏" : "正在显示",
                              }),
                            ],
                          }),
                          i.jsxs("div", {
                            className: "themeRangeGrid",
                            children: [
                              i.jsx(we, {
                                label: "列位置",
                                value: p.styles[h].elements[E].column,
                                min: 1,
                                max: 12,
                                step: 0.1,
                                onChange: (f) => be({ column: f }),
                              }),
                              i.jsx(we, {
                                label: "横跨列数",
                                value: p.styles[h].elements[E].span,
                                min: 1,
                                max: 12,
                                onChange: (f) => be({ span: f }),
                              }),
                              i.jsx(we, {
                                label: "行位置",
                                value: p.styles[h].elements[E].row,
                                min: 1,
                                max: 8,
                                step: 0.1,
                                onChange: (f) => be({ row: f }),
                              }),
                              i.jsx(we, {
                                label: "横向偏移",
                                value: p.styles[h].elements[E].x,
                                min: -600,
                                max: 1200,
                                onChange: (f) => be({ x: f }),
                              }),
                              i.jsx(we, {
                                label: "纵向偏移",
                                value: p.styles[h].elements[E].y,
                                min: -600,
                                max: 1200,
                                onChange: (f) => be({ y: f }),
                              }),
                              i.jsx(we, {
                                label: "层级",
                                value: p.styles[h].elements[E].z,
                                min: 0,
                                max: 20,
                                onChange: (f) => be({ z: f }),
                              }),
                            ],
                          }),
                        ],
                      }),
                      i.jsx(pi, {
                        title: "自定义边框背景",
                        children: i.jsxs("div", {
                          className: "themeMaterialLayout",
                          children: [
                            i.jsxs("div", {
                              className: "themeMaterialPanel",
                              children: [
                                i.jsxs("div", {
                                  className: "themeMaterialHeader",
                                  children: [
                                    i.jsxs("div", {
                                      children: [
                                        i.jsx("h4", {
                                          children: "边框背景素材",
                                        }),
                                        i.jsx("p", {
                                          children:
                                            "上传带透明区域的 PNG、WebP、GIF 或 SVG，素材会铺在弹幕卡片底层，并允许向卡片外侧扩出。",
                                        }),
                                      ],
                                    }),
                                    i.jsxs("label", {
                                      className: "themeUploadButton",
                                      children: [
                                        i.jsx(xp, { size: 16 }),
                                        "上传素材",
                                        i.jsx("input", {
                                          type: "file",
                                          multiple: !0,
                                          accept: ".png,.webp,.gif,.svg,.jpg,.jpeg",
                                          onChange: (f) => {
                                            (Qe(f.target.files), (f.target.value = ""));
                                          },
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                                i.jsxs("div", {
                                  className: "themeFieldGrid",
                                  children: [
                                    i.jsx(Bn, {
                                      label: "当前边框背景",
                                      children: i.jsxs("select", {
                                        value: p.styles[h].materialAssetId,
                                        onChange: (f) =>
                                          H({
                                            materialAssetId: f.target.value,
                                          }),
                                        children: [
                                          i.jsx("option", {
                                            value: "",
                                            children: "不使用边框背景",
                                          }),
                                          re.map((f) =>
                                            i.jsx(
                                              "option",
                                              { value: f.id, children: f.name },
                                              f.id,
                                            ),
                                          ),
                                        ],
                                      }),
                                    }),
                                    i.jsx("button", {
                                      className: "themeMaterialClear",
                                      onClick: () => H({ materialAssetId: "" }),
                                      children: "清空当前背景",
                                    }),
                                  ],
                                }),
                                i.jsx("button", {
                                  className: `themeMaterialToggle ${p.styles[h].materialHideDefaultSurface ? "selected" : ""}`,
                                  onClick: () =>
                                    H({
                                      materialHideDefaultSurface:
                                        !p.styles[h].materialHideDefaultSurface,
                                    }),
                                  children: p.styles[h].materialHideDefaultSurface
                                    ? "已隐藏默认边框背景"
                                    : "隐藏默认边框背景",
                                }),
                                i.jsxs("div", {
                                  className: "themeRangeGrid",
                                  children: [
                                    i.jsx(we, {
                                      label: "背景素材透明度",
                                      value: Math.round(p.styles[h].materialOpacity * 100),
                                      min: 0,
                                      max: 100,
                                      suffix: "%",
                                      onChange: (f) => H({ materialOpacity: f / 100 }),
                                    }),
                                    i.jsx(we, {
                                      label: "左右外扩",
                                      value: p.styles[h].materialOutsetX,
                                      min: 0,
                                      max: 400,
                                      onChange: (f) => H({ materialOutsetX: f }),
                                    }),
                                    i.jsx(we, {
                                      label: "上下外扩",
                                      value: p.styles[h].materialOutsetY,
                                      min: 0,
                                      max: 400,
                                      onChange: (f) => H({ materialOutsetY: f }),
                                    }),
                                    i.jsx(we, {
                                      label: "横向偏移",
                                      value: p.styles[h].materialOffsetX,
                                      min: -400,
                                      max: 400,
                                      onChange: (f) => H({ materialOffsetX: f }),
                                    }),
                                    i.jsx(we, {
                                      label: "纵向偏移",
                                      value: p.styles[h].materialOffsetY,
                                      min: -400,
                                      max: 400,
                                      onChange: (f) => H({ materialOffsetY: f }),
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            i.jsxs("div", {
                              className: "themeMaterialPanel",
                              children: [
                                i.jsx("h4", { children: "轮廓描边" }),
                                i.jsxs("div", {
                                  className: "themeFieldGrid",
                                  children: [
                                    i.jsx("button", {
                                      className: `themeMaterialToggle ${p.styles[h].materialOutlineEnabled ? "selected" : ""}`,
                                      onClick: () =>
                                        H({
                                          materialOutlineEnabled:
                                            !p.styles[h].materialOutlineEnabled,
                                        }),
                                      children: p.styles[h].materialOutlineEnabled
                                        ? "已开启按轮廓描边"
                                        : "开启按轮廓描边",
                                    }),
                                    i.jsx(Hn, {
                                      label: "描边颜色",
                                      value: p.styles[h].materialOutlineColor,
                                      onChange: (f) => H({ materialOutlineColor: f }),
                                    }),
                                  ],
                                }),
                                i.jsx("div", {
                                  className: "themeRangeGrid",
                                  children: i.jsx(we, {
                                    label: "描边粗细",
                                    value: p.styles[h].materialOutlineWidth,
                                    min: 0,
                                    max: 24,
                                    onChange: (f) => H({ materialOutlineWidth: f }),
                                  }),
                                }),
                                i.jsx("p", {
                                  children:
                                    "描边会沿素材透明通道生成；素材如果本身没有透明区域，轮廓就会接近普通矩形。",
                                }),
                              ],
                            }),
                            i.jsxs("div", {
                              className: "themeAssetList",
                              children: [
                                re.map((f) =>
                                  i.jsxs(
                                    "div",
                                    {
                                      className:
                                        p.styles[h].materialAssetId === f.id ? "selected" : "",
                                      children: [
                                        i.jsx("img", {
                                          src: sr(p, f.id),
                                          alt: "",
                                        }),
                                        i.jsxs("span", {
                                          children: [
                                            i.jsx("b", { children: f.name }),
                                            i.jsxs("em", {
                                              children: [(f.bytes / 1024).toFixed(1), " KB"],
                                            }),
                                          ],
                                        }),
                                        i.jsx("button", {
                                          onClick: () => H({ materialAssetId: f.id }),
                                          children:
                                            p.styles[h].materialAssetId === f.id ? "已选" : "使用",
                                        }),
                                        i.jsx("button", {
                                          className: "iconOnly",
                                          title: "删除素材",
                                          onClick: () => void fn(f),
                                          children: i.jsx(bi, { size: 15 }),
                                        }),
                                      ],
                                    },
                                    f.id,
                                  ),
                                ),
                                re.length === 0 &&
                                  i.jsx("p", {
                                    children: "还没有上传边框背景素材",
                                  }),
                              ],
                            }),
                          ],
                        }),
                      }),
                      i.jsxs(pi, {
                        title: "动画与高级 CSS",
                        children: [
                          i.jsxs("div", {
                            className: "themeFieldGrid",
                            children: [
                              i.jsx(Bn, {
                                label: "入场动画",
                                children: i.jsx("select", {
                                  value: p.styles[h].enterAnimation,
                                  onChange: (f) => H({ enterAnimation: f.target.value }),
                                  children: Object.keys(_c).map((f) =>
                                    i.jsx("option", { value: f, children: _c[f] }, f),
                                  ),
                                }),
                              }),
                              i.jsx(Bn, {
                                label: "重复礼物更新",
                                children: i.jsxs("select", {
                                  value: p.styles[h].updateAnimation,
                                  onChange: (f) => H({ updateAnimation: f.target.value }),
                                  children: [
                                    i.jsx("option", {
                                      value: "bounce",
                                      children: "原地弹跳",
                                    }),
                                    i.jsx("option", {
                                      value: "pulse",
                                      children: "脉冲放大",
                                    }),
                                    i.jsx("option", {
                                      value: "shake",
                                      children: "左右震动",
                                    }),
                                    i.jsx("option", {
                                      value: "spin",
                                      children: "空间旋转",
                                    }),
                                    i.jsx("option", {
                                      value: "flash",
                                      children: "闪光刷新",
                                    }),
                                  ],
                                }),
                              }),
                              i.jsx(Bn, {
                                label: "离场动画",
                                children: i.jsxs("select", {
                                  value: p.styles[h].exitAnimation,
                                  onChange: (f) => H({ exitAnimation: f.target.value }),
                                  children: [
                                    i.jsx("option", {
                                      value: "fade",
                                      children: "淡出",
                                    }),
                                    i.jsx("option", {
                                      value: "slideUp",
                                      children: "向上离场",
                                    }),
                                    i.jsx("option", {
                                      value: "shrink",
                                      children: "缩小消失",
                                    }),
                                    i.jsx("option", {
                                      value: "flip",
                                      children: "翻转离场",
                                    }),
                                    i.jsx("option", {
                                      value: "dissolve",
                                      children: "溶解模糊",
                                    }),
                                  ],
                                }),
                              }),
                            ],
                          }),
                          i.jsxs("label", {
                            className: "themeCssEditor",
                            children: [
                              i.jsx("span", { children: "高级 CSS" }),
                              i.jsx("textarea", {
                                spellCheck: !1,
                                value: p.customCss,
                                placeholder: `.danmakuCard[data-theme-id="${p.id}"] {
  /* 素材可写为 background-image: url("asset://素材ID"); */
}`,
                                onChange: (f) => se({ customCss: f.target.value }),
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  i.jsx("div", { className: "themeStudioMeta" }),
                ],
              })
            : i.jsxs("div", {
                className: "themeStudioEmpty",
                children: [
                  i.jsx(jl, { size: 28 }),
                  i.jsx("strong", { children: "新建或导入一个主题后开始设计" }),
                ],
              }),
        ],
      }),
    ],
  });
}
function I0() {
  const [l, c] = C.useState(mt),
    [u, j] = C.useState(!1),
    [x, p] = C.useState(!1),
    h = C.useRef(mt),
    z = C.useRef(!1);
  (C.useEffect(() => {
    window.gugu.getConfig().then((I) => {
      ((h.current = I), c(I));
    });
    const O = window.gugu.onConfigChanged((I) => {
      z.current || ((h.current = I), c(I));
    });
    return () => {
      O();
    };
  }, []),
    C.useEffect(() => {
      xi(wi(l, !1));
    }, [l]));
  const E = C.useCallback((O) => {
      ((h.current = O), (z.current = !0), c(O), j(!0));
    }, []),
    F = C.useCallback(async (O) => {
      ((h.current = O), c(O), p(!0));
      try {
        const I = await window.gugu.saveConfig(O);
        return ((h.current = I), (z.current = !1), c(I), j(!1), I);
      } finally {
        p(!1);
      }
    }, []),
    S = C.useCallback(() => F(h.current), [F]);
  return i.jsxs("main", {
    className: "themeStudioPage",
    children: [
      i.jsxs("header", {
        className: "themeStudioPageHeader",
        children: [
          i.jsxs("div", {
            className: "themeStudioPageTitle",
            children: [
              i.jsx("span", { children: i.jsx(jl, { size: 18 }) }),
              i.jsxs("div", {
                children: [
                  i.jsx("h1", { children: "自定义主题工作室" }),
                  i.jsx("p", {
                    className: "themeStudioCleanVersion",
                    children: `${bl} v${lr}`,
                  }),
                  i.jsx("p", {
                    children: `${bl} v${lr} · 主题深度编辑已独立到新窗口`,
                  }),
                ],
              }),
            ],
          }),
          i.jsxs("button", {
            className: `themeStudioPageApply ${u ? "isDirty" : ""}`,
            onClick: S,
            disabled: x,
            children: [i.jsx(Vc, { size: 16 }), x ? "应用中" : u ? "应用更改" : "已保存"],
          }),
        ],
      }),
      i.jsx(T0, {
        config: l,
        onChange: E,
        onCommit: F,
        standalone: !0,
        defaultOpen: !1,
      }),
    ],
  });
}
function P0() {
  const l = new URLSearchParams(window.location.search).get("view"),
    c = l === "overlay" || l === "browser-overlay" || document.documentElement.dataset.view === "overlay";
  return (
    C.useEffect(() => {
      np(l === "browser-overlay" ? "/font" : "font://gugu");
    }, [l]),
    (document.documentElement.dataset.view =
      l === "theme-studio"
        ? "theme-studio"
        : l === "donate"
          ? "donate"
          : c
            ? "overlay"
            : "control"),
    (document.title =
      l === "theme-studio"
        ? "自定义主题 - 咕咕的弹幕姬"
        : l === "donate"
          ? "投喂留言 - 咕咕的弹幕姬"
          : c
            ? "弹幕姬窗口"
            : "咕咕的弹幕姬"),
    l === "browser-overlay"
      ? i.jsx(l0, {})
      : l === "theme-studio"
        ? i.jsx(I0, {})
        : l === "donate"
          ? i.jsx(z0, {})
          : c
            ? i.jsx(N0, {})
            : i.jsx(j0, {})
  );
}
qf.createRoot(document.getElementById("root")).render(i.jsx(P0, {}));
