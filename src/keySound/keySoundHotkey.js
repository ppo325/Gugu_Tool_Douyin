const KEY_CODES = {
  ArrowLeft: ["Left", "左方向键"], ArrowRight: ["Right", "右方向键"], ArrowUp: ["Up", "上方向键"], ArrowDown: ["Down", "下方向键"],
  Enter: ["Enter", "回车键"], NumpadEnter: ["Enter", "小键盘回车键"], Space: ["Space", "空格键"], Tab: ["Tab", "制表键"],
  Escape: ["Escape", "退出键"], Backspace: ["Backspace", "退格键"], Delete: ["Delete", "删除键"], Insert: ["Insert", "插入键"],
  Home: ["Home", "行首键"], End: ["End", "行尾键"], PageUp: ["PageUp", "上翻页键"], PageDown: ["PageDown", "下翻页键"],
  NumpadAdd: ["numadd", "小键盘加号"], NumpadSubtract: ["numsub", "小键盘减号"], NumpadMultiply: ["nummult", "小键盘乘号"], NumpadDivide: ["numdiv", "小键盘除号"], NumpadDecimal: ["numdec", "小键盘小数点"]
};

function mainKey(code) {
  if (/^Key[A-Z]$/.test(code)) return [code.slice(3), code.slice(3)];
  if (/^Digit\d$/.test(code)) return [code.slice(5), code.slice(5)];
  if (/^F(?:[1-9]|1\d|2[0-4])$/.test(code)) return [code, code];
  if (/^Numpad\d$/.test(code)) return [`num${code.slice(6)}`, `小键盘 ${code.slice(6)}`];
  return KEY_CODES[code];
}

export function keyEventToHotkey(event = {}) {
  const modifiers = [
    event.ctrlKey ? ["Control", "控制键"] : null,
    event.altKey ? ["Alt", "功能键"] : null,
    event.shiftKey ? ["Shift", "上档键"] : null,
    event.metaKey ? ["Super", "徽标键"] : null
  ].filter(Boolean);
  const code = String(event.code || "");
  const key = mainKey(code);
  if (!key) {
    const keyCode = Number(event.keyCode) || 0;
    return { accelerator: "", display: `未知按键（键码 ${keyCode}）`, error: "无法识别该按键" };
  }
  return {
    accelerator: [...modifiers.map(([accelerator]) => accelerator), key[0]].join("+"),
    display: [...modifiers.map(([, display]) => display), key[1]].join(" + "),
    error: ""
  };
}
