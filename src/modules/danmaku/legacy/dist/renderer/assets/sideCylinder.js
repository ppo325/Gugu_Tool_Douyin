// Side view: the cylinder axis follows the barrel. Flutes roll over its surface.
export const cylinderDefs=`<linearGradient id="side-drum" x2="0" y2="1"><stop stop-color="#141d22"/><stop offset=".16" stop-color="#64737a"/><stop offset=".33" stop-color="#a9b4ae"/><stop offset=".48" stop-color="#53636a"/><stop offset=".75" stop-color="#26353e"/><stop offset="1" stop-color="#10181d"/></linearGradient><linearGradient id="flute-shadow" x2="0" y2="1"><stop stop-color="#0b141b"/><stop offset=".45" stop-color="#26343c"/><stop offset=".9" stop-color="#5f7078"/><stop offset="1" stop-color="#c1c4b1"/></linearGradient>`;
export function sideCylinderArtwork(){return `<g id="gun-cylinder">
 <path d="M-25-26Q-32-22-32 0Q-32 22-25 26H20Q25 21 25 0Q25-21 20-26Z" fill="url(#side-drum)" stroke="#101820" stroke-width="1.6"/>
 <g id="gun-cylinder-flutes">${Array.from({length:6},(_,i)=>`<g data-flute="${i}"><path d="M-21-3.4H14Q21-3.4 21 0Q21 3.4 14 3.4H-21Q-27 3.4-27 0Q-27-3.4-21-3.4Z" fill="url(#flute-shadow)" stroke="#0d171d" stroke-width=".65"/><path d="M-19 2H12" stroke="#b9bda8" stroke-opacity=".6" stroke-width=".6"/></g>`).join('')}</g>
 <ellipse cx="-27.5" cy="0" rx="4" ry="25.2" fill="url(#gun-steel)" stroke="#152028" stroke-width="1"/>
 <path d="M-28-22Q-33 0-28 22" fill="none" stroke="#b6c0b6" stroke-width=".8"/>
 <ellipse cx="22" cy="0" rx="3.5" ry="24.4" fill="url(#gun-steel)" stroke="#0e1920" stroke-width="1"/>
 <path d="M21-22Q26 0 21 22" fill="none" stroke="#b3bdb0" stroke-width=".8"/>
 <path d="M-21-24H18M-22 24H17" stroke="#c1c4b1" stroke-width=".7" stroke-opacity=".6"/>
 </g>
 <path d="M-34-28Q-3-35 29-28L34-23H-32Z" fill="url(#gun-steel)" stroke="#111a20" stroke-width="1.1"/>
 <path d="M-30-28H24" stroke="#c6c6ae" stroke-width=".7"/>
 <path d="M-30 26H23L29 22H-32Z" fill="url(#gun-edge)" stroke="#162126" stroke-width="1"/>`;}
export function renderSideCylinder(node,angle){
 for(const flute of node.querySelectorAll('[data-flute]')){
  const a=(angle+Number(flute.dataset.flute)*60)*Math.PI/180,depth=Math.cos(a),y=Math.sin(a)*23;
  flute.style.display=depth>.015?'':'none';
  flute.setAttribute('transform','translate(0 '+y+') scale(1 '+Math.max(.02,depth)+')');
  flute.style.opacity=String(.65+.35*Math.max(0,depth));
 }
 node.dataset.angle=String(angle);
}
