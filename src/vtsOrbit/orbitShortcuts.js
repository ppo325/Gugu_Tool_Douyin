export function validateOrbitShortcut(config) {
 const key=(config.vtsInteraction??config.vtsOrbit)?.clearHotkey;
 if(!key)return;
 if(!/^(?:(?:Control|Alt|Shift|Super)\+)*(?:[A-Z0-9]|F(?:[1-9]|1\d|2[0-4])|Space|Enter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Left|Right|Up|Down|num[0-9]|numadd|numsub|nummult|numdiv|numdec)$/.test(key))throw Error('无效的环绕清空快捷键');
 const signature=value=>String(value||'').replace(/Ctrl/g,'Control').split('+').sort().join('+').toLowerCase();
 const occupied=[...(config.keySound?.bindings||[]),...(config.giftMedia?.rules||[]),...(config.giftMenu?.rules||[]).filter(r=>r.countEnabled!==false),...(config.backgroundMusic?.players||[])].map(row=>row.accelerator);
 occupied.push(config.keySound?.stopHotkey?.accelerator);
 if(config.votePrison?.sawEnabled!==false)occupied.push('Z');
 if(occupied.some(other=>other&&signature(other)===signature(key)))throw Error('环绕清空快捷键与其他模块冲突，请更换组合键');
}
