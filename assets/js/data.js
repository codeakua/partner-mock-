/* =========================================================
 * パートナー求職会員Webシステム モック — サンプルデータ
 * すべて架空のデータです。実在の個人・企業とは関係ありません。
 * 期限計算は MOCK_TODAY を唯一の基準にする（現在時刻での計算は禁止）。
 * 料金額・実績数値・許認可番号はダミーでも記載しない。
 * ======================================================= */

const MOCK_TODAY = '2026-08-06';

/* ---------- 4つの状態軸（要件書 8.5） ----------
 * ラベル・色はここで一元定義し、stateChip() 経由でのみ描画する。 */
const STATE_DEFS = {
  membership: {
    label: { ja: '会員状態', zh: '会员状态' },
    values: {
      applied:   { ja: '申請中',  zh: '申请中',  tone: 'warn' },
      active:    { ja: '在籍',    zh: '在籍',    tone: 'ok' },
      suspended: { ja: '停止',    zh: '停用',    tone: 'danger' },
      withdrawn: { ja: '退会',    zh: '退会',    tone: 'muted' }
    }
  },
  identity: {
    label: { ja: '本人確認', zh: '身份确认' },
    values: {
      unverified:  { ja: '未確認',   zh: '未确认',   tone: 'muted' },
      in_progress: { ja: '確認中',   zh: '确认中',   tone: 'warn' },
      verified:    { ja: '確認済み', zh: '已确认',   tone: 'ok' },
      rejected:    { ja: '否認',     zh: '未通过',   tone: 'danger' }
    }
  },
  readiness: {
    label: { ja: '紹介準備', zh: '推荐准备' },
    values: {
      not_ready:         { ja: '紹介登録前',       zh: '推荐登记前',     tone: 'muted' },
      /* 表示専用: 本人確認済みでまだ紹介登録されていない間(要件書 O-19・2026-09-17) */
      screening:         { ja: '紹介登録の審査中', zh: '推荐登记审核中', tone: 'warn' },
      proposable:        { ja: '紹介登録済み（求人提案可能）', zh: '已推荐登记（可接收职位提案）', tone: 'info' },
      immigration_ready: { ja: '在留手続準備完了', zh: '在留手续准备完成', tone: 'ok' },
      work_ready:        { ja: '就労開始可能',     zh: '可开始工作',     tone: 'ok' }
    }
  },
  employment: {
    label: { ja: '就労状態', zh: '就业状态' },
    values: {
      none:           { ja: '未就労',   zh: '未就业',   tone: 'muted' },
      in_selection:   { ja: '選考中',   zh: '选考中',   tone: 'info' },
      offer:          { ja: '内定',     zh: '已内定',   tone: 'ok' },
      working:        { ja: '就労中',   zh: '在职',     tone: 'ok' },
      seeking_change: { ja: '転職希望', zh: '希望换工作', tone: 'warn' },
      returned:       { ja: '帰国',     zh: '已回国',   tone: 'muted' }
    }
  }
};

/* ---------- 特定技能分野マスター（16分野） ---------- */
const FIELDS = [
  { id: 'care',          emoji: '🤲', color: '#EC4899', ja: '介護',               zh: '护理' },
  { id: 'building',      emoji: '🧹', color: '#38BDF8', ja: 'ビルクリーニング',   zh: '楼宇清洁' },
  { id: 'manufacturing', emoji: '🏭', color: '#6366F1', ja: '工業製品製造業',     zh: '工业产品制造业' },
  { id: 'construction',  emoji: '🏗️', color: '#F59E0B', ja: '建設',               zh: '建筑' },
  { id: 'shipbuilding',  emoji: '🚢', color: '#0EA5E9', ja: '造船・舶用工業',     zh: '造船·船舶工业' },
  { id: 'automobile',    emoji: '🔧', color: '#8B5CF6', ja: '自動車整備',         zh: '汽车维修' },
  { id: 'aviation',      emoji: '✈️', color: '#06B6D4', ja: '航空',               zh: '航空' },
  { id: 'accommodation', emoji: '🏨', color: '#F472B6', ja: '宿泊',               zh: '酒店住宿' },
  { id: 'transport',     emoji: '🚚', color: '#10B981', ja: '自動車運送業',       zh: '汽车运输业' },
  { id: 'railway',       emoji: '🚃', color: '#64748B', ja: '鉄道',               zh: '铁路' },
  { id: 'agriculture',   emoji: '🌾', color: '#22C55E', ja: '農業',               zh: '农业' },
  { id: 'fishery',       emoji: '🐟', color: '#3B82F6', ja: '漁業',               zh: '渔业' },
  { id: 'food_mfg',      emoji: '🍱', color: '#F97316', ja: '飲食料品製造業',     zh: '食品饮料制造' },
  { id: 'restaurant',    emoji: '🍜', color: '#EF4444', ja: '外食業',             zh: '餐饮业' },
  { id: 'forestry',      emoji: '🌲', color: '#15803D', ja: '林業',               zh: '林业' },
  { id: 'wood',          emoji: '🪵', color: '#A16207', ja: '木材産業',           zh: '木材产业' }
];

/* ---------- 紹介準備3段階と根拠チェック（要件書 8.5〜8.6） ---------- */
const READINESS_STAGES = [
  { id: 'proposable',        ja: '紹介登録（求人提案可能）', zh: '推荐登记（可接收职位提案）' },
  { id: 'immigration_ready', ja: '在留手続準備完了', zh: '在留手续准备完成' },
  { id: 'work_ready',        ja: '就労開始可能',     zh: '可开始工作' }
];

/* 企業に紹介する前の確認のまとまり（2026-12-13 事業責任者の決定。紹介準備の段階ではない） */
const INTRODUCTION_GROUP = { id: 'introduction', ja: '企業に紹介する前の確認', zh: '向企业推荐前的确认',
  desc: '紹介登録のあと、企業にあなたを紹介する（応募・面接）前に、担当者が面談で確かめます。紹介登録の条件ではありません。' };

/* 第1段階は「紹介登録」の基準（要件書 O-19・2026-09-17 改定）。日本語・技能を第2段階から移し、生活習慣（自己管理）を足した。
 * 2026-12-13: 生活習慣とお金の約束の確認は紹介登録の条件から外し、企業に紹介する前の確認（introduction）へ移した。
 * 会員画面には項目名だけを出し、水準の数値は出さない（基準は内部規定） */
