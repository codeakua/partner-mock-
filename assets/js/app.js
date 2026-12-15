/* =========================================================
 * パートナー求職会員サイト モック — 共通スクリプト
 * ・ロール/言語のデモ状態（localStorage pt_*）
 * ・クローム生成（モック帯・タブバー・デモ⚙パネル）
 * ・i18n適用・状態チップ・期限チップなどのヘルパー
 * すべて file:// 直開きで動作する（fetch不使用）。
 * ======================================================= */

/* ---------- 定数・状態 ---------- */
const LS = {
  lang: 'pt_lang',
  role: 'pt_role',
  responses: 'pt_responses',
  read: 'pt_read',
  flags: 'pt_flags',
  guest: 'pt_guest'
};

/* app.js の src からサイトルートを導出（サブディレクトリ対応） */
const BASE = (function () {
  const s = document.querySelector('script[src*="assets/js/app.js"]');
  return s ? s.src.replace(/assets\/js\/app\.js.*$/, '') : './';
})();

const ROLES = {
  guest:           { emoji: '👋', home: '' },
  member_pre:      { emoji: '🧑', home: 'member/home.html', member: 'm01' },
  member_verified: { emoji: '🧑‍💼', home: 'member/home.html', member: 'm02' },
  admin:           { emoji: '🗂️', home: 'admin/index.html' },
  company:         { emoji: '🏢', home: 'guest/index.html' }
};

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

function getLang() {
  // 日本語のみのページ(管理画面等 lang:false)では、保存済みの言語設定に
  // かかわらず ja を返す(状態ラベル・日付・pick()が簡体字にならないように)
  if (PT.opts && PT.opts.lang === false) return 'ja';
  return lsGet(LS.lang) === 'zh' ? 'zh' : 'ja';
}
function getRole() { const r = lsGet(LS.role); return ROLES[r] ? r : 'guest'; }
function isMemberRole() { return getRole() === 'member_pre' || getRole() === 'member_verified'; }
function currentMember() {
  const r = ROLES[getRole()];
  return (r && r.member) ? MEMBERS.find(m => m.id === r.member) : null;
}

function setLang(lang) {
  lsSet(LS.lang, lang);
  const d = document.documentElement;
  const effective = (PT.opts && PT.opts.lang === false) ? 'ja' : lang;
  d.dataset.lang = effective; d.lang = effective === 'zh' ? 'zh-CN' : 'ja';
  applyI18n();
  renderChrome();
  if (window.onLangChange) window.onLangChange();
}

function setRole(role, navigate) {
  lsSet(LS.role, role);
  if (navigate) {
    location.href = BASE + (ROLES[role].home || 'index.html');
  }
}

function resetDemo() {
  [LS.role, LS.responses, LS.read, LS.flags, LS.guest].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
}

function getResponses() { try { return JSON.parse(lsGet(LS.responses) || '{}'); } catch (e) { return {}; } }
function setResponse(id, v) { const r = getResponses(); r[id] = v; lsSet(LS.responses, JSON.stringify(r)); }
function proposalStatus(p) { return getResponses()[p.id] || p.status; }

function getReadIds() { try { return JSON.parse(lsGet(LS.read) || '[]'); } catch (e) { return []; } }
function markRead(id) { const r = getReadIds(); if (!r.includes(id)) { r.push(id); lsSet(LS.read, JSON.stringify(r)); } }

