import {cylinderDefs,sideCylinderArtwork} from "./sideCylinder.js";
export const revolverDefs=cylinderDefs+`
<linearGradient id="gun-steel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b0b6b5"/><stop offset=".12" stop-color="#59676c"/><stop offset=".32" stop-color="#27353c"/><stop offset=".54" stop-color="#10191f"/><stop offset=".76" stop-color="#48565b"/><stop offset="1" stop-color="#10161b"/></linearGradient>
<linearGradient id="gun-edge" x2="0" y2="1"><stop stop-color="#e4d4ae"/><stop offset=".26" stop-color="#b28b51"/><stop offset=".5" stop-color="#594027"/><stop offset=".78" stop-color="#d5b67b"/><stop offset="1" stop-color="#4d3420"/></linearGradient>
<linearGradient id="gun-wood" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#27140e"/><stop offset=".3" stop-color="#78462b"/><stop offset=".53" stop-color="#4c261a"/><stop offset=".72" stop-color="#8e5431"/><stop offset="1" stop-color="#28160f"/></linearGradient>
<radialGradient id="gun-drum" cx=".32" cy=".2" r=".85"><stop stop-color="#d0d2c7"/><stop offset=".2" stop-color="#7a898b"/><stop offset=".45" stop-color="#34444b"/><stop offset=".8" stop-color="#18232b"/><stop offset=".92" stop-color="#677477"/><stop offset="1" stop-color="#10191e"/></radialGradient>
<radialGradient id="gun-cartridge" cx=".3" cy=".25" r=".75"><stop stop-color="#f4d89d"/><stop offset=".3" stop-color="#b28a4b"/><stop offset=".72" stop-color="#785323"/><stop offset="1" stop-color="#322519"/></radialGradient>
<filter id="gun-shadow" x="-30%" y="-35%" width="170%" height="180%"><feDropShadow dx="1" dy="4" stdDeviation="2.5" flood-color="#060807" flood-opacity=".85"/></filter>
`;
export function revolverArtwork(){return `<g id="gun-position"><g id="gun-arrival"><g id="gun-body" filter="url(#gun-shadow)" stroke-linejoin="round">
 <!-- Hammer, frame and octagonal barrel, muzzle facing outward. -->
 <path d="M-35-21-47-35-52-33-53-25-43-12" fill="url(#gun-steel)" stroke="#111a20" stroke-width="1.7"/>
 <path d="M-51-31-46-33M-50-27-44-29" stroke="#a2a6a0" stroke-width="1"/>
 <path d="M-44-22-22-35 33-30 47-20 133-20 140-13 140 2 132 8 42 8 28 25-19 28-38 13Z" fill="url(#gun-steel)" stroke="#0c1519" stroke-width="2.2"/>
 <path d="M35-20H132L140-13H39Z" fill="#a3ada9" stroke="#d2cbb6" stroke-width=".6"/>
 <path d="M42-11H138V-1H40Z" fill="#213139"/><path d="M43 0H135L130 6H37Z" fill="#101a20"/>
 <path d="M48-16H127M47 3H129" stroke="#b9c2b8" stroke-opacity=".7" stroke-width=".8"/>
 <path d="M130-20V-29H134L137-20" fill="#1a242b" stroke="#7c898a" stroke-width=".8"/>
 <path d="M139-11Q146-10 146-5Q146 1 139 2Z" fill="#0c1115" stroke="#7a8582" stroke-width="1.1"/>
 <path d="M-38-18Q-24-29 31-24L38-15M-32 19 25 19 35 8" fill="none" stroke="url(#gun-edge)" stroke-width="2.8"/>
 <!-- Solid walnut grip with fine grain and checkering. -->
 <path d="M-38 9Q-22 7-14 21L-20 43-7 89Q-4 98-14 101L-51 99Q-66 97-65 86L-49 41-56 25Z" fill="url(#gun-edge)" stroke="#15181a" stroke-width="2"/>
 <path d="M-39 17Q-28 14-22 24L-28 43-15 88Q-13 94-20 94L-50 92Q-57 92-56 84L-41 42-48 28Z" fill="url(#gun-wood)" stroke="#25160f" stroke-width="1.5"/>
 <path d="M-36 23Q-25 28-34 43T-40 77Q-43 86-48 86M-30 30Q-39 52-29 77L-25 88M-46 33Q-36 40-46 62L-50 77M-32 58-22 88" fill="none" stroke="#b98453" stroke-opacity=".45" stroke-width=".8"/>
 <path d="m-40 47 15 23m-18-14 15 23m-19-14 15 23m-13-3 20-22m-19 10 15-17m-12 25 17-20" fill="none" stroke="#1a110d" stroke-opacity=".65" stroke-width=".7"/>
 <circle cx="-34" cy="38" r="4.2" fill="url(#gun-edge)" stroke="#25190f"/><path d="m-36 36 4 4" stroke="#382b1b" stroke-width=".9"/>
 <path d="M-60 88Q-44 99-11 94L-10 99Q-42 105-60 97Z" fill="url(#gun-edge)" stroke="#21170f" stroke-width=".8"/>
 <!-- Trigger guard and curved trigger sit ahead of the grip. -->
 <path d="M-14 22Q20 18 28 31Q34 48 17 54Q-3 60-19 42" fill="none" stroke="#0b1115" stroke-width="6.5"/>
 <path d="M-14 22Q20 18 28 31Q34 48 17 54Q-3 60-19 42" fill="none" stroke="url(#gun-edge)" stroke-width="4"/>
 <path d="M8 21Q0 32 11 43Q1 43-2 34L-1 24" fill="url(#gun-steel)" stroke="#a2a79b" stroke-width=".7"/>
 <!-- Cylinder is independent: only this rotor spins. -->
 ${sideCylinderArtwork()}
 <path d="M-35-13Q-41 0-30 16" fill="none" stroke="#c1c5b4" stroke-width="1.2"/><circle cx="30" cy="15" r="3" fill="url(#gun-edge)" stroke="#171d1d"/>
 <path id="gun-lock" d="m22-29 7-8 5 7 11 1-9 6 1 9-8-6-8 4 3-9-8-4Z" fill="#ffe2a6" opacity="0"/>
 <path id="gun-glint" d="M-17-23Q-3-32 15-20M49-15H120" fill="none" stroke="#f4e5bc" stroke-width="1.6" opacity="0"/>
</g></g></g>`;}
