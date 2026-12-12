// Emberfall's art: every creature, the knight and every icon is an inline SVG drawn
// here — no image files, no borrowed assets. Gradients are defined once in ART_DEFS
// and shared by reference, so each creature stays a handful of shapes.

export const ART_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="emberCore" cx="50%" cy="45%" r="65%">
  <stop offset="0%" stop-color="#ffd98a"/><stop offset="45%" stop-color="#ff8a3c"/><stop offset="100%" stop-color="#c33d12"/>
</radialGradient>
<linearGradient id="ashBody" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#4a3a44"/><stop offset="100%" stop-color="#241a26"/>
</linearGradient>
<linearGradient id="ironBody" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#6b5a6e"/><stop offset="55%" stop-color="#3c2f42"/><stop offset="100%" stop-color="#221826"/>
</linearGradient>
<linearGradient id="cloakRed" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#a83226"/><stop offset="100%" stop-color="#5c1712"/>
</linearGradient>
<radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
  <stop offset="0%" stop-color="#fff3c4"/><stop offset="60%" stop-color="#ffb84d"/><stop offset="100%" stop-color="#ff7a1a" stop-opacity="0"/>
</radialGradient>
</defs></svg>`;

const eye = (cx, cy, r = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd98a"/><circle cx="${cx}" cy="${cy}" r="${r * 2.1}" fill="url(#lanternGlow)" opacity="0.55"/>`;
const crack = (d) => `<path d="${d}" stroke="#ff8a3c" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>`;