/* ---------- i18n ---------- */
function t(key, vars) {
  const lang = getLang();
  let s = (I18N[lang] && I18N[lang][key]);
  if (s == null) s = I18N.ja[key];
  if (s == null) return key;
  if (vars) Object.keys(vars).forEach(k => { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
  return s;
}
function pick(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[getLang()] != null ? obj[getLang()] : (obj.ja != null ? obj.ja : '');
}
function applyI18n(root) {
  qsa('[data-i18n]', root).forEach(el => { el.textContent = t(el.dataset.i18n); });
  qsa('[data-i18n-ph]', root).forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  qsa('[data-i18n-alt]', root).forEach(el => { el.alt = t(el.dataset.i18nAlt); });
}

/* ---------- DOMヘルパー ---------- */
const qs = (sel, root) => (root || document).querySelector(sel);
const qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- アイコン（インラインSVG） ---------- */
const ICONS = {
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>',
  briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8z"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.7 9a.6.6 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .7-1c2-.6 4.7-1.5 6.8-2.8a1 1 0 0 1 1 0c2.1 1.3 4.8 2.2 6.8 2.8a1 1 0 0 1 .7 1z"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>'
};
function icon(name, cls) { return '<span class="icon ' + (cls || '') + '">' + (ICONS[name] || '') + '</span>'; }

/* ---------- 日付・期限（MOCK_TODAY 基準） ---------- */
const WEEKDAYS = { ja: ['日', '月', '火', '水', '木', '金', '土'], zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] };
function dateOf(iso) { return new Date(iso + 'T00:00:00'); }
function daysUntil(iso) { return Math.round((dateOf(iso) - dateOf(MOCK_TODAY)) / 86400000); }
function fmtDate(iso) {
  if (!iso) return '—';
  const d = dateOf(iso); const lang = getLang();
  const md = (d.getMonth() + 1) + '月' + d.getDate() + '日';
  return md + '(' + WEEKDAYS[lang][d.getDay()] + ')';
}
function deadlineChip(iso) {
  const n = daysUntil(iso);
  if (n < 0) return '<span class="deadline-chip is-over">' + icon('clock') + esc(t('prop.expired')) + '</span>';
  if (n === 0) return '<span class="deadline-chip is-warn">' + icon('clock') + esc(t('prop.leftToday')) + '</span>';
  const cls = n <= 2 ? 'is-warn' : 'is-ok';
  return '<span class="deadline-chip ' + cls + '">' + icon('clock') + esc(t('prop.left', { n: n })) + '</span>';
}

/* ---------- 状態チップ（STATE_DEFS 経由でのみ描画） ---------- */
function stateChip(axis, value) {
  const def = STATE_DEFS[axis]; if (!def) return '';
  const v = def.values[value]; if (!v) return '';
  return '<span class="status-chip st-' + v.tone + '">' + esc(pick(v)) + '</span>';
}
function axisChip(axis, value) {
  const def = STATE_DEFS[axis]; if (!def) return '';
  return '<span class="axis-chip"><span class="ax-label">' + esc(pick(def.label)) + '</span>' + stateChip(axis, value) + '</span>';
}
function fieldOf(id) { return FIELDS.find(f => f.id === id); }
function jobOf(id) { return JOBS.find(j => j.id === id); }
function memberOf(id) { return MEMBERS.find(m => m.id === id); }
function companyOf(id) { return COMPANIES.find(c => c.id === id); }

/* ---------- トースト ---------- */
let toastTimer = null;
function showToast(msg, iconName) {
  let el = qs('#pt-toast');
  if (!el) { el = document.createElement('div'); el.id = 'pt-toast'; document.body.appendChild(el); }
  el.innerHTML = (iconName ? icon(iconName) : '') + '<span>' + esc(msg) + '</span>';
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- オーバーレイ ---------- */
function openOverlay(inner, kind) {
  closeOverlay();
  const ov = document.createElement('div');
  ov.className = 'overlay ' + (kind || '');
  ov.innerHTML = '<div class="overlay-backdrop"></div>' + inner;
  document.body.appendChild(ov);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('open')));
  qs('.overlay-backdrop', ov).addEventListener('click', closeOverlay);
  return ov;
}
function closeOverlay() {
  const ov = qs('.overlay');
  if (!ov) return;
  ov.classList.remove('open');
  document.body.classList.remove('no-scroll');
  setTimeout(() => ov.remove(), 300);
}
function openDialog(html) { return openOverlay('<div class="dialog">' + html + '</div>'); }
function openSheet(html, title) {
  return openOverlay('<div class="sheet"><div class="sheet-handle"></div>' + (title ? '<div class="sheet-title">' + esc(title) + '</div>' : '') + html + '</div>');
}

