// Procedural art: every icon and creature is inline SVG drawn by this file.

const ICON_PATHS = {
  flame: 'M24 4c3 8 10 11 10 20a10 10 0 1 1-20 0c0-6 4-9 6-14 1 3 3 4 4 4-1-4 0-7 0-10z',
  spark: 'M26 3 12 27h9l-3 18L34 20h-10z',
  shield: 'M24 4l14 5v12c0 10-6 17-14 21C16 38 10 31 10 21V9z M24 12v22 M16 18h16',
  wave: 'M4 18c6-7 12-7 18 0s12 7 22 0 M4 30c6-7 12-7 18 0s12 7 22 0',
  ward: 'M24 5l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z',
  needle: 'M8 40L36 12 M30 6l12 12-8 2-6-6z M14 34l-4 8 8-4',
  fog: 'M10 18h24 M6 26h30 M12 34h22 M16 42h16',
  bell: 'M24 6a4 4 0 0 1 4 4c6 2 8 7 8 14l3 9H9l3-9c0-7 2-12 8-14a4 4 0 0 1 4-4z M19 40a5 5 0 0 0 10 0',
  drop: 'M24 4c5 9 11 15 11 23a11 11 0 1 1-22 0c0-8 6-14 11-23z',
  breath: 'M8 16h20a6 6 0 1 0-6-6 M4 26h28a6 6 0 1 1-6 6 M10 36h14',
  wing: 'M6 34C14 14 30 6 44 6c-2 14-10 28-28 30 4-4 6-8 6-12-5 5-10 8-16 10z',
  anchor: 'M24 6v30 M14 16h20 M10 30c0 8 6 13 14 13s14-5 14-13 M10 30l-3 7 M10 30l7-2 M38 30l3 7 M38 30l-7-2',
  beam: 'M24 24L6 10v28z M24 24l18-14v28z M24 17a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  stance: 'M24 6v18 M12 42l12-18 12 18 M14 14h20',
  mend: 'M24 40S8 29 8 17a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 12-16 23-16 23z M24 18v10 M19 23h10',
  storm: 'M14 34a9 9 0 1 1 3-17 12 12 0 0 1 22 4 8 8 0 0 1-3 13z M25 30l-6 10h7l-4 7',
  venom: 'M18 6h12 M21 6v12L10 38a4 4 0 0 0 4 6h20a4 4 0 0 0 4-6L27 18V6 M15 32h18',
  mirror: 'M24 5l13 19-13 19L11 24z M24 14l6 10-6 10-6-10z',
  undertow: 'M24 42a18 18 0 1 1 18-18 M42 12v12H30 M24 32a8 8 0 1 1 8-8',
  wick: 'M24 44V24 M24 24c-6-4-6-12 0-18 6 6 6 14 0 18z M14 44h20',
  thorn: 'M24 44V18 M24 30c-8 0-13-5-14-13 8 1 13 5 14 13z M24 24c8 0 13-5 14-13-8 1-13 5-14 13z',
  current: 'M6 14c8-6 14 6 22 0s12-4 14-2 M6 26c8-6 14 6 22 0s12-4 14-2 M6 38c8-6 14 6 22 0',
  blood: 'M24 4c5 9 11 15 11 23a11 11 0 1 1-22 0c0-8 6-14 11-23z M18 28h12',
  song: 'M18 38V12l20-4v24 M18 38a6 6 0 1 1-6-6 6 6 0 0 1 6 6z M38 32a6 6 0 1 1-6-6 6 6 0 0 1 6 6z',
  harpoon: 'M8 40L34 14 M34 14l-2-9 11 11-9-2z M14 34l-6 6 M20 28l-5 5',
  prism: 'M24 5l17 33H7z M24 5v33 M13 25h22',
  heart: 'M24 41S7 30 7 17a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 13-17 24-17 24z',
  eclipse: 'M24 8a16 16 0 1 0 0 32 16 16 0 0 0 0-32z M33 13a13 13 0 1 0 0 22 15 15 0 0 1 0-22z',
  bloom: 'M24 24c-7-1-11-6-11-13 7 0 11 4 11 13z M24 24c7-1 11-6 11-13-7 0-11 4-11 13z M24 24v18 M14 36c5-4 15-4 20 0',
  phoenix: 'M24 42c-8-6-12-14-10-24 4 3 6 6 7 10 1-8 5-15 13-20-1 7 1 11 4 15 3 6 1 14-5 18-3 2-6 2-9 1z',
  reset: 'M10 24a14 14 0 1 1 4 10 M10 38V26h12',
  star: 'M24 4l5 14 15 1-11 9 4 15-13-9-13 9 4-15L4 19l15-1z',
  compass: 'M24 5a19 19 0 1 0 0 38 19 19 0 0 0 0-38z M31 17l-4 10-10 4 4-10z',
  lens: 'M8 24c6-9 11-13 16-13s10 4 16 13c-6 9-11 13-16 13S14 33 8 24z M24 17a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  purse: 'M14 16h20l3 24a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z M18 16a6 6 0 0 1 12 0 M18 27h12',
  coat: 'M18 6l-9 8 5 5v23h20V19l5-5-9-8a6 6 0 0 1-12 0z M24 14v28',
  plate: 'M10 38c0-14 6-24 14-30 8 6 14 16 14 30z M14 30h20 M18 20h12',
  shell: 'M24 42C12 36 7 26 10 14c8-7 20-7 28 0 3 12-2 22-14 28z M24 42V16 M15 38c-2-9 0-18 5-25 M33 38c2-9 0-18-5-25',
  book: 'M12 6h22a4 4 0 0 1 4 4v32H16a4 4 0 0 1-4-4z M12 38a4 4 0 0 1 4-4h22 M19 15h12',
  dice: 'M10 10h28v28H10z M17 17h.1 M31 17h.1 M24 24h.1 M17 31h.1 M31 31h.1',
  sword: 'M34 6l8 8-22 22-8-8z M14 28l-6 10 4 4 10-6 M12 36l4 4',
  crown: 'M7 36l-2-20 12 8 7-14 7 14 12-8-2 20z M9 42h30',
  shop: 'M8 18l3-10h26l3 10a6 6 0 0 1-12 0 6 6 0 0 1-12 0 6 6 0 0 1-8-2z M11 26v16h26V26',
  rest: 'M24 8c4 7 9 10 9 17a9 9 0 1 1-18 0c0-7 5-10 9-17z M10 42h28',
  chest: 'M7 20h34v20H7z M7 20c0-7 8-12 17-12s17 5 17 12 M21 27h6v7h-6z',
  question: 'M17 16a7 7 0 1 1 10 6c-2 1-3 2-3 6 M24 38h.1',
  skull: 'M24 6a15 15 0 0 1 15 15c0 6-3 9-7 11v7H16v-7c-4-2-7-5-7-11A15 15 0 0 1 24 6z M18 25h.1 M30 25h.1 M21 39v-5 M27 39v-5',
  boot: 'M16 6h12v18l12 7v9H16z M16 33h24',
  deck: 'M14 8h22v32H14z M8 14h4v26h18 M20 18h10 M20 25h10',
};

