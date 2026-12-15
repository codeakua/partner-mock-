/* 統計データの画面見本。MEMBERSの架空データだけを集計する。
 * 本体: web/src/lib/staff/member-distribution.ts / DB集計関数(admin_member_classification ほか)。
 * 日付はMOCK_TODAYのみ。資料がない項目を氏名等から推測しない。
 * 2026-09-14: 区分「紹介登録済み」、項目「日本語検定と特定技能の資格」、人数を押すと根拠一覧(同じ画面の下)。 */
var REFERRAL_REGISTERED_NOTE = '「紹介登録済み」は、紹介準備判定で「求人提案可能」以上(求人提案可能・在留手続準備完了・就労開始可能)と判定した申込中・在籍の会員です。株式会社パートナーの紹介基準を満たすと確認し、紹介名簿に載せた人だけを判定します。本人確認済み・在籍だけでは紹介登録済みにはなりません。';

function referralRegisteredStatusMock(people) {
  if (people === 0) {
    return '現在の紹介登録者は 0 人です。紹介基準を満たすと確認して紹介登録(紹介準備判定で「求人提案可能」以上)した会員がまだいません。この 0 人は集計の結果です(集計を取得できないときは人数ではなく「未確認」と表示します)。';
  }
  return '現在の紹介登録者は ' + people + ' 人です。紹介基準を満たすと確認し、紹介準備判定で「求人提案可能」以上と判定した会員の人数です。';
}

function distributionCohortsMock() {
  var base = MEMBERS.filter(function (m) { return ['applied', 'active'].includes(m.membership); });
  return [
    { key: 'applied', label: '申込中', note: '受付審査前の申込者', members: base.filter(function (m) { return m.membership === 'applied'; }) },
    { key: 'verified', label: '本人確認済み', note: '受付申込み完了（紹介登録とは別）', members: base.filter(function (m) { return m.identity === 'verified'; }) },
    { key: 'registered', label: '紹介登録済み', note: '審査を経て紹介名簿に登録した会員（企業紹介の対象）', members: base.filter(function (m) { return ['proposable', 'immigration_ready', 'work_ready'].includes(m.readiness); }) }
  ];
}

var DISTRIBUTION_DEFINITIONS = [
  ['residence', '居住国', 'プロフィールに登録された現在の居住国。', [['CN', '中国'], ['JP', '日本'], ['ID', 'インドネシア'], ['VN', 'ベトナム'], ['other', 'その他'], ['unknown', '未入力']]],
  ['nationality', '国籍', '本人が登録した国籍。人数の集計にだけ使い、受付や紹介登録の可否には使いません。', [['CN', '中国'], ['ID', 'インドネシア'], ['VN', 'ベトナム'], ['other', 'その他'], ['unknown', '未入力']]],
  ['gender', '性別', '本人の回答(2026-09-12 から会員登録・基本プロフィールで必須)。それ以前の登録者の未入力分は未回答。', [['male', '男性'], ['female', '女性'], ['other', 'その他'], ['prefer_not_to_say', '回答しない'], ['unknown', '未回答']]],
  ['age', '年齢層', '集計基準日（日本時間）の満年齢。生年月日の未入力・未来日は未確認。', [['under20', '20歳未満'], ['20s', '20代'], ['30s', '30代'], ['40s', '40代'], ['50s', '50代'], ['60plus', '60歳以上'], ['unknown', '未確認']]],
  ['japanese', '日本語能力', '合格登録のあるJLPTの最高級を1人1区分で集計。JLPTがなければJFT-Basic。自己申告を含み、会話力の評価とは別です。', [['N1', 'JLPT N1'], ['N2', 'JLPT N2'], ['N3', 'JLPT N3'], ['N4', 'JLPT N4'], ['N5', 'JLPT N5'], ['jft', 'JFT-Basic'], ['other', '合格・級未確認'], ['none', '合格登録なし・未入力']]],
  ['skill', '特定技能の技能試験', '技能試験の合格登録が1件以上ある人。複数分野の合格も1人。技能実習修了による免除は含みません。', [['passed', '技能試験合格者'], ['none', '合格登録なし・未入力']]],
  ['visa', '特定技能の在留資格', '国内在住として登録され、在留期限内の1号・2号を集計。期限切れ・期限未入力・否認等は要確認。', [['ssw1', '特定技能1号'], ['ssw2', '特定技能2号'], ['needs_check', '特定技能の記録・要確認'], ['other', 'その他・未登録']]],
  ['both', '日本語検定と特定技能の資格', '日本語検定はJLPT(級を問わない)またはJFT-Basicの合格登録、特定技能の資格は技能試験の合格登録または在留資格「特定技能1号・2号」の登録(否認を除く)。いずれも本人申告を含み、証明の確認の有無を問いません。「うち確認済」は両方の証明を確認した人数。紹介登録の基準を満たすかは別に審査します。', [['both', '両方あり'], ['japanese_only', '日本語検定のみ'], ['skill_only', '特定技能の資格のみ'], ['neither', 'どちらもなし・未入力']]]
];