/** Creature portraits by art key, drawn in a 200x200 box. */
export const CREATURE_ART = {
  hero: `
    <path d="M100 22 L118 44 L114 78 L86 78 L82 44 Z" fill="url(#ironBody)"/>
    <path d="M100 22 L100 78" stroke="#2a1e30" stroke-width="3"/>
    ${eye(92, 56, 4)}${eye(108, 56, 4)}
    <path d="M78 78 Q100 66 122 78 L134 176 Q100 188 66 176 Z" fill="url(#cloakRed)"/>
    <path d="M84 84 L116 84 L122 150 L78 150 Z" fill="url(#ironBody)"/>
    <circle cx="100" cy="112" r="13" fill="url(#emberCore)"/>
    <path d="M122 92 L162 60 L168 68 L130 108 Z" fill="#d8c9b8"/>
    <path d="M162 60 L176 44 L170 72 Z" fill="#f2e7d5"/>
    <path d="M74 96 L46 128" stroke="#3c2f42" stroke-width="13" stroke-linecap="round"/>
    <circle cx="42" cy="140" r="26" fill="url(#lanternGlow)"/>
    <rect x="32" y="124" width="20" height="30" rx="4" fill="#2a1e30" stroke="#ffb84d" stroke-width="2.5"/>
    <circle cx="42" cy="139" r="7" fill="#ffd98a"/>`,
  imp: `
    <path d="M58 62 Q40 26 66 16 Q66 44 78 56 Z" fill="#7a2d1a"/>
    <path d="M142 62 Q160 26 134 16 Q134 44 122 56 Z" fill="#7a2d1a"/>
    <ellipse cx="100" cy="112" rx="52" ry="58" fill="url(#ashBody)"/>
    <ellipse cx="100" cy="132" rx="30" ry="34" fill="url(#emberCore)" opacity="0.85"/>
    ${eye(80, 92, 7)}${eye(120, 92, 7)}
    <path d="M82 122 Q100 134 118 122 L112 136 L104 126 L96 136 L88 126 Z" fill="#f2e7d5"/>
    <path d="M50 128 Q26 150 34 176" stroke="#4a3a44" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M150 128 Q176 118 172 92" stroke="#4a3a44" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M172 92 L160 76 L182 78 Z" fill="#ff8a3c"/>`,
  hound: `
    <path d="M28 96 Q24 60 58 52 L66 30 L80 48 Q128 40 150 66 L178 58 L172 84 Q186 104 168 122 L150 118 L146 168 L128 168 L124 126 L76 126 L70 168 L52 168 L50 120 Q30 116 28 96 Z" fill="url(#ashBody)"/>
    <path d="M150 66 L196 78 L172 96 Z" fill="#33222e"/>
    <path d="M168 84 L196 78 L178 94 L186 86 L174 96 Z" fill="#f2e7d5"/>
    ${eye(146, 70, 5)}
    ${crack('M70 84 L92 96 L84 112')}${crack('M112 66 L124 84 L114 100')}
    <path d="M30 92 Q8 84 12 58" stroke="#4a3a44" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M12 58 L2 40 L22 46 Z" fill="#ff8a3c"/>`,
  wraith: `
    <path d="M100 14 Q146 30 148 92 L156 182 L132 160 L116 184 L100 158 L84 184 L68 160 L44 182 L52 92 Q54 30 100 14 Z" fill="url(#ashBody)" opacity="0.96"/>
    <ellipse cx="100" cy="74" rx="34" ry="40" fill="#17101c"/>
    ${eye(86, 72, 6)}${eye(114, 72, 6)}
    <ellipse cx="100" cy="104" rx="9" ry="15" fill="#0d0912"/>
    <path d="M52 110 Q22 124 18 152" stroke="#4a3a44" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M148 110 Q178 124 182 152" stroke="#4a3a44" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="140" r="12" fill="url(#emberCore)" opacity="0.8"/>`,
  slinger: `
    <path d="M70 176 L78 108 Q76 66 104 52 L128 66 Q140 96 132 128 L140 176 L116 176 L108 140 L92 140 L88 176 Z" fill="url(#ashBody)"/>
    <circle cx="106" cy="44" r="24" fill="url(#ironBody)"/>
    <path d="M82 40 Q106 18 132 38 L126 48 Q106 34 88 48 Z" fill="#7a2d1a"/>
    ${eye(98, 46, 4)}${eye(116, 46, 4)}
    <path d="M128 84 Q164 66 172 34" stroke="#4a3a44" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M172 34 Q188 54 176 72" stroke="#d8c9b8" stroke-width="3.5" fill="none"/>
    <circle cx="178" cy="76" r="17" fill="url(#lanternGlow)"/>
    <circle cx="178" cy="76" r="8" fill="url(#emberCore)"/>
    <path d="M76 96 Q52 112 54 140" stroke="#4a3a44" stroke-width="12" fill="none" stroke-linecap="round"/>
    ${crack('M96 96 L108 112 L98 128')}`,
  slug: `
    <path d="M16 168 Q20 112 74 104 Q92 62 128 58 Q168 56 176 96 Q196 118 188 168 Q100 184 16 168 Z" fill="url(#ashBody)"/>
    <path d="M84 108 Q104 76 140 78 Q118 104 124 128 Q100 128 84 108 Z" fill="url(#emberCore)" opacity="0.9"/>
    ${crack('M40 140 L66 130 L58 154')}${crack('M140 140 L164 132 L156 156')}
    <path d="M150 62 Q146 34 128 26" stroke="#4a3a44" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M168 66 Q172 38 158 24" stroke="#4a3a44" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eye(126, 24, 6)}${eye(158, 22, 6)}
    <ellipse cx="158" cy="112" rx="16" ry="10" fill="#17101c"/>`,
  golem: `
    <path d="M52 60 L148 60 L158 150 L136 150 L132 182 L108 182 L104 156 L96 156 L92 182 L68 182 L64 150 L42 150 Z" fill="url(#ironBody)"/>
    <rect x="72" y="22" width="56" height="42" rx="8" fill="url(#ironBody)"/>
    <rect x="84" y="38" width="32" height="7" rx="3" fill="#ffd98a"/>
    <rect x="76" y="86" width="48" height="44" rx="6" fill="#241a26"/>
    <circle cx="100" cy="108" r="17" fill="url(#emberCore)"/>
    <path d="M42 70 L14 128 L34 140 L52 104 Z" fill="url(#ashBody)"/>
    <path d="M158 70 L186 128 L166 140 L148 104 Z" fill="url(#ashBody)"/>
    ${crack('M60 66 L74 82')}${crack('M140 66 L128 84')}`,
  brute: `
    <path d="M100 34 Q152 44 156 104 L148 176 L116 176 L110 140 L90 140 L84 176 L52 176 L44 104 Q48 44 100 34 Z" fill="url(#ashBody)"/>
    <path d="M58 84 L142 84 L138 104 L62 104 Z" fill="#7a2d1a"/>
    <path d="M60 118 L140 118 L136 136 L64 136 Z" fill="#7a2d1a"/>
    <circle cx="100" cy="58" r="26" fill="url(#ironBody)"/>
    ${eye(90, 56, 5)}${eye(110, 56, 5)}
    <path d="M86 74 Q100 82 114 74" stroke="#f2e7d5" stroke-width="4" fill="none"/>
    <path d="M48 92 Q16 108 20 146" stroke="#4a3a44" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M152 92 Q184 108 180 146" stroke="#4a3a44" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="152" r="13" fill="url(#emberCore)"/>`,
  warden: `
    <path d="M100 8 Q118 30 112 52 L88 52 Q82 30 100 8 Z" fill="#c33d12"/>
    <path d="M78 52 L122 52 L118 92 L82 92 Z" fill="url(#ironBody)"/>
    <rect x="86" y="66" width="28" height="6" rx="3" fill="#ffd98a"/>
    <path d="M70 92 Q100 80 130 92 L140 182 L60 182 Z" fill="url(#cloakRed)"/>
    <path d="M80 98 L120 98 L126 156 L74 156 Z" fill="url(#ironBody)"/>
    <circle cx="100" cy="124" r="14" fill="url(#emberCore)"/>
    <path d="M138 182 L146 44" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round"/>
    <path d="M146 44 Q176 56 172 92 Q156 76 144 78 Z" fill="#d8c9b8"/>
    <path d="M64 104 L34 140" stroke="#3c2f42" stroke-width="13" stroke-linecap="round"/>
    <path d="M22 118 L52 118 L48 162 Q35 172 26 162 Z" fill="url(#ironBody)" stroke="#ffb84d" stroke-width="2.5"/>`,
  twin: `
    <path d="M62 182 L66 84 L134 84 L138 182 Z" fill="url(#ironBody)"/>
    <rect x="80" y="30" width="40" height="58" rx="6" fill="url(#ashBody)"/>
    <path d="M84 30 Q100 8 116 30 Q108 20 100 26 Q92 20 84 30 Z" fill="#ff8a3c"/>
    <rect x="88" y="52" width="24" height="6" rx="3" fill="#ffd98a"/>
    <rect x="78" y="104" width="44" height="40" rx="6" fill="#241a26"/>
    <circle cx="100" cy="124" r="15" fill="url(#emberCore)"/>
    <path d="M66 104 L36 150" stroke="#3c2f42" stroke-width="14" stroke-linecap="round"/>
    <path d="M134 104 L164 150" stroke="#3c2f42" stroke-width="14" stroke-linecap="round"/>
    ${crack('M72 160 L92 168')}${crack('M112 160 L130 168')}`,
  kilnheart: `
    <path d="M100 178 Q34 128 30 76 Q28 34 66 28 Q92 24 100 48 Q108 24 134 28 Q172 34 170 76 Q166 128 100 178 Z" fill="url(#ashBody)"/>
    <path d="M100 156 Q52 118 50 80 Q50 50 74 46 Q94 44 100 62 Q106 44 126 46 Q150 50 150 80 Q148 118 100 156 Z" fill="url(#emberCore)"/>
    <path d="M62 30 Q52 6 34 2 Q52 22 50 40 Z" fill="#ff8a3c"/>
    <path d="M100 22 Q100 -2 86 -12 Q108 2 112 24 Z" fill="#ffb84d" transform="translate(0 14)"/>
    <path d="M138 30 Q148 6 166 2 Q148 22 150 40 Z" fill="#ff8a3c"/>
    ${eye(78, 84, 7)}${eye(122, 84, 7)}
    <path d="M76 118 Q100 134 124 118 L116 134 L106 124 L98 136 L90 124 L82 134 Z" fill="#2a1410"/>
    <path d="M36 96 Q8 110 12 142" stroke="#4a3a44" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M164 96 Q192 110 188 142" stroke="#4a3a44" stroke-width="13" fill="none" stroke-linecap="round"/>`,
};