export function iconSvg(name, cls) {
  const d = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="icon ${cls || ''}" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// One silhouette per creature kind; hue rotates the palette per species.
export function creatureSvg(kind, hue, boss) {
  const c1 = `hsl(${hue} 72% 62%)`;
  const c2 = `hsl(${hue} 65% 38%)`;
  const c3 = `hsl(${(hue + 40) % 360} 85% 72%)`;
  const eye = '<circle cx="88" cy="86" r="6" fill="#fff7d6"/><circle cx="112" cy="86" r="6" fill="#fff7d6"/><circle cx="88" cy="87" r="2.6" fill="#141021"/><circle cx="112" cy="87" r="2.6" fill="#141021"/>';
  const bodies = {
    crab: `<ellipse cx="100" cy="112" rx="52" ry="36" fill="${c2}"/><path d="M52 96C30 78 18 84 14 64c16-8 30 2 38 18zM148 96c22-18 34-12 38-32-16-8-30 2-38 18z" fill="${c1}"/><path d="M58 140l-26 18M76 146l-14 22M142 140l26 18M124 146l14 22" stroke="${c2}" stroke-width="9" stroke-linecap="round"/><path d="M78 84v-24M122 84v-24" stroke="${c2}" stroke-width="7" stroke-linecap="round"/><circle cx="78" cy="54" r="10" fill="${c1}"/><circle cx="122" cy="54" r="10" fill="${c1}"/><circle cx="78" cy="54" r="4" fill="#141021"/><circle cx="122" cy="54" r="4" fill="#141021"/><path d="M82 122q18 12 36 0" stroke="#141021" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    moth: `<ellipse cx="52" cy="82" rx="44" ry="26" fill="${c1}" opacity=".85" transform="rotate(-24 52 82)"/><ellipse cx="148" cy="82" rx="44" ry="26" fill="${c1}" opacity=".85" transform="rotate(24 148 82)"/><ellipse cx="62" cy="128" rx="34" ry="20" fill="${c3}" opacity=".7" transform="rotate(20 62 128)"/><ellipse cx="138" cy="128" rx="34" ry="20" fill="${c3}" opacity=".7" transform="rotate(-20 138 128)"/><ellipse cx="100" cy="104" rx="22" ry="52" fill="${c2}"/><circle cx="100" cy="52" r="19" fill="${c2}"/>${eye.replaceAll('86', '50')}<path d="M88 36C76 20 62 16 50 20M112 36c12-16 26-20 38-16" stroke="${c3}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="100" cy="104" r="12" fill="#ffe9a3"/>`,
    eel: `<path d="M28 142C50 92 78 150 104 104c20-36 48-34 68-58-6 34-24 44-40 66-20 28-44 20-64 34-16 11-30 8-40-4z" fill="${c2}"/><path d="M150 38l26-16-4 30z" fill="${c1}"/><circle cx="154" cy="52" r="6" fill="#fff7d6"/><circle cx="155" cy="53" r="2.6" fill="#141021"/><path d="M160 68l10 4-11 5M146 74l9 6-12 3" stroke="#fff" stroke-width="4" fill="none"/><path d="M52 126c14-8 26-6 38 2M84 104c12-10 26-12 38-6" stroke="${c3}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`,
    jelly: `<path d="M46 96c0-36 24-58 54-58s54 22 54 58c-14 8-24-6-36 0s-22 8-36 0-22 8-36 0z" fill="${c1}" opacity=".92"/><path d="M62 104c-6 22 6 30 0 52M86 106c-4 24 8 30 2 54M112 106c4 24-8 30-2 54M138 104c6 22-6 30 0 52" stroke="${c3}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>${eye}<circle cx="100" cy="66" r="14" fill="#fff3c4" opacity=".9"/>`,
    gull: `<path d="M100 92C70 52 36 40 10 52c18 30 46 44 78 42zM100 92c30-40 64-52 90-40-18 30-46 44-78 42z" fill="${c1}"/><ellipse cx="100" cy="112" rx="30" ry="46" fill="${c2}"/><circle cx="100" cy="64" r="22" fill="${c3}"/><path d="M100 76l-8 22h16z" fill="#ffb347"/>${eye.replaceAll('86', '60')}<path d="M86 156l-8 16M114 156l8 16" stroke="#ffb347" stroke-width="6" stroke-linecap="round"/>`,
    hermit: `<path d="M44 138c-8-52 24-92 62-92 34 0 54 26 50 58-3 26-24 40-48 36-20-3-30-18-27-34 2-14 16-22 28-17" fill="none" stroke="${c1}" stroke-width="20" stroke-linecap="round"/><circle cx="128" cy="128" r="30" fill="${c2}"/><path d="M154 112c18-14 30-8 34 6-12 10-26 8-34-6z" fill="${c1}"/>${eye.replaceAll('88', '118').replaceAll('112', '140').replaceAll('86', '122')}<path d="M104 152l-24 16M128 156l-8 20M150 150l16 16" stroke="${c2}" stroke-width="9" stroke-linecap="round"/>`,
    witch: `<path d="M100 18l34 54H66z" fill="${c2}"/><ellipse cx="100" cy="76" rx="52" ry="10" fill="${c1}"/><circle cx="100" cy="102" r="27" fill="#d9c7ff"/>${eye.replaceAll('86', '98')}<path d="M62 168c4-34 18-48 38-48s34 14 38 48z" fill="${c2}"/><path d="M136 116l34-30" stroke="#8a5a33" stroke-width="7" stroke-linecap="round"/><circle cx="174" cy="82" r="10" fill="${c3}"/><path d="M88 116q12 8 24 0" stroke="#3b245e" stroke-width="4" fill="none"/>`,
    choir: `<circle cx="64" cy="78" r="30" fill="${c1}"/><circle cx="136" cy="78" r="30" fill="${c3}"/><circle cx="100" cy="58" r="34" fill="${c2}"/><ellipse cx="100" cy="74" rx="10" ry="14" fill="#141021"/><ellipse cx="64" cy="92" rx="7" ry="10" fill="#141021"/><ellipse cx="136" cy="92" rx="7" ry="10" fill="#141021"/><path d="M40 168c6-38 30-56 60-56s54 18 60 56z" fill="${c2}" opacity=".9"/><circle cx="88" cy="50" r="4" fill="#fff7d6"/><circle cx="112" cy="50" r="4" fill="#fff7d6"/>`,
    colossus: `<path d="M52 168V84c0-30 20-50 48-50s48 20 48 50v84z" fill="${c2}"/><path d="M52 96L18 66l8 44zM148 96l34-30-8 44z" fill="${c1}"/><circle cx="78" cy="72" r="16" fill="${c1}"/><circle cx="126" cy="58" r="12" fill="${c3}"/><circle cx="118" cy="112" r="18" fill="${c1}"/>${eye.replaceAll('86', '92')}<path d="M76 132h48l-8 14H84z" fill="#141021"/><path d="M64 168v-26M136 168v-26" stroke="${c1}" stroke-width="16"/>`,
    admiral: `<path d="M58 52c12-20 72-20 84 0l-8 12H66z" fill="${c2}"/><circle cx="100" cy="92" r="34" fill="#cfe3ff"/>${eye.replaceAll('86', '88')}<path d="M84 112q16 10 32 0" stroke="#223" stroke-width="5" fill="none"/><path d="M56 172c4-36 20-52 44-52s40 16 44 52z" fill="${c2}"/><path d="M100 120v52M72 138h56" stroke="${c3}" stroke-width="6"/><path d="M146 128l38-34M150 142l30-12" stroke="#dfe9ff" stroke-width="7" stroke-linecap="round"/>`,
    boss: `<path d="M100 8l18 34 36-12-20 32 34 14-38 14 18 34-34-20-14 36-14-36-34 20 18-34-38-14 34-14-20-32 36 12z" fill="${c2}"/><circle cx="100" cy="94" r="52" fill="#1b1026"/><circle cx="100" cy="94" r="38" fill="none" stroke="${c1}" stroke-width="6"/><circle cx="82" cy="86" r="8" fill="#ffd166"/><circle cx="118" cy="86" r="8" fill="#ffd166"/><path d="M74 118q26 18 52 0l-8 16H82z" fill="#ffd166"/><path d="M52 172c10-28 26-40 48-40s38 12 48 40z" fill="${c2}"/><circle cx="100" cy="150" r="12" fill="#0a0614" stroke="${c3}" stroke-width="4"/>`,
  };
  const body = bodies[kind] || bodies.jelly;
  return `<svg class="creature ${boss ? 'creature-boss' : ''}" viewBox="0 0 200 190" aria-hidden="true"><ellipse cx="100" cy="176" rx="62" ry="10" fill="rgba(0,0,0,.38)"/>${body}</svg>`;
}

export function keeperSvg() {
  return `<svg class="creature keeper" viewBox="0 0 200 190" aria-hidden="true">
    <ellipse cx="100" cy="176" rx="54" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M100 34l30 42H70z" fill="#f4b942"/><ellipse cx="100" cy="80" rx="46" ry="9" fill="#d98a2b"/>
    <circle cx="100" cy="102" r="26" fill="#f2c9a0"/>
    <circle cx="90" cy="100" r="3.4" fill="#241832"/><circle cx="110" cy="100" r="3.4" fill="#241832"/>
    <path d="M90 114q10 7 20 0" stroke="#7a4a2b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M58 174c4-34 18-50 42-50s38 16 42 50z" fill="#14586b"/>
    <path d="M100 124v50M72 142h56" stroke="#f4b942" stroke-width="5"/>
    <path d="M140 126l26-20" stroke="#f2c9a0" stroke-width="11" stroke-linecap="round"/>
    <g><rect x="158" y="78" width="30" height="38" rx="6" fill="#2b2138" stroke="#f4b942" stroke-width="4"/>
    <circle cx="173" cy="97" r="10" fill="#ffe9a3"/><path d="M166 78c0-8 14-8 14 0" fill="none" stroke="#f4b942" stroke-width="4"/></g>
    <path d="M60 130l-22 16" stroke="#f2c9a0" stroke-width="11" stroke-linecap="round"/>
  </svg>`;
}

export function lighthouseSvg() {
  return `<svg class="lighthouse" viewBox="0 0 220 520" aria-hidden="true">
    <path d="M110 84L6 20v92zM110 84l104-64v92z" fill="rgba(255,214,120,.16)"/>
    <path d="M78 500l14-330h36l14 330z" fill="#1d2c46"/>
    <path d="M86 330h48l4 62H82zM92 210h36l3 58H89z" fill="#e8eef7" opacity=".9"/>
    <rect x="80" y="128" width="60" height="46" rx="8" fill="#2b2138" stroke="#f4b942" stroke-width="5"/>
    <circle cx="110" cy="151" r="17" fill="#ffe9a3"/>
    <path d="M72 128l38-40 38 40z" fill="#b33951"/>
    <rect x="100" y="402" width="20" height="34" rx="9" fill="#ffe9a3"/>
    <path d="M30 500c30-26 52-30 80-14 30-18 56-12 80 14z" fill="#0d1a2e"/>
  </svg>`;
}