const CHECKLISTS = {
  proposable: [
    { id: 'profile',   ja: 'プロフィール完成',            note: '基本情報・連絡手段の入力' },
    { id: 'identity',  ja: '本人確認済み',                note: 'ビデオ通話（ご登録のSNSなど）による本人確認' },
    { id: 'jp',        ja: '日本語の確認',                note: 'JLPT / JFT-Basic 等の証明を担当者が確認します' },
    { id: 'skill',     ja: '特定技能の資格の確認',        note: '技能試験の合格証明、または在留資格「特定技能」を担当者が確認します' },
    { id: 'prefs',     ja: '希望条件と連絡手段の確認',    note: '希望職種・勤務地・連絡可能時間' },
    { id: 'docs',      ja: '提案資料（履歴書等）の完成',  note: '履歴書・職務経歴書の確認済み版' },
    { id: 'consent',   ja: '本人の提案意思・共有同意',    note: '個別求人提案への同意' }
  ],
  /* 企業に紹介する前の確認（2026-12-13）。紹介準備の段階ではなく、紹介登録の後・企業に紹介する前に面談で確かめる */
  introduction: [
    { id: 'lifestyle', ja: '生活習慣（自己管理）の確認',  note: '時間・連絡・期限を守れているかを、面談と日々のやり取りで確認します' },
    { id: 'payments',  ja: 'お金の約束の確認（保証金・違約金・仲介者への支払い）', note: '保証金や違約金の約束がないか、仲介者へいくら払ったか（払う約束をしているか）を、担当者が面談で確かめます。あなたを守るための確認です' }
  ],
  immigration_ready: [
    { id: 'visa',     ja: '対象在留資格の確認',          note: '在留カード・資格の原本確認（国外在住者は該当なし）' },
    { id: 'passport', ja: '旅券の有効期限確認',          note: '原本確認と期限' },
    { id: 'route',    ja: '手続経路の確認',              note: '変更・更新・在留資格認定証明書等' }
  ],
  work_ready: [
    { id: 'immigration', ja: '在留手続の完了',           note: '就労に必要な許可の取得' },
    { id: 'contract',    ja: '雇用条件の最終確認',       note: '雇用条件書の本人確認' },
    { id: 'start',       ja: '入社日・受入準備の確定',   note: '入社日、住居・生活の準備' }
  ]
};

/* ---------- SNS の連絡先（2026-10-15。WeChat・LINE・WhatsApp・Facebook から選ぶ。それまでは WeChat ID） ---------- */
const SNS_LABEL = { wechat: 'WeChat', line: 'LINE', whatsapp: 'WhatsApp', facebook: 'Facebook' };
/** 「LINE: line_demo」の形。無ければ — */
function snsText(m) { return m && m.snsType && m.snsId ? SNS_LABEL[m.snsType] + ': ' + m.snsId : '—'; }
/** 会員が登録のあとに足した連絡先を、足した日時つきで並べる（2026-12-15。本人確認の一覧・会員の詳細。管理画面用なので日本語だけ） */
function extraContactLines(m) {
  return (m.extraContacts || []).map(c =>
    (SNS_LABEL[c.kind] || { phone: '電話', email: 'メール' }[c.kind]) + ': ' + c.value + '（' + c.at + ' に追加）');
}

/* ---------- 国籍・居住国（2026-10-15 にインドネシア・ベトナムを追加） ---------- */
const COUNTRY_NAME = { jp: '日本', cn: '中国', id: 'インドネシア', vn: 'ベトナム', other: 'その他' };
const COUNTRY_FLAG = { jp: '🇯🇵', cn: '🇨🇳', id: '🇮🇩', vn: '🇻🇳' };
/** 地域の見出し（日本=都道府県・市区／中国=省・市／インドネシア=州・市／ベトナム=省・市） */
const REGION_LABEL = { jp: '都道府県・市区', cn: '省・市', id: '州・市', vn: '省・市' };
function countryName(code) { return code ? (COUNTRY_NAME[code] || code) : '—'; }

