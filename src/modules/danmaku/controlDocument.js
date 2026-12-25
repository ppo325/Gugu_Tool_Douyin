export function createDanmakuControlDocument({ legacyHtml, rendererUrl, css = "" }) {
  const bridge = `<base href="${rendererUrl}"><script>window.gugu = window.parent.zazale.danmaku;</script>`;
  const collapseScript = `<script>
(() => {
  const marker = "data-gugu-collapse-id";
  let saved = {};
  let loaded = false;
  let timer;
  const detailsId = (node, index) => "details:" + index + ":" + String(node.className || "").trim().replace(/\\s+/g, ".");
  const hydrate = () => {
    let index = 0;
    document.querySelectorAll("details").forEach(node => {
      if (!node.hasAttribute(marker)) node.setAttribute(marker, detailsId(node, index));
      if (!node.classList.contains("ornamentSettingsPanel") && !node.hasAttribute("data-gugu-collapse-stable")) index++;
      const id = node.getAttribute(marker);
      if (!node.dataset.guguCollapseBound) {
        node.dataset.guguCollapseBound = "1";
        node.addEventListener("toggle", () => {
          if (!loaded) return;
          saved = { ...saved, [id]: node.open };
          clearTimeout(timer);
          timer = setTimeout(async () => {
            try {
              const current = await window.gugu.getConfig();
              await window.gugu.saveConfig({ ...current, visual: { ...current.visual, uiCollapse: saved } });
            } catch {}
          }, 60);
        });
      }
      if (loaded && !node.dataset.guguRestored) {
        node.dataset.guguRestored = "1";
        node.open = Object.prototype.hasOwnProperty.call(saved, id)
          ? saved[id] === true : node.dataset.guguDefaultOpen === "true";
      }
    });
  };
  new MutationObserver(records => {
    for (const record of records) {
      for (const added of record.addedNodes) {
        if (added.nodeType === 1 && (added.matches("details") || added.querySelector("details"))) {
          hydrate();
          return;
        }
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  Promise.resolve(window.gugu?.getConfig?.()).then(config => {
    saved = config?.visual?.uiCollapse && typeof config.visual.uiCollapse === "object" ? config.visual.uiCollapse : {};
    loaded = true;
    hydrate();
  }).catch(() => { loaded = true; hydrate(); });
})();
</script>`;
  const withBridge = legacyHtml.includes("<head>") ? legacyHtml.replace("<head>", `<head>${bridge}`) : `${bridge}${legacyHtml}`;
  return withBridge.includes("</head>") ? withBridge.replace("</head>", `<style>${css}</style>${collapseScript}</head>`) : `${withBridge}<style>${css}</style>${collapseScript}`;
}
