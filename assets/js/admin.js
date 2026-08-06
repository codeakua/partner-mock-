/* =========================================================
 * パートナー管理画面 共通スクリプト（モック）
 * app.js のあとに読み込む。サイドバー生成・管理用ヘルパー。
 * 管理画面は日本語のみ。
 * ======================================================= */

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
  { group: '連携', items: [
    ['school.html', '🏫', '新我学堂連携']
  ]},
  { group: '運営', items: [
    ['notices.html', '📣', '配信・連絡タスク'],
    ['tickets.html', '🎫', '相談・通報'],
    ['consents.html', '🖋️', '同意・規約版'],
    ['retention.html', '🗄️', '保存・削除'],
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
      '<a class="admin-brand" href="index.html"><span class="brand-mark">🤝</span>' +
      '<span><b>パートナー管理</b><span>パートナー求職会員Webシステム</span></span></a>' +
      '<nav class="admin-menu">' +
      ADMIN_NAV.map(g =>
        '<div class="admin-group-label">' + esc(g.group) + '</div>' +
        g.items.map(it =>
          '<a class="admin-nav-item ' + (it[0] === opts.nav ? 'is-active' : '') + '" href="' + it[0] + '">' +
          '<span class="admin-nav-emoji">' + it[1] + '</span>' + esc(it[2]) + '</a>'
        ).join('')
      ).join('') + '</nav>' +
      '<div class="admin-sidebar-foot">' +
      '<div class="admin-user">🧑‍💻 佐藤（サンプル・担当者）</div>' +
      '<a class="admin-nav-item" href="../guide.html"><span class="admin-nav-emoji">🧪</span>モックガイド</a>' +
      '</div>';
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