/* ---------- 会員（架空） ---------- */
const MEMBERS = [
  {
    id: 'm01', no: 'P-20260801-0003',
    gender: 'female',
    name: '王 丽', pinyin: 'WANG LI', avatar: '王',
    residence: 'cn', region: '山東省青島市', birth: '1998-04-12',
    nationality: 'cn', snsType: 'wechat', snsId: 'wl_demo_0801', email: null, phone: '+86 130-0000-0000',
    lang: 'zh', contactPref: 'WeChat', contactTime: '平日 19:00-22:00（中国時間）',
    heardFrom: '友人',
    membership: 'active', identity: 'unverified', readiness: 'not_ready',
    employment: 'none',
    staff: '佐藤（サンプル）',
    visa: null, visaNote: '日本国外在住・対象外',
    jlpt: 'なし', jft: '申込済（2026-09受験予定）', skillExam: '未受験',
    wishFields: ['care', 'food_mfg'], wishArea: '関東・関西',
    joinDate: '2026-08-01',
    check: {
      proposable: { profile: 'met', identity: 'unmet', jp: 'unmet', skill: 'unmet', prefs: 'met', docs: 'unmet', consent: 'unmet' },
      introduction: { lifestyle: 'unmet', payments: 'unmet' },
      immigration_ready: { visa: 'na', passport: 'unmet', route: 'unmet' },
      work_ready: { immigration: 'unmet', contract: 'unmet', start: 'unmet' }
    },
    checkNotes: {
      identity: 'WeChatビデオ通話の日程を担当者と調整中です',
      docs: '履歴書がまだ登録されていません（本人確認のあと一緒に準備します）',
      consent: '本人確認のあとに提案への同意を確認します',
      visa: '日本国外在住のため該当なし（来日手続の段階で確認します）',
      skill: 'JFT-Basicは2026年9月受験予定です',
      jp: 'JFT-Basicは2026年9月受験予定です'
    }
  },
  {
    id: 'm02', no: 'P-20260712-0001',
    gender: 'male', qualificationEvidence: { jlpt: true, skill: true },
    name: '李 明', pinyin: 'LI MING', avatar: '李',
    residence: 'jp', region: '埼玉県川口市', birth: '1996-11-03',
    nationality: 'cn', snsType: 'wechat', snsId: 'lm_demo_0712', email: 'li.ming.demo@example.com', phone: '+81 80-0000-0000',
    lang: 'ja', contactPref: 'WeChat / メール', contactTime: '平日 18:00以降',
    heardFrom: '株式会社パートナー',
    extraContacts: [{ kind: 'line', value: 'lm_line_demo', at: '2026-07-12 20:40' }],
    membership: 'active', identity: 'verified', identityDate: '2026-07-15', identityBy: '佐藤（サンプル）', identityMethod: 'WeChatビデオ通話',
    readiness: 'proposable', employment: 'in_selection',
    staff: '佐藤（サンプル）',
    visa: '特定技能1号（飲食料品製造業）', visaLimit: '2027-03-20',
    residenceCard: '確認済み（2026-07-18）', passport: '有効期限 2030-05-11（確認済み）',
    jlpt: 'N4 合格（2024-12）', jft: '合格（2023-11）', skillExam: '飲食料品製造業 合格（2024-03）',
    intern: '技能実習2号 良好修了（そう菜製造業・2023年）',
    wishFields: ['food_mfg', 'restaurant'], wishArea: '埼玉・東京',
    wishStart: '2026-10以降', joinDate: '2026-07-12',
    /* 在留手続準備完了に向けた未達: 宿泊分野の技能試験（j06向け）は結果待ち */
    check: {
      proposable: { profile: 'met', identity: 'met', jp: 'met', skill: 'met', prefs: 'met', docs: 'met', consent: 'met' },
      introduction: { lifestyle: 'met', payments: 'met' },
      immigration_ready: { visa: 'met', passport: 'met', route: 'unmet' },
      work_ready: { immigration: 'unmet', contract: 'unmet', start: 'unmet' }
    },
    checkNotes: {
      skill: '宿泊分野の技能測定試験は結果待ち（2026-08-20 発表予定）',
      route: '在留資格変更の必要書類を担当者と確認中'
    }
  },
  {
    id: 'm03', no: 'P-20260715-0002', name: '张 伟', pinyin: 'ZHANG WEI', avatar: '张',
    gender: 'male', birth: '1989-06-18', jlpt: 'N2 合格', skillExam: '工業製品製造業 合格',
    qualificationEvidence: { jlpt: true, skill: true }, visa: '特定技能2号', visaLimit: '2027-08-01', residenceCard: '確認済み',
    residence: 'jp', region: '大阪府大阪市', membership: 'active', identity: 'verified',
    readiness: 'immigration_ready', employment: 'offer',
    staff: '高橋（サンプル）', wishFields: ['manufacturing'], email: null, snsType: 'wechat', snsId: 'zw_demo', joinDate: '2026-07-15'
  },
  {
    id: 'm04', no: 'P-20260718-0004', name: '刘 芳', pinyin: 'LIU FANG', avatar: '刘',
    gender: 'female', birth: '2003-11-05', jlpt: 'N3 合格',
    residence: 'cn', region: '遼寧省大連市', membership: 'active', identity: 'verified',
    readiness: 'not_ready', employment: 'none',
    staff: '佐藤（サンプル）', wishFields: ['care'], email: null, snsType: 'wechat', snsId: 'lf_demo', joinDate: '2026-07-18'
  },
  {
    id: 'm05', no: 'P-20260720-0005', name: '陈 静', pinyin: 'CHEN JING', avatar: '陈',
    gender: 'female', birth: '1983-03-24', jft: '合格', skillExam: '外食業 合格', qualificationEvidence: { jft: true, skill: true },
    visa: '特定技能1号', visaLimit: '2027-06-20', residenceCard: '確認済み',
    residence: 'jp', region: '愛知県名古屋市', membership: 'active', identity: 'verified',
    readiness: 'work_ready', employment: 'working',
    staff: '高橋（サンプル）', wishFields: ['restaurant'], email: 'chen.j.demo@example.com', snsType: 'wechat', snsId: 'cj_demo', joinDate: '2026-06-20'
  },
  {
    id: 'm06', no: 'P-20260722-0006', name: '杨 光', pinyin: 'YANG GUANG', avatar: '杨',
    gender: 'prefer_not_to_say', birth: '2000-02-29',
    residence: 'jp', region: '千葉県船橋市', membership: 'active', identity: 'in_progress',
    readiness: 'not_ready', employment: 'none',
    staff: '（未割当）', wishFields: ['transport'], email: null, snsType: 'wechat', snsId: 'yg_demo', joinDate: '2026-07-22'
  },
  {
    id: 'm07', no: 'P-20260725-0007', name: '赵 敏', pinyin: 'ZHAO MIN', avatar: '赵',
    birth: '1974-08-06', jlpt: 'N5 合格',
    residence: 'cn', region: '吉林省長春市', membership: 'active', identity: 'verified',
    readiness: 'not_ready', employment: 'none',
    staff: '佐藤（サンプル）', wishFields: ['food_mfg'], email: null, snsType: 'wechat', snsId: 'zm_demo', joinDate: '2026-07-25'
  },
  {
    id: 'm08', no: 'P-20260730-0008', name: '孙 琳', pinyin: 'SUN LIN', avatar: '孙',
    gender: 'female', birth: '2007-10-13', jlpt: 'N4 合格', skillExam: '宿泊 合格',
    residence: 'jp', region: '東京都足立区', membership: 'applied', identity: 'unverified',
    readiness: 'not_ready', employment: 'none',
    staff: '（未割当）', wishFields: ['accommodation'], email: 'sun.lin.demo@example.com', snsType: 'line', snsId: 'sl_line_demo', joinDate: '2026-08-05',
    contactTime: '平日 19:00以降', extraContacts: [{ kind: 'wechat', value: 'sl_wx_demo', at: '2026-08-05 21:10' }]
  },
  /* 2026-10-15 追加: 日本在住のベトナム国籍の会員（架空） */
  {
    id: 'm09', no: 'P-20260801-0009', name: 'Nguyễn Văn An（架空）', pinyin: 'NGUYEN VAN AN', avatar: 'N',
    gender: 'male', birth: '1999-05-20', nationality: 'vn', jlpt: 'N4 合格',
    residence: 'jp', region: '埼玉県川口市', membership: 'applied', identity: 'unverified',
    readiness: 'not_ready', employment: 'none',
    staff: '（未割当）', wishFields: ['food_mfg'], email: null, phone: '+81 80-0000-0009', snsType: 'whatsapp', snsId: '+84 90-000-0009', joinDate: '2026-08-01'
  }
];

/* ---------- 企業（架空・「サンプル」を冠する） ---------- */
const COMPANIES = [
  {
    id: 'c01', name: 'サンプル食品株式会社', area: '埼玉県さいたま市', field: 'food_mfg',
    contact: '人事部 田中（サンプル）', employees: '120名', foreign: '外国人雇用あり（12名）',
    tradeStatus: '取引中', referStatus: 'approved', referNote: '紹介可（再審査 2027-01）',
    housing: '借上げ社宅あり', checkedAt: '2026-06-10'
  },
  {
    id: 'c02', name: 'サンプルフードサービス株式会社', area: '東京都台東区', field: 'restaurant',
    contact: '採用担当 鈴木（サンプル）', employees: '340名', foreign: '外国人雇用あり（28名）',
    tradeStatus: '取引中', referStatus: 'approved', referNote: '紹介可（再審査 2026-12）',
    housing: '住宅手当あり', checkedAt: '2026-05-22'
  },
  {
    id: 'c03', name: 'サンプルケアサービス株式会社', area: '千葉県柏市', field: 'care',
    contact: '施設長 伊藤（サンプル）', employees: '85名', foreign: '外国人雇用なし（初受入）',
    tradeStatus: '取引中', referStatus: 'reviewing', referNote: '審査中（受入体制の確認中）',
    housing: '寮あり', checkedAt: '2026-07-28'
  },
  {
    id: 'c04', name: 'サンプル建設工業株式会社', area: '埼玉県川越市', field: 'construction',
    contact: '総務部 渡辺（サンプル）', employees: '64名', foreign: '外国人雇用あり（6名）',
    tradeStatus: '取引中', referStatus: 'blocked', referNote: '建設業務: 紹介主体はパートナー協同組合（組合員として確認済み）。情報提供契約の締結まで紹介停止',
    housing: '寮あり', checkedAt: '2026-07-01'
  },
  {
    id: 'c05', name: 'サンプル金属工業株式会社', area: '群馬県太田市', field: 'manufacturing',
    contact: '製造部 小林（サンプル）', employees: '210名', foreign: '外国人雇用あり（19名）',
    tradeStatus: '取引中', referStatus: 'approved', referNote: '紹介可（再審査 2027-02）',
    housing: '借上げ社宅あり', checkedAt: '2026-06-30'
  },
  {
    id: 'c06', name: 'サンプルリゾートホテル株式会社', area: '長野県松本市', field: 'accommodation',
    contact: '支配人 山本（サンプル）', employees: '150名', foreign: '外国人雇用あり（9名）',
    tradeStatus: '取引中', referStatus: 'approved', referNote: '紹介可（再審査 2026-11）',
    housing: '寮あり（個室）', checkedAt: '2026-07-05'
  }
];

