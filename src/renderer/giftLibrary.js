let pickerId = 0;

export function giftIconUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

function iconElement(url) {
  const icon = document.createElement("span");
  icon.className = "gift-picker-icon";
  if (url) {
    const image = document.createElement("img");
    image.alt = ""; image.loading = "lazy"; image.src = url; image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => image.remove(), { once: true });
    icon.append(image);
  }
  return icon;
}

/** Search is a draft, never a configuration value. Only onSelect commits identity.
 * getSelection returns the saved {id,name,icon}, including legacy missing gifts.
 */
export function createGiftPicker(input, { getEntries, getSelection = () => null, onSelect, language = {}, inline = false }) {
  const root = document.createElement("div"); root.className = inline ? "gift-picker gift-picker-inline" : "gift-picker";
  input.before(root); root.append(input);
  const list = document.createElement("div");
  list.id = `gift-picker-${++pickerId}`; list.className = "gift-picker-list";
  list.setAttribute("role", "listbox"); list.setAttribute("aria-label", language.results ?? "礼物搜索结果"); list.hidden = true;
  root.append(list);
  input.setAttribute("role", "combobox"); input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", list.id); input.setAttribute("aria-expanded", "false");
  input.autocomplete = "off"; input.placeholder = language.placeholder ?? "搜索礼物名称 / ID";
  let composing = false, editing = false, active = -1, results = [], preview, previewUrl, renderedEntries, renderedQuery, highlighted;
  const listeners = [];
  function listen(target, event, handler) {
    target.addEventListener(event, handler); listeners.push(() => target.removeEventListener(event, handler));
  }
  function close() {
    window.removeEventListener("resize", fitMenu);
    window.removeEventListener("scroll", fitMenu);
    list.hidden = true; active = -1;
    highlighted?.setAttribute("aria-selected", "false");
    highlighted = undefined;
    input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant");
  }
  function restore() {
    editing = false; input.value = getSelection()?.name || ""; close(); paintPreview();
  }
  function paintPreview() {
    const url = giftIconUrl(getSelection()?.icon);
    if (preview && previewUrl === url) return;
    previewUrl = url;
    preview?.remove(); preview = iconElement(url);
    preview.classList.add("gift-picker-preview"); root.append(preview);
  }
  function highlight() {
    const option = list.children[active];
    if (option !== highlighted) {
      highlighted?.setAttribute("aria-selected", "false");
      option?.setAttribute("aria-selected", "true");
      highlighted = option;
    }
    if (option) { input.setAttribute("aria-activedescendant", option.id); option.scrollIntoView({ block: "nearest" }); }
    else input.removeAttribute("aria-activedescendant");
  }
  function select(entry) {
    if (composing) return;
    // Close before the caller saves: synchronous state notifications must not
    // commit the previous search draft or replace the newly chosen identity.
    editing = false; close();
    onSelect({ ...entry, icon: giftIconUrl(entry.icon) });
    input.value = getSelection()?.name ?? entry.name;
    paintPreview();
  }
  function fitMenu() {
    const rect = input.getBoundingClientRect();
    const above = rect.top - (document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0) - 10;
    const below = innerHeight - rect.bottom - 10;
    const up = below < 250 && above > below;
    list.classList.toggle("opens-up", up);
    list.style.maxHeight = Math.max(96, Math.min(324, up ? above : below)) + "px";
  }
  function show() {
    if (composing) return;
    if (!inline && list.hidden) {
      fitMenu();
      window.addEventListener("resize", fitMenu);
      window.addEventListener("scroll", fitMenu, {passive:true});
    }
    const query = editing ? input.value.trim().toLocaleLowerCase() : "";
    const entries = getEntries();
    if (renderedEntries === entries && renderedQuery === query) {
      list.hidden = false; input.setAttribute("aria-expanded", "true"); return;
    }
    renderedEntries = entries; renderedQuery = query;
    const matches = (entries || []).filter(entry => String(entry.name).toLocaleLowerCase().includes(query) || String(entry.id).toLocaleLowerCase().includes(query));
    results = matches.slice(0, 100);
    active = -1;
    highlighted = undefined;
    const options = document.createDocumentFragment();
    for (const [index, entry] of results.entries()) {
      const option = document.createElement("div");
      option.id = `${list.id}-${index}`; option.className = "gift-picker-option";
      option.dataset.giftIndex = String(index);
      option.setAttribute("role", "option"); option.setAttribute("aria-selected", "false");
      const name = document.createElement("span"); name.className = "gift-picker-name";
      name.textContent = entry.name; name.title = entry.name;
      const detail = document.createElement("small"); detail.className = "gift-picker-detail";
      detail.textContent = language.details?.(entry) ?? `ID ${entry.id}${entry.diamondCount == null ? "" : ` · ${entry.diamondCount} 钻石`}${entry.available === false ? " · 本次未同步到" : ""}`;
      const text = document.createElement("span"); text.className = "gift-picker-text"; text.append(name, detail);
      option.append(iconElement(giftIconUrl(entry.icon)), text);
      options.append(option);
    }
    if (matches.length > results.length) {
      const hint = document.createElement("p"); hint.className = "gift-picker-empty";
      hint.textContent = `共 ${matches.length} 个匹配，仅显示前 100 个，请继续输入${language.filter ?? "名称或 ID"}。`; options.append(hint);
    }
    if (!results.length) {
      const empty = document.createElement("p"); empty.className = "gift-picker-empty";
      empty.textContent = language.empty ?? "暂无匹配礼物，请先同步当前直播间礼物库。"; options.append(empty);
    }
    list.replaceChildren(options);
    list.hidden = false; input.setAttribute("aria-expanded", "true"); input.removeAttribute("aria-activedescendant");
  }
  listen(list, "pointerdown", event => {
    if (event.target.closest?.("[data-gift-index]")) event.preventDefault();
  });
  listen(list, "click", event => {
    const option = event.target.closest?.("[data-gift-index]");
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    select(results[Number(option.dataset.giftIndex)]);
  });
  listen(input, "focus", show);
  listen(input, "click", () => { if (list.hidden) show(); });
  listen(input, "input", () => { editing = true; show(); });
  listen(input, "compositionstart", () => { composing = true; editing = true; close(); });
  listen(input, "compositionend", () => {
    composing = false;
    if (document.activeElement === input) show(); else restore();
  });
  listen(input, "blur", () => { if (!composing) restore(); });
  listen(input, "keydown", event => {
    if (composing || event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") { event.preventDefault(); restore(); }
    if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault(); if (list.hidden) show();
      if (results.length) { active = (active + (event.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1) + results.length) % results.length; highlight(); }
    }
    if (event.key === "Enter" && !list.hidden) {
      event.preventDefault(); if (active >= 0) select(results[active]);
    }
  });
  function refresh() {
    if (composing) return;
    if (document.activeElement !== input && !editing) input.value = getSelection()?.name || "";
    paintPreview(); if (!list.hidden) show();
  }
  refresh();
  return {
    refresh,
    restore,
    isComposing: () => composing,
    destroy() {
      close();
      for (const remove of listeners) remove();
      root.before(input); root.remove();
      for (const attribute of ["role", "aria-autocomplete", "aria-controls", "aria-expanded", "aria-activedescendant"]) input.removeAttribute(attribute);
    }
  };
}

