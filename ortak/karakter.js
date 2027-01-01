// Karakterler, eşyalar ve avatar çizimi. 4 İşlem 1 Kelime (5. sınıf) ve Matematik Dünyası (6. sınıf) kullanır.
// Hangi adın hangi öğretmen olduğu (OGRETMEN) her oyunun kendi dosyasındadır.

/* =====================  KARAKTER VE EŞYALAR  ===================== */
const kalp = (x, y) => `M${x} ${y + 13} C${x - 24} ${y - 2} ${x - 12} ${y - 20} ${x} ${y - 8} C${x + 12} ${y - 20} ${x + 24} ${y - 2} ${x} ${y + 13} Z`;
function yildiz(cx, cy, R1, r1){ let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r1 : R1; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; }
const ARKA = (id, s1, s2, ek = '') => `<defs><linearGradient id="a_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs><rect width="200" height="220" fill="url(#a_${id})"/>${ek}`;
const PEL = (r1, r2, ek = '') => `<path d="M64 92 Q38 150 30 204 L170 204 Q162 150 136 92 Z" fill="${r1}"/><path d="M64 92 Q46 150 44 204 L60 204 Q66 150 76 96 Z" fill="${r2}" opacity=".55"/>${ek}`;

const ESYA_LISTE = [
  // Renk (gövde)
  {id:'kar_damla', kat:'karakter', ad:'Damla', fiyat:0, c:'#6fd3fb', c2:'#2f80ed'},
  {id:'ins_ogrenci', kat:'karakter', ad:'Öğrenci', fiyat:120, c:'#60a5fa', c2:'#1d4ed8', gor:{cins:'kiz', ten:1, sac:1, bicim:0}},
  {id:'ins_futbolcu', kat:'karakter', ad:'Futbolcu', fiyat:150, c:'#ef4444', c2:'#b91c1c', gor:{cins:'erkek', ten:2, sac:0, bicim:0}},
  {id:'ins_doktor', kat:'karakter', ad:'Doktor', fiyat:180, c:'#5eead4', c2:'#0f766e', gor:{cins:'erkek', ten:3, sac:0, bicim:1}},
  {id:'ins_bilim', kat:'karakter', ad:'Bilim İnsanı', fiyat:200, c:'#a78bfa', c2:'#6d28d9', gor:{cins:'kiz', ten:0, sac:3, bicim:2}},
  {id:'ins_ninja', kat:'karakter', ad:'Ninja', fiyat:350, c:'#475569', c2:'#1f2937', gor:{cins:'erkek', ten:1, sac:0, bicim:0}},
  {id:'ins_kahraman', kat:'karakter', ad:'Süper Kahraman', fiyat:400, c:'#3b82f6', c2:'#1d4ed8', gor:{cins:'kiz', ten:4, sac:0, bicim:1}},
  {id:'ins_astronot', kat:'karakter', ad:'Astronot', fiyat:450, c:'#f1f5f9', c2:'#94a3b8', gor:{cins:'erkek', ten:2, sac:2, bicim:2}},
  {id:'ins_ressam', kat:'karakter', ad:'Ressam', fiyat:190, c:'#fde68a', c2:'#ca8a04', gor:{cins:'erkek', ten:0, sac:3, bicim:1}},
  {id:'ins_itfaiyeci', kat:'karakter', ad:'İtfaiyeci', fiyat:230, c:'#f59e0b', c2:'#b45309', gor:{cins:'kiz', ten:3, sac:0, bicim:0}},
  {id:'ins_pilot', kat:'karakter', ad:'Pilot', fiyat:240, c:'#f8fafc', c2:'#94a3b8', gor:{cins:'kiz', ten:1, sac:0, bicim:1}},
  {id:'ins_kral', kat:'karakter', ad:'Matematik Kralı', fiyat:50000, c:'#7c3aed', c2:'#4c1d95', gor:{cins:'erkek', ten:1, sac:1, bicim:0}},
  {id:'ins_kralice', kat:'karakter', ad:'Matematik Kraliçesi', fiyat:50000, c:'#c026d3', c2:'#701a75', gor:{cins:'kiz', ten:1, sac:3, bicim:2}},
  {id:'kar_kurbaga', kat:'karakter', ad:'Kurbağa', fiyat:140, c:'#86efac', c2:'#15803d'},
  {id:'kar_tavsan', kat:'karakter', ad:'Tavşan', fiyat:160, c:'#fbcfe8', c2:'#db2777'},
  {id:'kar_ayi', kat:'karakter', ad:'Ayıcık', fiyat:160, c:'#d6a06b', c2:'#7c4a2d'},
  {id:'kar_tilki', kat:'karakter', ad:'Tilki', fiyat:300, c:'#fb923c', c2:'#c2410c'},
  {id:'kar_panda', kat:'karakter', ad:'Panda', fiyat:350, c:'#ffffff', c2:'#dde3ec'},
  {id:'kar_unicorn', kat:'karakter', ad:'Tek Boynuzlu At', fiyat:600, c:'#f5d0fe', c2:'#a855f7'},
  {id:'kar_ejderha', kat:'karakter', ad:'Ejderha', fiyat:700, c:'#4ade80', c2:'#166534'},
  {id:'kar_robot', kat:'karakter', ad:'Robot', fiyat:150, c:'#d3ddf0', c2:'#5b6b8c'},
  {id:'kar_kedi', kat:'karakter', ad:'Kedi', fiyat:150, c:'#ffc078', c2:'#d9771e'},
  {id:'kar_kopek', kat:'karakter', ad:'Köpek', fiyat:150, c:'#f0d2b0', c2:'#8b5a2b'},
  {id:'kar_penguen', kat:'karakter', ad:'Penguen', fiyat:180, c:'#4b5d85', c2:'#1b2140'},
  {id:'kar_baykus', kat:'karakter', ad:'Baykuş', fiyat:300, c:'#c08a5a', c2:'#6b4226'},
  {id:'kar_yesilkus', kat:'karakter', ad:'Yeşil Kuş', fiyat:500, c:'#9be15d', c2:'#4d9a1f'},
  {id:'kar_papagan', kat:'karakter', ad:'Mavi Papağan', fiyat:500, c:'#4cc3f5', c2:'#0b6aa8'},
  {id:'kar_uzayli', kat:'karakter', ad:'Uzaylı', fiyat:450, c:'#86efac', c2:'#16a34a'},
  {id:'kar_dinozor', kat:'karakter', ad:'Dinozor', fiyat:550, c:'#5eead4', c2:'#0f8a76'},
  {id:'renk_mavi', kat:'renk', ad:'Kendi Rengi', fiyat:0, c:'#6fd3fb', c2:'#2f80ed'},
  {id:'renk_turuncu', kat:'renk', ad:'Mandalina', fiyat:60, c:'#ffc46b', c2:'#f77f00'},
  {id:'renk_yesil', kat:'renk', ad:'Nane', fiyat:60, c:'#86efac', c2:'#16a34a'},
  {id:'renk_kirmizi', kat:'renk', ad:'Kiraz', fiyat:80, c:'#ff9a8b', c2:'#e11d48'},
  {id:'renk_pembe', kat:'renk', ad:'Pamuk Şeker', fiyat:100, c:'#ffc2dd', c2:'#ec4899'},
  {id:'renk_mor', kat:'renk', ad:'Lavanta', fiyat:120, c:'#d6b8ff', c2:'#7c3aed'},
  {id:'renk_gece', kat:'renk', ad:'Gece', fiyat:250, c:'#64748b', c2:'#1e293b'},
  {id:'renk_altin', kat:'renk', ad:'Saf Altın', fiyat:800, c:'#fff0a0', c2:'#d4a017'},
  // Arka plan
  {id:'arka_sabah', kat:'arka', ad:'Sabah', fiyat:0, svg:ARKA('sabah', '#e3f4ff', '#a9dcff', '<circle cx="165" cy="40" r="22" fill="#fff" opacity=".7"/><ellipse cx="45" cy="50" rx="26" ry="10" fill="#fff" opacity=".8"/>')},
  {id:'arka_orman', kat:'arka', ad:'Orman', fiyat:80, svg:ARKA('orman', '#e6fbea', '#8fdca8', '<path d="M0 190 Q50 150 100 185 T200 175 L200 220 L0 220Z" fill="#40916c"/><path d="M0 205 Q60 180 120 205 T200 200 L200 220 L0 220Z" fill="#2d6a4f"/>')},
  {id:'arka_gunbatimi', kat:'arka', ad:'Gün Batımı', fiyat:100, svg:ARKA('gb', '#ffd29d', '#8e5c9e', '<circle cx="100" cy="200" r="60" fill="#ff8f5a" opacity=".85"/>')},
  {id:'arka_kareli', kat:'arka', ad:'Kareli Defter', fiyat:120, svg:`<rect width="200" height="220" fill="#fdfdf8"/><path d="${Array.from({length:15}, (_, i) => `M${i * 14 + 6} 0V220`).join('')}${Array.from({length:16}, (_, i) => `M0 ${i * 14 + 6}H200`).join('')}" stroke="#a5c8f0" stroke-width="1"/><path d="M28 0V220" stroke="#f87171" stroke-width="2"/>`},
  {id:'arka_deniz', kat:'arka', ad:'Deniz', fiyat:150, svg:ARKA('deniz', '#c9f1ff', '#0077b6', '<path d="M0 170 Q25 160 50 170 T100 170 T150 170 T200 170 V220 H0Z" fill="#fff" opacity=".25"/><path d="M0 190 Q25 180 50 190 T100 190 T150 190 T200 190 V220 H0Z" fill="#fff" opacity=".2"/>')},
  {id:'arka_uzay', kat:'arka', ad:'Uzay', fiyat:450, svg:ARKA('uzay', '#0b1026', '#4c1d95', '<g fill="#fff">' + [[20,30],[60,18],[150,26],[180,60],[30,90],[170,120],[15,160],[120,14],[90,40],[185,180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.4 : 2.4}"/>`).join('') + '</g><circle cx="165" cy="175" r="20" fill="#f9a8d4"/><ellipse cx="165" cy="175" rx="32" ry="7" fill="none" stroke="#fde68a" stroke-width="3"/>')},
  {id:'arka_gokkusagi', kat:'arka', ad:'Gökkuşağı', fiyat:120, svg:ARKA('gk2', '#e0f2ff', '#bfe3ff', ['#ef4444','#f97316','#facc15','#22c55e','#3b82f6','#8b5cf6'].map((c, i) => `<path d="M-10 200 A110 110 0 0 1 210 200" transform="translate(0 ${i * 9})" stroke="${c}" stroke-width="9" fill="none"/>`).join('') + '<ellipse cx="20" cy="196" rx="34" ry="16" fill="#fff"/><ellipse cx="182" cy="196" rx="34" ry="16" fill="#fff"/>')},
  {id:'arka_seker', kat:'arka', ad:'Şeker Diyarı', fiyat:150, svg:ARKA('seker', '#ffe4f1', '#ffb3d9', '<path d="M0 200 Q50 185 100 200 T200 196 V220 H0Z" fill="#fff" opacity=".8"/>' + [[24,'#ef476f'],[176,'#06d6a0']].map(([x, c]) => `<rect x="${x - 2}" y="120" width="4" height="80" fill="#fff"/><circle cx="${x}" cy="112" r="18" fill="${c}"/><path d="M${x - 12} 112 a12 12 0 0 1 24 0 a8 8 0 0 1 -16 0 a4 4 0 0 1 8 0" stroke="#fff" stroke-width="3" fill="none"/>`).join('') + '<circle cx="40" cy="30" r="5" fill="#ffd166"/><circle cx="160" cy="40" r="4" fill="#118ab2"/><circle cx="100" cy="18" r="4" fill="#ef476f"/>')},
  {id:'arka_kar', kat:'arka', ad:'Kar Diyarı', fiyat:150, svg:ARKA('kar', '#e8f1ff', '#9cc3ef', '<path d="M-10 170 L35 110 L80 170Z M120 170 L170 100 L220 170Z" fill="#fff"/><path d="M35 110 L22 128 L48 128Z M170 100 L156 120 L184 120Z" fill="#cfe3ff"/><path d="M0 180 Q100 160 200 180 V220 H0Z" fill="#fff"/><g fill="#fff">' + [[20,30],[60,60],[150,25],[185,70],[100,20],[40,150],[165,140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('') + '</g>')},
  {id:'arka_sualti', kat:'arka', ad:'Sualtı', fiyat:300, svg:ARKA('su', '#7dd3fc', '#075985', '<path d="M0 205 Q50 195 100 205 T200 202 V220 H0Z" fill="#fde68a"/><path d="M22 205 Q12 180 24 160 Q34 140 22 120 M34 205 Q44 185 34 168" stroke="#22c55e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M178 205 Q190 182 176 162 Q166 146 178 130" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="none" stroke="#fff" opacity=".7">' + [[40,40,6],[52,62,4],[160,30,7],[172,56,4],[150,90,5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="2"/>`).join('') + '</g><path d="M150 180 l14 -8 l0 16 Z" fill="#fb923c"/><ellipse cx="146" cy="180" rx="10" ry="7" fill="#fb923c"/>')},
  {id:'arka_volkan', kat:'arka', ad:'Volkan Adası', fiyat:350, svg:ARKA('volkan', '#ffd6a5', '#ff7b54', '<path d="M60 200 L95 110 L120 110 L160 200Z" fill="#6b4226"/><path d="M95 110 Q100 125 107 112 Q112 126 120 110Z" fill="#ef4444"/><path d="M107 110 Q90 70 112 48 Q130 70 110 108" fill="#9ca3af" opacity=".6"/><path d="M0 200 Q100 188 200 200 V220 H0Z" fill="#14b8a6"/><path d="M22 200 L26 150 M26 150 Q12 140 6 148 M26 150 Q40 138 46 146 M26 150 Q22 134 14 132" stroke="#15803d" stroke-width="4" fill="none" stroke-linecap="round"/>')},
  {id:'arka_kale', kat:'arka', ad:'Masal Kalesi', fiyat:550, svg:ARKA('kale', '#c4b5fd', '#6d28d9', '<circle cx="160" cy="36" r="16" fill="#fef3c7"/><g fill="#ede9fe">' + [[8,120],[160,110]].map(([x, y]) => `<rect x="${x}" y="${y}" width="32" height="${200 - y}"/><path d="M${x - 4} ${y} L${x + 16} ${y - 34} L${x + 36} ${y}Z" fill="#f472b6"/>`).join('') + '</g><path d="M0 200 Q100 190 200 200 V220 H0Z" fill="#a78bfa"/><rect x="18" y="150" width="12" height="16" rx="6" fill="#facc15"/><rect x="170" y="140" width="12" height="16" rx="6" fill="#facc15"/>')},
  {id:'arka_bahar', kat:'arka', ad:'Çiçek Bahçesi', fiyat:110, svg:ARKA('bahar', '#fdf2f8', '#bbf7d0', Array.from({length:9}, (_, i) => { const x = 12 + i * 22, y = 180 + (i % 3) * 10; return `<path d="M${x} 220 V${y}" stroke="#16a34a" stroke-width="3"/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="${x + 7 * Math.cos(a * Math.PI / 180)}" cy="${y + 7 * Math.sin(a * Math.PI / 180)}" r="5" fill="${['#f472b6', '#facc15', '#a78bfa', '#fb7185'][i % 4]}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="4" fill="#fde047"/>`; }).join(''))},
  {id:'arka_ciftlik', kat:'arka', ad:'Çiftlik', fiyat:130, svg:ARKA('ciftlik', '#d8f3ff', '#bfe9a8', '<circle cx="40" cy="40" r="16" fill="#fff59d"/><path d="M0 170 Q60 140 120 168 T200 160 V220 H0Z" fill="#74c365"/><path d="M0 195 Q80 175 200 195 V220 H0Z" fill="#5aa84a"/><path d="M140 150 V118 L160 102 L180 118 V150Z" fill="#c0392b"/><rect x="153" y="128" width="14" height="22" fill="#fff"/><path d="M153 128 L167 150 M167 128 L153 150" stroke="#c0392b" stroke-width="2"/>')},
  {id:'arka_col', kat:'arka', ad:'Çöl', fiyat:140, svg:ARKA('col', '#ffe9b0', '#f6b26b', '<circle cx="155" cy="45" r="22" fill="#fff3c4"/><path d="M0 180 Q60 150 120 180 T200 170 V220 H0Z" fill="#e9a65a"/><path d="M0 200 Q70 180 140 205 T200 198 V220 H0Z" fill="#d08a3e"/><path d="M30 192 V150 M30 168 H20 V156 M30 162 H40 V148" stroke="#2f9e44" stroke-width="7" fill="none" stroke-linecap="round"/>')},
  {id:'arka_sayilar', kat:'arka', ad:'Sayılar Diyarı', fiyat:160, svg:ARKA('sayi', '#fff7ed', '#fde68a', ['7', 'π', '+', '3', '÷', '9', '×', '2', '−', '5'].map((s, i) => `<text x="${15 + (i % 5) * 40}" y="${40 + Math.floor(i / 5) * 130 + (i % 2) * 20}" font-size="${26 + (i % 3) * 8}" font-weight="900" font-family="Baloo 2,sans-serif" fill="${['#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#f59e0b'][i % 5]}" opacity=".55">${s}</text>`).join(''))},
  {id:'arka_dag', kat:'arka', ad:'Dağ Kampı', fiyat:170, svg:ARKA('dag', '#dbeafe', '#a7f3d0', '<path d="M-10 180 L60 80 L130 180Z" fill="#64748b"/><path d="M60 80 L45 102 L60 96 L75 102Z" fill="#fff"/><path d="M80 180 L150 70 L220 180Z" fill="#475569"/><path d="M150 70 L134 95 L150 88 L166 95Z" fill="#fff"/><path d="M0 180 H200 V220 H0Z" fill="#4d7c0f"/><path d="M20 202 L40 170 L60 202Z" fill="#f97316"/><path d="M40 170 V202" stroke="#7c2d12" stroke-width="2"/>')},
  {id:'arka_sehir', kat:'arka', ad:'Gece Şehri', fiyat:380, svg:ARKA('sehir', '#1e1b4b', '#4338ca', '<circle cx="160" cy="36" r="14" fill="#fef9c3"/>' + [[0, 120, 34], [36, 90, 30], [68, 135, 28], [98, 100, 36], [136, 125, 26], [164, 95, 36]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${220 - y}" fill="#111827"/>` + Array.from({length: 6}, (_, i) => `<rect x="${x + 6 + (i % 2) * (w / 2 - 4)}" y="${y + 10 + Math.floor(i / 2) * 18}" width="6" height="8" fill="#fde047" opacity="${i % 3 ? '.9' : '.35'}"/>`).join('')).join(''))},
  {id:'arka_atolye', kat:'arka', ad:'Robot Atölyesi', fiyat:380, svg:ARKA('atolye', '#e2e8f0', '#94a3b8', [[40, 50, 22], [150, 60, 28], [100, 180, 18], [170, 170, 16]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="#64748b" stroke-width="${rr * .45}" stroke-dasharray="${rr * .4} ${rr * .25}"/><circle cx="${x}" cy="${y}" r="${rr * .45}" fill="#64748b"/>`).join('') + '<path d="M0 120 H60 V100 H120 M140 220 V140 H200" stroke="#38bdf8" stroke-width="3" fill="none" opacity=".6"/>')},
  {id:'arka_stadyum', kat:'arka', ad:'Stadyum', fiyat:400, svg:ARKA('stad', '#0f172a', '#1e3a8a', '<rect x="18" y="30" width="4" height="90" fill="#94a3b8"/><rect x="8" y="22" width="24" height="12" rx="3" fill="#fef9c3"/><rect x="178" y="30" width="4" height="90" fill="#94a3b8"/><rect x="168" y="22" width="24" height="12" rx="3" fill="#fef9c3"/><rect x="0" y="120" width="200" height="40" fill="#334155"/>' + Array.from({length: 30}, (_, i) => `<circle cx="${5 + (i % 15) * 13.5}" cy="${130 + Math.floor(i / 15) * 14}" r="4" fill="${['#ef4444', '#f8fafc', '#facc15', '#3b82f6'][i % 4]}"/>`).join('') + '<path d="M0 160 H200 V220 H0Z" fill="#16a34a"/><path d="M0 190 H200" stroke="#fff" stroke-width="2" opacity=".6"/><circle cx="100" cy="190" r="18" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>')},
  {id:'arka_kuzey', kat:'arka', ad:'Kuzey Işıkları', fiyat:500, svg:ARKA('kuzey', '#0b1026', '#1e3a5f', Array.from({length:14}, (_, i) => `<circle cx="${(i * 53) % 200}" cy="${(i * 37) % 120 + 8}" r="1.6" fill="#fff"/>`).join('') + '<path d="M0 70 Q50 30 100 70 T200 60" stroke="#34d399" stroke-width="18" fill="none" opacity=".55"/><path d="M0 100 Q60 60 120 95 T200 85" stroke="#a78bfa" stroke-width="14" fill="none" opacity=".5"/><path d="M0 190 L40 160 L80 190 L120 150 L170 190 L200 175 V220 H0Z" fill="#0f172a"/>')},
  {id:'arka_gezegen', kat:'arka', ad:'Gezegenler', fiyat:600, svg:ARKA('gez', '#0b1026', '#312e81', Array.from({length:14}, (_, i) => `<circle cx="${(i * 53) % 200}" cy="${(i * 37) % 120 + 8}" r="1.6" fill="#fff"/>`).join('') + '<circle cx="50" cy="60" r="24" fill="#f97316"/><ellipse cx="50" cy="60" rx="40" ry="8" fill="none" stroke="#fde68a" stroke-width="4" transform="rotate(-15 50 60)"/><circle cx="160" cy="170" r="16" fill="#38bdf8"/><circle cx="155" cy="165" r="5" fill="#22c55e"/><circle cx="170" cy="40" r="7" fill="#e9d5ff"/>')},
  {id:'arka_altin', kat:'arka', ad:'Altın Sahne', fiyat:900, svg:ARKA('altin', '#fff6c2', '#f0a500', '<g fill="#fff" opacity=".35">' + Array.from({length:12}, (_, i) => `<path d="M100 110 L${100 + 220 * Math.cos(i * Math.PI / 6)} ${110 + 220 * Math.sin(i * Math.PI / 6)} L${100 + 220 * Math.cos(i * Math.PI / 6 + .2)} ${110 + 220 * Math.sin(i * Math.PI / 6 + .2)}Z"/>`).join('') + '</g>')},
  // Şapka
  {id:'sapka_kep', kat:'sapka', ad:'Spor Kep', fiyat:70, svg:'<path d="M60 76 Q60 34 100 34 Q140 34 140 76 Z" fill="#ef233c"/><path d="M62 72 Q100 84 138 72 L142 80 Q100 96 58 80 Z" fill="#a4161a"/><circle cx="100" cy="36" r="5" fill="#a4161a"/>'},
  {id:'sapka_bere', kat:'sapka', ad:'Ponponlu Bere', fiyat:80, svg:'<path d="M58 78 Q58 30 100 30 Q142 30 142 78 Z" fill="#7b2cbf"/><rect x="56" y="70" width="88" height="13" rx="6" fill="#5a189a"/><circle cx="100" cy="26" r="9" fill="#e0aaff"/>'},
  {id:'sapka_parti', kat:'sapka', ad:'Parti Şapkası', fiyat:90, svg:'<path d="M78 70 L100 10 L122 70 Z" fill="#06d6a0"/><path d="M84 56 L116 56 M90 40 L110 40 M95 25 L105 25" stroke="#fff" stroke-width="5"/><circle cx="100" cy="10" r="7" fill="#ef476f"/>'},
  {id:'sapka_kulaklik', kat:'sapka', ad:'Kulaklık', fiyat:120, svg:'<path d="M56 110 Q56 38 100 38 Q144 38 144 110" stroke="#374151" stroke-width="8" fill="none"/><rect x="44" y="96" width="18" height="30" rx="8" fill="#ef476f"/><rect x="138" y="96" width="18" height="30" rx="8" fill="#ef476f"/>'},
  {id:'sapka_silindir', kat:'sapka', ad:'Silindir Şapka', fiyat:150, svg:'<rect x="72" y="16" width="56" height="50" rx="5" fill="#1f2937"/><rect x="72" y="50" width="56" height="9" fill="#e63946"/><rect x="56" y="62" width="88" height="11" rx="5" fill="#111827"/>'},
  {id:'sapka_mezuniyet', kat:'sapka', ad:'Mezuniyet Kepi', fiyat:350, svg:'<rect x="76" y="46" width="48" height="22" rx="4" fill="#1d3557"/><path d="M52 44 L100 26 L148 44 L100 62 Z" fill="#274c77"/><path d="M146 44 L146 70" stroke="#ffd166" stroke-width="3"/><circle cx="146" cy="72" r="5" fill="#ffd166"/>'},
  {id:'sapka_asci', kat:'sapka', ad:'Aşçı Şapkası', fiyat:100, svg:'<rect x="70" y="56" width="60" height="22" rx="4" fill="#fff" stroke="#e5e7eb" stroke-width="2"/><circle cx="78" cy="44" r="16" fill="#fff"/><circle cx="100" cy="36" r="19" fill="#fff"/><circle cx="122" cy="44" r="16" fill="#fff"/>'},
  {id:'sapka_korsan', kat:'sapka', ad:'Korsan Şapkası', fiyat:110, svg:'<path d="M50 76 Q100 18 150 76 Q100 64 50 76Z" fill="#1f2937"/><path d="M56 73 Q100 62 144 73" stroke="#facc15" stroke-width="3" fill="none"/><circle cx="100" cy="50" r="7" fill="#fff"/><path d="M94 60 L106 65 M106 60 L94 65" stroke="#fff" stroke-width="2.5"/>'},
  {id:'sapka_kovboy', kat:'sapka', ad:'Kovboy Şapkası', fiyat:130, svg:'<ellipse cx="100" cy="74" rx="58" ry="10" fill="#92400e"/><path d="M72 74 Q70 36 86 38 Q100 46 114 38 Q130 36 128 74Z" fill="#b45309"/><rect x="72" y="62" width="56" height="7" fill="#451a03"/>'},
  {id:'sapka_cicek', kat:'sapka', ad:'Çiçek Tacı', fiyat:140, svg:'<path d="M56 76 Q100 58 144 76" stroke="#22c55e" stroke-width="5" fill="none"/>' + [[62,72,'#f472b6'],[81,65,'#facc15'],[100,62,'#fb7185'],[119,65,'#a78bfa'],[138,72,'#f472b6']].map(([x, y, c]) => [0, 72, 144, 216, 288].map(a => `<circle cx="${x + 5 * Math.cos(a * Math.PI / 180)}" cy="${y + 5 * Math.sin(a * Math.PI / 180)}" r="4" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="3" fill="#fde047"/>`).join('')},
  {id:'sapka_sihirbaz', kat:'sapka', ad:'Sihirbaz Şapkası', fiyat:450, svg:`<path d="M64 76 L104 6 L136 76Z" fill="#4338ca"/><ellipse cx="100" cy="76" rx="46" ry="8" fill="#3730a3"/><path d="${yildiz(102, 48, 7, 3)}" fill="#fde047"/><path d="${yildiz(118, 66, 4, 1.7)}" fill="#fde047"/><path d="${yildiz(88, 64, 3.5, 1.5)}" fill="#fde047"/>`},
  {id:'sapka_tac', kat:'sapka', ad:'Kral Tacı', fiyat:650, svg:`<path d="M64 72 L66 32 L84 50 L100 22 L116 50 L134 32 L136 72 Z" fill="#ffd166" stroke="#d4a017" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="52" r="6" fill="#e63946"/><circle cx="78" cy="60" r="4" fill="#3a86ff"/><circle cx="122" cy="60" r="4" fill="#06d6a0"/>`},
  // Gözlük
  {id:'goz_yuvarlak', kat:'gozluk', ad:'Bilgin Gözlüğü', fiyat:60, svg:'<g fill="rgba(255,255,255,.15)" stroke="#1b2140" stroke-width="4"><circle cx="82" cy="108" r="16"/><circle cx="118" cy="108" r="16"/></g><path d="M97 106 Q100 101 103 106" stroke="#1b2140" stroke-width="4" fill="none"/>'},
  {id:'goz_gunes', kat:'gozluk', ad:'Güneş Gözlüğü', fiyat:90, svg:'<rect x="62" y="96" width="38" height="25" rx="10" fill="#111827"/><rect x="100" y="96" width="38" height="25" rx="10" fill="#111827"/><path d="M69 103 H82 M107 103 H120" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>'},
  {id:'goz_kalp', kat:'gozluk', ad:'Kalp Gözlük', fiyat:200, svg:`<path d="${kalp(82, 108)}" fill="#ff4d6d" stroke="#c9184a" stroke-width="2"/><path d="${kalp(118, 108)}" fill="#ff4d6d" stroke="#c9184a" stroke-width="2"/><path d="M95 104 H105" stroke="#c9184a" stroke-width="4"/>`},
  {id:'goz_3b', kat:'gozluk', ad:'3B Gözlük', fiyat:100, svg:'<rect x="64" y="96" width="32" height="24" rx="5" fill="#ef4444" opacity=".75" stroke="#f8fafc" stroke-width="3"/><rect x="104" y="96" width="32" height="24" rx="5" fill="#3b82f6" opacity=".75" stroke="#f8fafc" stroke-width="3"/><path d="M96 104 H104 M52 102 H64 M136 102 H148" stroke="#f8fafc" stroke-width="4"/>'},
  {id:'goz_monokl', kat:'gozluk', ad:'Monokl', fiyat:220, svg:'<circle cx="118" cy="108" r="15" fill="rgba(255,255,255,.2)" stroke="#d4a017" stroke-width="4"/><path d="M130 118 Q140 148 126 170" stroke="#d4a017" stroke-width="2" fill="none"/>'},
  {id:'goz_kayak', kat:'gozluk', ad:'Kayak Gözlüğü', fiyat:130, svg:'<path d="M50 104 H150" stroke="#f97316" stroke-width="7"/><rect x="62" y="94" width="76" height="28" rx="14" fill="#38bdf8" opacity=".85" stroke="#1b2140" stroke-width="4"/><path d="M72 101 L88 101" stroke="#fff" stroke-width="3" opacity=".8"/>'},
  {id:'goz_yildiz', kat:'gozluk', ad:'Yıldız Gözlük', fiyat:300, svg:`<path d="${yildiz(82, 108, 19, 9)}" fill="#ffd166" stroke="#d4a017" stroke-width="2"/><path d="${yildiz(118, 108, 19, 9)}" fill="#ffd166" stroke="#d4a017" stroke-width="2"/>`},
  // Aksesuar (boyun)
  {id:'yaka_papyon', kat:'yaka', ad:'Papyon', fiyat:60, svg:'<path d="M100 160 L78 148 L78 172 Z M100 160 L122 148 L122 172 Z" fill="#ef233c"/><circle cx="100" cy="160" r="6" fill="#a4161a"/>'},
  {id:'yaka_kravat', kat:'yaka', ad:'Kravat', fiyat:80, svg:'<path d="M93 150 H107 L103 159 L111 182 L100 192 L89 182 L97 159 Z" fill="#3a86ff"/><path d="M95 170 L105 166 M93 178 L107 172" stroke="#fff" stroke-width="2" opacity=".6"/>'},
  {id:'yaka_atki', kat:'yaka', ad:'Atkı', fiyat:100, svg:'<rect x="112" y="149" width="15" height="32" rx="5" fill="#f77f00"/><path d="M112 165 h15" stroke="#fcbf49" stroke-width="3"/><path d="M60 135 Q100 153 140 135 L140 149 Q100 167 60 149 Z" fill="#f77f00"/><path d="M64 142 Q100 160 136 142" stroke="#fcbf49" stroke-width="3" fill="none"/>'},
  {id:'yaka_pi', kat:'yaka', ad:'Pi Kolye', fiyat:250, svg:'<path d="M70 146 Q100 172 130 146" stroke="#d4a017" stroke-width="3" fill="none"/><circle cx="100" cy="170" r="13" fill="#fff" stroke="#d4a017" stroke-width="3"/><text x="100" y="176" font-size="17" font-weight="800" text-anchor="middle" fill="#7c3aed" font-family="serif">π</text>'},
  {id:'yaka_kalp', kat:'yaka', ad:'Kalp Kolye', fiyat:90, svg:'<path d="M74 146 Q100 166 126 146" stroke="#fbbf24" stroke-width="2.5" fill="none"/><path d="M100 174 C86 163 90 151 100 158 C110 151 114 163 100 174Z" fill="#ef4444"/>'},
  {id:'yaka_rozet', kat:'yaka', ad:'Yıldız Rozet', fiyat:120, svg:`<circle cx="120" cy="158" r="11" fill="#facc15" stroke="#d97706" stroke-width="3"/><path d="${yildiz(120, 158, 6, 2.6)}" fill="#fff"/>`},
  {id:'yaka_madalya', kat:'yaka', ad:'Şampiyon Madalyası', fiyat:450, svg:'<path d="M82 142 L100 170 L118 142" stroke="#e63946" stroke-width="8" fill="none"/><circle cx="100" cy="176" r="14" fill="#ffd166" stroke="#d4a017" stroke-width="3"/><text x="100" y="182" font-size="15" font-weight="900" text-anchor="middle" fill="#8a5a00">1</text>'},
  // Pelerin
  {id:'pel_kirmizi', kat:'pelerin', ad:'Kahraman Pelerini', fiyat:150, svg:PEL('#d62828', '#9d0208')},
  {id:'pel_mavi', kat:'pelerin', ad:'Gece Pelerini', fiyat:300, svg:PEL('#1d4ed8', '#1e3a8a', `<path d="${yildiz(46, 180, 7, 3)}${yildiz(156, 165, 6, 2.5)}" fill="#fde68a"/>`)},
  {id:'pel_kanat', kat:'pelerin', ad:'Melek Kanatları', fiyat:550, svg:'<path d="M58 118 Q8 70 12 150 Q30 132 40 150 Q46 138 58 148 Z" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><path d="M142 118 Q192 70 188 150 Q170 132 160 150 Q154 138 142 148 Z" fill="#fff" stroke="#cbd5e1" stroke-width="3"/>'},
  {id:'pel_kelebek', kat:'pelerin', ad:'Kelebek Kanatları', fiyat:450, svg:'<path d="M60 110 C10 60 0 120 50 130 C10 150 30 190 62 150Z" fill="#f472b6"/><path d="M140 110 C190 60 200 120 150 130 C190 150 170 190 138 150Z" fill="#f472b6"/><circle cx="32" cy="106" r="8" fill="#fde047"/><circle cx="168" cy="106" r="8" fill="#fde047"/><circle cx="40" cy="160" r="5" fill="#fff"/><circle cx="160" cy="160" r="5" fill="#fff"/>'},
  {id:'pel_ejderha', kat:'pelerin', ad:'Ejderha Kanatları', fiyat:650, svg:'<path d="M62 100 L10 66 L22 98 L4 108 L24 122 L12 142 L60 142Z" fill="#16a34a" stroke="#14532d" stroke-width="3" stroke-linejoin="round"/><path d="M138 100 L190 66 L178 98 L196 108 L176 122 L188 142 L140 142Z" fill="#16a34a" stroke="#14532d" stroke-width="3" stroke-linejoin="round"/>'},
  {id:'pel_altin', kat:'pelerin', ad:'Altın Pelerin', fiyat:850, svg:PEL('#f4b400', '#b07d00', '<path d="M100 120 L60 204 M100 120 L140 204" stroke="#fff6c2" stroke-width="3" opacity=".5"/>')},
  // Elde
  {id:'el_kalem', kat:'el', ad:'Kurşun Kalem', fiyat:60, svg:'<g transform="rotate(-28 160 140)"><rect x="154" y="96" width="13" height="52" fill="#ffbe0b"/><rect x="154" y="90" width="13" height="8" rx="2" fill="#ff6b9a"/><path d="M154 148 L167 148 L160.5 163 Z" fill="#f4d6a0"/><path d="M158.5 158 L162.5 158 L160.5 163 Z" fill="#333"/></g>'},
  {id:'el_cetvel', kat:'el', ad:'Cetvel', fiyat:70, svg:`<g transform="rotate(-22 160 140)"><rect x="152" y="82" width="16" height="78" rx="2" fill="#ffd166" stroke="#d4a017" stroke-width="2"/><path d="${Array.from({length:9}, (_, i) => `M152 ${90 + i * 8}h${i % 2 ? 5 : 9}`).join('')}" stroke="#8a5a00" stroke-width="1.5"/></g>`},
  {id:'el_balon', kat:'el', ad:'Balon', fiyat:90, svg:'<path d="M160 150 Q170 120 166 92" stroke="#64748b" stroke-width="2" fill="none"/><ellipse cx="168" cy="66" rx="22" ry="27" fill="#ef476f"/><path d="M164 92 L172 92 L168 86 Z" fill="#c9184a"/><ellipse cx="160" cy="56" rx="5" ry="9" fill="#fff" opacity=".5"/>'},
  {id:'el_bayrak', kat:'el', ad:'Türk Bayrağı', fiyat:120, svg:`<rect x="158" y="70" width="4" height="90" rx="2" fill="#94a3b8"/><rect x="162" y="72" width="36" height="24" fill="#e30a17"/><circle cx="175" cy="84" r="7" fill="#fff"/><circle cx="177" cy="84" r="5.6" fill="#e30a17"/><path d="${yildiz(184, 84, 3.6, 1.5)}" fill="#fff"/>`},
  {id:'el_asa', kat:'el', ad:'Sihirli Asa', fiyat:350, svg:`<path d="M154 160 L172 84" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/><path d="${yildiz(173, 78, 15, 7)}" fill="#ffd166" stroke="#d4a017" stroke-width="2"/>`},
  {id:'el_dondurma', kat:'el', ad:'Dondurma', fiyat:80, svg:'<path d="M158 130 L170 168 L182 130Z" fill="#f59e0b"/><circle cx="170" cy="124" r="13" fill="#f9a8d4"/><circle cx="170" cy="110" r="10" fill="#a7f3d0"/><circle cx="174" cy="100" r="3" fill="#ef4444"/>'},
  {id:'el_top', kat:'el', ad:'Futbol Topu', fiyat:90, svg:'<circle cx="168" cy="160" r="18" fill="#fff" stroke="#1f2937" stroke-width="2"/><path d="M168 151 l8 6 -3 9 h-10 l-3 -9Z" fill="#1f2937"/><path d="M168 151 V142 M176 157 L185 154 M173 166 L179 174 M163 166 L157 174 M160 157 L151 154" stroke="#1f2937" stroke-width="2"/>'},
  {id:'el_aciolcer', kat:'el', ad:'Açıölçer', fiyat:100, svg:'<path d="M136 162 A32 32 0 0 1 200 162Z" fill="rgba(186,230,253,.9)" stroke="#0284c7" stroke-width="3"/><path d="M168 162 L168 134 M168 162 L190 142 M168 162 L146 142" stroke="#0284c7" stroke-width="1.5"/>'},
  {id:'el_pergel', kat:'el', ad:'Pergel', fiyat:110, svg:'<g transform="rotate(10 165 120)"><circle cx="165" cy="92" r="5" fill="#64748b"/><path d="M165 96 L152 160 M165 96 L178 160" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/><path d="M178 160 L180 168" stroke="#334155" stroke-width="3"/><rect x="148" y="156" width="7" height="10" rx="2" fill="#ffbe0b"/></g>'},
  {id:'el_hesap', kat:'el', ad:'Hesap Makinesi', fiyat:130, svg:'<rect x="150" y="118" width="38" height="50" rx="6" fill="#334155"/><rect x="155" y="123" width="28" height="12" rx="2" fill="#a7f3d0"/>' + [0, 1, 2].map(i => [0, 1, 2].map(j => `<rect x="${156 + j * 9.5}" y="${140 + i * 8.5}" width="7" height="6" rx="1.5" fill="${j === 2 ? '#f97316' : '#cbd5e1'}"/>`).join('')).join('')},
  {id:'el_teleskop', kat:'el', ad:'Teleskop', fiyat:350, svg:'<path d="M160 140 L150 182 M160 140 L172 182" stroke="#64748b" stroke-width="3"/><g transform="rotate(-30 165 130)"><rect x="140" y="122" width="56" height="14" rx="4" fill="#3b82f6"/><rect x="190" y="119" width="10" height="20" rx="3" fill="#1e3a8a"/><rect x="134" y="125" width="8" height="8" fill="#1e3a8a"/></g>'},
  {id:'el_roket', kat:'el', ad:'Oyuncak Roket', fiyat:500, svg:'<g transform="rotate(20 170 120)"><path d="M170 70 Q184 90 182 140 H158 Q156 90 170 70Z" fill="#e5e7eb" stroke="#64748b" stroke-width="2"/><circle cx="170" cy="100" r="6" fill="#38bdf8"/><path d="M158 128 L148 146 L158 140Z M182 128 L192 146 L182 140Z" fill="#ef4444"/><path d="M162 140 Q170 164 178 140Z" fill="#f97316"/></g>'},
  {id:'el_kupa', kat:'el', ad:'Şampiyonluk Kupası', fiyat:750, svg:'<path d="M150 104 H184 V118 Q184 138 167 140 Q150 138 150 118 Z" fill="#ffd166" stroke="#d4a017" stroke-width="2.5"/><path d="M150 108 Q138 108 140 118 Q142 126 150 126 M184 108 Q196 108 194 118 Q192 126 184 126" stroke="#d4a017" stroke-width="3" fill="none"/><rect x="163" y="140" width="8" height="12" fill="#d4a017"/><rect x="155" y="152" width="24" height="8" rx="2" fill="#8a5a00"/>'}
];
// 2026-12 zammı: yukarıdaki fiyatlar eski fiyattır (eskiFiyat'ta saklanır). Karakterler 3 kat, aksesuarlar 2 kat
// (300 ve üstü 2,5 kat), en yakın 10'a yuvarlanır. Kral/Kraliçe değişmez. Zamdan önceki alımlar eski fiyattan sayılır.
const FIYAT_ZAM_TS = Date.parse('2026-12-05T07:10:00Z');
ESYA_LISTE.forEach(e => {
  e.eskiFiyat = e.fiyat;
  if (e.fiyat && e.fiyat < 10000) e.fiyat = Math.round(e.fiyat * (e.kat === 'karakter' ? 3 : e.fiyat >= 300 ? 2.5 : 2) / 10) * 10;
});
// Zamdan sonra eklenen eşyalar: fiyatları son fiyattır.
const LEGO_TUGLA = (x, y, w, renk, koyu) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="2" fill="${renk}" stroke="${koyu}" stroke-width="1.5"/>` +
  Array.from({length: Math.round(w / 10)}, (_, i) => `<rect x="${x + 2 + i * 10}" y="${y - 5}" width="6" height="5" rx="1" fill="${renk}" stroke="${koyu}" stroke-width="1"/>`).join('');
ESYA_LISTE.push(
  {id:'sapka_pervane', kat:'sapka', ad:'Pervaneli Şapka', fiyat:450, eskiFiyat:450, svg:'<path d="M60 78 Q60 36 100 36 Q140 36 140 78Z" fill="#3b82f6"/><path d="M100 36 Q80 50 78 78 M100 36 Q120 50 122 78" stroke="#facc15" stroke-width="7" fill="none"/><rect x="98" y="22" width="4" height="14" fill="#64748b"/><ellipse cx="84" cy="22" rx="16" ry="4" fill="#ef4444"/><ellipse cx="116" cy="22" rx="16" ry="4" fill="#22c55e"/><circle cx="100" cy="22" r="4" fill="#facc15"/>'},
  {id:'sapka_lego', kat:'sapka', ad:'LEGO Tuğla Şapka', fiyat:700, eskiFiyat:700, svg:'<rect x="60" y="48" width="80" height="30" rx="3" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/><rect x="64" y="52" width="72" height="5" rx="2" fill="#fef08a" opacity=".8"/>' + [68, 93, 118].map(x => `<rect x="${x}" y="37" width="14" height="12" rx="2" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>`).join('')},
  {id:'goz_piksel', kat:'gozluk', ad:'Piksel Gözlük', fiyat:600, eskiFiyat:600, svg:'<rect x="58" y="98" width="84" height="6" fill="#111827"/><rect x="64" y="104" width="30" height="9" fill="#111827"/><rect x="70" y="113" width="18" height="6" fill="#111827"/><rect x="106" y="104" width="30" height="9" fill="#111827"/><rect x="112" y="113" width="18" height="6" fill="#111827"/><rect x="68" y="105" width="5" height="4" fill="#fff"/><rect x="110" y="105" width="5" height="4" fill="#fff"/>'},
  {id:'goz_vr', kat:'gozluk', ad:'Sanal Gerçeklik Gözlüğü', fiyat:900, eskiFiyat:900, svg:'<path d="M48 106 H60 M140 106 H152" stroke="#1f2937" stroke-width="6"/><rect x="58" y="92" width="84" height="34" rx="10" fill="#1f2937"/><rect x="64" y="98" width="72" height="22" rx="7" fill="#6366f1"/><path d="M70 104 H96" stroke="#c7d2fe" stroke-width="3" opacity=".7" stroke-linecap="round"/><circle cx="130" cy="114" r="2.5" fill="#22d3ee"/>'},
  {id:'pel_jetpack', kat:'pelerin', ad:'Jetpack', fiyat:1500, eskiFiyat:1500, svg:[30, 146].map(x => `<rect x="${x}" y="82" width="24" height="62" rx="10" fill="#cbd5e1" stroke="#475569" stroke-width="3"/><rect x="${x}" y="96" width="24" height="7" fill="#ef4444"/><path d="M${x + 4} 144 L${x + 12} 182 L${x + 20} 144Z" fill="#f97316"/><path d="M${x + 8} 144 L${x + 12} 168 L${x + 16} 144Z" fill="#fde047"/>`).join('')},
  {id:'el_rubik', kat:'el', ad:'Zeka Küpü', fiyat:500, eskiFiyat:500, svg:'<path d="M150 132 L160 122 H196 L186 132Z" fill="#f8fafc" stroke="#1f2937" stroke-width="1.5"/><path d="M186 132 L196 122 V158 L186 168Z" fill="#16a34a" stroke="#1f2937" stroke-width="1.5"/><rect x="150" y="132" width="36" height="36" fill="#1f2937"/>' + ['#ef4444','#facc15','#3b82f6','#f97316','#ef4444','#22c55e','#facc15','#fff','#3b82f6'].map((c, i) => `<rect x="${151.5 + (i % 3) * 11.5}" y="${133.5 + Math.floor(i / 3) * 11.5}" width="10" height="10" rx="1.5" fill="${c}"/>`).join('')},
  {id:'el_lego', kat:'el', ad:'LEGO Tuğlası', fiyat:600, eskiFiyat:600, svg:'<g transform="rotate(-12 168 150)">' + LEGO_TUGLA(146, 142, 44, '#ef4444', '#991b1b') + '<rect x="149" y="145" width="38" height="4" rx="1" fill="#fca5a5" opacity=".7"/></g>'},
  {id:'el_kumanda', kat:'el', ad:'Oyun Kumandası', fiyat:700, eskiFiyat:700, svg:'<path d="M146 140 Q146 128 158 128 H180 Q192 128 192 140 L196 160 Q197 170 188 168 L180 158 H158 L150 168 Q141 170 142 160Z" fill="#334155" stroke="#0f172a" stroke-width="1.5"/><path d="M152 141 h10 M157 136 v10" stroke="#e2e8f0" stroke-width="3.5"/><circle cx="182" cy="136" r="2.8" fill="#22c55e"/><circle cx="188" cy="142" r="2.8" fill="#ef4444"/><circle cx="176" cy="142" r="2.8" fill="#3b82f6"/><circle cx="182" cy="148" r="2.8" fill="#facc15"/>'},
  {id:'el_lego_robot', kat:'el', ad:'LEGO Robot', fiyat:1200, eskiFiyat:1200, svg:'<rect x="186" y="104" width="5" height="26" rx="2" fill="#facc15" stroke="#a16207" stroke-width="1"/><rect x="150" y="118" width="38" height="32" rx="5" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><rect x="157" y="123" width="24" height="16" rx="2" fill="#1e293b"/>' + [0, 1, 2].map(i => [0, 1, 2, 3].map(j => `<circle cx="${161 + j * 5.3}" cy="${127 + i * 4}" r="1.3" fill="${(i + j) % 3 ? '#facc15' : '#475569'}"/>`).join('')).join('') + '<circle cx="169" cy="144" r="3" fill="#facc15"/>' + [154, 184].map(x => `<circle cx="${x}" cy="158" r="9" fill="#1f2937"/><circle cx="${x}" cy="158" r="3.5" fill="#facc15"/>`).join('')},
  {id:'arka_lego', kat:'arka', ad:'LEGO Dünyası', fiyat:900, eskiFiyat:900, svg:ARKA('lego', '#e0f2fe', '#bae6fd', '<circle cx="160" cy="40" r="18" fill="#fef9c3"/>' +
    [[0, 198, '#ef4444', '#991b1b'], [40, 198, '#3b82f6', '#1e3a8a'], [80, 198, '#facc15', '#a16207'], [120, 198, '#22c55e', '#166534'], [160, 198, '#f97316', '#9a3412'],
     [-20, 175, '#22c55e', '#166534'], [20, 175, '#facc15', '#a16207'], [140, 175, '#ef4444', '#991b1b'], [180, 175, '#3b82f6', '#1e3a8a'],
     [10, 152, '#3b82f6', '#1e3a8a'], [150, 152, '#facc15', '#a16207'], [10, 129, '#ef4444', '#991b1b'], [150, 129, '#22c55e', '#166534']].map(([x, y, r, k]) => LEGO_TUGLA(x, y, 40, r, k)).join(''))},
);
// Yılbaşı eşyaları (2026-12): "🎄 Yılbaşı" sekmesinde toplanır, ayrıca kendi katmanının rafında da görünür. Zamdan sonra eklendi: son fiyat.
const KAR_TANESI = (x, y, r, renk = '#fff', k = 2) => `<path d="M${x - r} ${y} H${x + r} M${x - r * .5} ${y - r * .87} L${x + r * .5} ${y + r * .87} M${x - r * .5} ${y + r * .87} L${x + r * .5} ${y - r * .87}" stroke="${renk}" stroke-width="${k}" stroke-linecap="round"/>`;
const KAR_GOZ = (x, y, yon) => `<circle cx="${x}" cy="${y}" r="14" fill="#e0f2fe" fill-opacity=".55" stroke="#0ea5e9" stroke-width="3"/>` + [-90, -30, 30, 90, 150, 210].filter(a => Math.cos(a * Math.PI / 180) * yon < .5).map(a => {
  const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
  return `<path d="M${x + 14 * c} ${y + 14 * s} L${x + 21 * c} ${y + 21 * s}" stroke="#0ea5e9" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x + 22 * c}" cy="${y + 22 * s}" r="2.3" fill="#fff" stroke="#0ea5e9" stroke-width="1.2"/>`; }).join('');
const CINGIRAK = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#facc15" stroke="#b45309" stroke-width="2"/><path d="M${x - 5} ${y + 1} h10" stroke="#b45309" stroke-width="1.5"/><circle cx="${x}" cy="${y + 4}" r="1.6" fill="#78350f"/>`;
const HAVAI = (x, y, r, renk) => Array.from({length: 10}, (_, i) => { const a = i * Math.PI / 5, c = Math.cos(a), s = Math.sin(a);
  return `<path d="M${x + c * r * .3} ${y + s * r * .3} L${x + c * r} ${y + s * r}" stroke="${renk}" stroke-width="2" stroke-linecap="round"/><circle cx="${x + c * r * 1.12}" cy="${y + s * r * 1.12}" r="1.8" fill="${renk}"/>`; }).join('');
// Kış Elfi Şapkası: saçın üstünde duran küçük, yeşil-kırmızı çizgili, ucu kıvrık şapka
const ELF_SAPKA = (() => {
  const P = [[97, 56], [98, 20], [136, -8], [147, 38]], n = 12, q = u => { const v = 1 - u, b = [v ** 3, 3 * u * v * v, 3 * u * u * v, u ** 3], x = P.reduce((t, p, i) => t + p[0] * b[i], 0), y = P.reduce((t, p, i) => t + p[1] * b[i], 0); return [x, y]; };
  const kenar = [...Array(n + 1)].map((_, i) => { const u = i / n, [x, y] = q(u), [a, b] = q(Math.min(1, u + .01)), [c, d] = q(Math.max(0, u - .01)), m = Math.hypot(a - c, b - d), w = 23 - 18.5 * u ** .8; return [[x + (b - d) / m * w, y - (a - c) / m * w], [x - (b - d) / m * w, y + (a - c) / m * w]].map(p => p.map(v => v.toFixed(1)).join(' ')); });
  return [...Array(n)].map((_, i) => `<path d="M${kenar[i][0]} L${kenar[i + 1][0]} L${kenar[i + 1][1]} L${kenar[i][1]}Z" fill="${i % 2 ? '#dc2626' : '#15803d'}" stroke="${i % 2 ? '#dc2626' : '#15803d'}" stroke-width=".8"/>`).join('') +
    '<path d="M68 59 L71 46 L81 54 L89 45 L98 54 L107 45 L115 54 L125 46 L129 59 Q98 67 68 59Z" fill="#22a45a" stroke="#15803d" stroke-width="1.5" stroke-linejoin="round"/>' + [[71, 45], [89, 44], [107, 44], [125, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#facc15" stroke="#b45309" stroke-width="1"/>`).join('') + '<circle cx="147" cy="42" r="8" fill="#fff" stroke="#e2e8f0" stroke-width="1.5"/>';
})();
ESYA_LISTE.push(...[
  {id:'sapka_elfkep', kat:'sapka', ad:'Kış Elfi Şapkası', fiyat:400, svg: ELF_SAPKA},
  {id:'sapka_noel', kat:'sapka', ad:'Kırmızı Kış Şapkası', fiyat:400, svg:'<path d="M62 78 Q66 30 104 28 Q144 28 158 74 L146 70 Q134 46 120 46 Q138 58 138 78Z" fill="#dc2626"/><path d="M82 42 Q100 32 118 38" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/><rect x="56" y="70" width="88" height="16" rx="8" fill="#fff"/>' + [64, 76, 88, 100, 112, 124, 136].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 76 : 80}" r="2" fill="#e2e8f0"/>`).join('') + '<circle cx="154" cy="78" r="10" fill="#fff"/><circle cx="151" cy="75" r="3" fill="#f1f5f9"/>'},
  {id:'sapka_geyik', kat:'sapka', ad:'Geyik Boynuzları', fiyat:500, svg:'<path d="M58 92 Q58 50 100 48 Q142 50 142 92" stroke="#7c2d12" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M72 58 Q62 38 54 22 M60 38 Q48 37 42 28 M65 46 Q72 32 76 24 M128 58 Q138 38 146 22 M140 38 Q152 37 158 28 M135 46 Q128 32 124 24" stroke="#a16207" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M84 50 l8 -7 l-1 9z M116 50 l-8 -7 l1 9z" fill="#16a34a"/><circle cx="96" cy="49" r="4.5" fill="#dc2626"/><circle cx="104" cy="49" r="4.5" fill="#dc2626"/>'},
  {id:'sapka_kisbere', kat:'sapka', ad:'Kış Beresi', fiyat:300, svg:'<path d="M58 80 Q58 30 100 30 Q142 30 142 80Z" fill="#16a34a"/><path d="M66 60 Q100 50 134 60 M76 44 Q100 37 124 44" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="54" y="72" width="92" height="16" rx="7" fill="#dc2626"/><path d="M64 74 v12 M74 74 v12 M84 74 v12 M94 74 v12 M104 74 v12 M114 74 v12 M124 74 v12 M134 74 v12" stroke="#b91c1c" stroke-width="2"/><circle cx="100" cy="26" r="10" fill="#fff"/><circle cx="97" cy="23" r="3" fill="#f1f5f9"/>'},
  {id:'goz_kar', kat:'gozluk', ad:'Kar Tanesi Gözlük', fiyat:450, svg:KAR_GOZ(82, 108, 1) + KAR_GOZ(118, 108, -1) + '<path d="M96 106 Q100 102 104 106" stroke="#0ea5e9" stroke-width="3" fill="none"/>'},
  {id:'yaka_kisatki', kat:'yaka', ad:'Çizgili Kış Atkısı', fiyat:300, svg:'<rect x="112" y="149" width="15" height="32" rx="5" fill="#dc2626"/><path d="M112 161 h15 M112 171 h15" stroke="#16a34a" stroke-width="4"/><path d="M115 181 v6 M119.5 181 v6 M124 181 v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M60 135 Q100 153 140 135 L140 149 Q100 167 60 149 Z" fill="#dc2626"/><path d="M72 140 V153 M88 143 V157 M104 144 V158 M120 142 V156 M134 138 V151" stroke="#16a34a" stroke-width="6"/>'},
  {id:'yaka_cingirak', kat:'yaka', ad:'Çıngıraklı Kolye', fiyat:350, svg:'<path d="M70 146 Q100 170 130 146" stroke="#dc2626" stroke-width="4" fill="none"/><path d="M93 153 l7 -6 l7 6 l-7 3z" fill="#16a34a"/>' + CINGIRAK(84, 160) + CINGIRAK(100, 167) + CINGIRAK(116, 160)},
  {id:'pel_kis', kat:'pelerin', ad:'Kış Pelerini', fiyat:1000, svg:PEL('#b91c1c', '#7f1d1d', '<path d="M30 202 H170" stroke="#fff" stroke-width="10" stroke-linecap="round"/>' + KAR_TANESI(42, 176, 7) + KAR_TANESI(160, 160, 6) + KAR_TANESI(150, 186, 4.5))},
  {id:'el_hediye', kat:'el', ad:'Hediye Paketi', fiyat:300, svg:'<rect x="148" y="134" width="40" height="34" rx="3" fill="#dc2626"/><rect x="164" y="134" width="8" height="34" fill="#facc15"/><rect x="146" y="128" width="44" height="10" rx="2" fill="#ef4444"/><rect x="164" y="128" width="8" height="10" fill="#facc15"/><path d="M168 128 Q152 112 157 124 Q160 131 168 128 Q184 112 179 124 Q176 131 168 128Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>'},
  {id:'el_baston', kat:'el', ad:'Şeker Baston', fiyat:250, svg:'<path d="M166 174 V106 Q166 88 180 88 Q194 88 194 102" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M166 174 V106 Q166 88 180 88 Q194 88 194 102" stroke="#dc2626" stroke-width="10" fill="none" stroke-dasharray="7 7"/>'},
  {id:'el_karkure', kat:'el', ad:'Kar Küresi', fiyat:700, svg:'<rect x="152" y="158" width="34" height="12" rx="3" fill="#92400e"/><rect x="148" y="167" width="42" height="7" rx="3" fill="#78350f"/><circle cx="169" cy="138" r="22" fill="#e0f2fe" fill-opacity=".8" stroke="#7dd3fc" stroke-width="2.5"/><path d="M154 152 Q169 145 184 152 L183 157 H155Z" fill="#fff"/><path d="M169 122 L160 147 H178Z" fill="#16a34a"/><circle cx="169" cy="121" r="2.5" fill="#facc15"/>' + [[158, 128], [178, 126], [174, 140], [162, 140], [182, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('') + '<path d="M156 128 Q158 120 165 118" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8" stroke-linecap="round"/>'},
  {id:'arka_yilbasi', kat:'arka', ad:'Kış Gecesi', fiyat:900, svg:ARKA('yilbasi', '#0f172a', '#1e3a8a', [[18, 40], [70, 22], [130, 30], [186, 78], [12, 110], [190, 130], [60, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('') +
    HAVAI(156, 52, 20, '#facc15') + HAVAI(40, 66, 15, '#f472b6') + '' +
    '<path d="M0 186 Q50 172 100 184 T200 180 V220 H0Z" fill="#f8fafc"/><path d="M10 190 L24 150 L38 190Z M16 172 L24 140 L32 172Z" fill="#15803d"/><path d="M24 136 l2 5 l5 0 l-4 3 l1.5 5 l-4.5 -3 l-4.5 3 l1.5 -5 l-4 -3 l5 0z" fill="#facc15"/>' +
    [[18, 182, '#ef4444'], [30, 178, '#facc15'], [22, 164, '#60a5fa']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${c}"/>`).join('') + KAR_TANESI(176, 106, 6, '#fff', 1.5) + KAR_TANESI(30, 120, 5, '#fff', 1.5))},
  {id:'kar_kardanadam', kat:'karakter', ad:'Kardan Adam', fiyat:1500, c:'#ffffff', c2:'#cbd5e1'},
  {id:'kar_rengeyik', kat:'karakter', ad:'Ren Geyiği', fiyat:1500, c:'#c08457', c2:'#7c4a2d'},
  {id:'ins_elf', kat:'karakter', ad:'Kış Elfi', fiyat:1200, c:'#22c55e', c2:'#15803d'},
  {id:'kar_kurabiye', kat:'karakter', ad:'Zencefilli Kurabiye', fiyat:1000, c:'#d97706', c2:'#9a3412'},
].map(e => Object.assign(e, {eskiFiyat: e.fiyat, yilbasi: true})));
// Evcil hayvanlar (2026-12): kendi sekmesi; avatarda karakterin sol alt köşesinde, bahçede ayrı yürür ve sahibinin peşinden gider.
// ciz: 60x60 kutuda, sağa bakan, tabanı y=57. svg: avatardaki yeri (200x220 çizimin sol alt köşesi). Kar Tilkisi satılmaz (ozel): yalnız Kış Takvimi verir.
const EVCIL_GOLGE = '<ellipse cx="30" cy="57" rx="17" ry="2.6" fill="#000" opacity=".15"/>', EVCIL_KENAR = 'stroke="#cbd5e1" stroke-width="1.2"';
const EVCIL_CIZ = {
  evcil_tavsan: EVCIL_GOLGE + `<circle cx="13" cy="44" r="5" fill="#fff" ${EVCIL_KENAR}/><ellipse cx="27" cy="45" rx="13" ry="11" fill="#fff" ${EVCIL_KENAR}/>
    <ellipse cx="20" cy="54" rx="6" ry="3" fill="#fff" ${EVCIL_KENAR}/><ellipse cx="35" cy="54" rx="5" ry="3" fill="#fff" ${EVCIL_KENAR}/>
    <ellipse cx="35" cy="14" rx="3.6" ry="10" fill="#fff" ${EVCIL_KENAR} transform="rotate(-12 35 14)"/><ellipse cx="35" cy="15" rx="1.6" ry="7" fill="#fbcfe8" transform="rotate(-12 35 15)"/>
    <ellipse cx="43" cy="15" rx="3.6" ry="10" fill="#fff" ${EVCIL_KENAR} transform="rotate(12 43 15)"/><ellipse cx="43" cy="16" rx="1.6" ry="7" fill="#fbcfe8" transform="rotate(12 43 16)"/>
    <ellipse cx="39" cy="30" rx="9" ry="8.5" fill="#fff" ${EVCIL_KENAR}/><circle cx="42" cy="28" r="1.8" fill="#1f2937"/><circle cx="42.6" cy="27.4" r=".6" fill="#fff"/>
    <circle cx="47.5" cy="31" r="1.4" fill="#f472b6"/><circle cx="41.5" cy="33.5" r="2" fill="#fda4af" opacity=".5"/>`,
  evcil_penguen: EVCIL_GOLGE + `<ellipse cx="26" cy="56" rx="5" ry="2" fill="#f59e0b"/><ellipse cx="36" cy="56" rx="5" ry="2" fill="#f59e0b"/>
    <ellipse cx="30" cy="38" rx="14" ry="18" fill="#1f2937"/><ellipse cx="33" cy="41" rx="9" ry="13" fill="#fff"/>
    <ellipse cx="19" cy="40" rx="4" ry="11" fill="#111827" transform="rotate(14 19 40)"/><circle cx="31" cy="20" r="10" fill="#1f2937"/>
    <ellipse cx="35" cy="22" rx="6" ry="6" fill="#fff"/><circle cx="36" cy="20" r="1.8" fill="#1f2937"/><circle cx="36.6" cy="19.4" r=".6" fill="#fff"/>
    <path d="M40 22 L47 24 L40 26Z" fill="#f59e0b"/><circle cx="35" cy="25.5" r="1.8" fill="#fda4af" opacity=".6"/>`,
  evcil_baykus: EVCIL_GOLGE + `<path d="M24 55 h4 M32 55 h4" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M17 25 L15 12 L25 21Z M43 25 L45 12 L35 21Z" fill="#854d0e"/><ellipse cx="30" cy="38" rx="15" ry="17" fill="#a16207"/>
    <path d="M16 34 Q11 44 17 52 Q20 44 19 34Z M44 34 Q49 44 43 52 Q40 44 41 34Z" fill="#854d0e"/><ellipse cx="30" cy="43" rx="9" ry="10.5" fill="#fde68a"/>
    <path d="M25 40 q2.5 2 5 0 q2.5 2 5 0 M25 46 q2.5 2 5 0 q2.5 2 5 0" stroke="#a16207" stroke-width="1" fill="none"/>
    <circle cx="24" cy="28" r="7" fill="#fef3c7"/><circle cx="36" cy="28" r="7" fill="#fef3c7"/><circle cx="24" cy="28" r="4" fill="#1f2937"/><circle cx="36" cy="28" r="4" fill="#1f2937"/>
    <circle cx="25.3" cy="26.7" r="1.3" fill="#fff"/><circle cx="37.3" cy="26.7" r="1.3" fill="#fff"/><path d="M28 32 L30 37 L32 32Z" fill="#f59e0b"/>`,
  evcil_ayi: EVCIL_GOLGE + `<rect x="15" y="44" width="7" height="12" rx="3.5" fill="#e2e8f0" ${EVCIL_KENAR}/><rect x="31" y="44" width="7" height="12" rx="3.5" fill="#e2e8f0" ${EVCIL_KENAR}/>
    <circle cx="10" cy="37" r="2.6" fill="#fff" ${EVCIL_KENAR}/><ellipse cx="27" cy="40" rx="17" ry="12" fill="#fff" ${EVCIL_KENAR}/>
    <rect x="21" y="45" width="7" height="11" rx="3.5" fill="#fff" ${EVCIL_KENAR}/><rect x="37" y="45" width="7" height="11" rx="3.5" fill="#fff" ${EVCIL_KENAR}/>
    <circle cx="38" cy="21.5" r="3.4" fill="#fff" ${EVCIL_KENAR}/><circle cx="38" cy="21.5" r="1.5" fill="#cbd5e1"/><circle cx="47" cy="21.5" r="3.4" fill="#fff" ${EVCIL_KENAR}/><circle cx="47" cy="21.5" r="1.5" fill="#cbd5e1"/>
    <circle cx="43" cy="30" r="9.5" fill="#fff" ${EVCIL_KENAR}/><ellipse cx="50" cy="33" rx="5" ry="3.8" fill="#f8fafc" ${EVCIL_KENAR}/><ellipse cx="54" cy="32" rx="1.8" ry="1.4" fill="#1f2937"/>
    <circle cx="45" cy="28" r="1.6" fill="#1f2937"/><circle cx="45.5" cy="27.5" r=".5" fill="#fff"/><circle cx="43" cy="34" r="2" fill="#fda4af" opacity=".5"/>`,
  evcil_geyik: EVCIL_GOLGE + `<rect x="16" y="40" width="5" height="17" rx="2.5" fill="#7c4a24"/><rect x="34" y="40" width="5" height="17" rx="2.5" fill="#7c4a24"/>
    <path d="M14 34 Q8 30 11 37Z" fill="#e7c9a3"/><ellipse cx="28" cy="38" rx="15" ry="9" fill="#a0632e"/><ellipse cx="28" cy="42" rx="10" ry="4" fill="#d6a06a"/>
    <rect x="21" y="40" width="5" height="17" rx="2.5" fill="#8b5a2b"/><rect x="39" y="40" width="5" height="17" rx="2.5" fill="#8b5a2b"/>
    <path d="M36 35 L42 21 L49 23 L45 37Z" fill="#a0632e"/><path d="M44 16 L39 12 L42 18Z" fill="#8b5a2b"/>
    <path d="M46 15 L44 4 M44.5 9 L40 6 M45.2 11.5 L48 6.5 M50 15 L52.5 4.5 M51.8 9.5 L55.5 6.5" stroke="#5b3a1e" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <ellipse cx="48" cy="20" rx="7" ry="5.5" fill="#a0632e"/><ellipse cx="54" cy="22.5" rx="4.2" ry="3" fill="#c08552"/><circle cx="57.4" cy="22" r="1.6" fill="#1f2937"/>
    <circle cx="49" cy="18.5" r="1.4" fill="#1f2937"/><circle cx="49.4" cy="18" r=".5" fill="#fff"/>`,
  evcil_tilki: EVCIL_GOLGE + `<path d="M16 44 Q0 44 3 26 Q8 22 10 30 Q12 38 20 38Z" fill="#fff" ${EVCIL_KENAR}/>
    <rect x="17" y="44" width="5" height="12" rx="2.5" fill="#e2e8f0" ${EVCIL_KENAR}/><rect x="33" y="44" width="5" height="12" rx="2.5" fill="#e2e8f0" ${EVCIL_KENAR}/>
    <ellipse cx="28" cy="41" rx="14" ry="9" fill="#fff" ${EVCIL_KENAR}/><rect x="22" y="45" width="5" height="11" rx="2.5" fill="#fff" ${EVCIL_KENAR}/><rect x="38" y="45" width="5" height="11" rx="2.5" fill="#fff" ${EVCIL_KENAR}/>
    <path d="M39 28 L40 14 L46 24Z M44 25 L49 14 L50 27Z" fill="#fff" ${EVCIL_KENAR}/><path d="M40.5 25 L41 18 L44 23Z M45.5 25 L48.5 18 L49 25Z" fill="#fbcfe8"/>
    <path d="M35 35 Q37 24 46 24 Q52 26 57 33 Q51 38 43 38Z" fill="#fff" ${EVCIL_KENAR}/><circle cx="57" cy="33" r="1.6" fill="#1f2937"/>
    <path d="M45 29 q1.6 -1.8 3.2 0" stroke="#1f2937" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M35 36 Q40 40 46 37" stroke="#0ea5e9" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M38 38 l-2 7" stroke="#0ea5e9" stroke-width="3" stroke-linecap="round"/>
    <path d="M7 14 l1.2 2.6 l2.8 .3 l-2.1 1.9 l.6 2.8 l-2.5 -1.4 l-2.5 1.4 l.6 -2.8 l-2.1 -1.9 l2.8 -.3z" fill="#facc15"/>`
,
  evcil_hamster: EVCIL_GOLGE + `<ellipse cx="30" cy="44" rx="16" ry="12" fill="#f5c58a" stroke="#c2884a" stroke-width="1.1"/><ellipse cx="31" cy="49" rx="10" ry="6" fill="#fff7ed"/>
    <circle cx="38" cy="32" r="3.6" fill="#f5c58a" stroke="#c2884a" stroke-width="1.1"/><circle cx="38" cy="32" r="1.8" fill="#fda4af"/><circle cx="24" cy="33" r="3.6" fill="#f5c58a" stroke="#c2884a" stroke-width="1.1"/>
    <circle cx="36" cy="40" r="1.7" fill="#1f2937"/><circle cx="36.5" cy="39.5" r=".55" fill="#fff"/><circle cx="44.5" cy="43" r="1.3" fill="#f472b6"/><circle cx="41" cy="46" r="2.6" fill="#fda4af" opacity=".55"/>
    <ellipse cx="22" cy="56" rx="3.5" ry="1.6" fill="#fda4af"/><ellipse cx="38" cy="56" rx="3.5" ry="1.6" fill="#fda4af"/>`,
  evcil_kaplumbaga: EVCIL_GOLGE + `<ellipse cx="18" cy="54" rx="4" ry="2.6" fill="#84cc16"/><ellipse cx="38" cy="54" rx="4" ry="2.6" fill="#84cc16"/><path d="M8 48 L3 50 L9 51Z" fill="#84cc16"/>
    <ellipse cx="48" cy="44" rx="7" ry="5.5" fill="#84cc16" stroke="#4d7c0f" stroke-width="1"/><circle cx="50" cy="42.5" r="1.4" fill="#1f2937"/><path d="M50 46.5 q2 1 3.4 -.4" stroke="#365314" stroke-width=".9" fill="none"/>
    <path d="M7 50 Q8 30 27 30 Q45 30 46 50Z" fill="#a16207" stroke="#713f12" stroke-width="1.2"/>
    <path d="M18 38 L26 34 L34 38 L33 46 L19 46Z" fill="#ca8a04" stroke="#713f12" stroke-width=".8"/><path d="M12 47 L19 46 M33 46 L41 47 M26 34 V31 M18 38 L12 40 M34 38 L40 40" stroke="#713f12" stroke-width=".8"/>
    <path d="M7 50 H46" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/>`,
  evcil_kus: EVCIL_GOLGE + `<path d="M24 55 v-5 M33 55 v-5" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round"/><path d="M14 44 L3 52 L6 46 L1 47 L12 40Z" fill="#1d4ed8"/>
    <ellipse cx="27" cy="41" rx="14" ry="11" fill="#4ade80" stroke="#15803d" stroke-width="1.1"/><path d="M17 38 Q26 33 33 43 Q24 47 17 38Z" fill="#16a34a"/>
    <path d="M19 37 q3 -1 6 1 M21 41 q3 -1 6 1" stroke="#14532d" stroke-width=".9" fill="none"/>
    <circle cx="38" cy="29" r="9" fill="#fde047" stroke="#ca8a04" stroke-width="1.1"/><path d="M33 23 q3 -1.5 6 0 M33 26 q3 -1.5 6 0" stroke="#1f2937" stroke-width=".8" fill="none"/>
    <circle cx="40" cy="28" r="1.7" fill="#1f2937"/><circle cx="40.5" cy="27.5" r=".55" fill="#fff"/><path d="M45 28 Q50 30 46 35 Q44 32 44.5 30Z" fill="#fb923c"/><circle cx="41" cy="34" r="1.6" fill="#3b82f6"/>`,
  evcil_sultan: EVCIL_GOLGE + `<path d="M25 56 v-5 M32 56 v-5" stroke="#94a3b8" stroke-width="1.7" stroke-linecap="round"/><path d="M17 45 L1 56 L4 49 L0 48 L13 38Z" fill="#64748b" stroke="#475569" stroke-width=".8"/>
    <ellipse cx="27" cy="41" rx="13.5" ry="11.5" fill="#a8b3c2" stroke="#475569" stroke-width="1.1"/><path d="M14 37 Q26 30 34 43 Q22 50 14 37Z" fill="#64748b"/><path d="M19 40 Q27 37 33 43 Q25 46.5 19 40Z" fill="#fff"/>
    <path d="M32 24 Q28 12 18 9 Q26 8 31 12 Q29 5 24 1 Q33 3 36.5 12 Q37.5 6 36 2 Q42 9 42 21Z" fill="#fde047" stroke="#ca8a04" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="38" cy="28" r="9" fill="#fef08a" stroke="#ca8a04" stroke-width="1.1"/><circle cx="36.5" cy="32" r="3" fill="#fb923c"/><circle cx="41" cy="26.5" r="1.7" fill="#1f2937"/><circle cx="41.5" cy="26" r=".55" fill="#fff"/>
    <path d="M46 26.5 Q51.5 28.5 47.5 34.5 Q45 32 45 29Z" fill="#cbd5e1" stroke="#475569" stroke-width=".7"/>`,
  evcil_kedi: EVCIL_GOLGE + `<path d="M12 46 Q2 40 6 26 Q8 22 10 27 Q8 37 16 42Z" fill="#fb923c" stroke="#c2410c" stroke-width="1"/>
    <rect x="15" y="44" width="5.5" height="12" rx="2.75" fill="#f97316"/><rect x="31" y="44" width="5.5" height="12" rx="2.75" fill="#f97316"/>
    <ellipse cx="27" cy="42" rx="15" ry="9" fill="#fb923c" stroke="#c2410c" stroke-width="1"/><path d="M20 35 v6 M26 34 v6 M32 35 v5" stroke="#c2410c" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="21" y="45" width="5.5" height="11" rx="2.75" fill="#fb923c"/><rect x="37" y="45" width="5.5" height="11" rx="2.75" fill="#fb923c"/><ellipse cx="27" cy="47" rx="8" ry="3" fill="#ffedd5"/>
    <path d="M36 25 L37 13 L44 21Z M46 21 L52 12 L53 25Z" fill="#fb923c" stroke="#c2410c" stroke-width="1"/><path d="M38.5 21 L39 16 L42 20Z M48 21 L51 16 L51.5 22Z" fill="#fda4af"/>
    <circle cx="45" cy="29" r="10" fill="#fb923c" stroke="#c2410c" stroke-width="1"/><ellipse cx="48" cy="33" rx="5.5" ry="4" fill="#ffedd5"/>
    <ellipse cx="43" cy="27" rx="1.5" ry="2" fill="#1f2937"/><ellipse cx="50" cy="27" rx="1.5" ry="2" fill="#1f2937"/><path d="M47.3 31 l1.6 0 l-.8 1.1Z" fill="#f472b6"/>
    <path d="M52 32 h6 M52 34 l5.5 1.5 M44 32 h-5 M44 34 l-4.5 1.5" stroke="#9a3412" stroke-width=".6"/>`,
  evcil_kopek: EVCIL_GOLGE + `<path d="M13 40 Q5 34 8 27" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="15" y="42" width="6" height="14" rx="3" fill="#a16207"/><rect x="31" y="42" width="6" height="14" rx="3" fill="#a16207"/>
    <ellipse cx="27" cy="41" rx="15" ry="10" fill="#d97706" stroke="#92400e" stroke-width="1"/><ellipse cx="27" cy="46" rx="9" ry="3.5" fill="#fde68a"/>
    <rect x="21" y="44" width="6" height="12" rx="3" fill="#d97706"/><rect x="37" y="44" width="6" height="12" rx="3" fill="#d97706"/><ellipse cx="24" cy="56" rx="3.6" ry="1.5" fill="#fde68a"/><ellipse cx="40" cy="56" rx="3.6" ry="1.5" fill="#fde68a"/>
    <path d="M34 34 Q38 30 42 34" stroke="#dc2626" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="38" cy="36.5" r="1.6" fill="#facc15"/>
    <circle cx="44" cy="25" r="10" fill="#d97706" stroke="#92400e" stroke-width="1"/><ellipse cx="51" cy="29" rx="6.5" ry="5" fill="#fde68a" stroke="#92400e" stroke-width=".8"/>
    <ellipse cx="56.5" cy="27" rx="2.2" ry="1.7" fill="#1f2937"/><circle cx="45" cy="22" r="1.7" fill="#1f2937"/><circle cx="45.5" cy="21.5" r=".55" fill="#fff"/>
    <path d="M36 18 Q31 22 33 32 Q38 30 39 21Z" fill="#92400e"/><path d="M50 32 q2 2.5 4 .5" stroke="#1f2937" stroke-width=".9" fill="none"/>`
};
ESYA_LISTE.push(...[...[
  {id:'evcil_tavsan', kat:'evcil', ad:'Kar Tavşanı', fiyat:600},
  {id:'evcil_penguen', kat:'evcil', ad:'Penguen', fiyat:800},
  {id:'evcil_baykus', kat:'evcil', ad:'Baykuş', fiyat:1000},
  {id:'evcil_ayi', kat:'evcil', ad:'Kutup Ayısı Yavrusu', fiyat:1500},
  {id:'evcil_geyik', kat:'evcil', ad:'Ren Geyiği', fiyat:1200},
  {id:'evcil_tilki', kat:'evcil', ad:'Kar Tilkisi', fiyat:1500, ozel:'takvim'},
].map(e => Object.assign(e, {raf: 'kis'})), ...[
  {id:'evcil_hamster', kat:'evcil', ad:'Hamster', fiyat:500},
  {id:'evcil_kaplumbaga', kat:'evcil', ad:'Kaplumbağa', fiyat:600},
  {id:'evcil_kus', kat:'evcil', ad:'Muhabbet Kuşu', fiyat:700},
  {id:'evcil_sultan', kat:'evcil', ad:'Sultan Papağanı', fiyat:800},
  {id:'evcil_kedi', kat:'evcil', ad:'Kedi', fiyat:900},
  {id:'evcil_kopek', kat:'evcil', ad:'Köpek', fiyat:900},
].map(e => Object.assign(e, {raf: 'klasik'}))].map(e => Object.assign(e, {eskiFiyat: e.fiyat, ciz: EVCIL_CIZ[e.id], svg: `<g transform="translate(-2 160)">${EVCIL_CIZ[e.id]}</g>`})));
const ESYA = Object.fromEntries(ESYA_LISTE.map(e => [e.id, e]));
Object.assign(ESYA, {
  ogr_batikan: {id:'ogr_batikan', kat:'karakter', c:'#465038', c2:'#2f3726'},
  ogr_yesim: {id:'ogr_yesim', kat:'karakter', c:'#db2777', c2:'#9d174d'},
  ogr_derya: {id:'ogr_derya', kat:'karakter', c:'#0d9488', c2:'#115e59'},
  ogr_meryem: {id:'ogr_meryem', kat:'karakter', c:'#c2410c', c2:'#9a3412'},
  ogr_dilara: {id:'ogr_dilara', kat:'karakter', c:'#7c3aed', c2:'#5b21b6'},
  ogr_nihan: {id:'ogr_nihan', kat:'karakter', c:'#2563eb', c2:'#1e40af'},
  // Misafir öğrenciler (okulun robotik takımından; adları burada değil, veritabanında: misafirEkle)
  ogr_rob1: {id:'ogr_rob1', kat:'karakter', c:'#4f46e5', c2:'#3730a3'},
  ogr_rob2: {id:'ogr_rob2', kat:'karakter', c:'#0284c7', c2:'#075985'},
  ogr_rob3: {id:'ogr_rob3', kat:'karakter', c:'#059669', c2:'#065f46'},
  // Bahçe görevlileri (satılmaz, bahçede yerinde durur: bahce.js gorevli)
  ogr_aydin: {id:'ogr_aydin', kat:'karakter', c:'#1e3a5f', c2:'#13284a'},
  ogr_guvenlik: {id:'ogr_guvenlik', kat:'karakter', c:'#1f2937', c2:'#111827'},
  // Okulun içinde, odasında (okul_ici.js)
  ogr_hakan: {id:'ogr_hakan', kat:'karakter', c:'#2b2e37', c2:'#15171d'}
});
// Misafir öğrenciler: şubesi olmayan, iki sayfaya da girebilen öğrenciler. Veritabanında students_misafir = {"Ad Soyad": "ogr_rob1"} (ad koda yazılmaz).
// Öğretmen gibi sıralamada ayrı kutuda durur ve bahçede şube seçer. Jetonda öğrenci gibidir: iki sayfanın her birinde MISAFIR_JETON ile başlar, kazanır, harcar. Ayarlar'ı açamaz; öğretmen hakkı sayfadaki hoca() ile sorulur.
const MISAFIR_JETON = 10000;
function misafirEkle(ogretmenler, v, siniflar){
  Object.entries(v || {}).forEach(([ad, kar]) => {
    const n = ad.trim().toLocaleUpperCase('tr-TR'), k = n.split(/\s+/);
    if (n && /^ogr_/.test(kar) && ESYA[kar] && !ogretmenler[n]) ogretmenler[n] = {siniflar, etiket: k.length > 1 ? k.slice(0, -1).map(x => x[0] + x.slice(1).toLocaleLowerCase('tr-TR')).join(' ') + ' ' + k[k.length - 1][0] + '.' : ad.trim(), kar, misafir: true, jeton: MISAFIR_JETON};
  });
}
// Yılbaşı dönemi 3 Ocak 2027 akşamı biter: dükkânın Yılbaşı sekmesi, bahçedeki ağaç, kemer, çatı ışıkları ve dolaşan kardan adam kalkar.
// Kar (kış bahçesi) şenlikten bir hafta sonra, 8 Mart 2027'de kalkar (son hafta biten yapının ödülü o hafta girişte alınabilsin); sonra sayfa kış öncesi bahçeyi (ortak/bahce_yaz.js) yükler.
const YILBASI_BITIS = new Date(2027, 0, 4).getTime(), KIS_BITIS = new Date(2027, 2, 8).getTime();
const yilbasiMi = (t = Date.now()) => t < YILBASI_BITIS;
// Kış Şenliği 20 Aralık 2026 – 28 Şubat 2027: Kış Takvimi, şube kardan kaleleri, kar hazinesi, havai fişek (ortak/kis_senlik.js).
const SENLIK_BAS = new Date(2026, 11, 20).getTime(), SENLIK_BITIS = new Date(2027, 2, 1).getTime();
// Yarıyıl tatili (25 Ocak – 7 Şubat 2027): haftalık yapı yarışması yok, takvim serisi bozulmaz. "Mutlu yıllar" yazıları da tatille biter.
const TATIL_BAS = new Date(2027, 0, 25).getTime(), TATIL_BITIS = new Date(2027, 1, 8).getTime();
const SENLIK_DENE = typeof location !== 'undefined' && /[?&]senlik=1\b/.test(location.search);   // deneme: tarih dışında da açık
const senlikMi = (t = Date.now()) => SENLIK_DENE || (t >= SENLIK_BAS && t < SENLIK_BITIS);
// Ödül kaydı (şenlik ve kantin_soru.js) {islem: 'odul', tur, anahtar, miktar}: aynı (tur, anahtar) bir kez sayılır, miktar ODUL_TAVAN'ı geçemez.
// 6. sınıfta jetonu dolapDurumu sayar, 5. sınıfta kumbaraya girer. {islem: 'kazan', esya}: ödül olarak gelen eşya (jeton harcatmaz).
// {islem: 'fisek', mesaj}: havai fişek, FISEK_FIYAT jeton.
const ODUL_TAVAN = {takvim: 640, hazine: 20, kale: 2500, kantin: 50}, FISEK_FIYAT = 50;
// Kış Çamı süsleri: {islem:'susle', sus}; fiyat buradan okunur (kayıttaki sayıya güvenilmez)
// ışıklar en ucuz, düz toplar orta, özel süsler biraz pahalı, ışık zinciri ve tepe yıldızı (şubede bir kez) en pahalı
const SUS_FIYAT = {isik: 10, isikr: 15, kozalak: 15, top: 20, topm: 20, kar: 20, sarkit: 20, kalp: 20, ykucuk: 20, gumus: 25, kurdele: 25, topa: 30, fener: 30, bayrak: 30, zincir: 40, yildiz: 100};
// Yılbaşı bitince alınmamış yılbaşı eşyası dükkândan kalkar; alınmış olan giyilip çıkarılabilsin diye görünür.
// Kış hayvanları (raf 'kis') şenlik boyunca kalır: EVCIL_BITIS (1 Mart 2027) gelince dükkândan, avatardan ve bahçeden kalkar. Klasik hayvanlar hep kalır.
const EVCIL_BITIS = SENLIK_BITIS;
const evcilVar = (id, t = Date.now()) => !!(ESYA[id] && (ESYA[id].raf !== 'kis' || t < EVCIL_BITIS));
const EVCIL_RAF = [['kis', "❄️ Kış hayvanları: 28 Şubat'a kadar seninle"], ['klasik', '🐾 Klasik evcil hayvanlar: hep seninle']];
const satista = (e, sahip, t = Date.now()) => e.raf === 'kis' && t >= EVCIL_BITIS ? false : e.ozel ? sahip.has(e.id) : !e.yilbasi || yilbasiMi(t) || sahip.has(e.id);   // ozel: yalnız ödülle gelir
const KATEGORI = (yilbasiMi() ? [['yilbasi','❄️ Kış']] : []).concat([['karakter','Karakter'],['renk','Renk'],['arka','Arka Plan'],['aksesuar','Aksesuar'],['evcil','🐾 Evcil Hayvan']]);   // yılbaşı: e.yilbasi olanlar, katmanları ayrı
// Bahçede dolaşan kardan adam doğru cevaba günde bir kez bunlardan birini (öğrencide yoksa) hediye eder.
const NOEL_JETON = 50;   // doğru cevabın jeton ödülü: tipik bir oyunun (100 jeton) yarısı
const NOEL_HEDIYE = ESYA_LISTE.filter(e => e.yilbasi && e.fiyat <= 400 && e.kat !== 'karakter' && e.kat !== 'arka').map(e => e.id);
// Kardan adamın sorusu: dört işlemle çözülen yılbaşı problemi; 4 seçenekten biri doğru.
function noelSoru(r = Math.random){
  const s = (a, b) => a + Math.floor(r() * (b - a + 1));
  const SABLON = [
    () => { const a = s(4, 9), b = s(6, 12); return [`Kantin rafında ${a} sıra sıcak çikolata var, her sırada ${b} bardak. Rafta kaç bardak var?`, a * b]; },
    () => { const t = s(40, 90), k = s(12, t - 10); return [`Okul bahçesinde ${t} fener var, ${k} tanesi kırmızı. Kaç fener kırmızı değil?`, t - k]; },
    () => { const g = s(5, 12); return [`Kızağı ${g} köpek çekiyor. Her köpeğin 4 bacağı var. Toplam kaç bacak eder?`, 4 * g]; },
    () => { const k = s(3, 9), q = s(4, 12); return [`${k * q} kurabiye ${k} arkadaşa eşit paylaştırılıyor. Her biri kaç kurabiye alır?`, q]; },
    () => { const q = s(4, 15); return [`Bir kardan adam için 3 kar topu gerekiyor. ${3 * q} kar topuyla kaç kardan adam yapılır?`, q]; },
    () => { const g = s(2, 9); return [`Kar tatiline ${g} gün var. Bu kaç saat eder?`, 24 * g]; },
    () => { const y = s(3, 9); return [`Bir yılda 12 ay var. ${y} yılda kaç ay vardır?`, 12 * y]; },
    () => { const u = 5 * s(3, 9), p = s(3, 8); return [`Her atkıya ${u} cm yün gerekiyor. ${p} atkı için kaç cm yün gerekir?`, u * p]; }
  ];
  const [metin, cevap] = SABLON[Math.floor(r() * SABLON.length)]();
  return {metin, cevap, secenek: soruSecenek(cevap, r)};
}
// Azman (okulun turuncu kedisi, kullanıcı 1 Ocak 2027'de istedi): kardan adamın yerine bahçede dolaşır, günün sorusunu o sorar (bahce.js noelKonus).
// Sorular kedi dünyasından, dört işlem; cevap pozitif tam sayı.
function kediSoru(r = Math.random){
  const s = (a, b) => a + Math.floor(r() * (b - a + 1));
  const SABLON = [
    () => { const o = s(2, 3), g = 5 * s(4, 12), d = s(2, 7); return [`Azman günde ${o} öğün mama yiyor, her öğünde ${g} gram. ${d} günde kaç gram mama yer?`, o * g * d]; },
    () => { const u = s(12, 16), g = s(3, 7); return [`Azman günde ${u} saat uyuyor (kediler uykucudur!). ${g} günde kaç saat uyur?`, u * g]; },
    () => { const k = s(6, 19); return [`Bahçede ${k} kedi güneşleniyor. Her kedinin 4 patisi var. Toplam kaç pati eder?`, 4 * k]; },
    () => { const k = s(3, 7), q = s(2, 9); return [`Azman ${k * q} balığı kendisiyle birlikte ${k} kedi arasında eşit paylaştırıyor. Her kediye kaç balık düşer?`, q]; },
    () => { const a = s(5, 20), b = s(5, 20); return [`Azman sabah ${a} kez, öğlen ${b} kez miyavladı. Akşam da sabahla öğlenin toplamı kadar miyavladı. Bugün toplam kaç kez miyavladı?`, 2 * (a + b)]; },
    () => { const y = s(2, 12); return [`Kedilerin 1 yaşını insanın 7 yaşı gibi sayalım. ${y} yaşındaki bir kedi insan yaşıyla kaç yaşındadır?`, 7 * y]; },
    () => { const y = s(6, 15); return [`Azman tüylerini günde ${y} kez yalayarak temizliyor. Bir haftada kaç kez yalanır?`, 7 * y]; },
    () => { const p = s(12, 40), q = s(3, p - 2); return [`Azman ${p} yün yumağıyla oynadı, ${q} tanesini kanepenin altına kaçırdı. Ortada kaç yumak kaldı?`, p - q]; },
    () => { const a = 5 * s(8, 20), b = 5 * s(8, 20), t = a + b + 5 * s(2, 20); return [`Azman'ın mama kabında ${t} gram mama vardı. Sabah ${a} gram, akşam ${b} gram yedi. Kapta kaç gram mama kaldı?`, t - a - b]; },
    () => { const k = s(3, 6), b = s(12, 22); return [`Azman okulun ${k} katını merdivenle çıkıyor. Her katta ${b} basamak var. Toplam kaç basamak çıkar?`, k * b]; },
    () => { const p = [2, 3, 4, 6, 8][s(0, 4)]; return [`Azman günün 1/${p} kadarını uyuyarak geçiriyor. Bir gün 24 saat ise Azman kaç saat uyur?`, 24 / p]; },
    () => { const n = s(4, 12), g = 5 * s(3, 9); return [`Azman ${n} fare kovaladı ama hepsi oyuncak fareydi! Her biri ${g} gram. Oyuncak fareler toplam kaç gram?`, n * g]; },
    () => { const m = s(3, 9), k = s(2, 6); return [`Azman bahçenin bir ucundan öbürüne ${m} saniyede koşuyor. ${k} kez gidip gelirse kaç saniye koşar? (Gidiş de dönüş de ${m} saniye sürer.)`, 2 * k * m]; }
  ];
  const [metin, cevap] = SABLON[Math.floor(r() * SABLON.length)]();
  return {metin, cevap, secenek: soruSecenek(cevap, r)};
}
// Azman'ın 2B resmi (60x66, ayak y=57): turuncu tüy, ince beyaz çizgiler, beyaz göbek, göğüs, burun ve pati uçları; sağa bakar.
const AZMAN_SVG = `<svg viewBox="0 -6 60 66" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="57" rx="19" ry="2.8" fill="#000" opacity=".16"/>
  <path d="M12 44 Q1 39 5 24 Q7 20 10 25 Q7 36 15 40Z" fill="#f97316" stroke="#9a3412" stroke-width="1"/><path d="M4.6 30 l3 .6 M5.4 35 l3 -.3 M8.2 39.6 l2.5 -1.5" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>
  <rect x="15" y="44" width="5.5" height="12" rx="2.75" fill="#ea580c"/><rect x="31" y="44" width="5.5" height="12" rx="2.75" fill="#ea580c"/>
  <ellipse cx="27" cy="42" rx="15.5" ry="9.5" fill="#f97316" stroke="#9a3412" stroke-width="1"/><ellipse cx="28" cy="47.5" rx="9" ry="3.6" fill="#fff7ed"/>
  <path d="M17.5 35.5 q1.2 3.5 0 7 M22.5 33.6 q1.2 3.8 0 7.6 M27.5 33.3 q1.2 3.6 0 7.2 M32.5 34.2 q1 3 0 6" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/>
  <rect x="21" y="45" width="5.5" height="11" rx="2.75" fill="#f97316"/><rect x="37" y="45" width="5.5" height="11" rx="2.75" fill="#f97316"/>
  ${[17.75, 23.75, 33.75, 39.75].map(x => `<ellipse cx="${x}" cy="55.2" rx="3" ry="1.5" fill="#fff"/>`).join('')}
  <ellipse cx="39.5" cy="39.5" rx="5" ry="5.5" fill="#fff"/>
  <path d="M36 25 L37 13 L44 21Z M46 21 L52 12 L53 25Z" fill="#f97316" stroke="#9a3412" stroke-width="1"/><path d="M38.5 21 L39 16 L42 20Z M48 21 L51 16 L51.5 22Z" fill="#fda4af"/>
  <circle cx="45" cy="29" r="10.5" fill="#f97316" stroke="#9a3412" stroke-width="1"/><path d="M41.2 20.2 q1 2.4 .5 4.6 M45 19 v4.6 M48.8 20.2 q-1 2.4 -.5 4.6 M35.6 28 h3 M35.8 31 l2.8 -.5" stroke="#fff" stroke-width=".8" fill="none" stroke-linecap="round"/>
  <ellipse cx="48" cy="33.5" rx="6" ry="4.3" fill="#fff"/>
  <ellipse cx="42.8" cy="27.6" rx="1.9" ry="1.7" fill="#a3e635"/><ellipse cx="49.8" cy="27.6" rx="1.9" ry="1.7" fill="#a3e635"/><ellipse cx="42.9" cy="27.7" rx=".55" ry="1.4" fill="#1f2937"/><ellipse cx="49.9" cy="27.7" rx=".55" ry="1.4" fill="#1f2937"/>
  <path d="M40.7 26.7 q2.1 -1.2 4.2 0 M47.7 26.7 q2.1 -1.2 4.2 0" stroke="#9a3412" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M47.4 31 l1.8 0 l-.9 1.2Z" fill="#f472b6"/><path d="M48.3 32.2 q-.9 1.5 -2.5 1 M48.3 32.2 q1.1 1.4 2.8 .6" stroke="#7c2d12" stroke-width=".6" fill="none"/>
  <path d="M53 32 h6 M53 34 l5.5 1.5 M43.5 32.4 h-5 M43.5 34.2 l-4.5 1.5" stroke="#7c2d12" stroke-width=".5"/></svg>`;
// Meydandaki dev kardan adam (kis_senlik.js, 1 Ocak 2027 çamın yerine): şubenin öğrencileri dükkândaki şapka, gözlük ve atkılardan takar; her yerde son takılan görünür.
// Süs eşyanın dükkân fiyatına göre 10-50 jeton (kayıttaki sayıya güvenilmez), öğrenci günde en çok DEV_GUN süs takar. Kayıt {islem: 'dev', kat, esya} (öğretmende sube de).
// shortcut: fiyat eşyanın bugünkü fiyatından hesaplanır; dükkân fiyatı değişirse geçmiş süslerin fiyatı da değişir. Fiyatlar değişecekse kayda tarih bakılmalı.
const DEV_KAT = ['sapka', 'gozluk', 'yaka'], DEV_GUN = 3;
const devFiyat = id => ESYA[id] && DEV_KAT.includes(ESYA[id].kat) ? Math.min(50, Math.max(10, Math.round(ESYA[id].fiyat / 150) * 5)) : 0;
// Çam ağacı kalktı (1 Ocak 2027): öğrencinin süslere harcadığının yarısı bir kez geri verilir ({islem: 'odul', tur: 'camiade', anahtar: 'cam', miktar}).
// 6. sınıfta dolapDurumu miktarı kişinin kendi süs kayıtlarından yeniden hesaplar; öğretmenin süsü bedavaydı, ona iade yok.
const camIadesi = kayitlar => Math.round(kayitlar.reduce((t, r) => t + (r && r.islem === 'susle' && SUS_FIYAT[r.sus] || 0), 0) / 2);
// Doğru cevap ve ona yakın 3 yanlış, karışık sırada
function soruSecenek(cevap, r = Math.random){
  const sec = new Set([cevap]);
  while (sec.size < 4) { const d = cevap + (r() < .5 ? -1 : 1) * (1 + Math.floor(r() * Math.max(3, Math.round(cevap * .2)))); if (d > 0) sec.add(d); }
  return [...sec].sort(() => r() - .5);
}
const AKSESUAR = [['sapka','Şapkalar'],['gozluk','Gözlükler'],['yaka','Kolye ve Rozetler'],['pelerin','Pelerin ve Kanatlar'],['el','Ekipmanlar']];   // her biri ayrı katman, birlikte giyilir
const VARSAYILAN = {karakter:'kar_damla', renk:'renk_mavi', arka:'arka_sabah'};
const CIKARILABILIR = k => k !== 'karakter' && k !== 'renk' && k !== 'arka';

const GOZ = (x1, x2, y, rr) => `<circle cx="${x1}" cy="${y}" r="${rr}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${rr}" fill="#fff"/>
  <circle cx="${x1 + 2}" cy="${y + 2}" r="${rr * .55}" fill="#1b2140"/><circle cx="${x2 + 2}" cy="${y + 2}" r="${rr * .55}" fill="#1b2140"/>
  <circle cx="${x1 + 4}" cy="${y - 1}" r="${rr * .2}" fill="#fff"/><circle cx="${x2 + 4}" cy="${y - 1}" r="${rr * .2}" fill="#fff"/>`;
const AYAK = c2 => `<ellipse cx="100" cy="200" rx="52" ry="8" fill="#000" opacity=".15"/><ellipse cx="78" cy="190" rx="17" ry="9" fill="${c2}"/><ellipse cx="122" cy="190" rx="17" ry="9" fill="${c2}"/>`;
const GUL = '<path d="M88 130 Q100 143 112 130" stroke="#1b2140" stroke-width="4" fill="none" stroke-linecap="round"/>';
const YANAK = '<circle cx="68" cy="128" r="6" fill="#ff6b9a" opacity=".45"/><circle cx="132" cy="128" r="6" fill="#ff6b9a" opacity=".45"/>';
// Karakter çizimleri: gövde "url(#gk)" (ana renk gradyanı), c2 koyu ton. Şapka y≈34-96, gözlük göz hizası y≈108, papyon y≈160'a oturur.
const KARAKTER_CIZ = {
  kar_damla: c2 => AYAK(c2) + `<ellipse cx="50" cy="140" rx="11" ry="19" fill="${c2}" transform="rotate(25 50 140)"/><ellipse cx="150" cy="140" rx="11" ry="19" fill="${c2}" transform="rotate(-25 150 140)"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><ellipse cx="100" cy="152" rx="30" ry="25" fill="#fff" opacity=".2"/><ellipse cx="74" cy="82" rx="11" ry="6" fill="#fff" opacity=".4" transform="rotate(-35 74 82)"/>` + GOZ(82, 118, 108, 12) + YANAK + GUL,
  kar_robot: c2 => AYAK(c2) + `<rect x="34" y="128" width="20" height="36" rx="8" fill="${c2}"/><rect x="146" y="128" width="20" height="36" rx="8" fill="${c2}"/>
    <rect x="54" y="66" width="92" height="122" rx="22" fill="url(#gk)"/><rect x="64" y="90" width="72" height="48" rx="12" fill="#1b2140"/>
    <circle cx="84" cy="112" r="8" fill="#5ef2c2"/><circle cx="116" cy="112" r="8" fill="#5ef2c2"/><path d="M90 126 Q100 132 110 126" stroke="#5ef2c2" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="112" r="6" fill="#ffd166"/><circle cx="146" cy="112" r="6" fill="#ffd166"/><rect x="80" y="150" width="40" height="22" rx="6" fill="${c2}" opacity=".5"/>`,
  kar_kedi: c2 => AYAK(c2) + `<ellipse cx="50" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/><path d="M56 92 L58 46 L86 70 Z" fill="${c2}"/><path d="M144 92 L142 46 L114 70 Z" fill="${c2}"/><path d="M62 84 L63 58 L79 72 Z" fill="#ffb3c6"/><path d="M138 84 L137 58 L121 72 Z" fill="#ffb3c6"/>
    <path d="M150 176 Q186 160 170 120" stroke="${c2}" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/>
    <ellipse cx="100" cy="156" rx="28" ry="24" fill="#fff" opacity=".25"/>` + GOZ(82, 118, 110, 11) + `<path d="M96 124 L104 124 L100 129 Z" fill="#e5577a"/>
    <path d="M92 132 Q96 137 100 131 Q104 137 108 132" stroke="#1b2140" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M58 122 L78 124 M58 132 L78 130 M142 122 L122 124 M142 132 L122 130" stroke="#1b2140" stroke-width="2" opacity=".5"/>`,
  kar_kopek: c2 => AYAK(c2) + `<ellipse cx="50" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/><path d="M150 170 Q178 162 176 140" stroke="${c2}" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="52" y="62" width="96" height="126" rx="46" fill="url(#gk)"/>
    <ellipse cx="54" cy="104" rx="14" ry="30" fill="${c2}" transform="rotate(18 54 104)"/><ellipse cx="146" cy="104" rx="14" ry="30" fill="${c2}" transform="rotate(-18 146 104)"/>
    <circle cx="118" cy="104" r="15" fill="${c2}" opacity=".45"/>` + GOZ(82, 118, 106, 11) + `<ellipse cx="100" cy="132" rx="22" ry="16" fill="#fff" opacity=".85"/>
    <ellipse cx="100" cy="125" rx="8" ry="6" fill="#1b2140"/><path d="M90 136 Q100 144 110 136" stroke="#1b2140" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M96 140 Q100 152 104 140 Z" fill="#ff6b9a"/>`,
  kar_penguen: c2 => AYAK('#f59e0b') + `<ellipse cx="52" cy="140" rx="10" ry="26" fill="${c2}" transform="rotate(20 52 140)"/><ellipse cx="148" cy="140" rx="10" ry="26" fill="${c2}" transform="rotate(-20 148 140)"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><path d="M100 84 C132 84 138 120 132 150 C126 180 74 180 68 150 C62 120 68 84 100 84 Z" fill="#fff"/>` + GOZ(84, 116, 106, 10) +
    `<path d="M92 120 L108 120 L100 130 Z" fill="#f59e0b"/>` + YANAK,
  kar_baykus: c2 => AYAK('#e09f3e') + `<ellipse cx="54" cy="136" rx="14" ry="30" fill="${c2}" transform="rotate(12 54 136)"/><ellipse cx="146" cy="136" rx="14" ry="30" fill="${c2}" transform="rotate(-12 146 136)"/>
    <ellipse cx="100" cy="126" rx="50" ry="64" fill="url(#gk)"/><ellipse cx="100" cy="150" rx="32" ry="34" fill="#f3e3c8"/>
    <path d="M84 152 q4 4 8 0 M100 152 q4 4 8 0 M92 164 q4 4 8 0 M108 164 q4 4 8 0" stroke="#b58a5e" stroke-width="2" fill="none"/>
    <circle cx="80" cy="106" r="17" fill="#f3e3c8"/><circle cx="120" cy="106" r="17" fill="#f3e3c8"/>` + GOZ(80, 120, 106, 11) + `<path d="M94 118 L106 118 L100 130 Z" fill="#f4a259"/>`,
  kar_yesilkus: c2 => AYAK('#f59e0b') + `<path d="M48 112 Q22 132 34 168 Q46 160 52 144 Z" fill="${c2}"/><path d="M152 112 Q178 132 166 168 Q154 160 148 144 Z" fill="${c2}"/>
    <path d="M50 80 L52 46 L76 64 Z M150 80 L148 46 L124 64 Z" fill="url(#gk)"/><rect x="46" y="56" width="108" height="132" rx="34" fill="url(#gk)"/>
    <path d="M62 140 Q100 124 138 140 L138 160 Q138 184 100 184 Q62 184 62 160 Z" fill="#d9f99d"/>
    <circle cx="78" cy="104" r="21" fill="#fff"/><circle cx="122" cy="104" r="21" fill="#fff"/><circle cx="82" cy="106" r="11" fill="#1b2140"/><circle cx="118" cy="106" r="11" fill="#1b2140"/>
    <circle cx="86" cy="101" r="4" fill="#fff"/><circle cx="122" cy="101" r="4" fill="#fff"/>
    <path d="M90 122 Q100 116 110 122 Q108 134 100 138 Q92 134 90 122 Z" fill="#f59e0b"/><path d="M93 126 Q100 130 107 126" stroke="#c2410c" stroke-width="2" fill="none"/>`,
  kar_papagan: c2 => AYAK('#64748b') + `<path d="M118 168 Q152 196 164 216 Q140 210 108 182 Z" fill="${c2}"/><path d="M122 174 Q148 198 156 212" stroke="#ef4444" stroke-width="4" fill="none"/>
    <ellipse cx="52" cy="140" rx="12" ry="28" fill="${c2}" transform="rotate(16 52 140)"/><ellipse cx="148" cy="140" rx="12" ry="28" fill="${c2}" transform="rotate(-16 148 140)"/>
    <path d="M90 68 Q82 40 98 48 Q102 32 114 46 Q120 58 110 68 Z" fill="${c2}"/><rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/>
    <ellipse cx="100" cy="160" rx="30" ry="26" fill="#fcd34d"/><ellipse cx="100" cy="110" rx="36" ry="21" fill="#fff" opacity=".92"/>` + GOZ(84, 116, 106, 10) +
    `<path d="M91 118 Q100 112 111 118 Q114 132 101 142 Q104 130 91 124 Z" fill="#1f2937"/>`,
  kar_uzayli: c2 => AYAK(c2) +`<path d="M64 80 L46 52" stroke="${c2}" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="49" r="7" fill="#ffd166"/><path d="M136 80 L154 52" stroke="${c2}" stroke-width="5" stroke-linecap="round"/><circle cx="156" cy="49" r="7" fill="#ffd166"/>
    <ellipse cx="50" cy="146" rx="10" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="10" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/>
    <path d="M100 62 C150 62 152 110 140 150 C132 184 68 184 60 150 C48 110 50 62 100 62 Z" fill="url(#gk)"/>
    <ellipse cx="80" cy="110" rx="15" ry="19" fill="#1b2140" transform="rotate(-15 80 110)"/><ellipse cx="120" cy="110" rx="15" ry="19" fill="#1b2140" transform="rotate(15 120 110)"/>
    <circle cx="84" cy="102" r="5" fill="#fff"/><circle cx="124" cy="102" r="5" fill="#fff"/><path d="M90 140 Q100 147 110 140" stroke="#1b2140" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  kar_dinozor: c2 => AYAK(c2) + `<path d="M146 160 Q186 168 182 136 Q170 150 148 146 Z" fill="${c2}"/>
    <path d="M52 104 L40 94 L52 90 Z M52 124 L38 118 L52 112 Z M148 104 L160 94 L148 90 Z M148 124 L162 118 L148 112 Z" fill="#ffd166"/>
    <ellipse cx="54" cy="148" rx="9" ry="14" fill="${c2}" transform="rotate(30 54 148)"/><ellipse cx="146" cy="148" rx="9" ry="14" fill="${c2}" transform="rotate(-30 146 148)"/>
    <rect x="52" y="62" width="96" height="126" rx="44" fill="url(#gk)"/><ellipse cx="100" cy="156" rx="30" ry="26" fill="#fff" opacity=".55"/>` + GOZ(82, 118, 106, 12) +
    `<path d="M80 128 Q100 142 120 128" stroke="#1b2140" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M90 133 L93 138 L96 134 M104 134 L107 138 L110 133" stroke="#fff" stroke-width="2.5" fill="none"/>`
};
// Bukleler: [x, y, yarıçap]; her buklede ince bir parıltı
const bukle = (h, l) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join('') + `<path d="${l.filter((_, i) => i % 3 === 1).map(([x, y, r]) => `M${x - r * .5} ${y} Q${x - r * .3} ${y - r * .6} ${x + r * .3} ${y - r * .5}`).join(' ')}" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".2"/>`;
const SAC = {
  kisa: h => ({on: `<path d="M62 102 Q58 56 100 54 Q142 56 138 102 Q132 76 100 74 Q68 76 62 102Z" fill="${h}"/>`}),
  dikenli: h => ({on: `<path d="M62 100 L58 70 L72 76 L74 52 L88 68 L100 46 L112 68 L126 52 L128 76 L142 70 L138 100 Q130 78 100 76 Q70 78 62 100Z" fill="${h}"/>`}),
  kivircik: h => ({on: [[66,86],[72,70],[86,60],[100,56],[114,60],[128,70],[134,86],[80,72],[120,72],[100,68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${h}"/>`).join('')}),
  atkuyrugu: h => ({arka: `<path d="M132 78 Q170 86 160 140 Q150 110 134 104Z" fill="${h}"/>`, on: `<path d="M62 102 Q58 56 100 54 Q142 56 138 102 Q120 70 66 92Z" fill="${h}"/><circle cx="134" cy="80" r="6" fill="#ef476f"/>`}),
  orgu: h => ({arka: `<path d="M64 100 Q56 130 62 162 M136 100 Q144 130 138 162" stroke="${h}" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="10 3"/><circle cx="62" cy="166" r="5" fill="#ffd166"/><circle cx="138" cy="166" r="5" fill="#ffd166"/>`,
    on: `<path d="M62 102 Q58 56 100 54 Q142 56 138 102 Q130 74 100 74 Q70 74 62 102Z" fill="${h}"/><path d="M100 56 V74" stroke="#000" stroke-width="2" opacity=".2"/>`}),
  uzun: h => ({arka: `<path d="M60 96 Q54 150 70 170 L130 170 Q146 150 140 96Z" fill="${h}"/>`, on: `<path d="M62 106 Q56 54 100 54 Q144 54 138 106 Q128 74 96 76 Q78 80 62 106Z" fill="${h}"/>`}),
  // önü bukleli, arkası toplu kıvırcık saç; dükkânda seçenek değil, yalnız öğretmen karakterinde
  bukleli: h => ({arka: `<path d="M130 74 Q148 62 158 76 Q171 82 166 96 Q176 106 167 117 Q172 130 160 136 Q152 146 143 137 Q136 129 143 120 Q136 110 141 101 Q134 94 134 84Z" fill="${h}"/><path d="M152 78 Q160 84 156 94 M160 102 Q164 110 157 117 M150 122 Q156 126 152 133" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".2"/>`,
    on: `<path d="M64 99 Q54 91 60 80 Q60 63 76 60 Q87 50 100 54 Q113 50 124 60 Q140 63 140 80 Q146 91 136 99 Q136 91 130 86 Q122 87 116 77 Q107 84 97 77 Q88 87 77 84 Q67 89 64 99Z" fill="${h}"/><path d="M68 78 Q76 66 86 70 M96 66 Q106 58 115 66 M124 72 Q132 74 133 82" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".2"/><circle cx="139" cy="79" r="6" fill="#60a5fa"/>`}),
  // yana taranmış, önü kabarık koyu saç; yalnız Batıkan Öğretmen'in karakterinde
  taramali: h => ({on: `<path d="M62 103 Q56 82 64 68 Q72 50 96 48 Q124 43 137 60 Q145 78 138 103 Q137 90 132 81 Q124 73 110 74 Q90 77 76 70 Q69 79 67 88 Q64 94 62 103Z" fill="${h}"/><path d="M73 65 Q90 52 116 54 M80 69 Q102 60 128 65 M66 78 Q68 68 74 62 M134 70 Q138 78 137 88" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".17"/>`}),
  // Aşağıdaki üçü yalnız misafir öğrencilerin karakterinde. omuzda: yandan ayrık düz uzun saç, önden omza iner
  omuzda: h => ({arka: `<path d="M60 92 Q50 138 58 176 Q100 186 142 172 Q150 138 140 92Z" fill="${h}"/>`,
    on: `<path d="M104 56 L122 57 L114 72 L100 66Z" fill="${h}"/><path d="M116 57 Q144 62 140 104 Q143 122 141 140 Q134 126 135 106 Q132 82 112 66Z" fill="${h}"/><path d="M118 57 Q58 42 60 104 Q60 126 54 148 Q50 170 62 184 Q76 186 82 174 Q88 156 78 136 Q68 120 70 104 Q78 80 118 57Z" fill="${h}"/><path d="M112 61 Q80 68 68 96 M64 120 Q66 144 60 170 M72 134 Q78 154 72 174 M124 66 Q134 78 136 96" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".18"/>`}),
  kisabukle: h => ({on: `<path d="M62 102 Q57 84 66 70 Q100 48 134 70 Q143 84 138 102 Q136 90 129 84 Q100 74 71 84 Q64 90 62 102Z" fill="${h}"/>` + bukle(h, [[69,76,9],[76,65,10],[87,58,11],[100,55,11],[113,58,11],[124,65,10],[131,76,9],[80,79,8],[92,76,9],[105,76,9],[118,79,8]]) +
    `<path d="M75 92 Q84 86 93 91 M107 91 Q116 86 125 92" stroke="${h}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`}),
  gurbukle: h => ({arka: bukle(h, [[60,112,12],[64,125,11],[140,113,13],[137,127,10]]),
    on: `<path d="M58 100 Q54 60 100 52 Q146 60 142 100 Q134 84 100 82 Q66 84 58 100Z" fill="${h}"/>` + bukle(h, [[60,102,10],[58,89,12],[65,75,13],[74,62,13],[88,56,14],[105,53,13],[121,60,14],[134,72,12],[141,86,12],[140,101,10],[73,83,9],[84,77,11],[98,83,10],[112,78,11],[126,82,9]]) +
    `<path d="M78 95 Q85 91 92 94 M108 94 Q115 91 122 95" stroke="${h}" stroke-width="3" fill="none" stroke-linecap="round"/>`})
};
// İnsan karakterleri: görünüm (cinsiyet, ten, saç rengi, saç biçimi) öğrencinin kendine benzetmesi için, ücretsiz.
const TENLER = ['#fff0e3', '#fde0c5', '#f6c9a0', '#e0a979', '#b57a4f', '#7a4b2c'];
const SAC_RENK = ['#1f1410', '#4a2c17', '#8a5a2b', '#c48a3a', '#e9c46a', '#b5462a'];
const SAC_BICIM = {erkek: [['kisa', 'Kısa'], ['kivircik', 'Kıvırcık'], ['dikenli', 'Dikenli']], kiz: [['atkuyrugu', 'At Kuyruğu'], ['orgu', 'Örgülü'], ['uzun', 'Uzun']]};
const VARS_GORUNUM = {cins: 'erkek', ten: 1, sac: 1, bicim: 0};
const gorunumCoz = g => { g = Object.assign({}, VARS_GORUNUM, g || {}); const bl = SAC_BICIM[g.cins] || SAC_BICIM.erkek;
  return {cins: g.cins, ten: TENLER[g.ten] || TENLER[1], h: SAC_RENK[g.sac] || (/^#/.test(g.sac) ? g.sac : SAC_RENK[1]), sac: /^(bukleli|omuzda|kisabukle|gurbukle|taramali)$/.test(g.bicim) ? g.bicim : (bl[g.bicim] || bl[0])[0]}; };
// govdeRenk: tişört/kostüm ana rengi url(#gk); c2 kol rengi. kost: kostüm katmanı (gövde üstüne, saçtan önce ya da sonra).
const INSAN = (c2, gor, kost = {}) => { const g = gorunumCoz(gor), s = SAC[g.sac](g.h), ten = g.ten;
  return AYAK('#334155') + (kost.saclarGizli ? '' : (s.arka || '')) +
  `<ellipse cx="54" cy="160" rx="10" ry="20" fill="${kost.kol || c2}" transform="rotate(20 54 160)"/><ellipse cx="146" cy="160" rx="10" ry="20" fill="${kost.kol || c2}" transform="rotate(-20 146 160)"/>
  <circle cx="48" cy="176" r="7" fill="${kost.eldiven || ten}"/><circle cx="152" cy="176" r="7" fill="${kost.eldiven || ten}"/>
  <path d="M66 190 L66 152 Q66 136 100 136 Q134 136 134 152 L134 190Z" fill="url(#gk)"/><rect x="66" y="176" width="68" height="14" fill="${kost.alt || '#1e3a8a'}" opacity=".9"/>` + (kost.govde || '') +
  `<circle cx="62" cy="104" r="7" fill="${ten}"/><circle cx="138" cy="104" r="7" fill="${ten}"/><circle cx="100" cy="100" r="38" fill="${ten}"/>` +
  GOZ(84, 116, 104, 8) + (g.cins === 'kiz' ? '<path d="M76 97 l-4 -4 M80 95 l-2 -5 M124 97 l4 -4 M120 95 l2 -5" stroke="#1b2140" stroke-width="2" stroke-linecap="round"/>' : '') +
  `<circle cx="72" cy="118" r="5" fill="#ff6b9a" opacity=".35"/><circle cx="128" cy="118" r="5" fill="#ff6b9a" opacity=".35"/>
  <path d="M90 120 Q100 128 110 120" stroke="#5b2a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + (kost.saclarGizli ? '' : s.on) + (kost.bas || ''); };
// Matematik Kralı / Kraliçesi: arkada kürk yakalı kırmızı pelerin, altın taç, π madalyon, yıldızlı asa
const KRAL_PELERIN = '<path d="M62 140 Q26 176 30 204 L170 204 Q174 176 138 140 Z" fill="#b91c1c"/><path d="M62 140 Q40 170 42 196 L58 196 Q60 168 74 146 Z M138 140 Q160 170 158 196 L142 196 Q140 168 126 146 Z" fill="#7f1d1d" opacity=".5"/><path d="M30 202 H170" stroke="#fff" stroke-width="9" stroke-linecap="round"/>' +
  [44, 70, 96, 122, 148].map(x => `<path d="M${x} 200 l2 4 l2 -4z" fill="#111827"/>`).join('');
const KRAL_YAKA = '<path d="M64 146 Q100 166 136 146 L136 158 Q100 178 64 158 Z" fill="#fff"/>' + [74, 88, 112, 126].map((x, i) => `<path d="M${x} ${156 + (i % 3 === 0 ? 0 : 5)} l2 4 l2 -4z" fill="#111827"/>`).join('') +
  `<!--yaka--><circle cx="100" cy="174" r="11" fill="#facc15" stroke="#b45309" stroke-width="2.5"/><text x="100" y="179" font-size="14" font-weight="900" text-anchor="middle" fill="#7c2d12" font-family="serif">π</text><!--/yaka-->`;
// Karakterin kendi eşyası KENDI_ESYA(katman, ...) içine yazılır; kantinden o katmanda eşya giyilince avatarHam onu kaldırır (üst üste binmesin):
// el (asa, kitap...), sapka (bere, kask, taç...), yaka (madalyon, atkı).
const KENDI_ESYA = (k, s) => `<!--${k}-->${s}<!--/${k}-->`, ELDE = s => KENDI_ESYA('el', s);
const KRAL_ASA = ELDE(`<path d="M150 184 L162 104" stroke="#b45309" stroke-width="5" stroke-linecap="round"/><circle cx="162" cy="100" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><path d="${yildiz(162, 100, 7, 3)}" fill="#ef4444"/>`);
const ONLUK ='<path d="M66 190 L66 152 Q66 136 100 136 Q134 136 134 152 L134 190 L112 190 L100 146 L88 190Z" fill="#f8fafc"/><path d="M88 140 L100 160 L112 140" stroke="#cbd5e1" stroke-width="3" fill="none"/>';
Object.assign(KARAKTER_CIZ, {
  ins_ogrenci: (c2, g) => INSAN(c2, g),
  ins_futbolcu: (c2, g) => INSAN(c2, g, {alt: '#f8fafc', govde: '<text x="100" y="170" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Baloo 2,sans-serif">10</text><path d="M66 150 H134" stroke="#fff" stroke-width="4" opacity=".6"/>'}),
  ins_doktor: (c2, g) => INSAN(c2, g, {kol: '#f8fafc', govde: ONLUK + '<path d="M84 140 Q78 168 92 172 Q104 174 104 160" stroke="#334155" stroke-width="3" fill="none"/><circle cx="104" cy="158" r="5" fill="#94a3b8"/><rect x="114" y="156" width="10" height="10" fill="#ef4444"/><path d="M119 158 v6 M116 161 h6" stroke="#fff" stroke-width="2"/>'}),
  ins_bilim: (c2, g) => INSAN(c2, g, {kol: '#f8fafc', govde: ONLUK + '<path d="M114 150 h10 v6 l6 14 h-22 l6 -14z" fill="#a7f3d0" stroke="#0f766e" stroke-width="2"/><circle cx="117" cy="166" r="2" fill="#0f766e"/>'}),
  ins_ninja: (c2, g) => INSAN(c2, g, {saclarGizli: true, kol: '#1f2937', alt: '#111827', bas: `<path d="M60 104 Q60 56 100 56 Q140 56 140 104 L140 132 Q100 146 60 132Z" fill="#1f2937"/><rect x="66" y="94" width="68" height="20" rx="10" fill="${gorunumCoz(g).ten}"/>` + GOZ(86, 114, 104, 6) + '<path d="M136 92 L158 82 L154 98Z" fill="#ef233c"/>'}),
  ins_kahraman: (c2, g) => INSAN(c2, g, {alt: '#facc15', eldiven: '#facc15', govde: `<circle cx="100" cy="160" r="14" fill="#facc15"/><path d="${yildiz(100, 160, 9, 4)}" fill="#ef233c"/>`, bas: '<path d="M70 100 Q84 90 96 100 Q100 104 104 100 Q116 90 130 100 Q126 112 112 110 Q100 106 88 110 Q74 112 70 100Z" fill="#1d4ed8"/><circle cx="84" cy="103" r="4" fill="#fff"/><circle cx="116" cy="103" r="4" fill="#fff"/>'}),
  ins_astronot: (c2, g) => INSAN(c2, g, {kol: '#e2e8f0', alt: '#cbd5e1', eldiven: '#94a3b8', govde: '<rect x="88" y="150" width="24" height="16" rx="3" fill="#e2e8f0"/><circle cx="94" cy="158" r="2.5" fill="#ef4444"/><circle cx="106" cy="158" r="2.5" fill="#22c55e"/>',
    bas: KENDI_ESYA('sapka', '<circle cx="100" cy="100" r="46" fill="rgba(186,230,253,.25)" stroke="#e2e8f0" stroke-width="7"/><path d="M70 78 Q80 66 94 64" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>')})
});
Object.assign(KARAKTER_CIZ, {
  kar_kurbaga: c2 => AYAK(c2) + `<ellipse cx="50" cy="150" rx="11" ry="17" fill="${c2}" transform="rotate(30 50 150)"/><ellipse cx="150" cy="150" rx="11" ry="17" fill="${c2}" transform="rotate(-30 150 150)"/>
    <ellipse cx="100" cy="134" rx="52" ry="54" fill="url(#gk)"/><circle cx="76" cy="84" r="19" fill="url(#gk)"/><circle cx="124" cy="84" r="19" fill="url(#gk)"/><ellipse cx="100" cy="160" rx="30" ry="22" fill="#fff" opacity=".35"/>` +
    GOZ(76, 124, 84, 12) + `<path d="M72 126 Q100 148 128 126" stroke="#1b2140" stroke-width="4" fill="none" stroke-linecap="round"/>` + YANAK,
  kar_tavsan: c2 => AYAK(c2) + `<ellipse cx="50" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/>
    <ellipse cx="80" cy="44" rx="13" ry="34" fill="url(#gk)" transform="rotate(-10 80 44)"/><ellipse cx="80" cy="46" rx="6" ry="24" fill="#ffb3c6" transform="rotate(-10 80 46)"/>
    <ellipse cx="120" cy="44" rx="13" ry="34" fill="url(#gk)" transform="rotate(10 120 44)"/><ellipse cx="120" cy="46" rx="6" ry="24" fill="#ffb3c6" transform="rotate(10 120 46)"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><ellipse cx="100" cy="156" rx="28" ry="24" fill="#fff" opacity=".35"/>` + GOZ(82, 118, 106, 11) +
    `<ellipse cx="100" cy="124" rx="6" ry="4.5" fill="#ff6b9a"/><path d="M100 128 V133 M92 133 Q100 139 108 133" stroke="#1b2140" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="95" y="135" width="10" height="8" rx="2" fill="#fff" stroke="#1b2140" stroke-width="1.5"/>` + YANAK,
  kar_ayi: c2 => AYAK(c2) + `<ellipse cx="50" cy="146" rx="12" ry="19" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="12" ry="19" fill="${c2}" transform="rotate(-25 150 146)"/>
    <circle cx="64" cy="70" r="17" fill="url(#gk)"/><circle cx="136" cy="70" r="17" fill="url(#gk)"/><circle cx="64" cy="70" r="8" fill="${c2}" opacity=".5"/><circle cx="136" cy="70" r="8" fill="${c2}" opacity=".5"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><ellipse cx="100" cy="158" rx="28" ry="24" fill="#fff" opacity=".3"/>` + GOZ(82, 118, 104, 10) +
    `<ellipse cx="100" cy="128" rx="20" ry="15" fill="#f5deb3"/><ellipse cx="100" cy="122" rx="7" ry="5" fill="#1b2140"/><path d="M92 132 Q100 139 108 132" stroke="#1b2140" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  kar_tilki: c2 => AYAK(c2) + `<path d="M146 176 Q196 160 176 110 Q168 140 146 150 Z" fill="url(#gk)"/><path d="M176 110 Q186 124 180 136 Q170 128 176 110Z" fill="#fff"/>
    <ellipse cx="50" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/>
    <path d="M56 94 L60 40 L92 70 Z" fill="url(#gk)"/><path d="M144 94 L140 40 L108 70 Z" fill="url(#gk)"/><path d="M64 84 L66 54 L84 70 Z" fill="#1b2140" opacity=".7"/><path d="M136 84 L134 54 L116 70 Z" fill="#1b2140" opacity=".7"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><ellipse cx="100" cy="160" rx="27" ry="21" fill="#fff" opacity=".9"/><ellipse cx="68" cy="124" rx="12" ry="9" fill="#fff"/><ellipse cx="132" cy="124" rx="12" ry="9" fill="#fff"/>` + GOZ(82, 118, 104, 10) +
    `<ellipse cx="100" cy="128" rx="6" ry="4.5" fill="#1b2140"/><path d="M92 136 Q100 141 108 136" stroke="#1b2140" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  kar_panda: () => { const k = '#2b2f3a'; return AYAK(k) + `<ellipse cx="50" cy="148" rx="12" ry="19" fill="${k}" transform="rotate(25 50 148)"/><ellipse cx="150" cy="148" rx="12" ry="19" fill="${k}" transform="rotate(-25 150 148)"/>
    <circle cx="62" cy="70" r="16" fill="${k}"/><circle cx="138" cy="70" r="16" fill="${k}"/><circle cx="62" cy="71" r="7" fill="#ffb3c6" opacity=".6"/><circle cx="138" cy="71" r="7" fill="#ffb3c6" opacity=".6"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><ellipse cx="100" cy="158" rx="26" ry="20" fill="#fff" opacity=".7"/>
    <ellipse cx="80" cy="106" rx="12" ry="15" fill="${k}" transform="rotate(30 80 106)"/><ellipse cx="120" cy="106" rx="12" ry="15" fill="${k}" transform="rotate(-30 120 106)"/>
    <circle cx="81" cy="106" r="7" fill="#fff"/><circle cx="119" cy="106" r="7" fill="#fff"/><circle cx="82" cy="107" r="4.2" fill="#1b2140"/><circle cx="118" cy="107" r="4.2" fill="#1b2140"/>
    <circle cx="83.5" cy="105" r="1.6" fill="#fff"/><circle cx="119.5" cy="105" r="1.6" fill="#fff"/>
    <ellipse cx="100" cy="123" rx="6" ry="4" fill="${k}"/><path d="M93 129 Q100 135 107 129" stroke="${k}" stroke-width="3" fill="none" stroke-linecap="round"/>` + YANAK; },
  kar_unicorn: c2 => AYAK(c2) + `<ellipse cx="50" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/>
    <path d="M138 70 Q170 90 160 150 Q150 120 140 110Z" fill="#f472b6"/><path d="M142 90 Q172 110 156 170 Q150 140 144 128Z" fill="#60a5fa"/>
    <path d="M66 74 L62 50 L82 66Z M134 74 L138 50 L118 66Z" fill="url(#gk)"/><rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/>
    <path d="M90 66 L100 22 L110 66Z" fill="#facc15"/><path d="M92 56 L108 52 M94 46 L106 42 M96 36 L104 33" stroke="#f59e0b" stroke-width="2.5"/>
    <path d="M70 70 Q90 58 112 66 Q96 70 86 84Z" fill="#c084fc"/>` + GOZ(82, 118, 108, 11) + YANAK + GUL,
  kar_ejderha: c2 => AYAK(c2) + `<path d="M58 110 L14 70 L22 110 L8 120 L30 140 L58 140Z" fill="${c2}"/><path d="M142 110 L186 70 L178 110 L192 120 L170 140 L142 140Z" fill="${c2}"/>
    <path d="M146 166 Q190 176 186 140 Q178 156 150 152 Z" fill="${c2}"/><path d="M74 70 L66 44 L88 64Z M126 70 L134 44 L112 64Z" fill="#facc15"/>
    <rect x="52" y="62" width="96" height="126" rx="44" fill="url(#gk)"/><path d="M76 146 H124 M78 158 H122 M82 170 H118" stroke="#fde68a" stroke-width="6" stroke-linecap="round"/>` + GOZ(82, 118, 104, 11) +
    `<circle cx="92" cy="124" r="2.5" fill="#1b2140"/><circle cx="108" cy="124" r="2.5" fill="#1b2140"/><path d="M86 132 Q100 142 114 132" stroke="#1b2140" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  ins_ressam: (c2, g) => INSAN(c2, g, {govde: '<circle cx="84" cy="160" r="5" fill="#ef4444"/><circle cx="112" cy="168" r="4" fill="#3b82f6"/><circle cx="104" cy="152" r="3.5" fill="#22c55e"/><circle cx="92" cy="174" r="3" fill="#a855f7"/>', bas: KENDI_ESYA('sapka', '<ellipse cx="96" cy="64" rx="40" ry="14" fill="#be123c" transform="rotate(-8 96 64)"/><circle cx="96" cy="50" r="4" fill="#be123c"/>')}),
  ins_itfaiyeci: (c2, g) => INSAN(c2, g, {alt: '#1f2937', govde: '<path d="M66 160 H134 M66 172 H134" stroke="#facc15" stroke-width="5"/>', bas: KENDI_ESYA('sapka', '<path d="M58 92 Q60 50 100 50 Q140 50 142 92 Z" fill="#dc2626"/><path d="M50 92 H150" stroke="#b91c1c" stroke-width="8" stroke-linecap="round"/><path d="M90 58 h20 v22 h-20z" fill="#facc15"/>')}),
  ins_kral: (c2, g) => KRAL_PELERIN + INSAN(c2, g, {alt: '#facc15', eldiven: '#facc15', govde: KRAL_YAKA + KRAL_ASA,
    bas: KENDI_ESYA('sapka', '<path d="M62 76 L58 30 L80 52 L100 20 L120 52 L142 30 L138 76 Z" fill="#facc15" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><rect x="60" y="68" width="80" height="12" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>' +
      '<circle cx="58" cy="30" r="5" fill="#fde68a"/><circle cx="142" cy="30" r="5" fill="#fde68a"/><circle cx="100" cy="20" r="6" fill="#fde68a"/><circle cx="78" cy="74" r="4" fill="#3b82f6"/><circle cx="122" cy="74" r="4" fill="#22c55e"/><circle cx="100" cy="56" r="10" fill="#dc2626" stroke="#fde68a" stroke-width="2.5"/><text x="100" y="61" font-size="13" font-weight="900" text-anchor="middle" fill="#fff" font-family="serif">π</text>')}),
  ins_kralice: (c2, g) => KRAL_PELERIN + INSAN(c2, g, {alt: '#facc15', govde: '<path d="M66 168 L48 192 H152 L134 168 Z" fill="url(#gk)"/><path d="M50 190 H150" stroke="#facc15" stroke-width="4"/>' + KRAL_YAKA + KRAL_ASA,
    bas: KENDI_ESYA('sapka', '<path d="M66 76 L70 42 L84 58 L100 30 L116 58 L130 42 L134 76 Q100 66 66 76 Z" fill="#facc15" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="70" cy="42" r="4.5" fill="#f0abfc"/><circle cx="130" cy="42" r="4.5" fill="#f0abfc"/><path d="M100 22 L106 30 L100 38 L94 30 Z" fill="#a5f3fc" stroke="#fff" stroke-width="1.5"/><circle cx="100" cy="60" r="8" fill="#7c3aed" stroke="#fde68a" stroke-width="2"/><text x="100" y="64.5" font-size="11" font-weight="900" text-anchor="middle" fill="#fff" font-family="serif">∞</text>')}),
  ins_pilot: (c2, g) => INSAN(c2, g, {alt: '#1e3a8a', govde: '<path d="M100 140 L94 150 L100 172 L106 150Z" fill="#1e3a8a"/><path d="M74 150 h14 M112 150 h14" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>', bas: KENDI_ESYA('sapka', '<path d="M60 84 Q62 54 100 54 Q138 54 140 84 Z" fill="#1e3a8a"/><rect x="56" y="80" width="88" height="9" rx="4" fill="#111827"/><circle cx="100" cy="68" r="6" fill="#facc15"/>')}),
});
Object.assign(KARAKTER_CIZ, {
  // Batıkan Öğretmen: robotik öğretmeni; yana taranmış koyu saç, düz kaş, haki gömlek yakası çıkan koyu yeşil örgü kazak.
  // Süs çizimde yok: Kış Elfi Şapkası ve LEGO Tuğlası dükkândaki eşyadır, giyilip çıkarılır
  ogr_batikan: c2 => INSAN(c2, {cins: 'erkek', ten: 1, sac: '#231a17', bicim: 'taramali'}, {kol: '#39422d', alt: '#1e293b',
    govde: '<path d="M74 146 V174 M82 150 V174 M90 156 V174 M100 158 V174 M110 156 V174 M118 150 V174 M126 146 V174" stroke="#1f2618" stroke-width="1.6" opacity=".35"/><rect x="66" y="172" width="68" height="5" fill="#262d1d"/>' +
      KENDI_ESYA('yaka', '<path d="M80 138 Q100 164 120 138" stroke="#262d1d" stroke-width="5" fill="none"/><path d="M92 138 L100 156 L108 138Z" fill="#6f6c50"/><path d="M83 136 L99 151 L89 157 Q82 148 79 140Z M117 136 L101 151 L111 157 Q118 148 121 140Z" fill="#85825f" stroke="#55533c" stroke-width="1.2" stroke-linejoin="round"/><circle cx="100" cy="151" r="1.7" fill="#d6d2b8"/>'),
    bas: '<path d="M74 93.5 Q83 88.5 93 91.5 M107 91.5 Q117 88.5 126 93.5" stroke="#2a1f1b" stroke-width="3.6" fill="none" stroke-linecap="round"/>'}),
  // Yeşim Öğretmen: uzun siyah saç, hırka, kitap
  ogr_yesim: c2 => INSAN(c2, {cins: 'kiz', ten: 1, sac: 0, bicim: 2}, {alt: '#334155',
    govde: '<path d="M100 140 V190" stroke="#fff" stroke-width="2" opacity=".5"/><circle cx="100" cy="156" r="2.2" fill="#fff"/><circle cx="100" cy="170" r="2.2" fill="#fff"/>' + ELDE('<rect x="142" y="158" width="20" height="26" rx="2" fill="#2563eb"/><path d="M146 164 h12 M146 170 h12" stroke="#fff" stroke-width="2"/>')}),
  // Derya Öğretmen: kahverengi at kuyruğu, gömlek, dosya
  ogr_derya: c2 => INSAN(c2, {cins: 'kiz', ten: 1, sac: 1, bicim: 2}, {alt: '#334155',
    govde: '<path d="M90 140 L100 152 L110 140" stroke="#fff" stroke-width="3" fill="none"/>' + ELDE('<rect x="140" y="156" width="22" height="28" rx="3" fill="#f59e0b"/><rect x="146" y="152" width="10" height="6" rx="2" fill="#94a3b8"/>')}),
  // Meryem Öğretmen: örgülü kahverengi saç, kiremit hırka, beyaz bluz, elinde cetvel
  ogr_meryem: c2 => INSAN(c2, {cins: 'kiz', ten: 1, sac: 1, bicim: 1}, {alt: '#44403c',
    govde: '<path d="M92 140 L100 154 L108 140 Z" fill="#fff"/><path d="M92 140 V190 M108 140 V190" stroke="#fed7aa" stroke-width="2.5"/><circle cx="92" cy="162" r="1.8" fill="#fed7aa"/><circle cx="92" cy="174" r="1.8" fill="#fed7aa"/>' + ELDE('<rect x="146" y="132" width="9" height="54" rx="1.5" fill="#facc15" stroke="#a16207" stroke-width="1.5" transform="rotate(14 150 160)"/><path d="M147 140 h4 M147 148 h6 M147 156 h4 M147 164 h6 M147 172 h4" stroke="#a16207" stroke-width="1.2" transform="rotate(14 150 160)"/>')}),
  // Dilara Öğretmen: uzun kızıl/turuncu saç, beyaz ten, mor hırka, beyaz yaka, elinde yeşil defter
  ogr_dilara: c2 => INSAN(c2, {cins: 'kiz', ten: 0, sac: 5, bicim: 2}, {alt: '#334155',
    govde: '<path d="M90 140 L100 155 L110 140 Z" fill="#fff"/><path d="M92 140 V190 M108 140 V190" stroke="#ddd6fe" stroke-width="2.2"/><circle cx="92" cy="162" r="1.8" fill="#ddd6fe"/><circle cx="92" cy="174" r="1.8" fill="#ddd6fe"/>' + ELDE('<rect x="141" y="156" width="21" height="27" rx="3" fill="#10b981" stroke="#065f46" stroke-width="1.4"/><path d="M145 163 h13 M145 169 h13 M145 175 h9" stroke="#fff" stroke-width="2"/>')}),
  // Nihan Öğretmen: toplu, kıvırcık siyah saç, mavi hırka, beyaz bluz, elinde kırmızı kitap
  ogr_nihan: c2 => INSAN(c2, {cins: 'kiz', ten: 1, sac: 0, bicim: 'bukleli'}, {alt: '#334155',
    govde: '<path d="M91 140 L100 154 L109 140 Z" fill="#fff"/><path d="M92 141 V190 M108 141 V190" stroke="#bfdbfe" stroke-width="2.2"/><circle cx="92" cy="162" r="1.8" fill="#bfdbfe"/><circle cx="92" cy="174" r="1.8" fill="#bfdbfe"/>' + ELDE('<rect x="143" y="157" width="20" height="27" rx="2" fill="#dc2626" stroke="#991b1b" stroke-width="1.4"/><path d="M148 164 h10 M148 169 h7" stroke="#fff" stroke-width="2"/>')}),
  // Misafir öğrenciler: robotik takımı tişörtü (şimşek)
  ogr_rob1: c2 => INSAN(c2, {cins: 'kiz', ten: 1, sac: '#33201a', bicim: 'omuzda'}, {alt: '#374151', govde: KENDI_ESYA('yaka', '<path d="M104 143 L88 166 H98 L93 184 L113 159 H102 L108 143Z" fill="#facc15" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/>')}),
  ogr_rob2: c2 => INSAN(c2, {cins: 'erkek', ten: 1, sac: '#2b1d16', bicim: 'kisabukle'}, {alt: '#1f2937', govde: KENDI_ESYA('yaka', '<path d="M104 143 L88 166 H98 L93 184 L113 159 H102 L108 143Z" fill="#facc15" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/>')}),
  ogr_rob3: c2 => INSAN(c2, {cins: 'erkek', ten: 1, sac: '#241812', bicim: 'gurbukle'}, {alt: '#1f2937', govde: KENDI_ESYA('yaka', '<path d="M104 143 L88 166 H98 L93 184 L113 159 H102 L108 143Z" fill="#facc15" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/>')}),
  // Aydın Abi (kantinci): esmer, kısa gri-beyaz saç, kirli sakal, lacivert şişme (dolgulu) mont; kantinin içinde durur
  ogr_aydin: c2 => INSAN(c2, {cins: 'erkek', ten: 3, sac: '#c9c7c1', bicim: 0}, {alt: '#3f3f46', kol: '#1e3a5f',
    govde: '<ellipse cx="52" cy="160" rx="15" ry="22" fill="#1e3a5f" stroke="#0b1a30" stroke-width="1.5" transform="rotate(20 52 160)"/><ellipse cx="148" cy="160" rx="15" ry="22" fill="#1e3a5f" stroke="#0b1a30" stroke-width="1.5" transform="rotate(-20 148 160)"/>' +
      [[138, 157], [154, 173], [170, 191]].map(([a, b]) => `<rect x="59" y="${a}" width="82" height="${b - a}" rx="9" fill="#22426b" stroke="#0b1a30" stroke-width="1.5"/>`).join('') +
      '<path d="M100 138 V191" stroke="#94a3b8" stroke-width="2.5"/><path d="M80 134 Q100 150 120 134 L122 142 Q100 158 78 142Z" fill="#22426b" stroke="#0b1a30" stroke-width="1.5"/>',
    bas: '<path d="M70 108 Q72 140 100 142 Q128 140 130 108 Q126 130 100 132 Q74 130 70 108Z" fill="#3a3330" opacity=".18"/><path d="M86 116 Q100 111 114 116 Q100 120 86 116Z" fill="#3a3330" opacity=".24"/><path d="M72 70 Q86 60 100 62 M104 60 Q120 60 130 72" stroke="#f1f0ec" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>'}),
  // Hakan Öğretmen (6. sınıflar müdür yardımcısı): kısa kır saç, siyah takım elbise, beyaz gömlek, gri-mor kravat, yakasında rozet
  ogr_hakan: c2 => INSAN(c2, {cins: 'erkek', ten: 1, sac: '#7c7977', bicim: 0}, {kol: '#1e2027', alt: '#15171d',
    govde: KENDI_ESYA('yaka', '<path d="M86 137 L100 176 L114 137 Z" fill="#fff"/><path d="M96 142 h8 l-1.5 5 l3 17 l-5.5 8 l-5.5 -8 l3 -17z" fill="#6d6a86"/><path d="M86 137 L80 150 L88 153 L99 178 M114 137 L120 150 L112 153 L101 178" stroke="#0b0d12" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="120" cy="158" r="2.2" fill="#d4a017"/>'),
    bas: '<path d="M62 102 Q60 88 66 80 L72 84 Q67 92 68 100Z M138 102 Q140 88 134 80 L128 84 Q133 92 132 100Z" fill="#a8a4a0"/><path d="M76 92 Q84 87 92 91 M108 91 Q116 87 124 92" stroke="#4a4340" stroke-width="3" fill="none" stroke-linecap="round"/>'}),
  // Güvenlik görevlisi: koyu özel güvenlik üniforması, göğüste GÜVENLİK yazısı, omuz apoletleri
  ogr_guvenlik: c2 => INSAN(c2, {cins: 'erkek', ten: 2, sac: 0, bicim: 0}, {kol: '#111827', alt: '#0b1220',
    govde: '<path d="M88 137 L100 149 L112 137" stroke="#e5e7eb" stroke-width="2.5" fill="none"/><path d="M70 142 h12 M118 142 h12" stroke="#94a3b8" stroke-width="3"/>' +
      KENDI_ESYA('yaka', '<rect x="69" y="156" width="62" height="11" rx="2" fill="#0b1220"/><text x="100" y="164.5" font-size="8.5" font-weight="800" text-anchor="middle" fill="#f8fafc" font-family="Arial,sans-serif">GÜVENLİK</text>'),   // 3B'de göğüste levha
    bas: KENDI_ESYA('sapka', '<path d="M60 84 Q62 54 100 54 Q138 54 140 84 Z" fill="#1f2937"/><rect x="56" y="80" width="88" height="9" rx="4" fill="#030712"/><circle cx="100" cy="68" r="6" fill="#cbd5e1"/>')})
});
// Yılbaşı karakterleri: Kardan Adam (iki kar topu, kömür gözler, havuç burun, atkı), Ren Geyiği (boynuzlar, kırmızı parlak burun), Elf, Zencefilli Kurabiye
Object.assign(KARAKTER_CIZ, {
  kar_kardanadam: c2 => AYAK(c2) + `<path d="M62 150 L28 124 M38 132 L30 120 M138 150 L172 124 M162 132 L170 120" stroke="#6b4226" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="158" r="40" fill="url(#gk)"/><ellipse cx="100" cy="176" rx="28" ry="14" fill="${c2}" opacity=".3"/><circle cx="100" cy="100" r="38" fill="url(#gk)"/>
    <ellipse cx="84" cy="80" rx="10" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 84 80)"/>
    <circle cx="100" cy="152" r="4" fill="#1f2937"/><circle cx="100" cy="166" r="4" fill="#1f2937"/><circle cx="100" cy="180" r="4" fill="#1f2937"/>
    <circle cx="86" cy="98" r="5.5" fill="#1f2937"/><circle cx="114" cy="98" r="5.5" fill="#1f2937"/><circle cx="88" cy="96" r="1.8" fill="#fff"/><circle cx="116" cy="96" r="1.8" fill="#fff"/>
    <path d="M98 106 L130 112 L98 116Z" fill="#f97316"/><path d="M104 108 L108 110 M112 110 L116 111" stroke="#c2410c" stroke-width="1.5"/>
    ${[[84, 122], [92, 126], [100, 127], [108, 126], [116, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#1f2937"/>`).join('')}
    <!--yaka--><path d="M66 132 Q100 146 134 132 L134 142 Q100 156 66 142Z" fill="#dc2626"/><rect x="112" y="138" width="13" height="30" rx="4" fill="#dc2626"/><path d="M112 150 h13 M112 160 h13" stroke="#fff" stroke-width="2.5"/><!--/yaka-->` + YANAK,
  kar_rengeyik: c2 => AYAK(c2) + `<ellipse cx="50" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(25 50 146)"/><ellipse cx="150" cy="146" rx="11" ry="18" fill="${c2}" transform="rotate(-25 150 146)"/>
    <path d="M76 66 Q66 42 56 26 M64 46 Q52 44 46 34 M70 56 Q78 40 82 32 M124 66 Q134 42 144 26 M136 46 Q148 44 154 34 M130 56 Q122 40 118 32" stroke="#a16207" stroke-width="7" stroke-linecap="round" fill="none"/>
    <ellipse cx="52" cy="86" rx="17" ry="8" fill="${c2}" transform="rotate(-25 52 86)"/><ellipse cx="148" cy="86" rx="17" ry="8" fill="${c2}" transform="rotate(25 148 86)"/>
    <rect x="52" y="62" width="96" height="126" rx="48" fill="url(#gk)"/><ellipse cx="100" cy="160" rx="28" ry="22" fill="#fde7c8" opacity=".75"/>` + GOZ(82, 118, 104, 11) +
    `<ellipse cx="100" cy="130" rx="22" ry="15" fill="#f5deb3"/><circle cx="100" cy="123" r="13" fill="#ef4444" opacity=".25"/><circle cx="100" cy="123" r="8.5" fill="#ef4444"/><circle cx="97" cy="120" r="2.8" fill="#fff" opacity=".75"/>
    <path d="M92 137 Q100 143 108 137" stroke="#1b2140" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M70 168 Q100 180 130 168" stroke="#dc2626" stroke-width="6" fill="none" stroke-linecap="round"/>${CINGIRAK(100, 178)}` + YANAK,
  // Yılbaşı Elfi: kendine benzetilir (ins_); sivri kulak, çıngıraklı yeşil külah, kırmızı yaka, kemer
  ins_elf: (c2, g) => INSAN(c2, g, {alt: '#dc2626',
    govde: '<path d="M70 140 L84 152 L92 140 Z M108 140 L116 152 L130 140 Z" fill="#dc2626"/><circle cx="100" cy="152" r="2.5" fill="#facc15"/><rect x="66" y="164" width="68" height="8" fill="#111827"/><rect x="93" y="162" width="14" height="12" rx="2" fill="none" stroke="#facc15" stroke-width="3"/>',
    bas: `<path d="M64 98 L42 82 L60 112 Z M136 98 L158 82 L140 112 Z" fill="${gorunumCoz(g).ten}"/>${KENDI_ESYA('sapka', `<path d="M62 82 Q70 34 112 20 Q140 10 156 18 Q134 30 138 82 Z" fill="#16a34a"/><path d="M60 80 Q100 62 140 80 L140 90 Q100 72 60 90 Z" fill="#dc2626"/><circle cx="157" cy="20" r="6" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>`)}`}),
  // Zencefilli Kurabiye: kurabiye adam; şekerli kenarlar, şeker düğmeler
  kar_kurabiye: c2 => `<ellipse cx="100" cy="206" rx="46" ry="6" fill="#000" opacity=".15"/>
    <path d="M72 170 L64 198 Q62 206 72 206 L84 206 Q92 206 94 198 L100 182 L106 198 Q108 206 116 206 L128 206 Q138 206 136 198 L128 170Z M70 142 L36 156 Q26 160 30 170 Q34 178 44 174 L74 162Z M130 142 L164 156 Q174 160 170 170 Q166 178 156 174 L126 162Z" fill="url(#gk)"/>
    <rect x="66" y="128" width="68" height="52" rx="24" fill="url(#gk)"/><circle cx="100" cy="100" r="38" fill="url(#gk)"/>
    <path d="M40 158 l4 4 l-4 4 l4 4 l-4 4 M160 158 l-4 4 l4 4 l-4 4 l4 4 M68 196 l5 -3 l5 3 l5 -3 l5 3 M112 196 l5 -3 l5 3 l5 -3 l5 3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="100" cy="100" r="33" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5" opacity=".85"/>
    <circle cx="100" cy="148" r="5.5" fill="#ef4444"/><circle cx="100" cy="164" r="5.5" fill="#22c55e"/>` + GOZ(84, 116, 98, 8) +
    `<path d="M86 118 Q100 130 114 118" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="74" cy="112" r="5" fill="#ff6b9a" opacity=".5"/><circle cx="126" cy="112" r="5" fill="#ff6b9a" opacity=".5"/>`,
});
function govde(kar, renk, gor){
  const k = ESYA[kar] && KARAKTER_CIZ[kar] ? ESYA[kar] : ESYA.kar_damla;
  const r = renk && renk !== 'renk_mavi' && ESYA[renk] ? ESYA[renk] : k;   // "Kendi Rengi" seçiliyse karakterin kendi rengi
  return `<defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.c}"/><stop offset="1" stop-color="${r.c2}"/></linearGradient></defs>` + KARAKTER_CIZ[k.id](r.c2, gor || k.gor);   // kendine benzetmediyse karakterin kendi görünümü
}
let svgNo = 0;
// Her çizime ayrı id: gizli ekrandaki bir SVG'nin gradyanı başka SVG'de görünmez olmasın.
function avatar(giy){
  const n = ++svgNo;
  return avatarHam(giy).replace(/id="([^"]+)"/g, `id="$1_${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${n})`);
}
// Gözleri başka yerde olan karakterlerde gözlük katmanı oraya taşınır (gözlükler 82/118, y=108 göze göre çizili).
const GOZLUK_YERI = {kar_kurbaga: 'translate(100 84) scale(1.33) translate(-100 -108)'};
function avatarHam(giy){
  const g = Object.assign({}, VARSAYILAN, giy), L = k => g[k] && ESYA[g[k]] && (k !== 'evcil' || evcilVar(g[k])) ? ESYA[g[k]].svg : '';
  const kendi = ['el', 'sapka', 'yaka'].filter(k => L(k)).reduce((s, k) => s.replace(new RegExp(`<!--${k}-->[\\s\\S]*?<!--/${k}-->`, 'g'), ''), govde(g.karakter, g.renk, g.gorunum));
  const gy = GOZLUK_YERI[g.karakter], goz = gy && L('gozluk') ? `<g transform="${gy}">${L('gozluk')}</g>` : L('gozluk');
  return `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="kirp"><rect width="200" height="220" rx="30"/></clipPath></defs>
    <g clip-path="url(#kirp)">${L('arka')}</g>${L('pelerin')}${kendi}${L('yaka')}${goz}${L('sapka')}${L('el')}${L('evcil')}</svg>`;
}

// Ampullerle yazı (bahçedeki KANTİN tabelası; kış ve kış öncesi bahçe ortak kullanır): 5x7 nokta harfler, her nokta ışıklı bir ampul.
// (cx, cy) ortasına, w x h kutusuna sığar; harfler sırayla hafifçe söner (yanıp sönen ampul dizisi gibi).
const AMPUL_HARF = {K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  'İ': ['010', '000', '111', '010', '010', '010', '111']};
function ampulYazi(metin, cx, cy, w, h){
  const harfler = [...metin].map(c => AMPUL_HARF[c]), sutun = harfler.reduce((t, g) => t + g[0].length, 0) + harfler.length - 1;
  const p = Math.min(w / sutun, h / 7);
  let x = cx - sutun * p / 2 + p / 2;
  const y0 = cy - 3 * p;
  return `<style>.bh-harf{animation:bhHarf 2.4s ease-in-out infinite}@keyframes bhHarf{50%{opacity:.55}}@media (prefers-reduced-motion:reduce){.bh-harf{animation:none}}</style>` +
    harfler.map((g, i) => { let s = '';
      g.forEach((satir, r) => [...satir].forEach((b, c) => { if (b === '1') s += `<circle cx="${(x + c * p).toFixed(1)}" cy="${(y0 + r * p).toFixed(1)}" r="${(p * .5).toFixed(2)}" fill="#fbbf24" opacity=".45"/><circle cx="${(x + c * p).toFixed(1)}" cy="${(y0 + r * p).toFixed(1)}" r="${(p * .32).toFixed(2)}" fill="#fef3c7"/>`; }));
      x += (g[0].length + 1) * p;
      return `<g class="bh-harf" style="animation-delay:${(i * .3).toFixed(1)}s">${s}</g>`; }).join('');
}