/* ---------- 求人マスター（架空）
 * approval: draft → first_approved → approved / reapproval_needed
 * legalGate: 'blocked' の求人は会員へ提案してはならない（要件書 15.1） ---------- */
const JOBS = [
  {
    id: 'j01', companyId: 'c01', field: 'food_mfg', version: 3,
    title: { ja: 'そう菜製造スタッフ（ライン・盛付）', zh: '熟食制造员工（流水线·摆盘）' },
    area: '埼玉県さいたま市', salary: { ja: '月給 掲載準備中', zh: '月薪 准备刊登中' },
    tags: { ja: ['寮・社宅相談可', '中国語スタッフ在籍', '未経験可'], zh: ['可协商宿舍', '有中文员工', '可无经验'] },
    hours: '8:00-17:00（休憩60分）', holidays: '週休2日（シフト制）',
    duties: { ja: ['そう菜の盛付・計量・包装', '食材の下処理・仕込み', '衛生管理・清掃'], zh: ['熟食摆盘·计量·包装', '食材预处理·备料', '卫生管理·清扫'] },
    requirements: { ja: '日本語: 日常会話（JFT-Basic以上目安） / 技能: 飲食料品製造業 技能測定試験 合格', zh: '日语: 日常会话（JFT-Basic以上为参考） / 技能: 食品饮料制造业技能测定考试合格' },
    routes: '日本在住者・中国在住者の両方',
    approval: 'approved', approvedBy: ['高橋（サンプル）', '山口（サンプル・承認者）'], approvedAt: '2026-08-03',
    legalGate: 'ok', legalCategory: '一般（有料職業紹介の取扱範囲）',
    interpreter: 'あり（面接時）', interview: 'Zoom（候補日: 応相談）'
  },
  {
    id: 'j02', companyId: 'c02', field: 'restaurant', version: 1,
    title: { ja: 'ラーメン店 ホール・キッチンスタッフ', zh: '拉面店 大堂·厨房员工' },
    area: '東京都台東区', salary: { ja: '月給 掲載準備中', zh: '月薪 准备刊登中' },
    tags: { ja: ['駅チカ', 'まかない付き', '中国語OK'], zh: ['近车站', '含员工餐', '可用中文'] },
    hours: '10:00-19:00 / 12:00-21:00（シフト制・休憩60分）', holidays: '月8-9日（シフト制）',
    duties: { ja: ['接客・配膳・レジ', '調理補助・仕込み', '店内清掃'], zh: ['接待·上菜·收银', '烹饪辅助·备料', '店内清扫'] },
    requirements: { ja: '日本語: 接客できる日常会話 / 技能: 外食業 技能測定試験 合格', zh: '日语: 可接待客人的日常会话 / 技能: 餐饮业技能测定考试合格' },
    routes: '日本在住者',
    approval: 'approved', approvedBy: ['佐藤（サンプル）', '山口（サンプル・承認者）'], approvedAt: '2026-07-18',
    legalGate: 'ok', legalCategory: '一般（有料職業紹介の取扱範囲）',
    interpreter: 'あり（希望時）', interview: 'Zoom（確定済み分あり）'
  },
  {
    id: 'j03', companyId: 'c03', field: 'care', version: 2,
    title: { ja: '介護スタッフ（特別養護老人ホーム）', zh: '护理员工（特别养护老人院）' },
    area: '千葉県柏市', salary: { ja: '月給 掲載準備中', zh: '月薪 准备刊登中' },
    tags: { ja: ['寮あり', '研修充実', '夜勤相談可'], zh: ['有宿舍', '培训完善', '夜班可协商'] },
    hours: '7:00-16:00 / 10:00-19:00（シフト制）', holidays: '4週8休',
    duties: { ja: ['入浴・食事・移動の介助', '記録の入力', 'レクリエーション補助'], zh: ['洗浴·用餐·移动协助', '记录输入', '文娱活动辅助'] },
    requirements: { ja: '日本語: JLPT N4以上目安＋介護日本語評価試験 / 技能: 介護技能評価試験 合格', zh: '日语: JLPT N4以上为参考＋护理日语评价考试 / 技能: 护理技能评价考试合格' },
    routes: '日本在住者・中国在住者の両方',
    approval: 'first_approved', approvedBy: ['佐藤（サンプル）'], approvedAt: null,
    approvalNote: '承認者の確認待ち（受入企業の体制審査が完了してから）',
    legalGate: 'ok', legalCategory: '一般（有料職業紹介の取扱範囲）',
    interpreter: 'あり', interview: 'Zoom'
  },
  {
    id: 'j04', companyId: 'c04', field: 'construction', version: 1,
    title: { ja: '型枠工事作業員', zh: '模板工程作业员' },
    area: '埼玉県川越市', salary: { ja: '月給 掲載準備中', zh: '月薪 准备刊登中' },
    tags: { ja: ['寮あり', '資格取得支援'], zh: ['有宿舍', '资格取得支援'] },
    hours: '8:00-17:00（休憩90分）', holidays: '日曜・祝日ほか',
    duties: { ja: ['型枠の加工・組立・解体', '資材の運搬', '現場の整理整頓'], zh: ['模板加工·组装·拆卸', '材料搬运', '现场整理'] },
    requirements: { ja: '技能: 建設分野 技能評価試験 合格', zh: '技能: 建筑领域技能评价考试合格' },
    routes: '（提案停止中）紹介主体: パートナー協同組合（無料職業紹介事業）',
    approval: 'approved', approvedBy: ['高橋（サンプル）', '山口（サンプル・承認者）'], approvedAt: '2026-07-10',
    legalGate: 'blocked',
    legalCategory: '建設業務（株式会社パートナーの有料職業紹介では取扱不可。パートナー協同組合の無料職業紹介事業で取り扱う）',
    legalNote: '紹介主体（placement_operator）はパートナー協同組合、求人企業は組合員として確認済みです。株式会社パートナーと同組合の情報提供契約、および本人の第三者提供同意が登録・承認されるまで、システムが提案作成をブロックしています。',
    interpreter: 'あり', interview: '未設定'
  },
  {
    id: 'j05', companyId: 'c05', field: 'manufacturing', version: 4,
    title: { ja: '金属プレス加工オペレーター', zh: '金属冲压加工操作员' },
    area: '群馬県太田市', salary: { ja: '月給 掲載準備中', zh: '月薪 准备刊登中' },
    tags: { ja: ['社宅あり', '経験者歓迎'], zh: ['有员工宿舍', '欢迎有经验者'] },
    hours: '8:15-17:15（2交替の場合あり）', holidays: '週休2日（会社カレンダー）',
    duties: { ja: ['プレス機の操作・金型交換', '製品の検査', '設備の日常点検'], zh: ['冲压机操作·模具更换', '产品检查', '设备日常点检'] },
    requirements: { ja: '技能: 工業製品製造業 技能評価試験（機械加工）合格', zh: '技能: 工业产品制造业技能评价考试（机械加工）合格' },
    routes: '日本在住者',
    approval: 'reapproval_needed', approvedBy: ['高橋（サンプル）'], approvedAt: null,
    approvalNote: '賃金・手当（重要項目）が変更されたため再承認が必要（v3→v4）。再承認まで新規提案不可。',
    legalGate: 'ok', legalCategory: '一般（有料職業紹介の取扱範囲）',
    interpreter: 'なし', interview: 'Zoom'
  },
  {
    id: 'j06', companyId: 'c06', field: 'accommodation', version: 2,
    title: { ja: 'リゾートホテル フロント・客室スタッフ', zh: '度假酒店 前台·客房员工' },
    area: '長野県松本市', salary: { ja: '月給 掲載準備中', zh: '月薪 准备刊登中' },
    tags: { ja: ['個室寮あり', '食事補助', '中国語歓迎'], zh: ['有单人间宿舍', '餐费补助', '欢迎中文'] },
    hours: '7:00-16:00 / 13:00-22:00（シフト制）', holidays: '月8-10日（シフト制）',
    duties: { ja: ['チェックイン・チェックアウト対応', '客室清掃・整備', '館内案内・電話対応'], zh: ['入住·退房手续', '客房清扫·整备', '馆内向导·电话应对'] },
    requirements: { ja: '日本語: 接客会話 / 技能: 宿泊分野 技能測定試験 合格', zh: '日语: 接待会话 / 技能: 住宿领域技能测定考试合格' },
    routes: '日本在住者',
    approval: 'approved', approvedBy: ['佐藤（サンプル）', '山口（サンプル・承認者）'], approvedAt: '2026-07-08',
    legalGate: 'ok', legalCategory: '一般（有料職業紹介の取扱範囲）',
    interpreter: 'あり（希望時）', interview: 'Zoom'
  }
];

