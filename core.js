/* =========================================================
   메리 스마일 (Merry Smile) — 공통 코드
   참여 페이지(index.html)와 큰 화면(screen.html)이 함께 씀
   - Firebase 실시간 데이터베이스로 폰과 큰 화면 연결
   - 모든 그림(모양·스티커)은 이 파일 안의 SVG로 직접 그림
   - ?local=1 : Firebase 없이 같은 브라우저 안에서만 연결 (연습용)
   - ?room=이름 : 행사마다 방을 나눔
   ========================================================= */
export const APP = { ko: '메리 스마일', en: 'Merry Smile', credit: '© FlowDX · ai@flowdx.kr' };

// ▼ Firebase 설정 (face-tree 프로젝트) — 비어 있으면 자동으로 연습 모드
export const FB = {
  apiKey: "AIzaSyBgctclLch_KomPSZAO_O5uV3lwhRqE5uM",
  authDomain: "face-tree.firebaseapp.com",
  databaseURL: "https://face-tree-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "face-tree",
  storageBucket: "face-tree.firebasestorage.app",
  messagingSenderId: "595846227889",
  appId: "1:595846227889:web:d1d0de3e0dbff731dd3f90",
};

const qs = new URLSearchParams(location.search);
export const ROOM = ((qs.get('room') || 'main').replace(/[^a-z0-9_-]/gi, '').slice(0, 24)) || 'main';
export const LOCAL = qs.get('local') === '1' || !FB.apiKey;
// 얼굴 트리 앱과 같은 데이터베이스를 쓰지만 merrysmile/ 아래에 따로 저장돼요
export const ROOT = 'merrysmile/' + ROOM;
export const PASSWORD = '1111';

export function deviceId() {
  let id = localStorage.getItem('merry-dev');
  if (!id) { id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('merry-dev', id); }
  return id;
}

/* ---------- 오늘의 기분 (긍정만) ---------- */
export const MOODS = [
  { id: 'happy', e: '😊', ko: '행복해요', en: 'Happy', c: '#F3C969' },
  { id: 'excited', e: '🤩', ko: '설레요', en: 'Excited', c: '#F29E7C' },
  { id: 'thanks', e: '🙏', ko: '감사해요', en: 'Grateful', c: '#B8D8A8' },
  { id: 'fun', e: '🥳', ko: '신나요', en: 'Joyful', c: '#E9A0C4' },
  { id: 'warm', e: '☕', ko: '따뜻해요', en: 'Cozy', c: '#E3B58A' },
  { id: 'love', e: '🥰', ko: '사랑해요', en: 'Loved', c: '#F08CA0' },
  { id: 'proud', e: '✨', ko: '뿌듯해요', en: 'Proud', c: '#C9B6F2' },
  { id: 'calm', e: '😌', ko: '편안해요', en: 'Peaceful', c: '#9FC9E8' },
];
export const moodOf = (id) => MOODS.find((m) => m.id === id) || MOODS[0];

/* ---------- 색 도우미 ---------- */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const INK = '#2B2220';
const O = (c) => c;   // 테두리 없이 납작하게
const sw = 'stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const shine = () => '';
const _shineOld = (x, y, rx, ry, rot = -25, op = .2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`;

/* ---------- 고를 수 있는 색 ---------- */
export const SKIN = ['#FFE3CC', '#F6C7A1', '#E3A57B', '#C28461', '#8E5B40', '#FFF4EA'];
export const RED = ['#C0394B', '#2F6B55', '#D9B26F', '#3B5BA9', '#E9A0B5', '#F2EEE6'];
export const HAIR = ['#2B2220', '#5A3825', '#8B5A2B', '#D8A657', '#C0432F', '#E58FB0', '#8FB8DE', '#EDE7DC'];
export const PROP = ['#C0394B', '#2F6B55', '#3B5BA9', '#D9B26F', '#E9A0B5', '#F2EEE6', '#7A4E3A', '#8FB8DE'];
export const PEN = ['#FFFFFF', '#2B2220', '#E8505B', '#F59A44', '#F3D27A', '#4FB286', '#8FC4EE', '#2C3E73', '#A98BE0', '#F49AC1', '#8B5A2B', '#9AA3AE'];

/* =========================================================
   1) 꾸밀 모양 (400×400 칸 위에 그림)
   anchor: 얼굴 스티커가 처음 놓일 자리와 크기(r=130이 기본)
   ========================================================= */

// 그림체: 테두리 없는 납작한 한 가지 색 + 진한 톤(디테일) + 크림색 포인트, 모서리는 둥글게
export const PAL = ['#D8344B', '#F0C24F', '#9FD0B0', '#B8457A', '#7DB9D6', '#E9A27C', '#A99BD3', '#F2E6D0'];
const CREAM = '#FFF1D6', BROWN = '#9A6A48', COOKIE = '#C98950';
const dk = (h) => { const n = parseInt(h.slice(1), 16), k = .86, f = (v) => Math.round(v * k + 20 * (1 - k)).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); };
const F = (d, c, r = 16) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${r}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
const starPath = (cx, cy, R, r, n = 5) => {
  let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
  return d + 'Z';
};
const HEART = 'M200 345 C 55 255 62 108 138 102 C 174 99 194 122 200 142 C 206 122 226 99 262 102 C 338 108 345 255 200 345 Z';
const scaleAt = (s, x = 200, y = 220) => `transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})"`;