/* ---------- クローム生成 ---------- */
function renderMockBanner() {
  qs('.banner-mock') && qs('.banner-mock').remove();
  // 管理画面は .admin-main の先頭が定位置(bodyへ入れるとレイアウトの外に出る)
  const shell = qs('.shell') || qs('.admin-main') || document.body;
  const b = document.createElement('div');
  b.className = 'banner-mock';
  b.innerHTML = '🧪 <span>' + esc(t('chrome.mock')) + '</span>';
  shell.insertBefore(b, shell.firstChild);
}

function renderTabbar(active) {
  qs('.tabbar') && qs('.tabbar').remove();
  const tabs = [
    { id: 'home', icon: 'home', label: t('tab.home'), href: 'member/home.html' },
    { id: 'proposals', icon: 'briefcase', label: t('tab.proposals'), href: 'member/proposals.html', dot: hasPendingProposal() },
    { id: 'selection', icon: 'clipboard', label: t('tab.selection'), href: 'member/selection.html' },
    { id: 'notices', icon: 'bell', label: t('tab.notices'), href: 'member/notices.html', dot: hasUnreadNotice() }
  ];
  const bar = document.createElement('nav');
  bar.className = 'tabbar';
  bar.innerHTML = tabs.map(tb =>
    '<a class="tab ' + (tb.id === active ? 'active' : '') + '" href="' + BASE + tb.href + '">' +
    (tb.dot ? '<span class="tab-dot"></span>' : '') + icon(tb.icon) + '<span>' + esc(tb.label) + '</span></a>'
  ).join('');
  document.body.appendChild(bar);
  (qs('.shell') || document.body).classList.add('has-tabbar');
}
function hasPendingProposal() {
  const m = currentMember(); if (!m) return false;
  return PROPOSALS.some(p => p.memberId === m.id && proposalStatus(p) === 'pending');
}
function hasUnreadNotice() {
  const m = currentMember(); if (!m) return false;
  const read = getReadIds();
  return NOTICES.some(n => n.memberId === m.id && !read.includes(n.id));
}

function renderDemoHandle() {
  qs('#demo-handle') && qs('#demo-handle').remove();
  const h = document.createElement('button');
  h.id = 'demo-handle'; h.type = 'button'; h.title = 'デモ操作パネル';
  h.innerHTML = icon('settings');
  h.addEventListener('click', openDemoSheet);
  document.body.appendChild(h);
}

function openDemoSheet() {
  const cur = getRole();
  const roles = ['guest', 'member_pre', 'member_verified', 'admin', 'company'];
  const roleRows = roles.map(r =>
    '<button type="button" class="list-opt ' + (r === cur ? 'on' : '') + '" data-role="' + r + '">' +
    '<span>' + ROLES[r].emoji + '</span><span>' + esc(t('role.' + r)) +
    (I18N.ja['role.' + r + '.sub'] ? '<small>' + esc(t('role.' + r + '.sub')) + '</small>' : '') + '</span>' + icon('check') + '</button>'
  ).join('');
  const lang = getLang();
  const html =
    '<div class="demo-note">' + esc(t('demo.note')) + '</div>' +
    '<div class="demo-group"><div class="demo-label">' + esc(t('demo.role')) + '</div>' + roleRows + '</div>' +
    '<div class="demo-group"><div class="demo-label">' + esc(t('demo.lang')) + '</div>' +
    '<div class="seg" id="demo-lang">' +
    '<button type="button" data-lang-opt="ja" class="' + (lang === 'ja' ? 'on' : '') + '">日本語</button>' +
    '<button type="button" data-lang-opt="zh" class="' + (lang === 'zh' ? 'on' : '') + '">简体中文</button>' +
    '</div></div>' +
    '<div class="demo-group">' +
    '<a class="btn btn-outline btn-block btn-sm" href="' + BASE + 'guide.html">' + icon('eye') + esc(t('demo.guide')) + '</a>' +
    '<div style="height:8px"></div>' +
    '<button type="button" class="btn btn-ghost btn-block btn-sm" id="demo-reset">' + icon('refresh') + esc(t('demo.reset')) + '</button>' +
    '</div>';
  const ov = openSheet(html, t('demo.title'));
  qsa('[data-role]', ov).forEach(b => b.addEventListener('click', () => { setRole(b.dataset.role, true); }));
  qsa('[data-lang-opt]', ov).forEach(b => b.addEventListener('click', () => { closeOverlay(); setLang(b.dataset.langOpt); }));
  qs('#demo-reset', ov).addEventListener('click', () => {
    resetDemo(); closeOverlay(); showToast(t('demo.resetDone'), 'check');
    setTimeout(() => { location.href = BASE + 'index.html'; }, 600);
  });
}