/* ---------- 個別求人提案（m02宛・スナップショット） ----------
 * legalGate:'blocked' の求人IDをここに入れないこと（check.mjsが検査）。 */
const PROPOSALS = [
  {
    id: 'p01', memberId: 'm02', jobId: 'j01', snapshotVersion: 3,
    proposedAt: '2026-08-06', deadline: '2026-08-13', deadlineNote: { ja: '5営業日', zh: '5个工作日' },
    status: 'pending',
    staff: '佐藤（サンプル）',
    message: {
      ja: '技能実習で経験されたそう菜製造の現場です。寮の相談も可能です。在留資格変更の手続経路は担当者が確認済みです。',
      zh: '这是您在技能实习中有经验的熟食制造现场。宿舍可协商。在留资格变更的手续路径已由负责人确认。'
    },
    /* 紹介は紹介登録者のみ（条件付き提案は行わない・2026-09-10）。未達条件の欄は空にする */
    unmet: []
  },
  {
    id: 'p02', memberId: 'm02', jobId: 'j02', snapshotVersion: 1,
    proposedAt: '2026-07-21', deadline: '2026-07-28', deadlineNote: { ja: '5営業日', zh: '5个工作日' },
    status: 'accepted', respondedAt: '2026-07-22',
    staff: '佐藤（サンプル）',
    message: {
      ja: '駅から近く、中国語を話せるスタッフが在籍している店舗です。',
      zh: '离车站近，店内有会说中文的员工。'
    },
    unmet: []
  },
  {
    id: 'p03', memberId: 'm02', jobId: 'j06', snapshotVersion: 2,
    proposedAt: '2026-07-10', deadline: '2026-07-17', deadlineNote: { ja: '5営業日', zh: '5个工作日' },
    status: 'expired',
    staff: '佐藤（サンプル）',
    message: {
      ja: '接客のお仕事に興味があるとのことでしたのでご提案しました。',
      zh: '因您对接待类工作有兴趣，特此推荐。'
    },
    unmet: [
      { ja: '宿泊分野の技能測定試験が結果待ちです（2026-08-20 発表予定）', zh: '住宿领域技能测定考试结果待发布（预计2026-08-20公布）' }
    ],
    expiredNote: {
      ja: '期限までに回答がなかったため期限切れになりました。無回答は同意・応募・辞退のいずれともみなされません。再提案を希望する場合は担当者へご相談ください。',
      zh: '因未在期限内回复，本提案已过期。未回复不视为同意、应聘或拒绝。如希望重新提案请与负责人联系。'
    }
  }
];

/* ---------- 選考（m02 × j02） ---------- */
const SELECTIONS = [
  {
    id: 's01', memberId: 'm02', proposalId: 'p02', jobId: 'j02',
    stage: 'interview',
    steps: [
      { id: 'apply',       ja: '応募・書類確認', date: '2026-07-23', state: 'done', note: '企業へ提案資料を共有済み（本人同意 2026-07-22）' },
      { id: 'interview',   ja: 'Zoom面接',       date: '2026-08-12', state: 'current', note: '10:00-10:45（日本時間）／通訳同席あり' },
      { id: 'offer',       ja: '内定・条件確認', date: null, state: 'todo', note: '' },
      { id: 'immigration', ja: '在留手続',       date: null, state: 'todo', note: '' },
      { id: 'start',       ja: '就労開始',       date: null, state: 'todo', note: '' }
    ],
    nextAction: {
      ja: '8月12日（水）10:00からのZoom面接に参加してください。前日にWeChatでリマインドをお送りします。',
      zh: '请参加8月12日（周三）10:00开始的Zoom面试。前一天会通过微信提醒您。'
    },
    zoom: 'https://zoom.example.com/j/000-demo-000（サンプル）',
    interpreter: 'あり（担当: 佐藤）', timezone: '日本時間（JST）'
  }
];

/* ---------- 企業共有リンク（要件書 10.6） ---------- */
const SHARES = [
  {
    id: 'sh01', memberId: 'm02', jobId: 'j02', companyId: 'c02',
    consentAt: '2026-07-31', issuedAt: '2026-08-01', expiry: '2026-08-15', days: 14, status: 'active',
    materials: ['履歴書（承認済み v2）', '職務経歴書（承認済み v1）', '企業向けプロフィールPDF（v2）'],
    recipients: [
      { name: '鈴木（サンプル）', email: 's.suzuki@example.co.jp', verified: '2026-08-01 14:22', views: 3, downloads: 1, lastAccess: '2026-08-05 09:47' },
      { name: '人事部 松本（サンプル）', email: 'jinji.demo@example.co.jp', verified: null, views: 0, downloads: 0, lastAccess: null }
    ]
  },
  {
    id: 'sh02', memberId: 'm05', jobId: 'j01', companyId: 'c01',
    consentAt: '2026-06-28', issuedAt: '2026-07-01', expiry: '2026-07-08', days: 7, status: 'expired',
    materials: ['履歴書（承認済み v1）'],
    recipients: [
      { name: '田中（サンプル）', email: 't.tanaka@example.co.jp', verified: '2026-07-01 10:05', views: 5, downloads: 2, lastAccess: '2026-07-07 18:30' }
    ]
  }
];

