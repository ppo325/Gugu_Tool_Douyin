// Entry and idle motion from the approved v4 preview. Exit is driven by card lifecycle.
export function configureMoonBoat(effect){
 const duration=13,masters=effect.entrance,idle=effect.idle;
 const $=selector=>{const [id,child]=selector.split('>');const node=effect.node(id);return child?node.querySelector(child):node};
 const at=(t,values)=>({offset:t/duration,...values});
 const origin=(id,x,y)=>{$(id).style.transformOrigin=`${x}px ${y}px`};
 const animate=(id,frames,seconds,collection=masters,settings={})=>{
  const node=typeof id==='string'?$(id):id;
  if(collection===masters){const entry=frames.filter(f=>f.offset<=2.1/13).map(f=>({...f,offset:f.offset*13/2.1}));const last=entry.at(-1);if(last.offset<1)entry.push({...last,offset:1});return effect.animate(node,entry,{duration:2100,fill:'both'},'entrance');}
  return effect.animate(node,frames,{duration:seconds*1000,fill:'both',...settings},'idle');
 };
 origin('#moon-arrival',300,280);origin('#moon-sway',300,280);origin('#boat-arrival',330,350);origin('#boat-rock',330,350);origin('#person-arrival',315,330);origin('#person-breathe',312,328);origin('#fishing-rig',349,280);origin('#fishing-line',432,160);origin('#person-eye',330,257);origin('#scarf-tail',325,289);origin('#fox-tail',292,327);origin('#moon-exit-stars',300,280);
 animate('#moon-arrival',[
  at(0,{opacity:0,transform:'translate(0px,18px) rotate(-32deg) scale(.94)',easing:'cubic-bezier(.22,.75,.25,1)'}),at(1.08,{opacity:1,transform:'translate(0px,0px) rotate(0deg) scale(1)'}),
  at(11.58,{opacity:1,transform:'translate(0px,0px) rotate(0deg) scale(1)',easing:'ease-in-out'}),at(12,{opacity:0,transform:'translate(0px,-4px) rotate(3deg) scale(.98)'}),at(13,{opacity:0,transform:'translate(0px,-4px) rotate(3deg) scale(.98)'})
 ],duration);
 animate('#boat-arrival',[at(0,{transform:'translate(115px,-2px) rotate(1.8deg)'}),at(.58,{transform:'translate(115px,-2px) rotate(1.8deg)',easing:'cubic-bezier(.22,.75,.25,1)'}),at(1.5,{transform:'translate(0px,0px) rotate(0deg)'}),at(13,{transform:'translate(0px,0px) rotate(0deg)'})],duration);
 const boatOpacity=[at(0,{opacity:0}),at(.58,{opacity:0}),at(1.2,{opacity:1}),at(11.27,{opacity:1,easing:'ease-in-out'}),at(11.78,{opacity:0}),at(13,{opacity:0})];
 animate('#boat-material',boatOpacity,duration);animate('#boat-reflection',boatOpacity,duration);
 animate('#person-arrival',[at(0,{opacity:0,transform:'translate(0px,-13px) rotate(-3deg)'}),at(1.32,{opacity:0,transform:'translate(0px,-13px) rotate(-3deg)',easing:'cubic-bezier(.22,.75,.25,1)'}),at(2,{opacity:1,transform:'translate(0px,0px) rotate(0deg)'}),at(11,{opacity:1,transform:'translate(0px,0px) rotate(0deg)',easing:'ease-in-out'}),at(11.45,{opacity:0,transform:'translate(0px,-6px) rotate(0deg)'}),at(13,{opacity:0,transform:'translate(0px,-6px) rotate(0deg)'})],duration);
 const line=$('#fishing-line>path');line.style.strokeDasharray='225';
 animate(line,[at(0,{strokeDashoffset:'225',opacity:0}),at(1.65,{strokeDashoffset:'225',opacity:0}),at(1.72,{strokeDashoffset:'195',opacity:1}),at(2.04,{strokeDashoffset:'0',opacity:1}),at(13,{strokeDashoffset:'0',opacity:1})],duration);
 animate('#fish-float',[at(0,{opacity:0}),at(1.85,{opacity:0}),at(2.1,{opacity:1}),at(13,{opacity:1})],duration);
 animate('#moon-sway',[{transform:'translate(0px,1px) rotate(-.75deg)'},{transform:'translate(0px,-2px) rotate(.75deg)'},{transform:'translate(0px,1px) rotate(-.75deg)'}],6.8,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#boat-rock',[{transform:'translate(0px,1px) rotate(-1.15deg)'},{transform:'translate(0px,-3px) rotate(1.05deg)'},{transform:'translate(0px,1px) rotate(-1.15deg)'}],5.6,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#person-breathe',[{transform:'translate(0px,0px) scale(1,1)'},{transform:'translate(0px,-.4px) scale(1,1.012)'},{transform:'translate(0px,0px) scale(1,1)'}],3.8,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#person-eye',[{offset:0,transform:'scaleY(1)'},{offset:.86,transform:'scaleY(1)'},{offset:.88,transform:'scaleY(.12)'},{offset:.91,transform:'scaleY(1)'},{offset:1,transform:'scaleY(1)'}],5.4,idle,{iterations:Infinity});
 animate('#fishing-rig',[{offset:0,transform:'rotate(-.8deg)'},{offset:.34,transform:'rotate(.8deg)'},{offset:.55,transform:'rotate(-1deg)'},{offset:.66,transform:'rotate(-9deg)'},{offset:.73,transform:'rotate(-8deg)'},{offset:.87,transform:'rotate(.4deg)'},{offset:1,transform:'rotate(-.8deg)'}],8.2,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#fishing-line',[{transform:'rotate(-.8deg)'},{transform:'rotate(.9deg)'},{transform:'rotate(-.8deg)'}],3.2,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#scarf-tail',[{transform:'rotate(-3deg)'},{transform:'rotate(5deg)'},{transform:'rotate(-3deg)'}],4.6,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#fox-tail',[{transform:'rotate(-2deg)',easing:'ease-in-out'},{transform:'rotate(4deg)',easing:'ease-in-out'},{transform:'rotate(-2deg)'}],4.8,idle,{iterations:Infinity});
 for(const [index,node]of [...effect.host.querySelectorAll('.star-twinkle')].entries())animate(node,[{opacity:.28},{opacity:1},{opacity:.28}],2.1+index*.29,idle,{iterations:Infinity,easing:'ease-in-out',iterationStart:index*.17});
 animate('#hanging-star',[{opacity:.62},{opacity:1},{opacity:.62}],3.7,idle,{iterations:Infinity,easing:'ease-in-out'});
 animate('#moon-exit-stars',[at(0,{opacity:0,transform:'scale(.98) translate(0px,0px)'}),at(11.58,{opacity:0,transform:'scale(.98) translate(0px,0px)'}),at(11.74,{opacity:.85,transform:'scale(1) translate(0px,0px)'}),at(12,{opacity:0,transform:'scale(1.1) translate(0px,-6px)'}),at(13,{opacity:0,transform:'scale(1.1) translate(0px,-6px)'})],duration);
}
