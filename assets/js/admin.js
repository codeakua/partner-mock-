/* =========================================================
 * パートナー管理画面 共通スクリプト（モック）
 * app.js のあとに読み込む。サイドバー生成・管理用ヘルパー。
 * 管理画面は日本語のみ。
 * ======================================================= */

const REGISTRATION_FLOW_NOTE = 'ログインできる状態は受付開始です。本人確認の完了で受付申込みが完了し、各種情報の入力・確認を経て紹介名簿に載せるかを審査します。本人確認済み・在籍だけでは紹介登録済みにはなりません。';
const ACCOUNT_STATUS_NOTE = '「申込中」「在籍」はアカウント管理の状態です。本人確認・紹介登録とは別に管理します。';

const ADMIN_NAV = [
  { group: '会員', items: [
    ['index.html', '📊', 'ダッシュボード'],
    ['members.html', '👥', '会員・担当割当'],
    ['identity.html', '🪪', '本人確認'],
    ['qualifications.html', '🔍', '資格・書類確認'],
    ['readiness.html', '✅', '紹介準備判定']
  ]},
  { group: '求人・企業', items: [
    ['companies.html', '🏢', '企業・担当者'],
    ['jobs.html', '📋', '求人マスター・承認'],
    ['proposals.html', '📮', '個別求人提案'],
    ['selection.html', '🗓️', '選考・手続'],
    ['shares.html', '🔗', '企業共有リンク']
  ]},
  { group: '運営', items: [
    ['notices.html', '📣', '配信・連絡タスク'],
    ['tickets.html', '🎫', '相談・通報'],
    ['consents.html', '🖋️', '同意・規約版'],
    ['retention.html', '🗄️', '保存・削除'],
    ['statistics.html', '📊', '統計データ'],
    ['settings.html', '🧯', '権限・スイッチ・監査']
  ]}
];

function initAdmin(opts) {
  PT.opts = { chrome: 'admin', lang: false };
  const d = document.documentElement;
  d.dataset.lang = 'ja'; d.lang = 'ja';

  /* サイドバー */
  const sb = qs('#admin-sidebar');
  if (sb) {
    sb.innerHTML =
      '<button class="admin-menu-toggle" type="button" aria-expanded="false" aria-controls="admin-menu admin-account-menu"><span aria-hidden="true">☰</span>メニュー</button>' +
      '<a class="admin-brand" href="index.html"><span class="brand-mark">🤝</span>' +
      '<span><b>パートナー管理</b><span>パートナー求職会員Webシステム</span></span></a>' +
      '<nav class="admin-menu" id="admin-menu" aria-label="管理メニュー">' +
      ADMIN_NAV.map(g =>
        '<div class="admin-group-label">' + esc(g.group) + '</div>' +
        g.items.map(it =>
          '<a class="admin-nav-item ' + (it[0] === opts.nav ? 'is-active' : '') + '" href="' + it[0] + '">' +
          '<span class="admin-nav-emoji">' + it[1] + '</span>' + esc(it[2]) + '</a>'
        ).join('')
      ).join('') + '</nav>' +
      '<div class="admin-sidebar-foot" id="admin-account-menu">' +
      '<div class="admin-user">🧑‍💻 佐藤（サンプル・担当者）</div>' +
      '<a class="admin-nav-item" href="../guide.html"><span class="admin-nav-emoji">🧪</span>モックガイド</a>' +
      '</div>';
    const toggle = sb.querySelector('.admin-menu-toggle');
    const setMenu = open => {
      sb.classList.toggle('is-menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = '<span aria-hidden="true">' + (open ? '×' : '☰') + '</span>' + (open ? '閉じる' : 'メニュー');
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    sb.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* モック帯（admin-mainの先頭へ） */
  const main = qs('.admin-main');
  if (main) {
    const b = document.createElement('div');
    b.className = 'banner-mock';
    b.innerHTML = '🧪 <span>モック画面・サンプルデータ（すべて架空です）</span>';
    main.insertBefore(b, main.firstChild);
  }

  renderDemoHandle();
  checkGuard({ as: 'admin', allowed: ['admin'] });

  /* 各画面の再描画後も、表の見出しからスマホ用ラベルを同期する。 */
  const page = qs('.admin-page');
  if (page) {
    const enhance = () => {
      page.querySelectorAll('.admin-table').forEach(table => {
        const headings = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent.trim() || '操作');
        if (!headings.length) return;
        table.classList.add('admin-table-cards');
        table.setAttribute('role', 'table');
        table.querySelectorAll('thead, tbody').forEach(group => group.setAttribute('role', 'rowgroup'));
        table.querySelectorAll('tr').forEach(row => row.setAttribute('role', 'row'));
        table.querySelectorAll('thead th').forEach(th => { th.scope = 'col'; th.setAttribute('role', 'columnheader'); });
        table.querySelectorAll('tbody tr').forEach(row => {
          let column = 0;
          Array.from(row.cells).forEach(cell => {
            cell.setAttribute('role', 'cell');
            if (cell.colSpan === 1) cell.dataset.label = headings[column] || '操作';
            column += cell.colSpan;
          });
        });
      });
      page.querySelectorAll('[style]').forEach(el => {
        if (el.style.minWidth) el.classList.add('admin-fluid');
        if (el.style.gridTemplateColumns) el.classList.add('admin-form-grid');
      });
    };
    new MutationObserver(enhance).observe(page, { childList: true, subtree: true });
    enhance();
  }
}

/* 管理用バッジ */
function aBadge(text, tone) {
  return '<span class="admin-badge is-' + (tone || 'off') + '">' + esc(text) + '</span>';
}

/* 承認状態の表示 */
function approvalBadge(job) {
  if (job.legalGate === 'blocked') return aBadge('⛔ 提案停止（法的経路未確認）', 'danger');
  if (job.approval === 'approved') return aBadge('承認済み（2名）', 'good');
  if (job.approval === 'first_approved') return aBadge('1人目承認済・承認者待ち', 'warn');
  if (job.approval === 'reapproval_needed') return aBadge('再承認待ち（重要項目変更）', 'warn');
  return aBadge('下書き', 'off');
}

/* 会員名リンク表示 */
function memberCell(id) {
  const m = memberOf(id);
  return m ? '<span class="nowrap"><b>' + esc(m.name) + '</b><span class="admin-cell-sub">' + esc(m.no) + '</span></span>' : '—';
}

/* モック操作のプレースホルダー */
function mockAction(msg) { showToast(msg || 'モックのためこの操作は省略されます', 'settings'); }