/* ---------- 相談・通報チケット（匿名なし） ---------- */
const TICKETS = [
  {
    id: 't01', by: 'member', memberId: 'm02', name: '李 明',
    category: '就職・転職相談', urgency: '通常',
    openedAt: '2026-08-05', slaDue: '2026-08-12', status: 'in_progress',
    title: '在留期限と転職のタイミングについて相談したい',
    staff: '佐藤（サンプル）',
    log: [
      { at: '2026-08-05 19:12', who: '本人', text: '在留期限が来年3月なので、いつまでに内定が必要か知りたいです。' },
      { at: '2026-08-06 10:30', who: '佐藤', text: '受付しました。WeChatで詳細をお伺いします（本日中に連絡します）。' }
    ]
  },
  {
    id: 't02', by: 'nonmember', name: '周 华（非会員）', contact: 'WeChat: zh_demo_contact',
    category: '金銭要求の通報', urgency: '高',
    openedAt: '2026-08-03', slaDue: '2026-08-10', status: 'responded',
    title: '仲介者を名乗る人物から保証金を要求された',
    staff: '山口（サンプル・承認者）',
    idNote: '本人確認待ち（WeChatビデオで事情聴取予定）',
    log: [
      { at: '2026-08-03 21:40', who: '本人', text: '「紹介するので保証金が必要」と言われました。払う必要はありますか。' },
      { at: '2026-08-04 09:15', who: '山口', text: '株式会社パートナーは保証金・違約金を一切求めません。支払わないでください。詳細をWeChatでお聞きします。' }
    ]
  },
  {
    id: 't03', by: 'member', memberId: 'm01', name: '王 丽',
    category: '手続・生活相談', urgency: '通常',
    openedAt: '2026-07-30', slaDue: '2026-08-06', status: 'closed', closedAt: '2026-08-01',
    title: '中国からの登録に必要な書類を知りたい',
    staff: '佐藤（サンプル）',
    log: [
      { at: '2026-07-30 20:02', who: '本人', text: '青島在住です。何を準備すればよいですか。' },
      { at: '2026-07-31 11:00', who: '佐藤', text: '旅券と学歴・職歴のわかる資料からで大丈夫です。順番にご案内します。' },
      { at: '2026-08-01 09:00', who: '佐藤', text: '（クローズ）WeChatで案内済み。' }
    ]
  }
];

/* ---------- お知らせ（会員向け・サイト内通知が正式記録） ---------- */
const NOTICES = [
  {
    id: 'n01', memberId: 'm02', at: '2026-08-06', kind: 'proposal',
    title: { ja: '新しい求人のご提案があります（回答期限: 8月13日）', zh: '有新的职位提案（回复期限: 8月13日）' },
    body: { ja: 'そう菜製造スタッフのご提案です。「求人提案」から内容を確認し、回答してください。', zh: '这是熟食制造员工的提案。请在「职位提案」中确认内容并回复。' },
    link: 'proposal.html?id=p01'
  },
  {
    id: 'n02', memberId: 'm02', at: '2026-08-04', kind: 'selection',
    title: { ja: 'Zoom面接の日時が確定しました（8月12日 10:00）', zh: 'Zoom面试时间已确定（8月12日 10:00）' },
    body: { ja: '面接の詳細は「選考・手続」で確認できます。前日にWeChatでもご連絡します。', zh: '面试详情可在「选考·手续」中确认。前一天也会通过微信联系您。' },
    link: 'selection.html'
  },
  {
    id: 'n03', memberId: 'm02', at: '2026-07-20', kind: 'info',
    title: { ja: '履歴書（v2）が承認されました', zh: '简历（v2）已通过审核' },
    body: { ja: '担当者の確認が完了し、提案に使用できる状態になりました。', zh: '负责人已确认完毕，可用于职位提案。' },
    link: 'documents.html'
  }
];

/* ---------- 手動連絡タスク（管理側・会員が登録した SNS 等の外部連絡） ---------- */
const CONTACT_TASKS = [
  { id: 'ct01', memberId: 'm01', channel: 'WeChat', due: '2026-08-08', status: 'open',
    title: '本人確認ビデオ通話の日程調整（王 丽さん）', staff: '佐藤（サンプル）' },
  { id: 'ct02', memberId: 'm02', channel: 'WeChat', due: '2026-08-11', status: 'open',
    title: 'Zoom面接前日リマインド送信（李 明さん）', staff: '佐藤（サンプル）' },
  { id: 'ct03', memberId: 'm07', channel: 'WeChat', due: '2026-08-05', status: 'overdue',
    title: 'パスポートの写しの再提出依頼（赵 敏さん）', staff: '佐藤（サンプル）' },
  { id: 'ct04', memberId: 'm03', channel: 'メール', due: '2026-08-07', status: 'open',
    title: '内定条件書の受領確認（张 伟さん）', staff: '高橋（サンプル）' }
];

/* ---------- 機能スイッチ（要件書 20章より転記） ---------- */
const FLAGS = [
  { id: 'public_registration',          name: '一般会員登録',             state: 'on',  note: '運用準備後に有効' },
  { id: 'mainland_china_registration',  name: '中国在住者登録',           state: 'on',  note: '実機試験後に有効（モックでは有効表示）' },
  { id: 'job_proposals',                name: '個別求人提案',             state: 'on',  note: '承認フロー確認後に有効' },
  { id: 'conditional_proposals',        name: '資格未達の条件付き提案',   state: 'off', note: '無効を維持（紹介は紹介登録者のみ・2026-09-10）' },
  { id: 'company_guest_sharing',        name: '企業ゲスト共有',           state: 'on',  note: '同意・誤送信対応確認後に有効' },
  { id: 'pr_video',                     name: 'PR動画',                   state: 'off', note: 'DISABLED_DEFAULT' },
  { id: 'external_auto_notifications',  name: '外部自動通知',             state: 'off', note: 'DISABLED_DEFAULT（手動連絡タスクで運用）' },
  { id: 'company_broadcast',            name: '企業向け定期配信',         state: 'off', note: 'DISABLED_DEFAULT' },
  { id: 'construction_job_route',       name: '建設業務の提案',           state: 'off', note: '適法経路確認まで無効（operator別）' },
  { id: 'referral_partner_cooperative', name: '協同組合への情報提供',     state: 'off', note: '本人のオプトイン同意と契約締結まで無効' },
  { id: 'overseas_placement',           name: '国外にわたる職業紹介',     state: 'on',  note: '変更届出が受理済み。相手先国=中華人民共和国・取扱開始2026-08-27。証憑の相手先国の範囲だけが開く' },
  { id: 'self_application_route',       name: '本人申請ルート',           state: 'off', note: '運用・必要書類確定後に有効' },
  { id: 'sending_organization_route',   name: '送出機関ルート',           state: 'off', note: '契約・資格確認後に有効' },
  { id: 'yingpin_connector',            name: '櫻聘連携',                 state: 'off', note: 'DISABLED_DEFAULT（当面使用しない）' },
  { id: 'senior_member_features',       name: '先輩会員',                 state: 'off', note: '将来実装' }
];

