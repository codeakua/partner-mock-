/* =========================================================
 * パートナー求職会員Webシステム モック — サンプルデータ
 * すべて架空のデータです。実在の個人・企業とは関係ありません。
 * 期限計算は MOCK_TODAY を唯一の基準にする（現在時刻での計算は禁止）。
 * 料金額・実績数値・許認可番号はダミーでも記載しない。
 * ======================================================= */

const MOCK_TODAY = '2026-08-06';

/* ---------- 5つの状態軸（要件書 8.5） ----------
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
      not_ready:         { ja: '求人提案不可',     zh: '暂不可提案',     tone: 'muted' },
      proposable:        { ja: '求人提案可能',     zh: '可接收职位提案', tone: 'info' },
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
  },
  education: {
    label: { ja: '教育連携', zh: '教育合作' },
    values: {
      none:            { ja: '未希望',   zh: '未申请',   tone: 'muted' },
      interested:      { ja: '案内希望', zh: '希望了解', tone: 'info' },
      consent_pending: { ja: '同意待ち', zh: '待同意',   tone: 'warn' },
      shared:          { ja: '共有済み', zh: '已共享',   tone: 'info' },
      learning:        { ja: '受講中',   zh: '学习中',   tone: 'ok' },
      finished:        { ja: '終了',     zh: '已结束',   tone: 'muted' },
      withdrawn:       { ja: '撤回',     zh: '已撤回',   tone: 'danger' }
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
  { id: 'proposable',        ja: '求人提案可能',     zh: '可接收职位提案' },
  { id: 'immigration_ready', ja: '在留手続準備完了', zh: '在留手续准备完成' },
  { id: 'work_ready',        ja: '就労開始可能',     zh: '可开始工作' }
];

const CHECKLISTS = {
  proposable: [
    { id: 'profile',  ja: 'プロフィール完成',            note: '基本情報・連絡手段の入力' },
    { id: 'identity', ja: '本人確認済み',                note: 'WeChatビデオ通話などによる本人確認' },
    { id: 'prefs',    ja: '希望条件と連絡手段の確認',    note: '希望職種・勤務地・連絡可能時間' },
    { id: 'docs',     ja: '提案資料（履歴書等）の完成',  note: '履歴書・職務経歴書の確認済み版' },
    { id: 'consent',  ja: '本人の提案意思・共有同意',    note: '個別求人提案への同意' }
  ],
  immigration_ready: [
    { id: 'visa',     ja: '対象在留資格の確認',          note: '在留カード・資格の原本確認（国外在住者は該当なし）' },
    { id: 'skill',    ja: '技能試験・免除根拠の確認',    note: '合格証明または技能実習2号良好修了' },
    { id: 'jp',       ja: '日本語要件の確認',            note: 'JLPT / JFT-Basic 等の証明' },
    { id: 'passport', ja: '旅券の有効期限確認',          note: '原本確認と期限' },
    { id: 'route',    ja: '手続経路の確認',              note: '変更・更新・在留資格認定証明書等' }
  ],
  work_ready: [
    { id: 'immigration', ja: '在留手続の完了',           note: '就労に必要な許可の取得' },
    { id: 'contract',    ja: '雇用条件の最終確認',       note: '雇用条件書の本人確認' },
    { id: 'start',       ja: '入社日・受入準備の確定',   note: '入社日、住居・生活の準備' }
  ]
};

/* ---------- 会員（架空） ---------- */
const MEMBERS = [
  {
    id: 'm01', no: 'P-20260801-0003',
    name: '王 丽', pinyin: 'WANG LI', avatar: '王',
    residence: 'cn', region: '山東省青島市', birth: '1998-04-12',
    nationality: 'cn', wechat: 'wl_demo_0801', email: null, phone: '+86 130-0000-0000',
    lang: 'zh', contactPref: 'WeChat', contactTime: '平日 19:00-22:00（中国時間）',
    heardFrom: '友人',
    membership: 'active', identity: 'unverified', readiness: 'not_ready',
    employment: 'none', education: 'interested',
    staff: '佐藤（サンプル）',
    visa: null, visaNote: '日本国外在住・対象外',
    jlpt: 'なし', jft: '申込済（2026-09受験予定）', skillExam: '未受験',
    wishFields: ['care', 'food_mfg'], wishArea: '関東・関西',
    joinDate: '2026-08-01',
    check: {
      proposable: { profile: 'met', identity: 'unmet', prefs: 'met', docs: 'unmet', consent: 'unmet' },
      immigration_ready: { visa: 'na', skill: 'unmet', jp: 'unmet', passport: 'unmet', route: 'unmet' },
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
    name: '李 明', pinyin: 'LI MING', avatar: '李',
    residence: 'jp', region: '埼玉県川口市', birth: '1996-11-03',
    nationality: 'cn', wechat: 'lm_demo_0712', email: 'li.ming.demo@example.com', phone: '+81 80-0000-0000',
    lang: 'ja', contactPref: 'WeChat / メール', contactTime: '平日 18:00以降',
    heardFrom: '株式会社パートナー',
    membership: 'active', identity: 'verified', identityDate: '2026-07-15', identityBy: '佐藤（サンプル）', identityMethod: 'WeChatビデオ通話',
    readiness: 'proposable', employment: 'in_selection', education: 'none',
    staff: '佐藤（サンプル）',
    visa: '特定技能1号（飲食料品製造業）', visaLimit: '2027-03-20',
    residenceCard: '確認済み（2026-07-18）', passport: '有効期限 2030-05-11（確認済み）',
    jlpt: 'N4 合格（2024-12）', jft: '合格（2023-11）', skillExam: '飲食料品製造業 合格（2024-03）',
    intern: '技能実習2号 良好修了（そう菜製造業・2023年）',
    wishFields: ['food_mfg', 'restaurant'], wishArea: '埼玉・東京',
    wishStart: '2026-10以降', joinDate: '2026-07-12',
    /* 在留手続準備完了に向けた未達: 宿泊分野の技能試験（j06向け）は結果待ち */
    check: {
      proposable: { profile: 'met', identity: 'met', prefs: 'met', docs: 'met', consent: 'met' },
      immigration_ready: { visa: 'met', skill: 'pending', jp: 'met', passport: 'met', route: 'unmet' },
      work_ready: { immigration: 'unmet', contract: 'unmet', start: 'unmet' }
    },
    checkNotes: {
      skill: '宿泊分野の技能測定試験は結果待ち（2026-08-20 発表予定）',
      route: '在留資格変更の必要書類を担当者と確認中'
    }
  },
  {
    id: 'm03', no: 'P-20260715-0002', name: '张 伟', pinyin: 'ZHANG WEI', avatar: '张',
    residence: 'jp', region: '大阪府大阪市', membership: 'active', identity: 'verified',
    readiness: 'immigration_ready', employment: 'offer', education: 'none',
    staff: '高橋（サンプル）', wishFields: ['manufacturing'], email: null, wechat: 'zw_demo', joinDate: '2026-07-15'
  },
  {
    id: 'm04', no: 'P-20260718-0004', name: '刘 芳', pinyin: 'LIU FANG', avatar: '刘',
    residence: 'cn', region: '遼寧省大連市', membership: 'active', identity: 'verified',
    readiness: 'not_ready', employment: 'none', education: 'learning',
    staff: '佐藤（サンプル）', wishFields: ['care'], email: null, wechat: 'lf_demo', joinDate: '2026-07-18'
  },
  {
    id: 'm05', no: 'P-20260720-0005', name: '陈 静', pinyin: 'CHEN JING', avatar: '陈',
    residence: 'jp', region: '愛知県名古屋市', membership: 'active', identity: 'verified',
    readiness: 'work_ready', employment: 'working', education: 'finished',
    staff: '高橋（サンプル）', wishFields: ['restaurant'], email: 'chen.j.demo@example.com', wechat: 'cj_demo', joinDate: '2026-06-20'
  },
  {
    id: 'm06', no: 'P-20260722-0006', name: '杨 光', pinyin: 'YANG GUANG', avatar: '杨',
    residence: 'jp', region: '千葉県船橋市', membership: 'active', identity: 'in_progress',
    readiness: 'not_ready', employment: 'none', education: 'withdrawn',
    staff: '（未割当）', wishFields: ['transport'], email: null, wechat: 'yg_demo', joinDate: '2026-07-22'
  },
  {
    id: 'm07', no: 'P-20260725-0007', name: '赵 敏', pinyin: 'ZHAO MIN', avatar: '赵',
    residence: 'cn', region: '吉林省長春市', membership: 'active', identity: 'verified',
    readiness: 'not_ready', employment: 'none', education: 'shared',
    staff: '佐藤（サンプル）', wishFields: ['food_mfg'], email: null, wechat: 'zm_demo', joinDate: '2026-07-25'
  },
  {
    id: 'm08', no: 'P-20260730-0008', name: '孙 琳', pinyin: 'SUN LIN', avatar: '孙',
    residence: 'jp', region: '東京都足立区', membership: 'applied', identity: 'unverified',
    readiness: 'not_ready', employment: 'none', education: 'none',
    staff: '（未割当）', wishFields: ['accommodation'], email: 'sun.lin.demo@example.com', wechat: 'sl_demo', joinDate: '2026-08-05'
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
    tradeStatus: '取引中', referStatus: 'blocked', referNote: '建設業務: 適法な紹介主体・経路の証憑確認まで紹介停止',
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
    routes: '（提案停止中）',
    approval: 'approved', approvedBy: ['高橋（サンプル）', '山口（サンプル・承認者）'], approvedAt: '2026-07-10',
    legalGate: 'blocked',
    legalCategory: '建設業務（一般の有料職業紹介では取扱不可）',
    legalNote: '適法な紹介主体・経路（placement_operator / placement_route）の証憑が登録・承認されるまで、システムが提案作成をブロックしています。',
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
      ja: '技能実習で経験されたそう菜製造の現場です。寮の相談も可能です。未達条件が1件ありますが、条件付きでご提案します。',
      zh: '这是您在技能实习中有经验的熟食制造现场。宿舍可协商。有1项未满足条件，作为附条件提案推荐给您。'
    },
    unmet: [
      {
        ja: '在留資格変更の手続経路が確認中です（担当者と確認を進めています）',
        zh: '在留资格变更的手续路径正在确认中（正与负责人确认）'
      }
    ],
    unmetNote: {
      ja: '条件が整わない場合、この提案は取り消されることがあります。取り消しは不利益な記録になりません。',
      zh: '如条件未能满足，本提案可能会被取消。取消不会成为对您不利的记录。'
    }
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

/* ---------- 手動連絡タスク（管理側・WeChat等の外部連絡） ---------- */
const CONTACT_TASKS = [
  { id: 'ct01', memberId: 'm01', channel: 'WeChat', due: '2026-08-08', status: 'open',
    title: '本人確認ビデオ通話の日程調整（王 丽さん）', staff: '佐藤（サンプル）' },
  { id: 'ct02', memberId: 'm02', channel: 'WeChat', due: '2026-08-11', status: 'open',
    title: 'Zoom面接前日リマインド送信（李 明さん）', staff: '佐藤（サンプル）' },
  { id: 'ct03', memberId: 'm07', channel: 'WeChat', due: '2026-08-05', status: 'overdue',
    title: '新我学堂からの連絡状況の確認（赵 敏さん）', staff: '佐藤（サンプル）' },
  { id: 'ct04', memberId: 'm03', channel: 'メール', due: '2026-08-07', status: 'open',
    title: '内定条件書の受領確認（张 伟さん）', staff: '高橋（サンプル）' }
];

/* ---------- 機能スイッチ（要件書 20章より転記） ---------- */
const FLAGS = [
  { id: 'public_registration',          name: '一般会員登録',             state: 'on',  note: '運用準備後に有効' },
  { id: 'mainland_china_registration',  name: '中国在住者登録',           state: 'on',  note: '実機試験後に有効（モックでは有効表示）' },
  { id: 'job_proposals',                name: '個別求人提案',             state: 'on',  note: '承認フロー確認後に有効' },
  { id: 'conditional_proposals',        name: '資格未達の条件付き提案',   state: 'on',  note: '文面承認後に有効' },
  { id: 'company_guest_sharing',        name: '企業ゲスト共有',           state: 'on',  note: '同意・誤送信対応確認後に有効' },
  { id: 'pr_video',                     name: 'PR動画',                   state: 'off', note: 'DISABLED_DEFAULT' },
  { id: 'education_referral',           name: '新我学堂案内',             state: 'on',  note: '別同意・窓口確定後に有効' },
  { id: 'education_staff_portal',       name: '学堂担当者画面',           state: 'off', note: 'DISABLED_DEFAULT' },
  { id: 'learning_snapshots',           name: '学習スナップショット',     state: 'off', note: 'DISABLED_DEFAULT' },
  { id: 'education_subsidy',            name: '教育費補助',               state: 'off', note: 'DISABLED_DEFAULT（決済は作らない）' },
  { id: 'external_auto_notifications',  name: '外部自動通知',             state: 'off', note: 'DISABLED_DEFAULT（手動連絡タスクで運用）' },
  { id: 'company_broadcast',            name: '企業向け定期配信',         state: 'off', note: 'DISABLED_DEFAULT' },
  { id: 'construction_job_route',       name: '建設業務の提案',           state: 'off', note: '適法経路確認まで無効（operator別）' },
  { id: 'self_application_route',       name: '本人申請ルート',           state: 'off', note: '運用・必要書類確定後に有効' },
  { id: 'sending_organization_route',   name: '送出機関ルート',           state: 'off', note: '契約・資格確認後に有効' },
  { id: 'yingpin_connector',            name: '櫻聘連携',                 state: 'off', note: 'DISABLED_DEFAULT（当面使用しない）' },
  { id: 'education_api_connector',      name: '新我学堂API',              state: 'off', note: 'DISABLED_DEFAULT（将来API）' },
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

/* ---------- 教育連携（新我学堂・外部）
 * 新我学堂 = 日中交流センター有限会社が運営する外部教育サービス。
 * 同意済み・割当済みの会員のみ学堂担当者画面に表示される。 ---------- */
const EDUCATION = [
  {
    memberId: 'm01', status: 'interested',
    note: '案内希望（2026-08-02）。共有同意はまだ取得していないため、学校側へは何も送られていません。'
  },
  {
    memberId: 'm07', status: 'shared',
    consentAt: '2026-07-28', consentVersion: 'v1.0',
    sharedItems: ['氏名', '連絡手段（WeChat）', '希望講座の概要（日本語会話）', '希望連絡時間帯', '外部連携ID（EX-2049）'],
    note: '学校からの初回連絡待ち。履歴書・求人情報などは共有していません。'
  },
  {
    memberId: 'm04', status: 'learning',
    consentAt: '2026-07-20', consentVersion: 'v1.0',
    sharedItems: ['氏名', '連絡手段（WeChat）', '希望講座の概要（介護日本語）', '希望連絡時間帯', '外部連携ID（EX-2031）'],
    snapshot: {
      updatedAt: '2026-08-01', source: '新我学堂（手動更新）', version: 'スナップショット v3',
      attendance: '12回中11回出席', period: '2026-06-15 〜（受講中）',
      tests: '第1回テスト 82点 / 第2回テスト 88点', done: 'ひらがな・カタカナ、介護の基本語彙'
    }
  },
  {
    memberId: 'm06', status: 'withdrawn',
    consentAt: '2026-07-01', withdrawnAt: '2026-07-25',
    note: '本人が同意を撤回。学校側へ新規共有は停止済み（撤回はサーバー側で遮断される設計）。'
  }
];

/* ---------- 同意履歴（m02のサンプル・要件書 14.1） ---------- */
const CONSENTS = [
  { id: 'cs01', memberId: 'm02', purpose: 'パートナー求職会員規約', version: 'v1.0', lang: 'ja', at: '2026-07-12 21:09', status: 'active' },
  { id: 'cs02', memberId: 'm02', purpose: '個人情報の利用', version: 'v1.0', lang: 'ja', at: '2026-07-12 21:09', status: 'active' },
  { id: 'cs03', memberId: 'm02', purpose: '求職申込み・職業紹介', version: 'v1.0', lang: 'ja', at: '2026-07-15 13:05', status: 'active' },
  { id: 'cs04', memberId: 'm02', purpose: '個別求人提案', version: 'v1.0', lang: 'ja', at: '2026-07-15 13:05', status: 'active' },
  { id: 'cs05', memberId: 'm02', purpose: '特定企業への資料共有（サンプルフードサービス株式会社宛）', version: 'v1.0', lang: 'ja', at: '2026-07-31 18:30', status: 'active',
    detail: '対象: 履歴書v2・職務経歴書v1・プロフィールPDF v2 / 目的: 選考 / 期間: 14日' },
  { id: 'cs06', memberId: 'm02', purpose: 'お知らせ・外部通知（WeChat）', version: 'v1.0', lang: 'ja', at: '2026-07-12 21:09', status: 'active' },
  { id: 'cs07', memberId: 'm02', purpose: 'PR動画利用', version: '—', lang: '—', at: null, status: 'none', detail: '未同意（PR動画は任意です。未提出でも不利益はありません）' }
];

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
