const style=(name,band,ink,edge,accent,detail)=>({name,band,ink,edge,accent,detail});
export const ringThemes={
  tier:style('基础主题','#18253b','#f2f7ff','#5177aa','#77bfff','#b0ddff'),
  slSmile:style('SL.浅笑专用','#fffdf2','#2d2664','#6556d7','#ddf78e','#aea1fa'),
  christmas:style('圣诞主题','#063e36','#fff6d8','#c8293a','#ffce63','#33ae78'),
  whiteFox:style('咕咕主题','#fafafa','#15151b','#101015','#393940','#c6c6cc'),
  frostGlass:style('冰晶玻璃','#d4efff','#154870','#64b9ea','#ffffff','#96d8ff'),
  sakura:style('樱桃苏打','#ffdae2','#9d2346','#ff8ba6','#ed365c','#388457'),
  cyber:style('赛博霓虹','#15132f','#86ffff','#8f65fb','#ff46c7','#30e5ff'),
  jade:style('竹影青岚','#0d3934','#d2ffdf','#438d70','#a4f0b4','#66cda3'),
  amber:style('琥珀剧场','#40201d','#ffe8ad','#ac602f','#ffd06e','#fff6c4'),
  lunar:style('月相星河','#302452','#f6ecff','#9571d6','#ffe4a2','#d1aeff'),
  ink:style('朱印墨笺','#272027','#ffe7cc','#ad8a76','#de4935','#ffb385'),
  tide:style('深海回声','#082d50','#c5f6ff','#197ba9','#49dce9','#85efff'),
  mono:style('银盐胶片','#222328','#fafafa','#7f818c','#dadce6','#a1a5b1')
};
export const ringThemeId=id=>typeof id==='string'&&Object.hasOwn(ringThemes,id)?id:'tier';
export function selectTheme(config,theme,reset=false){
  const {ink,band}=ringThemes[theme];
  const colors={...config.themeColors,[config.theme]:{ink:config.ink,band:config.band}};
  const selected=(!reset&&colors[theme])||{ink,band};
  delete colors[theme];
  return {theme,themeColors:colors,...selected};
}

export const bandRatio=theme=>theme==='slSmile'?2.16:theme==='whiteFox'?1.8:theme==='christmas'?1.48:1;
export const stripHeight=c=>bandRatio(c.theme)>1?Math.round(24+c.thickness*.75):c.thickness;