/* ---------- 監査ログ（サンプル） ---------- */
const AUDIT = [
  { at: '2026-08-06 09:12', actor: '佐藤（担当）',   action: '求人提案を作成', target: 'p01（m02 × j01 v3）' },
  { at: '2026-08-06 09:12', actor: 'システム',       action: 'サイト内通知を作成', target: 'n01（m02宛）' },
  { at: '2026-08-05 17:40', actor: '山口（承認者）', action: '求人を承認（2人目）', target: 'j01 v3' },
  { at: '2026-08-05 16:02', actor: '高橋（担当）',   action: '求人を承認（1人目）', target: 'j01 v3' },
  { at: '2026-08-05 09:47', actor: '企業ゲスト s.suzuki@example.co.jp', action: '共有資料を閲覧', target: 'sh01（履歴書 v2）' },
  { at: '2026-08-04 15:20', actor: '佐藤（担当）',   action: '面接日時を確定', target: 's01（2026-08-12 10:00）' },
  { at: '2026-08-03 11:05', actor: '山口（承認者）', action: '共有リンク発行を承認', target: 'sh01（c02宛 2名・14日）' },
  { at: '2026-08-01 14:22', actor: '企業ゲスト s.suzuki@example.co.jp', action: 'メール確認コードで認証', target: 'sh01' },
  { at: '2026-07-31 18:30', actor: '会員 m02',       action: '企業への資料共有に同意', target: 'sh01（対象: 履歴書v2ほか / 期間14日）' },
  { at: '2026-07-28 10:15', actor: 'システム',       action: '提案を期限切れに変更', target: 'p03（無回答・同意とみなさない）' },
  { at: '2026-07-22 20:41', actor: '会員 m02',       action: '提案に回答（希望する）', target: 'p02' },
  { at: '2026-07-15 13:00', actor: '佐藤（担当）',   action: '本人確認を完了（WeChatビデオ）', target: 'm02' },
  { at: '2026-07-12 21:09', actor: 'システム',       action: '会員登録（本人確認前）', target: 'm02（メールあり）' }
];

/* ---------- 同意履歴（m02のサンプル・要件書 14.1） ---------- */
const CONSENTS = [
  // m01(王丽): 登録時の基本同意のみ(8/1申込・本人確認前)
  { id: 'cs08', memberId: 'm01', kind: 'terms', purpose: 'パートナー求職会員規約', version: 'v0.1-draft', lang: 'zh', at: '2026-08-01 19:12', status: 'active' },
  { id: 'cs09', memberId: 'm01', kind: 'privacy', purpose: '個人情報の利用', version: 'v0.1-draft', lang: 'zh', at: '2026-08-01 19:12', status: 'active' },
  { id: 'cs01', memberId: 'm02', kind: 'terms', purpose: 'パートナー求職会員規約', version: 'v0.1-draft', lang: 'ja', at: '2026-07-12 21:09', status: 'active' },
  { id: 'cs02', memberId: 'm02', kind: 'privacy', purpose: '個人情報の利用', version: 'v0.1-draft', lang: 'ja', at: '2026-07-12 21:09', status: 'active' },
  { id: 'cs03', memberId: 'm02', kind: 'placement', purpose: '求職申込み・職業紹介', version: 'v1.0', lang: 'ja', at: '2026-07-15 13:05', status: 'active' },
  { id: 'cs04', memberId: 'm02', kind: 'job_proposal', purpose: '個別求人提案', version: 'v1.0', lang: 'ja', at: '2026-07-15 13:05', status: 'active' },
  { id: 'cs05', memberId: 'm02', kind: 'company_share', purpose: '特定企業への資料共有（サンプルフードサービス株式会社宛）', version: 'v1.0', lang: 'ja', at: '2026-07-31 18:30', status: 'active',
    detail: '対象: 履歴書v2・職務経歴書v1・プロフィールPDF v2 / 目的: 選考 / 期間: 14日' },
  { id: 'cs06', memberId: 'm02', kind: 'notification', purpose: 'お知らせ・外部通知（WeChat）', version: 'v1.0', lang: 'ja', at: '2026-07-12 21:09', status: 'active' },
  { id: 'cs07', memberId: 'm02', kind: 'pr_video', purpose: 'PR動画利用', version: '—', lang: '—', at: null, status: 'none', detail: '未同意（PR動画は任意です。未提出でも不利益はありません）' },
  { id: 'cs09', memberId: 'm02', kind: 'referral_partner_cooperative', purpose: 'パートナー協同組合への情報提供', version: '—', lang: '—', at: null, status: 'none', detail: '未同意（オプトイン。建設業務の提案を受け取る場合に同意します）' },
  { id: 'cs10', memberId: 'm02', kind: 'testimonial', purpose: '公開体験談等の別用途', version: '—', lang: '—', at: null, status: 'none', detail: '未同意（文面は準備中）' }
];

/* ---------- 同意文書の本文（目的別9区分・要件書14.1） ----------
 * 正は supabase/migrations/20260827090000_consent_documents_v1.sql。
 * 文面を直すときは必ずマイグレーション側と一緒に直す。
 * 表示は簡体字が先・日本語が後（2026-08-27決定）。日本語が正文、簡体字は参考訳。
 * terms / privacy は要旨のまま（入会基準・保存年数の確定待ち）。 */
