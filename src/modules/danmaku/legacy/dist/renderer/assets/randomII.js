const colors = [
  ['冰蓝','#6bbbff'], ['薄荷','#40e7bf'], ['琥珀','#ffb448'],
  ['珊瑚','#ff7251'], ['玫瑰','#ff69ac'], ['紫藤','#b18cff']
];
export function normalizeIIPalette(value) {
  const color=value?.color;
  return {
    mode:value?.mode==='random'?'random':'fixed',
    color:typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)?color.toLowerCase():colors[0][1]
  };
}

// The original message key keeps one hue during layout, replay and gift updates.
export function messageTint(palette,key) {
  const {mode,color}=normalizeIIPalette(palette);
  if(mode==='fixed')return color;
  let seed=17;
  for(const char of String(key))seed=(Math.imul(seed,31)+char.charCodeAt(0))|0;
  const hue=Math.floor((Math.imul(seed,0x9e3779b1)>>>0)*360/4294967296);
  return 'hsl('+hue+' 94% 68%)';
}

const glyphs={
  A:[
    'M12 20.5C7 17 2.5 13.6 2.5 8.6A5.3 5.3 0 0 1 12 5.7A5.3 5.3 0 0 1 21.5 8.6C21.5 13.6 17 17 12 20.5Z',
    'M12 2 21 5V10C21 16 16.6 20 12 22 7.4 20 3 16 3 10V5Z M12 7 13.3 10.2 16.5 11.5 13.3 12.8 12 16 10.7 12.8 7.5 11.5 10.7 10.2Z',
    'M2 9 7 3.5H17L22 9 12 21Z M2 9H22M7 9 12 21 17 9 12 3.5 7 9Z'
  ],
  B:[
    'M12 20C9 18 2.5 13.5 2.5 8.5A5.2 5.2 0 0 1 12 5.5A5.2 5.2 0 0 1 21.5 8.5C21.5 13.5 15 18 12 20ZM6 9Q6 7 8 7',
    'M12 2Q13 10 20 11Q13 12 12 20Q11 12 4 11Q11 10 12 2ZM17 6C27 2 21 12 13 16S-1 20 5 14',
    'M2 6 8 10 12 3 16 10 22 6 19 17H5ZM6 21H18'
  ],
  C:[
    'M12 21C8 18 2 14 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 14 16 18 12 21Z',
    'M12 1 15 8 23 9.5 17.4 15 19 23 12 19 5 23 6.6 15 1 9.5 9 8Z',
    'M2 5 8 10 12 2 16 10 22 5 19 17H5ZM5 19H19V21H5Z'
  ]
};

export function compactIcons(i,message,design) {
  const level=Math.floor(Number(message.fanBadgeLevel));
  if(!(level>0||message.guard||message.member))return null;
  const icon=(n,kind,label)=>i.jsxs('span',{
    className:'randomIIIcon ii-'+kind,role:'img','aria-label':label,title:label,
    children:[
      i.jsx('svg',{viewBox:'0 0 24 24','aria-hidden':true,children:i.jsx('path',{
        d:glyphs[design][n],fill:design==='C'?'currentColor':'none',
        stroke:design==='C'?'none':'currentColor',strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round'
      })}),
      n===0&&i.jsx('span',{children:level})
    ]
  },kind);
  return i.jsxs('div',{className:'badges iiIcons','data-design':design,children:[
    level>0&&icon(0,'fan','粉丝团等级 '+level),
    message.guard&&icon(1,'guard','星守护'),
    message.member&&icon(2,'member','会员')
  ]});
}

export function paletteSettings({runtime:i,value,onChange,design}) {
  const palette=normalizeIIPalette(value),random=palette.mode==='random';
  const choose=color=>onChange({mode:'fixed',color});
  return i.jsxs('section',{className:'objectSettingsGroup iiPalette','aria-label':'全屏随机II 配色',children:[
    i.jsxs('div',{className:'iiChoices',children:[
      i.jsxs('div',{className:'iiModes',children:[
        i.jsx('b',{children:'主题配色'}),
        ...[['fixed','固定色系'],['random','逐条随机']].map(([mode,label])=>i.jsx('button',{
          type:'button','data-mode':mode,'aria-pressed':palette.mode===mode,
          onClick:()=>onChange({...palette,mode}),children:label
        },mode))
      ]}),
      random ? i.jsx('small',{children:'每条弹幕随机选一种颜色，显示期间保持不变。'}) :
      i.jsxs('div',{className:'iiSwatches',children:[
        ...colors.map(([name,color])=>i.jsx('button',{type:'button','aria-label':name,title:name,
          'aria-pressed':palette.color===color,onClick:()=>choose(color),
          children:i.jsx('span',{style:{backgroundColor:color}})},color)),
        i.jsx('input',{type:'color','aria-label':'自定义色系',title:'打开调色盘',value:palette.color,onChange:e=>choose(e.target.value)}),
        i.jsx('span',{children:'调色盘'})
      ]})
    ]}),
    i.jsxs('div',{className:'iiSample','aria-hidden':true,style:{'--ii-tint':random?'#b18cff':palette.color},children:[
      i.jsxs('div',{className:'iiSampleHeader',children:['咕咕大王',compactIcons(i,{fanBadgeLevel:13,guard:true,member:true},design)]}),
      i.jsx('span',{className:'iiSampleText',children:'今晚也要开心呀！'})
    ]})
  ]});
}