export const BASES = [
  { id: 'face', ko: '내 얼굴', en: 'Face', colors: [...SKIN.slice(0, 5), ...PAL], anchor: { x: 200, y: 215, r: 128 },
    svg: (c) => F(circ(72, 228, 28) + circ(328, 228, 28), c) + F(ell(200, 215, 126, 140), c) },
  { id: 'stocking', ko: '양말', en: 'Stocking', colors: PAL, anchor: { x: 202, y: 215, r: 62 },
    svg: (c) => F('M140 112 H262 V272 C262 342 214 374 160 374 H140 C100 374 72 346 76 312 C80 284 110 272 124 260 C134 250 140 238 140 222 Z', c) +
      F('M120 92 a32 32 0 0 1 32 -32 H250 a32 32 0 0 1 0 64 H152 a32 32 0 0 1 -32 -32 Z', dk(c), 10) },
  { id: 'cane', ko: '지팡이 사탕', en: 'Candy cane', colors: PAL, anchor: { x: 150, y: 285, r: 40 },
    svg: (c) => { let st = ''; [210, 262, 314].forEach((y) => { st += `M128 ${y + 16} L172 ${y - 16} `; });
      [-2.55, -1.57, -0.6].forEach((a) => { const p = (t, r) => (212 + r * Math.cos(t)).toFixed(1) + ' ' + (160 + r * Math.sin(t)).toFixed(1); st += `M${p(a - .16, 40)} L${p(a + .16, 84)} `; });
      return L('M150 360 V160 A62 62 0 0 1 274 160 V188', c, 72) + L(st, dk(c), 16); } },
  { id: 'tree', ko: '트리', en: 'Tree', colors: PAL, anchor: { x: 200, y: 245, r: 78 },
    svg: (c) => F('M176 320 H224 V372 H176 Z', dk(c), 10) + F('M200 68 L262 158 H236 L292 246 H258 L318 334 H82 L142 246 H108 L164 158 H138 Z', c, 30) + F(starPath(200, 58, 36, 18), dk(c), 10) },
  { id: 'ornament', ko: '오너먼트', en: 'Ornament', colors: PAL, anchor: { x: 200, y: 245, r: 118 },
    svg: (c) => F(circ(200, 245, 138), c) + F('M170 92 H230 V130 H170 Z', dk(c), 16) + L(circ(200, 72, 16), dk(c), 9) },
  { id: 'snowman', ko: '눈사람', en: 'Snowman', colors: PAL, anchor: { x: 200, y: 145, r: 80 },
    svg: (c) => F(ell(200, 298, 110, 104), c) + F(circ(200, 145, 82), c) + F('M126 214 H274 V240 H126 Z M236 240 L254 294 L224 300 L214 244 Z', dk(c), 16) },
  { id: 'mug', ko: '코코아 컵', en: 'Cocoa', colors: PAL, anchor: { x: 190, y: 278, r: 82 },
    svg: (c) => L('M288 200 C362 194 362 322 288 316', c, 28) + F('M88 168 H290 V320 C290 360 256 382 220 382 H158 C120 382 88 358 88 320 Z', c) +
      F(circ(126, 162, 36) + circ(188, 146, 44) + circ(252, 160, 36), dk(c), 8) + L('M156 92 c-14 -14 14 -26 0 -44 M214 84 c-14 -14 14 -26 0 -44', dk(c), 9) },
  { id: 'star', ko: '별', en: 'Star', colors: PAL, anchor: { x: 200, y: 228, r: 84 },
    svg: (c) => F(starPath(200, 222, 168, 92), c, 40) },
  { id: 'bell', ko: '종', en: 'Bell', colors: PAL, anchor: { x: 200, y: 238, r: 92 },
    svg: (c) => F(circ(200, 368, 24), dk(c), 8) + F('M200 92 C130 92 112 162 112 226 C112 282 88 314 66 338 Q58 356 84 356 H316 Q342 356 334 338 C312 314 288 282 288 226 C288 162 270 92 200 92 Z', c) +
      F('M200 86 C168 44 124 54 134 86 C142 108 182 100 200 86 C218 100 258 108 266 86 C276 54 232 44 200 86 Z', dk(c), 10) },
  { id: 'mitten', ko: '장갑', en: 'Mitten', colors: PAL, anchor: { x: 212, y: 200, r: 80 },
    svg: (c) => F('M128 338 V226 C96 230 64 212 64 180 C64 148 100 138 128 164 V138 C128 80 168 54 210 54 C262 54 296 90 296 148 V338 Z', c) +
      F('M118 332 H298 a30 30 0 0 1 0 60 H118 a30 30 0 0 1 0 -60 Z', dk(c), 10) },
  { id: 'gift', ko: '선물', en: 'Gift', colors: PAL, anchor: { x: 200, y: 285, r: 74 },
    svg: (c) => F('M74 196 H326 V358 a14 14 0 0 1 -14 14 H88 a14 14 0 0 1 -14 -14 Z', c) + F('M58 140 H342 V196 H58 Z', c, 22) +
      F('M184 140 H216 V372 H184 Z', dk(c), 4) + F('M200 134 C166 78 112 86 122 118 C130 146 176 142 200 134 C224 142 270 146 278 118 C288 86 234 78 200 134 Z', dk(c), 10) },
  { id: 'ginger', ko: '진저브레드 쿠키', en: 'Gingerbread', colors: [COOKIE, ...PAL], anchor: { x: 200, y: 112, r: 72 },
    svg: (c) => L('M84 222 H316', c, 70) + L('M200 190 V300', c, 104) + L('M184 300 L140 372 M216 300 L260 372', c, 70) + F(circ(200, 112, 72), c) },
  { id: 'cookie', ko: '동그란 쿠키', en: 'Round cookie', colors: [COOKIE, ...PAL], anchor: { x: 200, y: 212, r: 110 },
    svg: (c) => { let sp = ''; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + .3, r = 70 + (i % 3) * 18; sp += `M${(200 + Math.cos(a) * r).toFixed(1)} ${(212 + Math.sin(a) * r).toFixed(1)} l${(Math.cos(a * 3) * 12).toFixed(1)} ${(Math.sin(a * 3) * 12).toFixed(1)} `; }
      return F(circ(200, 212, 150), c); } },
  { id: 'heart', ko: '하트 쿠키', en: 'Heart cookie', colors: [COOKIE, ...PAL], anchor: { x: 200, y: 205, r: 92 },
    svg: (c) => F(HEART, c, 16).replace('/>', ` ${scaleAt(1.08)}/>`) },
  { id: 'hat', ko: '산타 모자', en: 'Santa hat', colors: PAL, anchor: { x: 186, y: 230, r: 66 },
    svg: (c) => F('M86 328 C94 198 152 108 238 92 C294 82 328 120 320 172 C284 150 270 176 278 230 C286 280 288 310 288 328 Z', c) +
      F('M86 310 H286 a34 34 0 0 1 0 68 H86 a34 34 0 0 1 0 -68 Z', dk(c), 10) + F(circ(326, 182, 34), dk(c), 4) },
  { id: 'deer', ko: '루돌프', en: 'Reindeer', colors: [BROWN, ...PAL], anchor: { x: 200, y: 232, r: 100 },
    svg: (c) => L('M150 140 C128 108 120 72 132 30 M132 92 L92 66 M134 58 L166 36 M250 140 C272 108 280 72 268 30 M268 92 L308 66 M266 58 L234 36', dk(c), 20) +
      F(ell(76, 196, 38, 24) + ell(324, 196, 38, 24), c) + F(ell(200, 250, 116, 112), c) + F(ell(200, 302, 26, 22), dk(c), 4) },
  { id: 'flake', ko: '눈송이', en: 'Snowflake', colors: PAL, anchor: { x: 200, y: 210, r: 50 },
    svg: (c) => { let d = '', b = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2, x = (r) => (200 + Math.cos(a) * r).toFixed(1), y = (r) => (210 + Math.sin(a) * r).toFixed(1);
        d += `M200 210 L${x(165)} ${y(165)} `;
        for (const s of [-1, 1]) { const a2 = a + s * .75; b += `M${x(105)} ${y(105)} l${(Math.cos(a2) * 52).toFixed(1)} ${(Math.sin(a2) * 52).toFixed(1)} `; } }
      return L(d, c, 36) + L(b, c, 26) + F(circ(200, 210, 46), c); } },
  { id: 'wreath', ko: '리스', en: 'Wreath', colors: PAL, anchor: { x: 200, y: 200, r: 55 },
    svg: (c) => L(circ(200, 205, 118), c, 74) + F('M200 330 C160 290 112 304 124 336 C134 360 176 350 200 330 C224 350 266 360 276 336 C288 304 240 290 200 330 Z', dk(c), 12) + L('M190 338 L166 384 M210 338 L234 384', dk(c), 18) },
  { id: 'beanie', ko: '털모자', en: 'Beanie', colors: PAL, anchor: { x: 200, y: 205, r: 72 },
    svg: (c) => F(circ(200, 88, 40), dk(c), 4) + F('M88 292 C88 166 136 116 200 116 C264 116 312 166 312 292 Z', c) + F('M74 270 H326 a38 38 0 0 1 0 76 H74 a38 38 0 0 1 0 -76 Z', dk(c), 10) },
  { id: 'house', ko: '과자집', en: 'Cookie house', colors: [COOKIE, BROWN, ...PAL], anchor: { x: 200, y: 268, r: 62 },
    svg: (c) => F('M250 92 H286 V170 H250 Z', dk(c), 8) + F('M98 196 H302 V364 H98 Z', c, 14) + F('M66 214 L200 82 L334 214 Z', dk(c), 32) },
  { id: 'penguin', ko: '펭귄', en: 'Penguin', colors: ['#4A5A78', ...PAL], anchor: { x: 200, y: 170, r: 78 },
    svg: (c) => F(ell(166, 370, 34, 16) + ell(234, 370, 34, 16), dk(c), 6) + F(ell(80, 250, 26, 70), c).replace('/>', ' transform="rotate(18 80 250)"/>') + F(ell(320, 250, 26, 70), c).replace('/>', ' transform="rotate(-18 320 250)"/>') +
      F(ell(200, 225, 122, 148), c) + F(ell(200, 245, 86, 112), shade(c, .12), 4) },
  { id: 'bear', ko: '북극곰', en: 'Polar bear', colors: ['#F2E6D0', ...PAL], anchor: { x: 200, y: 215, r: 118 },
    svg: (c) => F(circ(102, 108, 42) + circ(298, 108, 42), c) + F(circ(102, 108, 20) + circ(298, 108, 20), dk(c), 4) + F(ell(200, 218, 140, 132), c) + F(ell(200, 266, 22, 16), dk(c), 6) },
  { id: 'candy', ko: '사탕', en: 'Candy', colors: PAL, anchor: { x: 200, y: 210, r: 72 },
    svg: (c) => F('M112 210 L36 146 L48 274 Z M288 210 L364 146 L352 274 Z', dk(c), 18) + F(circ(200, 210, 98), c) },
  { id: 'candle', ko: '촛불', en: 'Candle', colors: PAL, anchor: { x: 200, y: 268, r: 56 },
    svg: (c) => F(ell(200, 366, 100, 20), dk(c), 6) + F('M144 178 H256 V362 H144 Z', c, 18) + L('M200 170 V146', dk(c), 8) + F('M200 62 C232 102 238 136 200 146 C162 136 168 102 200 62 Z', dk(c), 6) },

];