const CONSENT_DOCS = {
  terms: {
    version: 'v0.1-draft', title: 'パートナー求職会員規約（準備中・要旨）',
    zh: '注册·使用·退会均免费。规约主体为株式会社パートナー。退会可随时提出，本公司不会拒绝。正式规约文本准备中，确定后将作为新版本刊登，重要变更时将请求再次同意。',
    ja: '会員登録・サービス利用・退会は無料です。規約の主体は株式会社パートナーです。退会はいつでも申し出ることができ、当社はこれを拒否しません。正式な規約文書は準備中で、確定後に新しい版として掲載し、重要な変更時には再同意をお願いします。'
  },
  privacy: {
    version: 'v0.1-draft', title: '個人情報の利用（準備中・要旨）',
    zh: '使用目的：会员管理、身份确认、职业介绍、面试与选考支援、在留手续指引、咨询应对、通知发送。向第三方提供时，将明示提供对象·目的·项目·期间并取得您的单独同意。同意可随时撤回。正式的隐私政策准备中。',
    ja: '利用目的: 会員管理、本人確認、職業紹介、面接・選考の支援、在留手続の案内、相談対応、お知らせの送付。第三者への提供は、提供先・目的・項目・期間を示して個別の同意を得てから行います。同意はいつでも撤回できます。正式なプライバシーポリシーは準備中です。'
  },
  placement: {
    version: 'v1.0', title: '求職申込み・職業紹介',
    zh: '本同意是为了接受株式会社パートナー（收费职业介绍事业 许可番号 11-ユ-301340）提供的职业介绍（职位的单独提案、面试与选考支援、在留手续指引）。求职者无需负担任何介绍费、会费、保证金或违约金。建筑业务的招聘不由株式会社パートナー办理，而是作为パートナー協同組合的免费职业介绍，向另行同意「向パートナー協同組合提供信息」的会员提案。',
    ja: '株式会社パートナー（有料職業紹介事業 許可番号 11-ユ-301340）による職業紹介（求人の個別提案、面接・選考の支援、在留手続の案内）を受けるための同意です。求職者に紹介料・会費・保証金・違約金の負担は一切ありません。建設業務の求人は株式会社パートナーでは取り扱わず、パートナー協同組合の無料職業紹介として、別の同意（パートナー協同組合への情報提供）をいただいた方にご提案します。'
  },
  job_proposal: {
    version: 'v1.0', title: '個別求人提案',
    zh: '本同意是指负责人根据您的资格、经验与希望，向您单独提案职位。回复（希望应聘·希望咨询·此次不考虑）由您决定，未回复不视为同意。每个提案都设有回复期限（初始为5个工作日，视职位而定）。逾期未回复将视为此次不考虑，不会因此产生任何不利影响。即使选择不考虑，也不会影响此后的职位提案与支援。',
    ja: '担当者があなたの資格・経験・希望に合わせて求人を個別に提案することへの同意です。回答（希望する・相談したい・見送る）はあなたが決め、無回答は同意とみなされません。提案には回答期限があります（初期は5営業日。求人によって異なります）。期限までに回答がない場合は見送りとして扱い、そのことで不利益はありません。見送っても、その後の求人提案や支援に不利益はありません。'
  },
  company_share: {
    version: 'v1.0', title: '特定企業への資料共有',
    zh: '本同意是指在设定的期限内，向指定企业共享您所选择的资料版本。共享对象企业、目的、资料版本与期限，均逐次单独向您确认。撤回同意后，已发出的共享链接自该时点起也无法再浏览（因为企业每次打开时都会确认同意状态）。我们要求共享对象企业不得将资料再转发给第三方。已下载的资料无法通过技术手段收回。',
    ja: '指名された企業へ、あなたが選んだ資料の版を期限付きで共有することへの同意です。企業・目的・資料版・期間ごとに個別に確認します。同意を撤回すると、すでにお渡ししている共有リンクからの閲覧もその時点で止まります（企業が開くたびに同意の有無を確認しているためです）。共有先の企業には、資料を第三者へ再配布しないことを条件としています。ダウンロード済みの資料は技術的に回収できません。'
  },
  pr_video: {
    version: 'v1.0', title: 'PR動画利用',
    zh: '本同意涉及PR视频的拍摄、保存以及向企业的限定共享。PR视频为自愿提交，未提交不会产生任何不利影响。不会在社交媒体等平台向公众公开。',
    ja: 'PR動画の撮影・保存・企業への限定共有に関する同意です。PR動画は任意で、未提出でも不利益はありません。SNS等への一般公開はしません。'
  },
  notification: {
    version: 'v1.0', title: 'お知らせ・外部通知',
    zh: '本同意是指以站内通知作为正式记录，并接受通过WeChat等方式的辅助联络。',
    ja: 'サイト内のお知らせを正式な記録とし、WeChat等での補助連絡を受け取ることへの同意です。'
  },
  referral_partner_cooperative: {
    version: 'v1.0', title: 'パートナー協同組合への情報提供',
    zh: 'パートナー協同組合（法人番号 7030005007147）是与株式会社パートナー不同的法人。建筑业务的招聘由该协同组合以免费职业介绍的方式办理。本同意是为了让您能够收到该协同组合的提案。提供的仅限于提案所需的最小限度信息，不包括咨询·举报的内容、身份证原件、以及在其他介绍主体处的提案·选考记录。即使不同意，也不会影响您从株式会社パートナー获得的提案与支援。同意可随时撤回，撤回后不再进行新的提供。何人的信息、于何时、为哪个案件提供给了该协同组合，均可在本页面确认。',
    ja: 'パートナー協同組合（法人番号 7030005007147）は株式会社パートナーとは別の法人です。建設業務の求人は同組合が無料職業紹介として取り扱います。この同意は、あなたが同組合からの提案を受け取れるようにするためのものです。渡すのは提案に必要な最小限の情報だけで、相談・通報の内容、身分証の原本、他の紹介主体での提案・選考の履歴は渡しません。同意しなくても、株式会社パートナーからの提案・支援に不利益はありません。同意はいつでも撤回でき、撤回後は新しい提供を行いません。誰の情報を・いつ・どの案件のために渡したかは、この画面で確認できます。'
  },
  testimonial: {
    version: 'v0.2-draft', title: '公開体験談等の別用途',
    zh: '本同意是指公开您以自己的语言讲述的体验谈等内容（与面向企业的PR视频是不同的同意）。公开场所仅限于株式会社パートナー运营的本网站，不会刊登在其他网站、社交媒体或印刷物上。姓名以英文缩写或化名显示，不使用真实姓名。刊登期限不作限定（无期限）。同意可随时撤回，收到撤回申请后，我们会删除已公开的体验谈。',
    ja: '体験談などをあなたの言葉で公開させていただく場合の同意です（企業向けのPR動画とは別の同意です）。公開する場所は株式会社パートナーが運営する本サイトに限り、他のサイト・SNS・印刷物には掲載しません。お名前はイニシャルまたは仮名で表示し、実名は出しません。掲載期間は定めません（無期限）。同意はいつでも撤回でき、撤回のお申し出をいただいた場合は、すでに公開している体験談を削除します。'
  }
};

/* ---------- 保存・削除区分（年数は専門家確認後に設定。コード直書き禁止） ---------- */
const RETENTION = [
  { kind: 'プロフィール・連絡先',             period: '（専門家確認後に設定）', hold: 'なし' },
  { kind: '身分証・在留・資格証明',           period: '（専門家確認後に設定）', hold: 'なし' },
  { kind: '履歴書・PR動画',                   period: '（専門家確認後に設定）', hold: 'なし' },
  { kind: '求人提案・選考・紹介記録',         period: '（専門家確認後に設定）', hold: 'なし' },
  { kind: '規約・同意・撤回',                 period: '（専門家確認後に設定）', hold: 'なし' },
  { kind: '相談・通報',                       period: '（専門家確認後に設定）', hold: 't02: 対応継続中のため法的保留' },
  { kind: '監査・セキュリティログ',           period: '（専門家確認後に設定）', hold: 'なし' },
  { kind: '法令・契約上保存が必要な記録',     period: '（専門家確認後に設定）', hold: 'なし' }
];

const DELETION_JOBS = [
  { id: 'd01', target: '退会会員 P-20260601-0002（サンプル）', requestedAt: '2026-07-30', status: '保存期限の設定待ち', note: '保存年数が未設定のため、区分別の期限確定後に実行キューへ入ります。' }
];
