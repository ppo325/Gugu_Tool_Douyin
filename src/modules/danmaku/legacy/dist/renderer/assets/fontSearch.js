let nextPicker = 0;
const pickers = new WeakMap();

export function refreshFontPicker(select) {
  if (!select) return;
  let picker = pickers.get(select);
  if (!picker) {
    picker = mountFontPicker(select);
    pickers.set(select, picker);
  }
  picker.refresh();
}

export function removeFontPicker(select) {
  pickers.get(select)?.dispose();
  pickers.delete(select);
}

function mountFontPicker(select) {
  const doc = select.ownerDocument, view = doc.defaultView;
  const input = doc.createElement('input'), list = doc.createElement('div');
  const label = select.getAttribute('aria-label') || select.closest('label')?.querySelector('span')?.textContent || '字体';
  list.id = 'font-search-' + (++nextPicker);
  list.className = 'font-search-results';
  list.popover = 'manual';
  list.setAttribute('role','listbox');
  list.setAttribute('aria-label',label+'搜索结果');
  input.type = 'text';
  input.className = 'font-search-input';
  input.autocomplete = 'off';
  input.placeholder = '输入搜索字体';
  input.setAttribute('aria-label',label);
  input.setAttribute('role','combobox');
  input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-controls',list.id);
  input.setAttribute('aria-expanded','false');
  select.dataset.fontPickerSource = '';
  select.after(input,list);

  const lifecycle = new AbortController();
  const listen = (target,type,handler,options={}) =>
    target.addEventListener(type,handler,{...options,signal:lifecycle.signal});
  const isOpen = () => list.matches(':popover-open');
  let filtered = [], index = -1, searching = false, composing = false;
  let previousQuery, previousOptions;

  function position() {
    if (!isOpen()) return;
    if (!input.isConnected || !input.getClientRects().length) { close(); return; }
    const box = input.getBoundingClientRect();
    const below = view.innerHeight - box.bottom - 8, above = box.top - 8;
    const flip = below < 180 && above > below;
    const height = Math.max(36,Math.min(260,flip?above:below));
    const width = Math.min(view.innerWidth-16,Math.max(box.width,180));
    Object.assign(list.style,{
      left:Math.max(8,Math.min(box.left,view.innerWidth-width-8))+'px',
      width:width+'px',maxHeight:height+'px',
      top:flip?'auto':box.bottom+4+'px',
      bottom:flip?view.innerHeight-box.top+4+'px':'auto'
    });
  }

  function close() {
    if (isOpen()) list.hidePopover();
    index = -1;
    searching = false;
    previousQuery = undefined;
    input.value = select.selectedOptions[0]?.textContent || '';
    input.setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
  }

  function normalize(value) { return value.normalize('NFKC').trim().toLocaleLowerCase(); }

  function show() {
    if (composing || input.disabled || doc.activeElement !== input) return;
    const query = searching ? normalize(input.value) : '';
    const options = Array.from(select.options,option=>[option.value,option.textContent,option.disabled]);
    const signature = JSON.stringify(options);
    if (query !== previousQuery || signature !== previousOptions) {
      previousQuery = query;
      previousOptions = signature;
      filtered = options.filter(([value,name,disabled])=>!disabled &&
        (normalize(name).includes(query)||normalize(value).includes(query)));
      index = -1;
      input.removeAttribute('aria-activedescendant');
      const contents = doc.createDocumentFragment();
      for (const [i,[value,name]] of filtered.entries()) {
        const option = doc.createElement('div');
        option.id = list.id+'-'+i;
        option.dataset.fontIndex = String(i);
        option.setAttribute('role','option');
        option.setAttribute('aria-selected',String(value===select.value));
        option.textContent = name;
        // Assign a single family without allowing an installed name to add CSS declarations.
        option.style.fontFamily = value==='system-ui' ? value : JSON.stringify(value);
        contents.append(option);
      }
      if (!filtered.length) {
        const message = doc.createElement('div');
        message.className = 'font-search-empty';
        message.textContent = '没有匹配的字体';
        contents.append(message);
      }
      list.replaceChildren(contents);
    }
    if (!isOpen()) list.showPopover();
    input.setAttribute('aria-expanded','true');
    position();
  }

  function choose(optionIndex) {
    const option = filtered[optionIndex];
    if (composing || !option) return;
    const [value] = option;
    const changed = value !== select.value;
    select.value = value;
    close();
    if (changed) {
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }

  listen(input,'focus',()=>{
    select.dispatchEvent(new Event('focus'));
    show();
    input.select();
  });
  listen(input,'click',()=>{if (!isOpen()) { select.dispatchEvent(new Event('focus')); show(); }});
  listen(input,'input',event=>{event.stopPropagation();searching=true;show();});
  listen(input,'change',event=>event.stopPropagation());
  listen(input,'compositionstart',()=>{composing=true;});
  listen(input,'compositionend',()=>{composing=false;searching=true;if(doc.activeElement===input)show();else close();});
  listen(input,'blur',event=>{if(!list.contains(event.relatedTarget))close();});
  listen(list,'pointerdown',event=>{if(event.target.closest('[data-font-index]'))event.preventDefault();});
  listen(list,'click',event=>{
    const option=event.target.closest('[data-font-index]');
    if(option){event.preventDefault();event.stopPropagation();choose(Number(option.dataset.fontIndex));}
  });
  listen(input,'keydown',event=>{
    if(composing||event.isComposing||event.keyCode===229)return;
    if(event.key==='Escape'&&isOpen()){event.preventDefault();event.stopPropagation();close();}
    if (event.key==='ArrowUp'||event.key==='ArrowDown') {
      event.preventDefault();
      show();
      if(!filtered.length)return;
      index=index<0?(event.key==='ArrowDown'?0:filtered.length-1)
        :(index+(event.key==='ArrowDown'?1:-1)+filtered.length)%filtered.length;
      for(const [i,option] of Array.from(list.children).entries())option.setAttribute('aria-selected',String(i===index));
      const option=list.children[index];
      input.setAttribute('aria-activedescendant',option.id);
      option.scrollIntoView({block:'nearest'});
    }
    if(event.key==='Enter'&&isOpen()){
      event.preventDefault();
      if(index>=0||filtered.length===1)choose(index<0?0:index);
    }
  });
  listen(select,'change',()=>{if(!searching)input.value=select.selectedOptions[0]?.textContent||'';});
  listen(view,'scroll',event=>{if(event.target!==list)position();},{capture:true,passive:true});
  listen(view,'resize',position);
  const observer = new MutationObserver(()=>refresh());
  observer.observe(select,{attributes:true,attributeFilter:['disabled'],childList:true,subtree:true,characterData:true});

  function refresh() {
    input.disabled = select.disabled;
    if(isOpen()&&input.disabled){close();return;}
    if(!searching)input.value=select.selectedOptions[0]?.textContent||'';
    if(isOpen()&&doc.activeElement===input)show();
  }
  return {refresh,dispose(){
    close();
    lifecycle.abort();
    observer.disconnect();
    delete select.dataset.fontPickerSource;
    input.remove();
    list.remove();
  }};
}