// 모양마다 기본 색이 달라 보이도록 색 순서를 돌려 줌
const FIRST = { flake: 4, wreath: 2, beanie: 3, house: 0, candy: 3, candle: 0, stocking: 0, cane: 0, tree: 2, ornament: 4, snowman: 4, mug: 1, star: 1, bell: 1, mitten: 3, gift: 2, cookie: 3, heart: 0, hat: 0 };
BASES.forEach((b) => { if (b.colors === PAL) { const k = FIRST[b.id] || 0; b.colors = [...PAL.slice(k), ...PAL.slice(0, k)]; } });
export const baseOf = (id) => BASES.find((b) => b.id === id) || BASES[0];

/* =========================================================
   2) 스티커 (얼굴 스티커는 얼굴 가운데(0,0), 얼굴 반지름 130 기준)
   pal: 색을 바꿀 수 있으면 색 목록
   ========================================================= */
const hairS = (c) => `fill="${c}" stroke="${O(c)}" ${sw}`;
function curlyHair(c) {
  const pts = []; for (let a = 192; a <= 348; a += 13) { const t = a * Math.PI / 180; pts.push([Math.cos(t) * 128, Math.sin(t) * 128 - 6]); }
  pts.push([-134, 20], [134, 20], [-140, 55], [140, 55]);
  const big = pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="34" fill="${c}" stroke="${O(c)}" stroke-width="5"/>`).join('');
  const fill = pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="31.5" fill="${c}"/>`).join('');
  return big + fill;
}
const capShort = 'M-136 -5 Q-150 -158 0 -156 Q150 -158 136 -5 Q128 -60 95 -88 Q40 -65 10 -95 Q-30 -62 -90 -88 Q-128 -60 -136 -5 Z';
const heartAt = (x, y, s, fill, stroke = '') => `<path d="M0 12 C -22 -2 -20 -20 -9 -20 C -3 -20 0 -15 0 -12 C 0 -15 3 -20 9 -20 C 20 -20 22 -2 0 12 Z" transform="translate(${x} ${y}) scale(${s})" fill="${fill}" ${stroke}/>`;
const eyePair = (f) => f(-45) + f(45);