function bindLangPill() {
  const pill = qs('#lang-toggle');
  if (!pill) return;
  if (PT.opts.lang === false) { pill.style.display = 'none'; return; }
  const fill = () => { pill.innerHTML = icon('globe') + '<span>' + (getLang() === 'ja' ? '中文' : '日本語') + '</span>'; };
  fill();
  pill.addEventListener('click', () => { setLang(getLang() === 'ja' ? 'zh' : 'ja'); fill(); });
}

/* ---------- ロールガード ---------- */
function checkGuard(guard) {
  const cur = getRole();
  if (guard.allowed.includes(cur)) return;
  const target = guard.as;
  const html =
    '<div class="gate"><div class="gate-icon">' + icon('user') + '</div>' +
    '<h3>' + esc(t('guard.title')) + '</h3>' +
    '<p>' + esc(t('guard.body', { role: t('role.' + target) })) + '</p>' +
    '<button type="button" class="btn btn-primary btn-block" id="guard-switch">' + esc(t('guard.switch')) + '</button>' +
    '<a class="btn btn-ghost btn-block btn-sm" href="' + BASE + 'index.html">' + esc(t('guard.home')) + '</a></div>';
  const ov = openDialog(html);
  qs('#guard-switch', ov).addEventListener('click', () => { setRole(target); location.reload(); });
}

/* ---------- 連絡できる時間帯・ほかの連絡先を足す欄（2026-12-15） ----------
 * 登録完了・会員ホーム（本人確認前）・基本プロフィールで共用する。実画面は web/src/components/contact-panel.tsx。
 * opts: { primary: [{kind,value}], extras: [{kind,value}], hours, showHours }
 * モックなので、足した内容はこの画面を開いている間だけ表示に残る。 */