function classifyDistributionMock(m, dimension) {
  if (dimension === 'total') return 'all';
  if (dimension === 'residence') return m.residence ? ({ cn: 'CN', jp: 'JP', id: 'ID', vn: 'VN' }[m.residence] || 'other') : 'unknown';
  if (dimension === 'nationality') return m.nationality ? ({ cn: 'CN', id: 'ID', vn: 'VN' }[m.nationality] || 'other') : 'unknown';
  if (dimension === 'gender') return m.gender || 'unknown';
  if (dimension === 'age') {
    if (!m.birth || m.birth > MOCK_TODAY) return 'unknown';
    var age = Number(MOCK_TODAY.slice(0, 4)) - Number(m.birth.slice(0, 4)) - (MOCK_TODAY.slice(5) < m.birth.slice(5) ? 1 : 0);
    return age < 20 ? 'under20' : age >= 60 ? '60plus' : Math.floor(age / 10) * 10 + 's';
  }
  if (dimension === 'japanese') return /^N[1-5] 合格/.test(m.jlpt || '') ? m.jlpt.slice(0, 2) : /^合格/.test(m.jft || '') ? 'jft' : 'none';
  if (dimension === 'skill') return / 合格/.test(m.skillExam || '') ? 'passed' : 'none';
  if (dimension === 'both') {
    var japanese = classifyDistributionMock(m, 'japanese') !== 'none';
    var skill = classifyDistributionMock(m, 'skill') === 'passed' || /^特定技能[12]号/.test(m.visa || '');
    return japanese && skill ? 'both' : japanese ? 'japanese_only' : skill ? 'skill_only' : 'neither';
  }
  var match = /^特定技能([12])号/.exec(m.visa || '');
  return match ? m.residence === 'jp' && m.visaLimit >= MOCK_TODAY ? 'ssw' + match[1] : 'needs_check' : 'other';
}

function distributionConfirmedMock(m, dimension, bucket) {
  var ev = m.qualificationEvidence || {};
  var visaConfirmed = (m.residenceCard || '').startsWith('確認済み');
  if (dimension === 'japanese') return !!ev[bucket === 'jft' ? 'jft' : 'jlpt'];
  if (dimension === 'skill') return !!ev.skill;
  if (dimension === 'visa') return visaConfirmed;
  if (dimension === 'both') return bucket === 'both' && !!(ev.jlpt || ev.jft) && !!(ev.skill || (/^特定技能[12]号/.test(m.visa || '') && visaConfirmed));
  return false;
}

function showsConfirmedCountMock(dimension, bucket) {
  if (dimension === 'both') return bucket === 'both';
  return ['japanese', 'skill', 'visa'].includes(dimension) && !['none', 'other', 'needs_check'].includes(bucket);
}

function distributionCountButton(cohort, dimension, bucket, confirmed, text) {
  return '<button type="button" class="' + (confirmed ? 'admin-distribution-count admin-distribution-confirmed' : 'admin-distribution-count') + '" title="該当する会員の一覧を開く"' +
    ' data-distribution-cohort="' + cohort + '" data-distribution-dimension="' + dimension + '" data-distribution-bucket="' + bucket + '" data-distribution-confirmed="' + (confirmed ? '1' : '') + '">' + text + '</button>';
}