/** Small stroke icons in a 24x24 box, drawn in currentColor. */
export const ICONS = {
  sword: '<path d="M5 19 L15 9 M13 5 L19 5 L19 11 L9 21 L5 17 Z M4 14 L10 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15 9 L19 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  swords: '<path d="M5 4 L17 16 M19 4 L7 16 M4 19 L7 16 M20 19 L17 16 M15 3 L19 7 M9 3 L5 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  shield: '<path d="M12 3 L20 6 L20 12 Q20 18 12 21 Q4 18 4 12 L4 6 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  flame: '<path d="M12 3 Q16 8 17 12 Q18 17 14 20 Q12 21 10 20 Q6 17 7 12 Q8 8 10 6 Q10 9 12 10 Q11 6 12 3 Z" fill="currentColor"/>',
  fury: '<path d="M5 15 L12 8 L19 15 M5 20 L12 13 L19 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  douse: '<path d="M12 3 Q18 10 18 15 Q18 20 12 20 Q6 20 6 15 Q6 10 12 3 Z" fill="none" stroke="currentColor" stroke-width="2"/>',
  soot: '<path d="M7 18 Q3 18 4 14 Q4 11 7 10 Q8 6 12 6 Q16 6 17 10 Q20 11 20 14 Q20 18 16 18 Z" fill="currentColor" opacity="0.85"/>',
  summon: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8 L12 16 M8 12 L16 12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  coin: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7 L12 17 M15 9 Q12 7 9.5 9 Q9 12 12 12.5 Q15 13 14.5 15.5 Q12 17.5 9 15.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  campfire: '<path d="M5 20 L19 14 M5 14 L19 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 4 Q15 8 15 11 Q15 14 12 14 Q9 14 9 11 Q9 8 11 6 Q11 8 12 9 Q12 6 12 4 Z" fill="currentColor"/>',
  skull: '<path d="M12 3 Q19 3 19 10 Q19 15 16 16 L16 20 L8 20 L8 16 Q5 15 5 10 Q5 3 12 3 Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="11" r="1.8" fill="currentColor"/><circle cx="15" cy="11" r="1.8" fill="currentColor"/>',
  question: '<path d="M9 9 Q9 5 12.5 5 Q16 5 16 8.5 Q16 11 12.5 12 L12.5 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12.5" cy="18.5" r="1.6" fill="currentColor"/>',
  chest: '<path d="M4 10 L20 10 L20 20 L4 20 Z M4 10 Q4 4 12 4 Q20 4 20 10 M4 14 L20 14" fill="none" stroke="currentColor" stroke-width="2"/><rect x="10.5" y="12" width="3" height="4" fill="currentColor"/>',
  crown: '<path d="M4 18 L3 8 L9 12 L12 5 L15 12 L21 8 L20 18 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  heart: '<path d="M12 20 Q4 14 4 9 Q4 5 8 5 Q11 5 12 8 Q13 5 16 5 Q20 5 20 9 Q20 14 12 20 Z" fill="currentColor"/>',
  deck: '<rect x="6" y="4" width="12" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 4 L9 20" stroke="currentColor" stroke-width="2"/>',
  draw: '<path d="M12 4 L12 16 M7 11 L12 16 L17 11 M5 20 L19 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  discard: '<path d="M12 16 L12 4 M7 9 L12 4 L17 9 M5 20 L19 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 12 12)"/>',
  eye: '<path d="M2 12 Q7 5 12 5 Q17 5 22 12 Q17 19 12 19 Q7 19 2 12 Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  star: '<path d="M12 3 L14.5 9 L21 9.5 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9.5 L9.5 9 Z" fill="currentColor"/>',
  boots: '<path d="M7 3 L13 3 L13 13 L19 16 L19 20 L7 20 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  dagger: '<path d="M6 18 L15 9 M13 4 L20 4 L20 11 L9 20 L5 16 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  charm: '<circle cx="12" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8 L12 3 M9 5 L15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  coal: '<path d="M6 18 L4 10 L10 5 L17 7 L20 14 L15 19 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 5 L11 12 L17 7 M11 12 L15 19" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  stone: '<path d="M5 16 Q4 8 11 6 Q19 5 19 13 Q19 19 12 19 Q6 19 5 16 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 13 L16 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  feather: '<path d="M19 4 Q10 5 6 13 Q4 18 4 20 L6 20 Q8 20 13 18 Q20 14 19 4 Z M6 18 Q11 12 16 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  lantern: '<rect x="8" y="7" width="8" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7 L12 4 M9 4 L15 4 M10 21 L14 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12.5" r="2.2" fill="currentColor"/>',
  slash: '<path d="M4 18 Q12 16 18 5 M8 20 Q15 17 20 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  kindle: '<path d="M5 20 L19 20 M8 20 L10 12 M16 20 L14 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 3 Q15 7 15 10 Q15 13 12 13 Q9 13 9 10 Q9 7 11 5 Q11 7 12 8 Q12 5 12 3 Z" fill="currentColor"/>',
  lash: '<path d="M4 20 Q4 8 14 6 Q20 5 20 10 Q20 14 15 14 Q11 14 12 10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  fangs: '<path d="M6 4 L9 16 L12 7 L15 16 L18 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
  smoke: '<path d="M7 20 Q5 14 9 12 Q6 8 10 5 M14 20 Q12 14 16 12 Q13 8 17 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  step: '<path d="M4 18 L10 18 L10 12 L16 12 L16 6 L21 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  volley: '<path d="M5 19 L15 6 M10 20 L19 9 M3 14 L11 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M15 6 L13 3 L18 4 Z M19 9 L18 5 L22 7 Z" fill="currentColor"/>',
  bellows: '<path d="M4 8 L16 5 L16 19 L4 16 Z M16 12 L21 12 M8 9 L8 15 M12 8 L12 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  feast: '<path d="M5 19 Q5 10 12 10 Q19 10 19 19 Z M3 19 L21 19 M12 10 Q12 6 15 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  scorch: '<path d="M3 20 Q8 16 12 20 Q16 16 21 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M8 14 Q7 10 9 7 M14 14 Q13 10 15 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  ward: '<path d="M12 3 L19 6 L19 12 Q19 17 12 20 Q5 17 5 12 L5 6 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8 Q14 11 14 13 Q14 15 12 15 Q10 15 10 13 Q10 11 12 8 Z" fill="currentColor"/>',
  wildfire: '<path d="M7 20 Q4 14 7 9 Q8 12 10 12 Q9 6 13 3 Q13 8 16 10 Q19 13 17 18 Q15 21 12 21 Q9 21 7 20 Z" fill="currentColor"/>',
  riposte: '<path d="M5 5 L15 15 M15 5 L5 15 M17 3 L21 7 M7 3 L3 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  mirage: '<path d="M4 18 Q8 15 12 18 Q16 21 20 18 M4 13 Q8 10 12 13 Q16 16 20 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="17" cy="6" r="2.6" fill="currentColor"/>',
  forge: '<path d="M4 10 L20 10 L15 14 L15 18 L9 18 L9 14 Z M7 21 L17 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  obsidian: '<path d="M12 3 L18 10 L14 21 L8 21 L5 10 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 3 L11 21 M5 10 L18 10" stroke="currentColor" stroke-width="1.6"/>',
  pyre: '<path d="M4 20 L20 20 M7 20 L10 14 M17 20 L14 14 M12 20 L12 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 4 Q15 8 15 11 Q15 14 12 14 Q9 14 9 11 Q9 8 11 6 Q11 8 12 9 Q12 6 12 4 Z" fill="currentColor"/>',
  nova: '<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2 L12 6 M12 18 L12 22 M2 12 L6 12 M18 12 L22 12 M5 5 L8 8 M16 16 L19 19 M19 5 L16 8 M8 16 L5 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  wind: '<path d="M3 9 L15 9 Q18 9 18 6 Q18 4 15.5 4.5 M3 14 L18 14 Q21 14 21 17 Q21 20 18 19.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  phoenix: '<path d="M12 21 Q6 16 5 9 Q9 11 10 8 Q10 4 13 3 Q13 7 16 9 Q19 7 19 5 Q21 12 17 17 Q15 20 12 21 Z" fill="currentColor"/>',
  titan: '<path d="M7 21 L8 12 L5 8 L9 5 L15 5 L19 8 L16 12 L17 21 M9 15 L15 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  kilnheart: '<path d="M12 20 Q5 14 5 9.5 Q5 6 8.5 6 Q11 6 12 8.5 Q13 6 15.5 6 Q19 6 19 9.5 Q19 14 12 20 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9 Q13.5 11 13.5 12.5 Q13.5 14 12 14 Q10.5 14 10.5 12.5 Q10.5 11 12 9 Z" fill="currentColor"/>',
  dawn: '<path d="M5 19 L19 19 M8 19 Q8 11 12 11 Q16 11 16 19 M12 4 L12 7 M5 8 L7 10 M19 8 L17 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  brand: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7 L12 17 M8 10 L16 10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};

/** An icon as a standalone SVG string. */
export function iconSvg(name, size = 24) {
  const body = ICONS[name] || ICONS.question;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

/** A creature portrait as a standalone SVG string. */
export function creatureSvg(artKey) {
  const body = CREATURE_ART[artKey] || CREATURE_ART.imp;
  return `<svg class="creature" viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
}