/** Draft a gift selection before creating a saved rule. */
export function createGiftRuleAdder(host, { getEntries, add, label }) {
  host.innerHTML = '<button type="button" data-add-rule aria-expanded="false"></button><div data-rule-draft hidden><label>选择礼物<input type="text"></label><div class="gift-rule-draft-actions"><button type="button" class="primary" data-confirm-rule disabled>确认添加</button><button type="button" data-cancel-rule>取消</button></div></div>';
  const open = host.querySelector('[data-add-rule]');
  const form = host.querySelector('[data-rule-draft]');
  const input = form.querySelector('input');
  const confirm = form.querySelector('[data-confirm-rule]');
  const cancel = form.querySelector('[data-cancel-rule]');
  let selected, saving = false;
  open.textContent = label;
  const picker = createGiftPicker(input, {
    inline: true, getEntries, getSelection: () => selected,
    onSelect(gift) { selected = gift; confirm.disabled = false; }
  });
  function close() {
    selected = undefined;
    confirm.disabled = true;
    picker.restore();
    form.hidden = true;
    open.hidden = false;
    open.setAttribute('aria-expanded', 'false');
  }
  open.onclick = () => {
    form.hidden = false;
    open.hidden = true;
    open.setAttribute('aria-expanded', 'true');
    input.focus();
  };
  cancel.onclick = () => { if (!saving) { close(); open.focus(); } };
  confirm.onclick = async () => {
    if (!selected || saving) return;
    saving = true;
    confirm.disabled = true;
    cancel.disabled = true;
    try { if (await add(selected)) { close(); open.focus(); } }
    finally {
      saving = false;
      cancel.disabled = false;
      confirm.disabled = !selected;
    }
  };
  return { refresh: () => picker.refresh(), close, destroy: () => picker.destroy() };
}