function renderMemberDistributionMock() {
  var cohorts = distributionCohortsMock();
  var registered = cohorts[2];
  return '<section class="admin-panel admin-distribution" aria-labelledby="member-distribution-title">' +
    '<div class="admin-distribution-head"><h2 id="member-distribution-title">申込者・登録者の分布</h2><p class="admin-hint">集計基準日: ' + MOCK_TODAY + '（日本時間・架空データ）</p></div>' +
    '<p class="admin-hint">' + REGISTRATION_FLOW_NOTE + '</p>' +
    '<div class="admin-distribution-totals">' + cohorts.map(function (c) {
      return '<div class="admin-distribution-total is-' + c.key + '"><span>' + c.label + '</span><strong>' + distributionCountButton(c.key, 'total', 'all', false, c.members.length + '<small> 人</small>') + '</strong><p>' + c.note + '</p>' +
        (c.key === 'registered' ? '<p class="admin-distribution-status" role="status">' + referralRegisteredStatusMock(registered.members.length) + '</p>' : '') + '</div>';
    }).join('') + '</div>' +
    '<p class="admin-hint admin-distribution-referral">' + REFERRAL_REGISTERED_NOTE + '</p>' +
    '<p class="admin-hint admin-distribution-scope">閲覧権限のある申込者・登録者が対象です。停止・退会は除きます。本人確認済みでも管理上の状態が「申込中」の人は両方に含まれます。各項目は1人1区分です。人数を押すと、その人数に含まれる会員の一覧(根拠)が開きます。</p>' +
    '<div class="admin-distribution-grid">' + DISTRIBUTION_DEFINITIONS.map(function (def) {
      var dimension = def[0], title = def[1], note = def[2], buckets = def[3];
      return '<section class="admin-distribution-card" aria-labelledby="distribution-' + dimension + '"><h3 id="distribution-' + dimension + '">' + title + '</h3>' +
        '<table class="admin-distribution-table"><thead><tr><th scope="col">区分</th>' + cohorts.map(function (c) { return '<th scope="col">' + c.label + '</th>'; }).join('') + '</tr></thead><tbody>' +
        buckets.map(function (b) {
          var bucket = b[0], label = b[1];
          return '<tr><th scope="row">' + label + '</th>' + cohorts.map(function (c) {
            var matches = c.members.filter(function (m) { return classifyDistributionMock(m, dimension) === bucket; });
            var count = matches.length;
            var proof = matches.filter(function (m) { return distributionConfirmedMock(m, dimension, bucket); }).length;
            return '<td class="is-' + c.key + '"><div class="admin-distribution-bar" aria-hidden="true" style="width:' + (c.members.length ? count / c.members.length * 100 : 0) + '%"></div>' +
              distributionCountButton(c.key, dimension, bucket, false, count + '<small> 人</small>') +
              (showsConfirmedCountMock(dimension, bucket) && count ? distributionCountButton(c.key, dimension, bucket, true, 'うち確認済 ' + proof + '人') : '') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table><p class="admin-hint">' + note + '</p></section>';
    }).join('') + '</div><p class="admin-hint">「うち確認済」は担当者が資格・在留情報の証明を確認した人数です。本人確認済みでも、資格の証明が確認済みとは限りません。</p>' +
    '<div id="distribution-members" class="admin-distribution-members"><p class="admin-hint">人数を押すと、ここに該当する会員の一覧(根拠)が出ます。本体では別ページ(/admin/statistics/members)として開きます。</p></div>' +
    '</section>';
}

function distributionBucketLabelMock(dimension, bucket) {
  if (dimension === 'total') return '全員';
  var def = DISTRIBUTION_DEFINITIONS.find(function (d) { return d[0] === dimension; });
  var found = def && def[3].find(function (b) { return b[0] === bucket; });
  return found ? found[1] : bucket;
}

/* 人数を押したときの根拠一覧。本体の /admin/statistics/members と同じ列構成。 */
function renderDistributionMembersMock(cohort, dimension, bucket, confirmed) {
  var cohorts = distributionCohortsMock();
  var c = cohorts.find(function (x) { return x.key === cohort; });
  if (!c) return '';
  var members = c.members.filter(function (m) {
    return classifyDistributionMock(m, dimension) === bucket && (!confirmed || distributionConfirmedMock(m, dimension, bucket));
  });
  var def = DISTRIBUTION_DEFINITIONS.find(function (d) { return d[0] === dimension; });
  var heading = dimension === 'total' ? c.label + ' の全員' : c.label + ' × ' + def[1] + '「' + distributionBucketLabelMock(dimension, bucket) + '」' + (confirmed ? '（うち確認済）' : '');
  var basis = function (column) {
    var map = { attributes: ['residence', 'nationality', 'gender', 'age'], japanese: ['japanese'], skill: ['skill', 'visa'], both: ['both'] };
    return (map[column] || []).includes(dimension) || (column === 'readiness' && cohort === 'registered') ? ' class="is-basis"' : '';
  };
  var evidenceLabel = function (flag) { return flag ? '証明書 確認済み' : '証明書 未確認'; };
  return '<h3>統計データの根拠一覧: ' + heading + '</h3>' +
    '<p class="admin-hint">集計基準日: ' + MOCK_TODAY + '（日本時間・架空データ）。統計データの人数と同じ条件で数えています。色の付いた列が、押した人数の根拠です。' + members.length + ' 名</p>' +
    '<div class="admin-table-wrap admin-statistics-members"><table class="admin-table admin-table-cards"><thead><tr>' +
    '<th scope="col">会員</th><th scope="col">申込日</th><th scope="col">アカウント管理状態</th><th scope="col">本人確認</th>' +
    '<th scope="col"' + basis('readiness') + '>紹介準備（紹介登録）</th><th scope="col"' + basis('attributes') + '>居住国・性別・年齢層</th>' +
    '<th scope="col"' + basis('japanese') + '>日本語検定</th><th scope="col"' + basis('skill') + '>特定技能の資格</th><th scope="col"' + basis('both') + '>両方の有無</th></tr></thead><tbody>' +
    members.map(function (m) {
      var ev = m.qualificationEvidence || {};
      var registered = ['proposable', 'immigration_ready', 'work_ready'].includes(m.readiness);
      var japanese = classifyDistributionMock(m, 'japanese');
      var both = classifyDistributionMock(m, 'both');
      return '<tr class="admin-row">' +
        '<td data-label="会員"><a class="admin-cell-link" href="members.html">' + m.name + '</a><span class="admin-cell-sub">' + m.no + (m.pinyin ? '|' + m.pinyin : '') + '</span></td>' +
        '<td class="nowrap" data-label="申込日">' + (m.joinDate || '—') + '</td>' +
        '<td data-label="アカウント管理状態">' + stateChip('membership', m.membership) + '</td>' +
        '<td data-label="本人確認">' + stateChip('identity', m.identity) + '</td>' +
        '<td data-label="紹介準備（紹介登録）"' + basis('readiness') + '>' + stateChip('readiness', m.readiness) + '<span class="admin-cell-sub">' + (registered ? '紹介登録済み' : '紹介登録前(審査の段階)') + '</span></td>' +
        '<td data-label="居住国・国籍・性別・年齢層"' + basis('attributes') + '>' + distributionBucketLabelMock('residence', classifyDistributionMock(m, 'residence')) +
          '<span class="admin-cell-sub">国籍: ' + distributionBucketLabelMock('nationality', classifyDistributionMock(m, 'nationality')) + '|性別: ' + distributionBucketLabelMock('gender', classifyDistributionMock(m, 'gender')) + '|年齢層: ' + distributionBucketLabelMock('age', classifyDistributionMock(m, 'age')) + '</span></td>' +
        '<td data-label="日本語検定"' + basis('japanese') + '>' + distributionBucketLabelMock('japanese', japanese) + (japanese !== 'none' && distributionConfirmedMock(m, 'japanese', japanese) ? '(証明 確認済み)' : '') +
          (m.jlpt && m.jlpt !== 'なし' ? '<span class="admin-cell-sub">JLPT ' + m.jlpt + ': ' + evidenceLabel(ev.jlpt) + '</span>' : '') +
          (m.jft && /^合格/.test(m.jft) ? '<span class="admin-cell-sub">JFT-Basic ' + m.jft + ': ' + evidenceLabel(ev.jft) + '</span>' : '') + '</td>' +
        '<td data-label="特定技能の資格"' + basis('skill') + '>技能試験: ' + distributionBucketLabelMock('skill', classifyDistributionMock(m, 'skill')) + (ev.skill ? '(証明 確認済み)' : '') +
          (m.skillExam && / 合格/.test(m.skillExam) ? '<span class="admin-cell-sub">技能測定試験 ' + m.skillExam + ': ' + evidenceLabel(ev.skill) + '</span>' : '') +
          '<span class="admin-cell-sub">在留資格: ' + distributionBucketLabelMock('visa', classifyDistributionMock(m, 'visa')) + (distributionConfirmedMock(m, 'visa', 'ssw1') ? '(確認済み)' : '') + (m.visa ? '|申告: ' + m.visa : '') + '</span></td>' +
        '<td data-label="両方の有無"' + basis('both') + '>' + distributionBucketLabelMock('both', both) +
          (both === 'both' ? '<span class="admin-cell-sub">' + (distributionConfirmedMock(m, 'both', 'both') ? '両方の証明 確認済み' : '証明の確認は未完了(本人申告を含む)') + '</span>' : '') + '</td>' +
        '</tr>';
    }).join('') + '</tbody></table>' +
    (members.length ? '' : '<p class="admin-hint" style="padding:12px 14px">該当する会員はいません(正常な 0 人です)。</p>') + '</div>' +
    (cohort === 'registered' ? '<p class="admin-hint">' + REFERRAL_REGISTERED_NOTE + '</p>' : '') +
    (def ? '<p class="admin-hint">' + def[1] + ': ' + def[2] + '</p>' : '');
}

document.addEventListener('click', function (event) {
  var button = event.target.closest('[data-distribution-cohort]');
  var target = document.getElementById('distribution-members');
  if (!button || !target) return;
  target.innerHTML = renderDistributionMembersMock(button.dataset.distributionCohort, button.dataset.distributionDimension, button.dataset.distributionBucket, button.dataset.distributionConfirmed === '1');
  target.scrollIntoView({ block: 'start', behavior: 'smooth' });
});