export const CATS = [
  { id: 'hair', ko: '머리', en: 'Hair' },
  { id: 'eyes', ko: '눈', en: 'Eyes' },
  { id: 'mouth', ko: '입', en: 'Mouth' },
  { id: 'cheek', ko: '볼·코·안경', en: 'Details' },
  { id: 'hat', ko: '모자·소품', en: 'Hats' },
  { id: 'winter', ko: '겨울 스티커', en: 'Stickers' },
];

export const PARTS = [
  // ── 머리
  { id: 'h-short', cat: 'hair', pal: HAIR, svg: (c) => `<path d="${capShort}" ${hairS(c)}/>` },
  { id: 'h-bangs', cat: 'hair', pal: HAIR, svg: (c) => `<path d="M-138 12 Q-152 -160 0 -158 Q152 -160 138 12 L126 12 Q130 -48 116 -60 L-116 -60 Q-130 -48 -126 12 Z" ${hairS(c)}/>` },
  { id: 'h-bob', cat: 'hair', pal: HAIR, svg: (c) => `<path d="M-152 70 Q-170 -165 0 -162 Q170 -165 152 70 Q140 78 126 70 Q140 -30 105 -78 Q40 -40 -20 -88 Q-60 -55 -110 -70 Q-140 -20 -126 70 Q-140 78 -152 70 Z" ${hairS(c)}/>` },
  { id: 'h-long', cat: 'hair', pal: HAIR, svg: (c) => `<path d="M-150 180 Q-180 -165 0 -163 Q180 -165 150 180 Q138 192 124 180 Q142 40 120 -60 Q60 -40 20 -95 Q-30 -45 -110 -70 Q-142 40 -124 180 Q-138 192 -150 180 Z" ${hairS(c)}/>` },
  { id: 'h-curly', cat: 'hair', pal: HAIR, svg: curlyHair },
  { id: 'h-buns', cat: 'hair', pal: HAIR, svg: (c) => `<circle cx="-108" cy="-122" r="46" ${hairS(c)}/><circle cx="108" cy="-122" r="46" ${hairS(c)}/><path d="${capShort}" ${hairS(c)}/>` },
  { id: 'h-pony', cat: 'hair', pal: HAIR, svg: (c) => `<path d="M96 -118 Q206 -128 194 18 Q188 84 148 116 Q172 30 136 -40 Z" ${hairS(c)}/><path d="${capShort}" ${hairS(c)}/><circle cx="124" cy="-104" r="14" fill="#E8505B" stroke="#9E2732" stroke-width="4"/>` },
  { id: 'h-spiky', cat: 'hair', pal: HAIR, svg: (c) => `<path d="M-138 0 L-150 -90 L-110 -95 L-115 -150 L-65 -125 L-40 -178 L0 -135 L40 -178 L65 -125 L115 -150 L110 -95 L150 -90 L138 0 Q120 -75 0 -85 Q-120 -75 -138 0 Z" ${hairS(c)}/>` },
  // ── 눈
  { id: 'e-dot', cat: 'eyes', svg: () => eyePair((x) => `<circle cx="${x}" cy="-15" r="13" fill="${INK}"/><circle cx="${x + 4}" cy="-19" r="4" fill="#fff"/>`) },
  { id: 'e-big', cat: 'eyes', svg: () => eyePair((x) => `<circle cx="${x}" cy="-15" r="23" fill="${INK}"/><circle cx="${x - 7}" cy="-23" r="8" fill="#fff"/><circle cx="${x + 8}" cy="-7" r="4" fill="#fff"/>`) },
  { id: 'e-happy', cat: 'eyes', svg: () => eyePair((x) => `<path d="M${x - 20} -8 Q${x} -36 ${x + 20} -8" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`) },
  { id: 'e-wink', cat: 'eyes', svg: () => `<circle cx="-45" cy="-15" r="14" fill="${INK}"/><circle cx="-41" cy="-19" r="4" fill="#fff"/><path d="M27 -22 L60 -14 L27 -4" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` },
  { id: 'e-sleepy', cat: 'eyes', svg: () => eyePair((x) => `<path d="M${x - 22} -18 Q${x} 2 ${x + 22} -18" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x - 14} -6 l-6 9 M${x} -2 l0 10 M${x + 14} -6 l6 9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`) },
  { id: 'e-star', cat: 'eyes', svg: () => eyePair((x) => `<path d="${starPath(x, -15, 25, 11)}" fill="#EBC66E" stroke="#9C7636" stroke-width="4" stroke-linejoin="round"/>`) },
  { id: 'e-heart', cat: 'eyes', svg: () => eyePair((x) => heartAt(x, -12, 1.3, '#E8505B', 'stroke="#9E2732" stroke-width="3"')) },
  // ── 입
  { id: 'm-smile', cat: 'mouth', svg: () => `<path d="M-38 45 Q0 82 38 45" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` },
  { id: 'm-open', cat: 'mouth', svg: () => `<path d="M-46 40 Q0 44 46 40 Q42 100 0 100 Q-42 100 -46 40 Z" fill="#5A2A2A" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="84" rx="22" ry="11" fill="#F07A8A"/>` },
  { id: 'm-cat', cat: 'mouth', svg: () => `<path d="M-36 48 Q-18 70 0 52 Q18 70 36 48" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` },
  { id: 'm-tongue', cat: 'mouth', svg: () => `<path d="M-16 60 Q-16 94 0 94 Q16 94 16 60 Z" fill="#F07A8A" stroke="#B24A5A" stroke-width="4"/><path d="M-38 48 Q0 78 38 48" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` },
  { id: 'm-o', cat: 'mouth', svg: () => `<ellipse cx="0" cy="60" rx="15" ry="19" fill="#5A2A2A" stroke="${INK}" stroke-width="5"/>` },
  { id: 'm-grin', cat: 'mouth', svg: () => `<path d="M-50 42 Q0 50 50 42 Q42 94 0 94 Q-42 94 -50 42 Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-46 62 Q0 70 46 62" fill="none" stroke="${INK}" stroke-width="4"/>` },
  { id: 'm-small', cat: 'mouth', svg: () => `<path d="M-16 52 Q0 64 16 52" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` },
  // ── 볼·코·안경
  { id: 'c-blush', cat: 'cheek', svg: () => `<ellipse cx="-80" cy="32" rx="25" ry="14" fill="#F48FA0" opacity=".6"/><ellipse cx="80" cy="32" rx="25" ry="14" fill="#F48FA0" opacity=".6"/>` },
  { id: 'c-freckle', cat: 'cheek', svg: () => [[-90, 22], [-74, 30], [-82, 40], [-62, 22], [90, 22], [74, 30], [82, 40], [62, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#A0644A"/>`).join('') },
  { id: 'c-rednose', cat: 'cheek', svg: () => `<circle cx="0" cy="18" r="23" fill="#D7263D" stroke="#8E1424" stroke-width="4"/><circle cx="-8" cy="10" r="7" fill="#fff" opacity=".7"/>` },
  { id: 'c-carrot', cat: 'cheek', svg: () => `<path d="M-8 6 L66 20 L-8 34 Z" fill="#F08A24" stroke="#B35A10" stroke-width="4" stroke-linejoin="round"/><path d="M14 14 l4 8 M32 18 l3 6" stroke="#B35A10" stroke-width="3" stroke-linecap="round"/>` },
  { id: 'c-nose', cat: 'cheek', svg: () => `<ellipse cx="0" cy="18" rx="11" ry="8" fill="#000" opacity=".18"/>` },
  { id: 'c-stache', cat: 'cheek', svg: () => `<path d="M0 36 Q-20 22 -42 30 Q-62 38 -70 26 Q-66 56 -36 54 Q-14 52 0 42 Q14 52 36 54 Q66 56 70 26 Q62 38 42 30 Q20 22 0 36 Z" fill="#5A3825" stroke="#3A2214" stroke-width="3"/>` },
  { id: 'c-glasses', cat: 'cheek', svg: () => `<g fill="rgba(255,255,255,.18)" stroke="${INK}" stroke-width="7"><circle cx="-46" cy="-15" r="32"/><circle cx="46" cy="-15" r="32"/></g><path d="M-14 -18 Q0 -26 14 -18 M-78 -20 L-112 -30 M78 -20 L112 -30" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` },
  { id: 'c-hglasses', cat: 'cheek', svg: () => heartAt(-46, -10, 2.4, 'rgba(232,80,91,.75)', 'stroke="#9E2732" stroke-width="2.4"') + heartAt(46, -10, 2.4, 'rgba(232,80,91,.75)', 'stroke="#9E2732" stroke-width="2.4"') + `<path d="M-10 -20 Q0 -26 10 -20" fill="none" stroke="#9E2732" stroke-width="5"/>` },
  // ── 모자·소품
  { id: 'p-santa', cat: 'hat', pal: PROP, svg: (c) => `<path d="M-122 -102 Q-100 -232 40 -236 Q132 -236 166 -150 Q122 -176 96 -164 Q106 -130 116 -102 Z" fill="${c}" stroke="${O(c)}" ${sw}/><rect x="-142" y="-124" width="284" height="50" rx="25" fill="#F7F3EC" stroke="#B9AFA2" ${sw}/><circle cx="168" cy="-150" r="27" fill="#F7F3EC" stroke="#B9AFA2" ${sw}/>` },
  { id: 'p-beanie', cat: 'hat', pal: PROP, svg: (c) => `<circle cx="0" cy="-222" r="30" fill="#F7F3EC" stroke="#B9AFA2" ${sw}/><path d="M-130 -95 Q-130 -212 0 -212 Q130 -212 130 -95 Z" fill="${c}" stroke="${O(c)}" ${sw}/><path d="M-60 -200 L-66 -110 M0 -210 L0 -110 M60 -200 L66 -110" stroke="${O(c)}" stroke-width="4" opacity=".5"/><rect x="-142" y="-118" width="284" height="48" rx="18" fill="${shade(c, .25)}" stroke="${O(c)}" ${sw}/>` },
  { id: 'p-antler', cat: 'hat', svg: () => { const a = `<path d="M-60 -112 Q-82 -170 -112 -215 M-86 -166 Q-130 -170 -152 -196 M-102 -196 Q-92 -232 -70 -246" stroke="#7A5236" stroke-width="16" stroke-linecap="round" fill="none"/>`; return a + `<g transform="scale(-1 1)">${a}</g>`; } },
  { id: 'p-muffs', cat: 'hat', pal: PROP, svg: (c) => `<path d="M-138 -10 Q-150 -192 0 -192 Q150 -192 138 -10" fill="none" stroke="${O(c)}" stroke-width="20" stroke-linecap="round"/><path d="M-138 -10 Q-150 -192 0 -192 Q150 -192 138 -10" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/><circle cx="-140" cy="4" r="42" fill="${c}" stroke="${O(c)}" ${sw}/><circle cx="140" cy="4" r="42" fill="${c}" stroke="${O(c)}" ${sw}/>${shine(-150, -10, 14, 8, -30, .4)}${shine(130, -10, 14, 8, -30, .4)}` },
  { id: 'p-scarf', cat: 'hat', pal: PROP, svg: (c) => `<path d="M58 140 L98 138 L114 244 L72 250 Z" fill="${c}" stroke="${O(c)}" ${sw}/><path d="M-124 104 Q0 168 124 104 L132 142 Q0 210 -132 142 Z" fill="${c}" stroke="${O(c)}" ${sw}/><path d="M-80 140 L-84 172 M-30 152 L-32 186 M30 152 L32 186 M80 140 L84 172 M78 200 L106 196 M82 224 L110 220" stroke="#fff" stroke-width="6" opacity=".55" stroke-linecap="round"/>` },
  { id: 'p-crown', cat: 'hat', svg: () => `<path d="M-82 -118 L-94 -206 L-46 -160 L0 -222 L46 -160 L94 -206 L82 -118 Z" fill="#EBC66E" stroke="#9C7636" ${sw}/><circle cx="0" cy="-140" r="11" fill="#E8505B"/><circle cx="-46" cy="-136" r="8" fill="#4FB286"/><circle cx="46" cy="-136" r="8" fill="#8FC4EE"/>` },
  { id: 'p-bow', cat: 'hat', pal: PROP, svg: (c) => `<g transform="translate(86 -116) rotate(18)"><path d="M0 0 Q-60 -48 -64 0 Q-60 48 0 0 Z M0 0 Q60 -48 64 0 Q60 48 0 0 Z" fill="${c}" stroke="${O(c)}" ${sw}/><circle r="15" fill="${shade(c, -0.12)}" stroke="${O(c)}" stroke-width="5"/></g>` },
  { id: 'p-holly', cat: 'hat', svg: () => `<g transform="translate(-84 -112) rotate(-20)"><path d="M0 0 C -20 -14 -48 -10 -66 -22 C -56 -2 -64 14 -54 24 C -36 18 -18 16 0 0 Z" fill="#2F7A5B" stroke="#1E4D3A" stroke-width="4" stroke-linejoin="round"/><path d="M0 0 C 20 -14 48 -10 66 -22 C 56 -2 64 14 54 24 C 36 18 18 16 0 0 Z" fill="#3C8A6B" stroke="#1E4D3A" stroke-width="4" stroke-linejoin="round"/><circle cx="-10" cy="-8" r="12" fill="#D7263D"/><circle cx="10" cy="-10" r="12" fill="#E8505B"/><circle cx="0" cy="8" r="12" fill="#C0394B"/></g>` },
  // ── 겨울 스티커 (가운데 0,0, 크기 약 120)
  { id: 'w-flake', cat: 'winter', pal: ['#FFFFFF', '#BFE0F7', '#EBC66E'], free: 1, svg: (c) => { let s = ''; for (let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60})"><path d="M0 0 L0 -58 M0 -34 L-14 -48 M0 -34 L14 -48 M0 -16 L-10 -26 M0 -16 L10 -26" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/></g>`; return s; } },
  { id: 'w-cane', cat: 'winter', free: 1, svg: () => { const d = 'M18 60 L18 -26 Q18 -58 -10 -58 Q-38 -58 -38 -30'; return `<path d="${d}" fill="none" stroke="#9E2732" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#E8505B" stroke-width="18" stroke-dasharray="12 12" stroke-linecap="butt"/>`; } },
  { id: 'w-gift', cat: 'winter', pal: PROP, free: 1, svg: (c) => `<rect x="-52" y="-30" width="104" height="86" rx="8" fill="${c}" stroke="${O(c)}" ${sw}/><rect x="-60" y="-46" width="120" height="26" rx="6" fill="${shade(c, .15)}" stroke="${O(c)}" ${sw}/><rect x="-10" y="-46" width="20" height="102" fill="#EBC66E"/><path d="M0 -46 Q-40 -86 -34 -56 Q-30 -46 0 -46 Q30 -46 34 -56 Q40 -86 0 -46 Z" fill="#EBC66E" stroke="#9C7636" stroke-width="4"/>` },
  { id: 'w-bell', cat: 'winter', free: 1, svg: () => `<path d="M-50 36 Q-44 26 -40 0 Q-36 -50 0 -52 Q36 -50 40 0 Q44 26 50 36 Z" fill="#EBC66E" stroke="#9C7636" ${sw}/><circle cx="0" cy="44" r="12" fill="#C99A45" stroke="#9C7636" stroke-width="4"/><path d="M-12 -52 Q0 -70 12 -52" fill="none" stroke="#9C7636" stroke-width="6"/>${shine(-18, -14, 8, 18, 15, .4)}` },
  { id: 'w-heart', cat: 'winter', pal: ['#E8505B', '#F49AC1', '#EBC66E', '#FFFFFF'], free: 1, svg: (c) => heartAt(0, 6, 4, c, `stroke="${O(c)}" stroke-width="1.4"`) },
  { id: 'w-spark', cat: 'winter', pal: ['#EBC66E', '#FFFFFF', '#BFE0F7'], free: 1, svg: (c) => `<path d="M0 -56 Q8 -8 56 0 Q8 8 0 56 Q-8 8 -56 0 Q-8 -8 0 -56 Z" fill="${c}"/>` },
  { id: 'w-holly', cat: 'winter', free: 1, svg: () => `<path d="M0 0 C -20 -14 -48 -10 -66 -22 C -56 -2 -64 14 -54 24 C -36 18 -18 16 0 0 Z" fill="#2F7A5B" stroke="#1E4D3A" stroke-width="4" stroke-linejoin="round"/><path d="M0 0 C 20 -14 48 -10 66 -22 C 56 -2 64 14 54 24 C 36 18 18 16 0 0 Z" fill="#3C8A6B" stroke="#1E4D3A" stroke-width="4" stroke-linejoin="round"/><circle cx="-10" cy="-8" r="12" fill="#D7263D"/><circle cx="10" cy="-10" r="12" fill="#E8505B"/><circle cx="0" cy="8" r="12" fill="#C0394B"/>` },
  ...['ginger', 'cookie', 'heart', 'snowman', 'deer', 'tree', 'ornament', 'mitten', 'stocking', 'mug', 'star', 'bell', 'gift', 'cane', 'hat'].map((b) => ({
    id: 'w-' + b, cat: 'winter', free: 1, mini: 1,
    svg: () => { const B = baseOf(b); return `<g transform="scale(.32) translate(-200 -215)">${B.svg(B.colors[0])}</g>`; },
  })),
];
export const partOf = (id) => PARTS.find((p) => p.id === id);

/* =========================================================
   3) 데이터 → SVG
   d = { b: 모양, bc: 모양 색, p: [{k, x, y, s, r, c}], d: [{c, w, p:'점들'}] }
   ========================================================= */
const b36 = (n) => Math.max(0, Math.min(1295, Math.round(n))).toString(36).padStart(2, '0');
export function encPts(pts) { let s = ''; for (const [x, y] of pts) s += b36(x * 2 + 200) + b36(y * 2 + 200); return s; }
export function decPts(s) { const o = []; for (let i = 0; i + 3 < s.length; i += 4) o.push([(parseInt(s.substr(i, 2), 36) - 200) / 2, (parseInt(s.substr(i + 2, 2), 36) - 200) / 2]); return o; }
export const WIDTHS = [4, 9, 18, 30];
const HEX = /^#[0-9a-f]{6}$/i;
const safeC = (c, fb) => (typeof c === 'string' && HEX.test(c)) ? c : fb;

export function strokePath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M${pts[0][0]} ${pts[0][1]} l0.01 0`;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += ` Q${pts[i][0]} ${pts[i][1]} ${mx.toFixed(1)} ${my.toFixed(1)}`; }
  const l = pts[pts.length - 1]; return d + ` L${l[0]} ${l[1]}`;
}
export function partSVG(q, i) {
  const P = partOf(q.k); if (!P) return '';
  const c = P.pal ? safeC(q.c, P.pal[0]) : null;
  const t = `translate(${+q.x || 0} ${+q.y || 0}) rotate(${+q.r || 0}) scale(${+q.s || 1})`;
  return `<g class="part" data-i="${i}" transform="${t}"><g filter="url(#crayon)">${P.svg(c)}</g></g>`;
}
// 크레파스 느낌: 가장자리를 살짝 흔들고, 종이 결처럼 군데군데 비게 함
const CRAYON = `<defs><filter id="crayon" x="-15%" y="-15%" width="130%" height="130%">
<feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="4" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="1.2 0.35" numOctaves="2" seed="9" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.5 1.55" result="ga"/>
<feComposite in="d" in2="ga" operator="in"/></filter></defs>`;
export function bodySVG(d) {
  const B = baseOf(d.b), bc = safeC(d.bc, B.colors[0]);
  let s = CRAYON + `<g class="base">${B.svg(bc)}</g>`;
  (d.p || []).forEach((q, i) => { s += partSVG(q, i); });
  s += '<g class="ink" fill="none" stroke-linecap="round" stroke-linejoin="round">'; let si = 0;
  for (const k of d.d || []) { const pts = typeof k.p === 'string' ? decPts(k.p) : k.p; s += `<path data-s="${si++}" d="${strokePath(pts)}" stroke="${safeC(k.c, '#FFFFFF')}" stroke-width="${WIDTHS[k.w | 0] || 9}"/>`; }
  return s + '</g>';
}
export const fullSVG = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">${bodySVG(d)}</svg>`;

/* =========================================================
   4) 저장소 (Firebase 또는 연습 모드)
   그림 하나 = merrysmile/{방}/faces/{기기번호} = { s: JSON 문자열, at: 시간 }
   ========================================================= */
let api = null;
async function fb() {
  if (api) return api;
  if (LOCAL) {
    const ch = new BroadcastChannel('merry-' + ROOM), key = 'merry-store-' + ROOM, subs = { faces: [], settings: [] };
    const load = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
    const save = (o) => { localStorage.setItem(key, JSON.stringify(o)); ch.postMessage(1); emit(); };
    const emit = () => { const o = load(); subs.faces.forEach((f) => f(o.faces || {})); subs.settings.forEach((f) => f(o.settings || {})); };
    ch.onmessage = emit;
    api = {
      put: async (id, v) => { const o = load(); (o.faces = o.faces || {})[id] = v; save(o); },
      del: async (id) => { const o = load(); if (o.faces) delete o.faces[id]; save(o); },
      clear: async () => { const o = load(); o.faces = {}; save(o); },
      setSettings: async (v) => { const o = load(); o.settings = { ...(o.settings || {}), ...v }; save(o); },
      on: (what, f) => { subs[what].push(f); setTimeout(emit, 0); },
    };
    return api;
  }
  const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
  const D = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js');
  const db = D.getDatabase(initializeApp(FB));
  const r = (p) => D.ref(db, ROOT + p);
  api = {
    put: (id, v) => D.set(r('/faces/' + id), v),
    del: (id) => D.remove(r('/faces/' + id)),
    clear: () => D.remove(r('/faces')),
    setSettings: (v) => D.update(r('/settings'), v),
    on: (what, f) => D.onValue(r('/' + what), (snap) => f(snap.val() || {})),
  };
  return api;
}
export const store = {
  put: async (id, data) => (await fb()).put(id, { s: JSON.stringify(data), at: Date.now() }),
  del: async (id) => (await fb()).del(id),
  clear: async () => (await fb()).clear(),
  setSettings: async (v) => (await fb()).setSettings(v),
  onFaces: async (f) => (await fb()).on('faces', (raw) => {
    const list = [];
    for (const [id, v] of Object.entries(raw || {})) { try { const d = JSON.parse(v.s); d.id = id; d.at = v.at || 0; list.push(d); } catch {} }
    list.sort((a, b) => a.at - b.at); f(list);
  }),
  onSettings: async (f) => (await fb()).on('settings', f),
};
