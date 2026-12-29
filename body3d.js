/* E-Fit body figure: shaded, male and female. Coordinates are one half (x 50 is the midline), mirrored. */
(function(){
const FR = {
  "Trapézio":[["M50,30 L45.5,29.6 Q43.5,32.5 38.5,34.8 L44,35.6 Q47.8,33.6 50,33.4 Z"]],
  "Ombros":[["M39,35.3 Q31.5,33.6 27.4,39.4 Q25.2,46 27.2,53.4 Q31,49.4 34.6,46.4 Q36.2,40.2 39,35.3 Z",1]],
  "Peito":[["M49.6,37.2 L40.6,36.4 Q36,39.6 35.2,46.6 Q35.6,52.6 40.2,54.6 Q45.2,55.8 49.6,53.8 Z"]],
  "Bíceps":[["M33.8,48.6 Q29.4,48.2 27.3,53.8 Q25.4,62 26.1,69 Q28.6,71.2 31.1,69 Q33.6,60.6 33.8,48.6 Z",1]],
  "Antebraço":[["M26.4,72.6 Q22.6,73.6 21,80 Q19.4,89.6 19.6,98 L23.1,98.8 Q27.6,86 28.6,76.2 Q28.2,72.8 26.4,72.6 Z",1]],
  "Abdômen":[["M44.8,57 Q44.4,56.2 49.4,56.2 L49.4,64.2 L45.2,64.6 Q44.4,60 44.8,57 Z"],["M45.2,66 L49.4,65.6 L49.4,73.8 L45.4,74.2 Q44.9,70 45.2,66 Z"],["M45.4,75.6 L49.4,75.2 L49.4,83.4 L45.8,84 Q45.2,79.6 45.4,75.6 Z"],["M45.8,85.4 L49.4,85 L49.4,99 Q47,97 46.3,93 Q45.6,89 45.8,85.4 Z"],["M43.2,56.4 Q38.8,57.4 37.4,62.4 Q36.8,74 38.3,85.4 Q40.6,90 44,93.4 Q42.8,75 43.2,56.4 Z"]],
  "Quadríceps":[["M35.2,106 Q32.6,120 34,138 Q35.4,150 39.2,154.6 Q40.4,135 39.8,118 Q38.4,110 35.2,106 Z"],["M39.9,107.6 Q43.8,106.6 45.3,112 Q46.3,130 43.8,148.4 Q41.8,151.4 40.3,149.2 Q39.3,128 39.9,107.6 Z"],["M45.8,131.6 Q48.3,136 47.8,147 Q46.3,154.4 42.2,155.4 Q45.2,147 45.8,131.6 Z"]],
  "Adutores":[["M46.2,110.4 Q49.6,110 49.6,114 L49.6,124 Q47.6,128 46,131 Q47,120 46.2,110.4 Z"]],
  "Panturrilha":[["M37.6,163 Q35.6,172 37,184 Q38.6,192 40.6,197 L41.6,180 Q41.6,168 37.6,163 Z"],["M45.6,164 Q48.1,172 47.1,184 Q46.1,192 44.6,196 L43.6,178 Q43.6,169 45.6,164 Z"]]
};
const BK = {
  "Trapézio":[["M50,26.4 Q46.4,29.2 44,30.2 Q40.2,33.4 38.2,35.2 Q43.2,38.2 46.2,45 Q48.6,52.4 50,60.4 Z"]],
  "Ombros":[["M38.2,35.4 Q31.2,34 27.2,39.8 Q25.2,46.4 27.4,53.4 Q31,48.4 34.2,45.2 Q36.6,40.2 38.2,35.4 Z",1]],
  "Costas":[["M45.2,45.6 Q41.4,39.4 37,39.6 Q35.2,43.6 35.6,48.4 Q40.2,47.4 45.6,49.2 Z"],["M45.8,50.8 Q40.2,49.2 35.8,50.2 Q35.6,58.4 37.2,66.4 Q39.2,76 44.2,82.4 Q47.2,74.2 47.7,62.2 Q47.2,55.4 45.8,50.8 Z"]],
  "Tríceps":[["M33.6,48.2 Q29.2,48.2 27.2,53.4 Q25.3,61.4 26.1,69.2 Q28.6,71.4 31.1,69.2 Q33.4,60.4 33.6,48.2 Z",1]],
  "Antebraço":[["M26.4,72.6 Q22.6,73.6 21,80 Q19.4,89.6 19.6,98 L23.1,98.8 Q27.6,86 28.6,76.2 Q28.2,72.8 26.4,72.6 Z",1]],
  "Lombar":[["M49.4,64 Q46.6,72 45.6,82 Q45.1,90 46.1,96.4 L49.4,97.2 Z"]],
  "Glúteos":[["M49.6,99.2 Q42.2,96.4 37.2,100.2 Q33.6,106 35.1,114.2 Q38.6,120.2 44.2,120.4 Q48.2,119.4 49.6,116.4 Z"]],
  "Posterior":[["M35.2,118.4 Q33.6,128 35.1,142 Q36.6,150 39.6,154.2 Q41.6,140 41.6,124.2 Q38.6,121.2 35.2,118.4 Z"],["M42.6,122.4 Q46.6,121.2 48.6,123.4 Q49.1,138 46.6,150 Q44.1,154.2 41.6,153.2 Q43.1,138 42.6,122.4 Z"]],
  "Panturrilha":[["M37.6,162 Q35.1,170 36.6,180 Q38.6,186.2 41.3,185.4 L41.6,168 Q40.1,163 37.6,162 Z"],["M42.6,163 Q47.6,164 47.6,172 Q47.6,182 43.6,187.2 Q42.1,180 42.6,163 Z"]]
};
const TORSO = "M50.6,29 L45.2,29 Q44.2,32.2 39.2,33.6 Q31.6,34.6 28.2,39.4 Q31.4,46 35.2,51.6 Q36.2,60 36.4,70 Q37.6,82 36.9,90 Q33.2,97 33.6,106 Q31.6,122 33.6,142 Q34.6,150 35.9,157 Q34.3,170 36.6,186 Q38.1,194 39.3,200 Q36.1,206 38.1,208.6 L46.1,208.6 Q46.6,204 45.6,200 Q46.9,190 47.6,180 Q48.6,168 46.9,160 Q49.1,152 48.9,140 Q49.9,125 49.9,113 L50.6,113 L50.6,29 Z";
const ARM = "M39.2,33.6 Q29.2,34 26.1,41 Q24.1,48 25.6,55 Q24.4,63 24.7,70 Q22.1,72 20.6,79 Q18.6,90 18.4,99 Q16.6,104 17.6,111 Q19.6,114.4 22.1,112.4 Q23.6,106 23.4,100 Q28.1,88 29.6,77 Q31.6,72 32.6,64 Q34.6,56 35.6,50.6 Q34.6,42 39.2,33.6 Z";
const NUM = /-?\d+(?:\.\d+)?/g;
// female proportions: scale distance from the midline by height band, arms shift with the shoulders
const KEY = [[0,1],[30,.95],[45,.92],[62,.9],[80,.86],[92,.98],[104,1.09],[120,1.07],[140,1.03],[160,.98],[212,.96]];
function kAt(y){ for(let i = 1; i < KEY.length; i++){ const [y1,k1] = KEY[i-1], [y2,k2] = KEY[i]; if(y <= y2){ const t = (y-y1)/(y2-y1); return k1 + (k2-k1)*(t*t*(3-2*t)); } } return KEY[KEY.length-1][1]; }
function warp(d, fem, arm){
  if(!fem) return d;
  const v = d.match(NUM).map(Number); let i = 0;
  return d.replace(/[A-Za-z]|-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?)?/g, tok => {
    if(/^[A-Za-z]$/.test(tok)) return tok;
    const [x, y] = tok.split(",").map(Number);
    if(y == null || isNaN(y)) return tok;
    let nx;
    if(arm){ const s = 50 - (50 - x)*.93; nx = s + (y > 60 ? 0 : 0); }
    else nx = 50 - (50 - x)*kAt(y);
    return `${nx.toFixed(2)},${y.toFixed(2)}`;
  });
}
const MIR = `transform="matrix(-1 0 0 1 100 0)"`;
function both(inner){ return `${inner}<g ${MIR}>${inner}</g>`; }
let UID = 0;
window.bodyFigure3D = function(opt){
  const id = "bf" + (++UID), fem = !!opt.fem, P = opt.pal, fillOf = opt.fill;
  const skinTop = P.sk1, skinBot = P.sk2;
  const defs = `<defs>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skinTop}"/><stop offset="1" stop-color="${skinBot}"/></linearGradient>
    <radialGradient id="${id}h" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity="${P.hi}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${P.lo}"/></radialGradient>
    <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="b"/>
      <feSpecularLighting in="b" surfaceScale="2.4" specularConstant="${P.spec}" specularExponent="22" lighting-color="#ffffff" result="sp"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
      <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation=".9" result="b2"/>
      <feComposite in="SourceAlpha" in2="b2" operator="arithmetic" k2="1" k3="-1" result="edge"/>
      <feFlood flood-color="#000" flood-opacity="${P.edge}"/><feComposite in2="edge" operator="in" result="ed"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ed"/><feMergeNode in="sp2"/></feMerge>
    </filter>
    <filter id="${id}d" x="-20%" y="-10%" width="140%" height="120%"><feGaussianBlur stdDeviation="2.4"/></filter>
  </defs>`;
  const fig = (map, dx, back) => {
    const sil = both(`<path d="${warp(TORSO, fem)}"/><path d="${warp(ARM, fem, 1)}"/>`);
    const head = `<ellipse cx="50" cy="15.5" rx="${fem ? 8.6 : 9.2}" ry="11.2"/><path d="M45.6,24 L54.4,24 L55,31 L45,31 Z"/>`;
    let s = `<g transform="translate(${dx},0)">`;
    s += `<ellipse cx="50" cy="210" rx="17" ry="2.6" fill="#000" opacity="${P.shadow}" filter="url(#${id}d)"/>`;
    s += `<g fill="url(#${id}s)" filter="url(#${id}f)">${sil}${head}</g>`;
    for(const g in map){
      const col = fillOf(g), parts = map[g].map(([d, arm]) => `<path d="${warp(d, fem, arm)}"/>`).join("");
      s += `<g data-g="${g}" fill="${col}" filter="url(#${id}f)">${both(parts)}</g>`;
    }
    s += `<g fill="url(#${id}h)" style="mix-blend-mode:soft-light" pointer-events="none">${sil}</g>`;
    if(opt.labels !== false) s += `<text x="50" y="222" text-anchor="middle" font-size="8" font-family="Inter,system-ui,sans-serif" fill="${P.label}">${back ? opt.backLabel : opt.frontLabel}</text>`;
    return s + `</g>`;
  };
  return `<svg class="body body3d" viewBox="0 0 215 ${opt.labels === false ? 214 : 226}" role="img" aria-label="${opt.aria || "Muscle map"}" xmlns="http://www.w3.org/2000/svg">${defs}${fig(FR, 2, 0)}${fig(BK, 113, 1)}</svg>`;
};
})();