const CONTACT_KINDS = ['wechat', 'line', 'whatsapp', 'facebook', 'phone', 'email'];
function primaryContactsOf(m) {
  return [
    m.snsType && m.snsId ? { kind: m.snsType, value: m.snsId } : null,
    m.phone ? { kind: 'phone', value: m.phone } : null,
    m.email ? { kind: 'email', value: m.email } : null
  ].filter(Boolean);
}
function mountContactPanel(root, opts) {
  const showHours = opts.showHours !== false;
  const extras = (opts.extras || []).slice();
  const kindLabel = k => SNS_LABEL[k] || t(k === 'phone' ? 'reg.phone' : 'reg.email');
  let kind = '';
  let hours = opts.hours || '';
  const row = (c, i) =>
    '<li><span class="contact-kind">' + esc(kindLabel(c.kind)) + '</span><span class="contact-value">' + esc(c.value) + '</span>' +
    (i == null ? '' : '<button type="button" class="contact-remove" data-remove="' + i + '">' + esc(t('mct.remove')) + '</button>') + '</li>';
  function draw() {
    const primary = opts.primary || [];
    const ph = kind === 'phone' ? 'mct.phonePh' : kind === 'email' ? 'reg.emailPh' : 'reg.snsPh.' + kind;
    root.innerHTML =
      '<section class="card-sec contact-panel"><h2>' + esc(t(showHours ? 'mct.title' : 'mct.titleContacts')) + '</h2>' +
      '<p class="contact-lead">' + esc(t('mct.lead')) + '</p>' +
      (showHours
        ? '<div class="field"><label class="label" for="ct-hours"><span>' + esc(t('reg.contactTime')) + '</span></label>' +
          '<input class="input" id="ct-hours" value="' + esc(hours) + '" placeholder="' + esc(t('reg.contactTimePh')) + '">' +
          '<button type="button" class="btn btn-outline btn-sm" id="ct-save">' + esc(t('mct.saveHours')) + '</button></div>'
        : '') +
      (primary.length + extras.length
        ? '<p class="label"><span>' + esc(t(primary.length ? 'mct.registered' : 'mct.extraList')) + '</span></p>' +
          '<ul class="contact-list">' + primary.map(c => row(c)).join('') + extras.map((c, i) => row(c, i)).join('') + '</ul>'
        : '') +
      '<div class="field"><span class="label"><span>' + esc(t('mct.addTitle')) + '</span><span class="opt">' + esc(t('reg.optional')) + '</span></span>' +
      '<div class="opt-chips">' + CONTACT_KINDS.map(k =>
        '<label class="opt-chip"><input type="radio" name="ct-kind" value="' + k + '"' + (kind === k ? ' checked' : '') + '><span>' + esc(kindLabel(k)) + '</span></label>').join('') + '</div>' +
      (kind
        ? '<label class="label contact-input-label" for="ct-value"><span>' + esc(SNS_LABEL[kind] ? t('reg.snsIdLabel.' + kind) : kindLabel(kind)) + '</span></label>' +
          '<input class="input" id="ct-value" placeholder="' + esc(t(ph)) + '">' +
          '<button type="button" class="btn btn-primary btn-sm" id="ct-add">' + esc(t('mct.add')) + '</button>'
        : '') +
      '</div></section>';
    if (showHours) {
      qs('#ct-hours', root).addEventListener('input', e => { hours = e.target.value; });
      qs('#ct-save', root).addEventListener('click', () => showToast(t('mct.hoursSaved'), 'check'));
    }
    qsa('input[name="ct-kind"]', root).forEach(r => r.addEventListener('change', () => { kind = r.value; draw(); }));
    qsa('[data-remove]', root).forEach(b => b.addEventListener('click', () => {
      extras.splice(Number(b.dataset.remove), 1); draw(); showToast(t('mct.removed'), 'check');
    }));
    if (kind) qs('#ct-add', root).addEventListener('click', () => {
      const value = qs('#ct-value', root).value.trim();
      if (!value) { showToast(t('mct.err.empty')); return; }
      extras.push({ kind: kind, value: value }); kind = ''; draw(); showToast(t('mct.added'), 'check');
    });
  }
  draw();
}

/* ---------- 演出 ---------- */
function initReveal() {
  const els = qsa('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  els.forEach(el => io.observe(el));
}

function celebrate() {
  const wrap = document.createElement('div');
  wrap.className = 'petals';
  const colors = ['#0D9488', '#14B8A6', '#2BD4AD', '#5EEAD4', '#A7F3D0'];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = (i * 137 % 100) + '%';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (2.6 + (i % 5) * .35) + 's';
    p.style.animationDelay = (i % 8) * .12 + 's';
    p.style.setProperty('--drift', ((i % 2 ? 1 : -1) * (18 + i % 4 * 14)) + 'px');
    p.style.setProperty('--spin', (200 + i * 17 % 220) + 'deg');
    wrap.appendChild(p);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 5200);
}

/* ---------- クローム一括再描画（言語切替時） ---------- */
function renderChrome() {
  renderMockBanner();
  if (PT.opts.chrome === 'member' && isMemberRole()) renderTabbar(PT.opts.tab);
}

/* ---------- ページ初期化 ---------- */
const PT = { opts: {} };
function initPage(opts) {
  PT.opts = opts = opts || {};
  const d = document.documentElement;
  if (opts.lang === false) { d.dataset.lang = 'ja'; d.lang = 'ja'; }
  else { const l = getLang(); d.dataset.lang = l; d.lang = l === 'zh' ? 'zh-CN' : 'ja'; }
  renderMockBanner();
  renderDemoHandle();
  if (opts.chrome === 'member' && isMemberRole()) renderTabbar(opts.tab);
  applyI18n();
  bindLangPill();
  if (opts.guard) checkGuard(opts.guard);
  initReveal();
}
