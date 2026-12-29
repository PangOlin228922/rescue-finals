// =========================================================================
// 主主題 E：電子商務經營模式互動繪圖與無限闖關引擎（Ch11 電子商務）
// 主要關卡專注於 11-2 電子商務的經營模式：
//   1. 電子商務經營模式總圖（B2C / B2B / C2C / B2G + Internet / Intranet / Extranet）
//   2. B2C 五步驟運作流程圖（上網購買、通知送貨、送貨到府、請款、清算）
//   3. 課本實務案例經營模式與網路架構建構
// =========================================================================
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'cs_ecommerce_campaign_v1';
  const SVG_W = 880;
  const SVG_H = 560;
  const WORLD_SIZE = 15;

  const WORLD_THEMES = [
    { name: '世界 1：經營模式啟蒙' },
    { name: '世界 2：實務案例與網路架構' },
    { name: '世界 3：鏡像反轉全圖考驗' },
    { name: '世界 4：電子商務無盡殿堂' }
  ];

  // 所有可拖曳／點擊填入的晶片定義
  const TOKEN_DEFS = {
    // 角色
    consumer:   { label: '消費者',       cat: 'role', fill: '#eff6ff', stroke: '#2563eb', text: '#1e3a8a' },
    enterprise: { label: '企業',         cat: 'role', fill: '#f0fdf4', stroke: '#15803d', text: '#14532d' },
    gov:        { label: '政府',         cat: 'role', fill: '#fef3c7', stroke: '#b45309', text: '#78350f' },
    vendor:     { label: '上下游廠商',   cat: 'role', fill: '#f5f3ff', stroke: '#6d28d9', text: '#4c1d95' },
    store:      { label: '網路商店',     cat: 'role', fill: '#ecfdf5', stroke: '#059669', text: '#065f46' },
    logistics:  { label: '物流業者',     cat: 'role', fill: '#ffedd5', stroke: '#c2410c', text: '#7c2d12' },
    bank:       { label: '金融機構',     cat: 'role', fill: '#fef9c3', stroke: '#a16207', text: '#713f12' },

    // 經營模式
    B2C:        { label: 'B2C',          cat: 'mode', fill: '#dbeafe', stroke: '#1d4ed8', text: '#1e3a8a' },
    B2B:        { label: 'B2B',          cat: 'mode', fill: '#ede9fe', stroke: '#6d28d9', text: '#4c1d95' },
    C2C:        { label: 'C2C',          cat: 'mode', fill: '#cffafe', stroke: '#0e7490', text: '#164e63' },
    B2G:        { label: 'B2G',          cat: 'mode', fill: '#fce7f3', stroke: '#be185d', text: '#831843' },
    INTERNAL:   { label: '企業內部運作', cat: 'mode', fill: '#f1f5f9', stroke: '#475569', text: '#0f172a' },

    // 網路類型
    Internet:   { label: 'Internet',     cat: 'net',  fill: '#e0f2fe', stroke: '#0284c7', text: '#0c4a6e' },
    Intranet:   { label: 'Intranet',     cat: 'net',  fill: '#dcfce7', stroke: '#16a34a', text: '#14532d' },
    Extranet:   { label: 'Extranet',     cat: 'net',  fill: '#fef3c7', stroke: '#d97706', text: '#78350f' },

    // B2C 五步驟（含編號版與無編號版）
    s1_num:     { label: '1. 上網購買產品或服務', cat: 'step', fill: '#dbeafe', stroke: '#1d4ed8', text: '#1e3a8a' },
    s2_num:     { label: '2. 通知送貨',           cat: 'step', fill: '#ffedd5', stroke: '#c2410c', text: '#7c2d12' },
    s3_num:     { label: '3. 送貨到府',           cat: 'step', fill: '#dcfce7', stroke: '#15803d', text: '#14532d' },
    s4_num:     { label: '4. 請款',               cat: 'step', fill: '#fef9c3', stroke: '#a16207', text: '#713f12' },
    s5_num:     { label: '5. 清算',               cat: 'step', fill: '#ede9fe', stroke: '#6d28d9', text: '#4c1d95' },

    s1_raw:     { label: '上網購買產品或服務',    cat: 'step', fill: '#dbeafe', stroke: '#1d4ed8', text: '#1e3a8a' },
    s2_raw:     { label: '通知送貨',              cat: 'step', fill: '#ffedd5', stroke: '#c2410c', text: '#7c2d12' },
    s3_raw:     { label: '送貨到府',              cat: 'step', fill: '#dcfce7', stroke: '#15803d', text: '#14532d' },
    s4_raw:     { label: '請款',                  cat: 'step', fill: '#fef9c3', stroke: '#a16207', text: '#713f12' },
    s5_raw:     { label: '清算',                  cat: 'step', fill: '#ede9fe', stroke: '#6d28d9', text: '#4c1d95' }
  };

  // 輔助強度隨關卡漸消規則
  function getHintProfile(level) {
    if (level <= 2) {
      return { tier: '新手暖身', assistLabel: '完整引導', assistClass: 'full', showChecklist: true, maxHints: 99, solutionMode: 'always' };
    }
    if (level <= 4) {
      return { tier: '基礎實戰', assistLabel: '有限提示', assistClass: 'mid', showChecklist: true, maxHints: 3, solutionMode: 'always' };
    }
    if (level <= 6) {
      return { tier: '進階運用', assistLabel: '模糊提示', assistClass: 'low', showChecklist: false, maxHints: 2, solutionMode: 'after2Fails' };
    }
    if (level <= 9) {
      return { tier: '高階挑戰', assistLabel: '嚴格考驗', assistClass: 'strict', showChecklist: false, maxHints: 1, solutionMode: 'after2Fails' };
    }
    return { tier: '商務大師', assistLabel: '無提示大師', assistClass: 'none', showChecklist: false, maxHints: 0, solutionMode: 'none' };
  }

  // 建立「電子商務經營模式總圖（Page 10）」的槽位定義
  function makeEcosystemSlots(mirror = false, lockSet = new Set()) {
    const mx = (x) => (mirror ? SVG_W - x : x);
    const defs = [
      // 4 個角色槽位
      { id: 'r_consumer',   x: mx(175), y: 270, w: 124, h: 74, expect: 'consumer',   cat: 'role', placeholder: '拖曳角色' },
      { id: 'r_enterprise', x: 440,     y: 270, w: 124, h: 74, expect: 'enterprise', cat: 'role', placeholder: '拖曳角色' },
      { id: 'r_gov',        x: mx(705), y: 270, w: 124, h: 74, expect: 'gov',        cat: 'role', placeholder: '拖曳角色' },
      { id: 'r_vendor',     x: 440,     y: 485, w: 136, h: 74, expect: 'vendor',     cat: 'role', placeholder: '拖曳角色' },

      // 消費者自迴圈（C2C + Internet）
      { id: 'm_c2c',   x: mx(175), y: 62,  w: 84,  h: 34, expect: 'C2C',      cat: 'mode', placeholder: '經營模式' },
      { id: 'n_c2c',   x: mx(175), y: 128, w: 94,  h: 34, expect: 'Internet', cat: 'net',  placeholder: '網路類型' },

      // 企業自迴圈（Intranet）
      { id: 'n_intra', x: 440,     y: 128, w: 94,  h: 34, expect: 'Intranet', cat: 'net',  placeholder: '網路類型' },

      // 消費者 ⇄ 企業（B2C + Internet）
      { id: 'm_b2c',   x: mx(308), y: 238, w: 84,  h: 34, expect: 'B2C',      cat: 'mode', placeholder: '經營模式' },
      { id: 'n_b2c',   x: mx(308), y: 302, w: 94,  h: 34, expect: 'Internet', cat: 'net',  placeholder: '網路類型' },

      // 企業 ⇄ 政府（B2G + Internet）
      { id: 'm_b2g',   x: mx(572), y: 238, w: 84,  h: 34, expect: 'B2G',      cat: 'mode', placeholder: '經營模式' },
      { id: 'n_b2g',   x: mx(572), y: 302, w: 94,  h: 34, expect: 'Internet', cat: 'net',  placeholder: '網路類型' },

      // 企業 ⇄ 上下游廠商（B2B + Extranet）
      { id: 'm_b2b',   x: 374,     y: 380, w: 84,  h: 34, expect: 'B2B',      cat: 'mode', placeholder: '經營模式' },
      { id: 'n_b2b',   x: 508,     y: 380, w: 94,  h: 34, expect: 'Extranet', cat: 'net',  placeholder: '網路類型' }
    ];
    return defs.map((s) => ({
      ...s,
      locked: lockSet.has(s.id),
      value: lockSet.has(s.id) ? s.expect : null
    }));
  }

  // B2C 模擬訓練自拉箭頭標準答案（5 條有向箭頭 ＋ 步驟編號 1~5 ＋ 動作內容）
  const B2C_EXPECTED_ARROWS = [
    { from: 'r_consumer',  to: 'r_store',     stepNum: 1, action: 's1_raw' },
    { from: 'r_store',     to: 'r_logistics', stepNum: 2, action: 's2_raw' },
    { from: 'r_logistics', to: 'r_consumer',  stepNum: 3, action: 's3_raw' },
    { from: 'r_store',     to: 'r_bank',      stepNum: 4, action: 's4_raw' },
    { from: 'r_bank',      to: 'r_consumer',  stepNum: 5, action: 's5_raw' }
  ];

  // 建立「B2C 五步驟運作流程圖（Page 6）」的槽位定義
  function makeB2CFlowSlots(withNumbers = true, lockRoles = true) {
    const p = withNumbers ? 'num' : 'raw';
    const roleLocked = lockRoles;
    return [
      // 4 個角色
      { id: 'r_consumer',  x: 130, y: 280, w: 120, h: 74, expect: 'consumer',  cat: 'role', placeholder: '拖曳角色', locked: roleLocked, value: roleLocked ? 'consumer' : null },
      { id: 'r_store',     x: 750, y: 280, w: 120, h: 74, expect: 'store',     cat: 'role', placeholder: '拖曳角色', locked: roleLocked, value: roleLocked ? 'store' : null },
      { id: 'r_logistics', x: 440, y: 492, w: 124, h: 74, expect: 'logistics', cat: 'role', placeholder: '拖曳角色', locked: roleLocked, value: roleLocked ? 'logistics' : null },
      { id: 'r_bank',      x: 440, y: 72,  w: 124, h: 74, expect: 'bank',      cat: 'role', placeholder: '拖曳角色', locked: roleLocked, value: roleLocked ? 'bank' : null },

      // 5 條步驟標籤
      { id: 'step_1', x: 440, y: 256, w: 184, h: 36, expect: 's1_' + p, cat: 'step', placeholder: '填入步驟（消費者 → 商店）', locked: false, value: null },
      { id: 'step_2', x: 645, y: 416, w: 128, h: 36, expect: 's2_' + p, cat: 'step', placeholder: '填入步驟', locked: false, value: null },
      { id: 'step_3', x: 235, y: 416, w: 128, h: 36, expect: 's3_' + p, cat: 'step', placeholder: '填入步驟', locked: false, value: null },
      { id: 'step_4', x: 645, y: 146, w: 118, h: 36, expect: 's4_' + p, cat: 'step', placeholder: '填入步驟', locked: false, value: null },
      { id: 'step_5', x: 235, y: 146, w: 118, h: 36, expect: 's5_' + p, cat: 'step', placeholder: '填入步驟', locked: false, value: null }
    ];
  }

  // 建立「課本實務案例經營模式建構」的槽位定義
  const CASE_SCENARIOS = [
    {
      key: 'tsmc',
      title: '實務案例：台積電 TSMC-Supply Online 供應鏈平台',
      tag: '案例歸類與架構建構',
      desc: '台積電透過 TSMC-Supply Online 讓供應商線上管理採購訂單 (e-PO)、庫存 (VMI)、物流與金流。請判斷並拖放「供給者、交易對象、經營模式與使用網路」。',
      checklist: [
        '企業與上下游供應商之間的交易屬於何種經營模式？',
        '企業與外部合作夥伴／上下游廠商連結使用 Internet、Intranet 還是 Extranet？'
      ],
      expect: { left: 'enterprise', right: 'vendor', mode: 'B2B', net: 'Extranet' }
    },
    {
      key: 'gov_pcc',
      title: '實務案例：行政院公共工程委員會政府電子採購網',
      tag: '案例歸類與架構建構',
      desc: '政府部門將日常工程與物資採購全面導入電子化，讓民間企業透過網路參與招標以降低成本並提升效率。請還原此交易的經營模式與網路架構。',
      checklist: [
        '企業提供商品／服務給政府部門屬於何種經營模式？',
        '企業與政府採購網之間主要透過哪種公開網路進行？'
      ],
      expect: { left: 'enterprise', right: 'gov', mode: 'B2G', net: 'Internet' }
    },
    {
      key: 'yahoo_bid',
      title: '實務案例：Yahoo 奇摩拍賣（個人二手物品競標）',
      tag: '案例歸類與架構建構',
      desc: '一般民眾將個人閒置物品放上拍賣網站，由另一位一般民眾下標購買完成交易。請還原此經營模式的雙方角色、模式代號與網路類型。',
      checklist: [
        '供給者與消費者均為「個人」屬於何種經營模式？',
        '個人與個人在網路拍賣平台交易使用哪種網路？'
      ],
      expect: { left: 'consumer', right: 'consumer', mode: 'C2C', net: 'Internet' }
    },
    {
      key: 'amazon',
      title: '實務案例：亞馬遜網路書店（Amazon.com）',
      tag: '案例歸類與架構建構',
      desc: '亞馬遜企業透過網路商店銷售書籍、音樂與各式商品給一般個人消費者，是課本中典型的電子商務典範。請還原其角色、模式與網路類型。',
      checklist: [
        '供給者為企業、消費者為個人屬於何種經營模式？',
        '企業透過何種網路提供產品與服務給消費者？'
      ],
      expect: { left: 'enterprise', right: 'consumer', mode: 'B2C', net: 'Internet' }
    }
  ];

  function makeCaseSlots(sc) {
    return [
      { id: 'c_left',  x: 175, y: 280, w: 136, h: 78, expect: sc.expect.left,  cat: 'role', placeholder: '供給者角色', locked: false, value: null },
      { id: 'c_right', x: 705, y: 280, w: 136, h: 78, expect: sc.expect.right, cat: 'role', placeholder: '交易對象角色', locked: false, value: null },
      { id: 'c_mode',  x: 440, y: 222, w: 112, h: 38, expect: sc.expect.mode,  cat: 'mode', placeholder: '經營模式', locked: false, value: null },
      { id: 'c_net',   x: 440, y: 338, w: 118, h: 38, expect: sc.expect.net,   cat: 'net',  placeholder: '網路類型', locked: false, value: null }
    ];
  }

  function buildPuzzle(level) {
    if (level === 1) {
      return {
        level,
        board: 'b2c_flow',
        mirror: false,
        title: 'B2C 運作流程圖（11-2-1 基礎還原）',
        tag: 'B2C 運作流程',
        desc: '請將 B2C (business to customer) 商業運作的 5 個步驟標籤，依正確方向與順序拖曳（或點擊）填入對應箭頭位置。',
        checklist: [
          '物流支路（下方）：網路商店 → 物流業者（通知送貨）→ 消費者（送貨到府）',
          '金流支路（上方）：網路商店 → 金融機構（請款）→ 消費者（清算）'
        ],
        slots: makeB2CFlowSlots(true, true),
        dockGroups: [
          { title: 'B2C 五步驟標籤', tokens: ['s1_num', 's2_num', 's3_num', 's4_num', 's5_num'] }
        ]
      };
    }

    if (level === 2) {
      const locked = new Set(['r_consumer', 'r_enterprise', 'r_gov', 'r_vendor', 'm_b2g', 'n_b2g', 'm_b2b', 'n_b2b']);
      return {
        level,
        board: 'ecosystem',
        mirror: false,
        title: '經營模式入門：C2C、B2C 與企業內部網路',
        tag: '電子商務經營模式總圖（局部）',
        desc: '畫布已標示 4 個角色與右側／下方關係。請補齊「消費者自交易」、「消費者與企業」以及「企業內部」的經營模式與網路類型！',
        checklist: [
          '個人對個人（拍賣網站）為 C2C，使用 Internet',
          '企業對個人為 B2C，使用 Internet；企業內部網路為 Intranet'
        ],
        slots: makeEcosystemSlots(false, locked),
        dockGroups: [
          { title: '經營模式', tokens: ['C2C', 'B2C', 'B2B', 'B2G'] },
          { title: '網路類型', tokens: ['Internet', 'Intranet', 'Extranet'] }
        ]
      };
    }

    if (level === 3) {
      const locked = new Set(['r_consumer', 'r_enterprise', 'r_gov', 'r_vendor', 'm_c2c', 'n_c2c', 'm_b2c', 'n_b2c']);
      return {
        level,
        board: 'ecosystem',
        mirror: false,
        title: '經營模式進階：B2B、B2G 與 Intranet / Extranet',
        tag: '電子商務經營模式總圖（局部）',
        desc: '請補齊「企業內部」、「企業與政府」以及「企業與上下游廠商」的經營模式代號與對應網路類型！',
        checklist: [
          '企業與上下游廠商為 B2B，使用商際網路 Extranet',
          '企業與政府採購為 B2G，使用 Internet；企業內部為 Intranet'
        ],
        slots: makeEcosystemSlots(false, locked),
        dockGroups: [
          { title: '經營模式', tokens: ['B2B', 'B2G', 'B2C', 'C2C'] },
          { title: '網路類型', tokens: ['Internet', 'Intranet', 'Extranet'] }
        ]
      };
    }

    if (level === 4) {
      const locked = new Set(['n_c2c', 'n_intra', 'n_b2c', 'n_b2g', 'n_b2b']);
      return {
        level,
        board: 'ecosystem',
        mirror: false,
        title: '四大角色與四大經營模式配對總圖',
        tag: '角色 × 經營模式',
        desc: '請依網路連線提示（Internet / Intranet / Extranet），把 4 個角色與 B2C、B2B、C2C、B2G 四大模式放回正確位置！',
        checklist: [
          '中間連接 Intranet 與 Extranet 的核心節點是「企業」',
          '透過 Extranet 與企業相連的是「上下游廠商」（B2B）'
        ],
        slots: makeEcosystemSlots(false, locked),
        dockGroups: [
          { title: '核心角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
          { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] }
        ]
      };
    }

    if (level === 5) {
      return {
        level,
        board: 'ecosystem',
        mirror: false,
        title: '完整還原：電子商務的經營模式總圖（Page 10）',
        tag: '全空白總圖考驗',
        desc: '請從空白畫布完整還原課本 Page 10 的電子商務經營模式總圖（4 個角色、4 大經營模式、5 個網路類型）！',
        checklist: [
          '左：消費者（C2C / Internet）、中：企業（Intranet）、右：政府（B2G / Internet）、下：上下游廠商（B2B / Extranet）'
        ],
        slots: makeEcosystemSlots(false, new Set()),
        dockGroups: [
          { title: '核心角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
          { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] },
          { title: '網路類型', tokens: ['Internet', 'Intranet', 'Extranet'] }
        ]
      };
    }

    if (level === 6) {
      return {
        level,
        board: 'b2c_flow',
        mirror: false,
        title: '進階考驗：無編號 B2C 五步驟與角色全還原',
        tag: 'B2C 全圖考驗（無編號）',
        desc: '本次移除了步驟編號與預設角色！請把 4 個參與角色（消費者、網路商店、物流業者、金融機構）與 5 個無編號流程動作放到正確位置。',
        checklist: [
          '左：消費者、右：網路商店、下：物流業者、上：金融機構'
        ],
        slots: makeB2CFlowSlots(false, false),
        dockGroups: [
          { title: 'B2C 參與角色', tokens: ['consumer', 'store', 'logistics', 'bank'] },
          { title: '流程動作（無編號）', tokens: ['s1_raw', 's2_raw', 's3_raw', 's4_raw', 's5_raw'] }
        ]
      };
    }

    if (level === 7 || level === 8) {
      const sc = CASE_SCENARIOS[level === 7 ? 0 : 1];
      return {
        level,
        board: 'case_match',
        mirror: false,
        title: sc.title,
        tag: sc.tag,
        desc: sc.desc,
        checklist: sc.checklist,
        slots: makeCaseSlots(sc),
        dockGroups: [
          { title: '交易角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
          { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] },
          { title: '使用網路', tokens: ['Internet', 'Intranet', 'Extranet'] }
        ]
      };
    }

    if (level === 9) {
      return {
        level,
        board: 'ecosystem',
        mirror: true,
        title: '鏡像反轉考驗：左右互換的經營模式總圖',
        tag: '鏡像防死背考驗',
        desc: '注意！本次「消費者自迴圈」被鏡像移動到右側、「政府」在左側，請仔細觀察自迴圈與連線方向，完整還原 13 個槽位！',
        checklist: [],
        slots: makeEcosystemSlots(true, new Set()),
        dockGroups: [
          { title: '核心角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
          { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] },
          { title: '網路類型', tokens: ['Internet', 'Intranet', 'Extranet'] }
        ]
      };
    }

    // Lv 10+ 無限關：隨機輪出 3 大類考題
    const pick = Math.floor(Math.random() * 3);
    if (pick === 0) {
      const mir = Math.random() < 0.5;
      return {
        level,
        board: 'ecosystem',
        mirror: mir,
        title: mir ? '無限考驗：鏡像電子商務經營模式總圖' : '無限考驗：完整電子商務經營模式總圖',
        tag: '全圖大師挑戰',
        desc: mir
          ? '鏡像佈局考驗（注意自迴圈位於右側）：請完整填入所有角色、經營模式與網路類型！'
          : '請完整還原電子商務經營模式總圖中的所有角色、經營模式與網路類型！',
        checklist: [],
        slots: makeEcosystemSlots(mir, new Set()),
        dockGroups: [
          { title: '核心角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
          { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] },
          { title: '網路類型', tokens: ['Internet', 'Intranet', 'Extranet'] }
        ]
      };
    }
    if (pick === 1) {
      return {
        level,
        board: 'b2c_flow',
        mirror: false,
        title: '無限考驗：無編號 B2C 完整運作流程',
        tag: 'B2C 流程大師挑戰',
        desc: '請在無步驟編號提示的情況下，完整還原 B2C 四大角色與五條物流／金流步驟！',
        checklist: [],
        slots: makeB2CFlowSlots(false, false),
        dockGroups: [
          { title: 'B2C 參與角色', tokens: ['consumer', 'store', 'logistics', 'bank'] },
          { title: '流程動作', tokens: ['s1_raw', 's2_raw', 's3_raw', 's4_raw', 's5_raw'] }
        ]
      };
    }
    const sc = CASE_SCENARIOS[Math.floor(Math.random() * CASE_SCENARIOS.length)];
    return {
      level,
      board: 'case_match',
      mirror: false,
      title: sc.title,
      tag: '實務案例大師挑戰',
      desc: sc.desc,
      checklist: [],
      slots: makeCaseSlots(sc),
      dockGroups: [
        { title: '交易角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
        { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] },
        { title: '使用網路', tokens: ['Internet', 'Intranet', 'Extranet'] }
      ]
    };
  }

  // =========================================================
  // 模組狀態
  // =========================================================
  let subMode = 'challenge'; // 'challenge' | 'free'
  let freeBoard = 'ecosystem'; // 'ecosystem' | 'b2c_flow'
  let campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
  let view = 'map'; // 'map' | 'play'
  let worldPage = 0;

  let curLevel = 1;
  let curPuzzle = null;
  let slots = [];
  let dockGroups = [];
  let activeBoard = 'ecosystem';
  let activeMirror = false;

  let wrongAttempts = 0;
  let hintsUsed = 0;
  let showSolution = false;
  let viewedSolution = false;
  let levelCleared = false;
  let gradeResult = null;

  let selectedToken = null; // 輕點選中的晶片代碼，方便點槽位直接填入
  let manualArrowMode = false; // 模擬訓練 B2C 流程圖：須自行拉箭頭並填寫步驟編號(1~5)與動作
  let userArrows = []; // [{ id, from, to, stepNum, action }]
  let nextArrowId = 1;
  let selectedArrowId = null;
  let arrowConnectMode = false;
  let arrowConnectFrom = null;
  let portDrag = null; // { fromId, curX, curY }
  let undoStack = [];
  let dragState = null; // { token, startX, startY, moved }
  let initialized = false;

  const el = {};

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        campaign = {
          unlockedLevel: Math.max(1, Number(p.unlockedLevel) || 1),
          stars: p.stars && typeof p.stars === 'object' ? p.stars : {},
          streak: Math.max(0, Number(p.streak) || 0)
        };
        return;
      }
    } catch (_) {}
    campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign));
    } catch (_) {}
    if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
      window.CloudAuth.scheduleSync();
    }
  }

  function totalStars() {
    return Object.values(campaign.stars || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  }

  function pushUndo() {
    undoStack.push({
      slotVals: slots.map((s) => s.value),
      arrows: userArrows.map((a) => ({ ...a })),
      nextArrowId
    });
    if (undoStack.length > 40) undoStack.shift();
  }

  function restoreUndo() {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    slots.forEach((s, i) => {
      if (!s.locked) s.value = prev.slotVals[i];
    });
    userArrows = prev.arrows.map((a) => ({ ...a }));
    nextArrowId = prev.nextArrowId;
    selectedArrowId = null;
    arrowConnectFrom = null;
    gradeResult = null;
    render();
  }

  function clearSlots() {
    pushUndo();
    slots.forEach((s) => {
      if (!s.locked) s.value = null;
    });
    userArrows = [];
    selectedArrowId = null;
    arrowConnectFrom = null;
    gradeResult = null;
    render();
  }

  function addManualArrow(fromId, toId) {
    if (!manualArrowMode || !fromId || !toId || fromId === toId) return;
    if (userArrows.some((a) => a.from === fromId && a.to === toId)) {
      const ex = userArrows.find((a) => a.from === fromId && a.to === toId);
      selectedArrowId = ex ? ex.id : null;
      render();
      return;
    }
    pushUndo();
    const arrow = { id: 'ecom_a_' + nextArrowId++, from: fromId, to: toId, stepNum: null, action: null };
    userArrows.push(arrow);
    selectedArrowId = arrow.id;
    selectedToken = null;
    gradeResult = null;
    render();
  }

  function deleteManualArrow(arrowId) {
    if (!arrowId) return;
    pushUndo();
    userArrows = userArrows.filter((a) => a.id !== arrowId);
    if (selectedArrowId === arrowId) selectedArrowId = null;
    gradeResult = null;
    render();
  }

  function updateSelectedArrow(patch) {
    const a = userArrows.find((x) => x.id === selectedArrowId);
    if (!a) return;
    pushUndo();
    Object.assign(a, patch);
    gradeResult = null;
    render();
  }

  function setSlotValue(slotId, tokenKey) {
    const s = slots.find((x) => x.id === slotId);
    if (!s || s.locked) return;
    if (s.value === tokenKey) return;
    pushUndo();
    s.value = tokenKey;
    gradeResult = null;
    render();
  }

  function setupFreeBoard(boardKind, fillSample = false) {
    freeBoard = boardKind;
    activeBoard = boardKind;
    activeMirror = false;
    manualArrowMode = false;
    userArrows = [];
    selectedArrowId = null;
    arrowConnectMode = false;
    arrowConnectFrom = null;
    undoStack = [];
    selectedToken = null;
    gradeResult = null;
    showSolution = false;

    if (boardKind === 'ecosystem') {
      slots = makeEcosystemSlots(false, new Set());
      dockGroups = [
        { title: '核心角色', tokens: ['consumer', 'enterprise', 'gov', 'vendor'] },
        { title: '經營模式', tokens: ['B2C', 'B2B', 'C2C', 'B2G'] },
        { title: '網路類型', tokens: ['Internet', 'Intranet', 'Extranet'] }
      ];
    } else {
      slots = makeB2CFlowSlots(true, false);
      dockGroups = [
        { title: 'B2C 參與角色', tokens: ['consumer', 'store', 'logistics', 'bank'] },
        { title: 'B2C 五步驟標籤', tokens: ['s1_num', 's2_num', 's3_num', 's4_num', 's5_num'] }
      ];
    }

    if (fillSample) {
      slots.forEach((s) => { s.value = s.expect; });
    }
    render();
  }

  // =========================================================
  // 關卡流程與批改
  // =========================================================
  function openMap() {
    subMode = 'challenge';
    view = 'map';
    worldPage = Math.floor((campaign.unlockedLevel - 1) / WORLD_SIZE);
    render();
  }

  let mockCallback = null;

  function startMockChallenge(opts) {
    mockCallback = opts && typeof opts.onResult === 'function' ? opts.onResult : null;
    subMode = 'challenge';
    view = 'play';
    curLevel = 15;
    curPuzzle = buildPuzzle(15);
    if (opts && opts.forceBoard) {
      let guard = 0;
      while (curPuzzle.board !== opts.forceBoard && guard++ < 40) curPuzzle = buildPuzzle(15);
    }
    activeBoard = curPuzzle.board;
    activeMirror = true;
    userArrows = [];
    selectedArrowId = null;
    arrowConnectMode = false;
    arrowConnectFrom = null;
    portDrag = null;

    if (curPuzzle.board === 'b2c_flow') {
      // 模擬訓練 B2C 流程圖：移除預設箭頭與步驟槽，改由使用者自行拉箭頭並填寫「步驟編號 1~5 ＋ 步驟動作」
      manualArrowMode = true;
      curPuzzle = {
        ...curPuzzle,
        title: '模擬訓練：B2C 運作流程（自拉箭頭 ＋ 步驟編號與內容）',
        desc: '請先填入 4 個參與角色，接著從角色邊緣藍點（或使用「拉箭頭工具」）自行拉出全部 5 條有向流程箭頭，並為每條箭頭設定正確的「步驟編號（1～5）」與「步驟內容」！'
      };
      slots = curPuzzle.slots
        .filter((s) => s.cat === 'role')
        .map((s) => ({ ...s, locked: false, value: null }));
      dockGroups = [
        { title: 'B2C 參與角色', tokens: ['consumer', 'store', 'logistics', 'bank'] }
      ];
    } else {
      manualArrowMode = false;
      slots = curPuzzle.slots.map((s) => ({ ...s, locked: false, value: null }));
      dockGroups = curPuzzle.dockGroups;
    }

    wrongAttempts = 0;
    hintsUsed = 0;
    showSolution = false;
    viewedSolution = false;
    levelCleared = false;
    gradeResult = null;
    selectedToken = null;
    undoStack = [];
    render();
  }

  function endMockChallenge() {
    mockCallback = null;
    manualArrowMode = false;
    userArrows = [];
    selectedArrowId = null;
    arrowConnectMode = false;
    arrowConnectFrom = null;
    portDrag = null;
    view = 'map';
    render();
  }

  function startLevel(level) {
    mockCallback = null;
    manualArrowMode = false;
    userArrows = [];
    selectedArrowId = null;
    arrowConnectMode = false;
    arrowConnectFrom = null;
    portDrag = null;
    if (level > campaign.unlockedLevel) {
      showMapToast(`第 ${level} 關尚未解鎖，請先通過第 ${campaign.unlockedLevel} 關！`);
      return;
    }
    subMode = 'challenge';
    view = 'play';
    curLevel = level;
    curPuzzle = buildPuzzle(level);
    activeBoard = curPuzzle.board;
    activeMirror = Boolean(curPuzzle.mirror);
    slots = curPuzzle.slots.map((s) => ({ ...s }));
    dockGroups = curPuzzle.dockGroups;

    wrongAttempts = 0;
    hintsUsed = 0;
    showSolution = false;
    viewedSolution = false;
    levelCleared = false;
    gradeResult = null;
    selectedToken = null;
    undoStack = [];
    render();
  }

  function showMapToast(msg) {
    if (!el.mapToast) return;
    el.mapToast.textContent = msg;
    el.mapToast.classList.remove('hidden');
    clearTimeout(showMapToast._t);
    showMapToast._t = setTimeout(() => el.mapToast.classList.add('hidden'), 2600);
  }

  function giveHint() {
    if (!curPuzzle) return;
    const profile = getHintProfile(curLevel);
    if (profile.maxHints <= 0 || hintsUsed >= profile.maxHints) return;

    const target = slots.find((s) => !s.locked && s.value !== s.expect);
    if (!target) {
      gradeResult = { type: 'info', text: '全部槽位都已正確填入，請點擊「送出答案檢查」過關！' };
      render();
      return;
    }

    hintsUsed++;
    const wantLabel = TOKEN_DEFS[target.expect]?.label || target.expect;
    const catName = target.cat === 'role' ? '角色' : (target.cat === 'mode' ? '經營模式' : (target.cat === 'net' ? '網路類型' : '流程步驟'));
    gradeResult = {
      type: 'info',
      text: `提示 ${hintsUsed}：畫布中有「${catName}」槽位尚未正確，其中一個正確答案為「${wantLabel}」。`
    };
    render();
    el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function checkAnswer() {
    if (!curPuzzle) return;
    const editable = slots.filter((s) => !s.locked);
    const emptyCount = editable.filter((s) => !s.value).length;
    const wrongSlots = editable.filter((s) => s.value && s.value !== s.expect);

    let arrowsOk = true;
    if (manualArrowMode) {
      const exactCount = userArrows.length === B2C_EXPECTED_ARROWS.length;
      const allMatched = B2C_EXPECTED_ARROWS.every((exp) =>
        userArrows.some((a) =>
          a.from === exp.from &&
          a.to === exp.to &&
          Number(a.stepNum) === exp.stepNum &&
          a.action === exp.action
        )
      );
      arrowsOk = exactCount && allMatched;
    }

    if (emptyCount === 0 && wrongSlots.length === 0 && arrowsOk) {
      if (mockCallback) {
        levelCleared = true;
        gradeResult = { type: 'success', text: '✓ 模擬訓練通過！' };
        render();
        mockCallback({ passed: true });
        return;
      }
      let starsEarned = 3;
      if (viewedSolution) starsEarned = 1;
      else if (wrongAttempts > 0 || hintsUsed > 0) starsEarned = 2;

      const prev = Number(campaign.stars[String(curLevel)] || 0);
      campaign.stars[String(curLevel)] = Math.max(prev, starsEarned);
      campaign.streak = (campaign.streak || 0) + 1;
      if (curLevel >= campaign.unlockedLevel) {
        campaign.unlockedLevel = curLevel + 1;
      }
      saveProgress();

      levelCleared = true;
      gradeResult = {
        type: 'success',
        text: `第 ${curLevel} 關通關成功！獲得 ${'★'.repeat(starsEarned)}${'☆'.repeat(3 - starsEarned)}（已解鎖至第 ${campaign.unlockedLevel} 關）`
      };
      render();

      if (window.StageQuiz && typeof window.StageQuiz.trigger === 'function') {
        window.StageQuiz.trigger({
          subject: 'ecom',
          level: curLevel,
          onNextLevel: () => startLevel(curLevel + 1),
          onBackMap: openMap
        });
      }
    } else {
      wrongAttempts++;
      if (mockCallback) {
        gradeResult = {
          type: 'error',
          text: '答案尚未正確（模擬訓練無提示，不揭露空格或錯誤類別，請自行排查）。'
        };
        render();
        mockCallback({ passed: false });
        return;
      }
      campaign.streak = 0;
      saveProgress();
      const parts = [];
      if (emptyCount > 0) parts.push(`尚有 ${emptyCount} 個空格未填`);
      if (wrongSlots.length > 0) {
        const wrongCats = [...new Set(wrongSlots.map((s) =>
          s.cat === 'role' ? '角色' : (s.cat === 'mode' ? '經營模式' : (s.cat === 'net' ? '網路類型' : '流程步驟'))
        ))];
        parts.push(`有 ${wrongSlots.length} 處配對錯誤（請檢查：${wrongCats.join('、')}）`);
      }
      gradeResult = {
        type: 'error',
        text: `回答錯誤（第 ${wrongAttempts} 次嘗試）：${parts.join('，')}。`
      };
      render();
      el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // =========================================================
  // SVG 繪製（精緻角色圖示 + 雙向箭頭 + 自迴圈 + 槽位）
  // =========================================================
  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    return node;
  }

  function getClientToSvg(clientX, clientY) {
    const rect = el.svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: SVG_W / 2, y: SVG_H / 2 };
    return {
      x: ((clientX - rect.left) / rect.width) * SVG_W,
      y: ((clientY - rect.top) / rect.height) * SVG_H
    };
  }

  function drawRoleIcon(g, token, cx, cy, color) {
    if (token === 'consumer') {
      g.appendChild(svgEl('circle', { cx, cy: cy - 10, r: 8, fill: '#ffffff', stroke: color, 'stroke-width': 2 }));
      g.appendChild(svgEl('path', {
        d: `M ${cx - 14} ${cy + 10} C ${cx - 14} ${cy - 1}, ${cx + 14} ${cy - 1}, ${cx + 14} ${cy + 10} Z`,
        fill: '#ffffff', stroke: color, 'stroke-width': 2
      }));
    } else if (token === 'enterprise' || token === 'store') {
      g.appendChild(svgEl('rect', { x: cx - 18, y: cy - 14, width: 36, height: 24, rx: 2, fill: '#ffffff', stroke: color, 'stroke-width': 2 }));
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          g.appendChild(svgEl('rect', {
            x: cx - 13 + c * 10, y: cy - 10 + r * 9, width: 6, height: 5,
            fill: color, opacity: '0.45'
          }));
        }
      }
    } else if (token === 'gov' || token === 'bank') {
      g.appendChild(svgEl('polygon', {
        points: `${cx},${cy - 18} ${cx - 20},${cy - 6} ${cx + 20},${cy - 6}`,
        fill: '#ffffff', stroke: color, 'stroke-width': 2
      }));
      g.appendChild(svgEl('line', { x1: cx - 18, y1: cy + 10, x2: cx + 18, y2: cy + 10, stroke: color, 'stroke-width': 2.2 }));
      [-11, 0, 11].forEach((dx) => {
        g.appendChild(svgEl('line', { x1: cx + dx, y1: cy - 6, x2: cx + dx, y2: cy + 10, stroke: color, 'stroke-width': 2.2 }));
      });
    } else if (token === 'vendor') {
      g.appendChild(svgEl('path', {
        d: `M ${cx - 18} ${cy + 10} L ${cx - 18} ${cy - 6} L ${cx - 6} ${cy - 14} L ${cx - 6} ${cy - 6} L ${cx + 6} ${cy - 14} L ${cx + 6} ${cy - 6} L ${cx + 18} ${cy - 6} L ${cx + 18} ${cy + 10} Z`,
        fill: '#ffffff', stroke: color, 'stroke-width': 2
      }));
    } else if (token === 'logistics') {
      g.appendChild(svgEl('rect', { x: cx - 19, y: cy - 10, width: 24, height: 15, rx: 2, fill: '#ffffff', stroke: color, 'stroke-width': 2 }));
      g.appendChild(svgEl('path', { d: `M ${cx + 5} ${cy - 4} L ${cx + 14} ${cy - 4} L ${cx + 18} ${cy + 1} L ${cx + 18} ${cy + 5} L ${cx + 5} ${cy + 5} Z`, fill: '#ffffff', stroke: color, 'stroke-width': 2 }));
      g.appendChild(svgEl('circle', { cx: cx - 11, cy: cy + 8, r: 4, fill: color }));
      g.appendChild(svgEl('circle', { cx: cx + 11, cy: cy + 8, r: 4, fill: color }));
    }
  }

  function renderBoardConnections() {
    const g = svgEl('g', { id: 'ecom-board-lines' });

    if (activeBoard === 'ecosystem') {
      const mx = (x) => (activeMirror ? SVG_W - x : x);
      const cxCons = mx(175);
      const cxEnt = 440;
      const cxGov = mx(705);

      // 消費者上方雙向自迴圈
      g.appendChild(svgEl('path', {
        d: `M ${cxCons - 38} 226 C ${cxCons - 88} 72, ${cxCons + 88} 72, ${cxCons + 38} 226`,
        fill: 'none', stroke: '#0d9488', 'stroke-width': 2.4,
        'marker-start': 'url(#ecom-arrow-start)', 'marker-end': 'url(#ecom-arrow-end)'
      }));

      // 企業上方雙向自迴圈
      g.appendChild(svgEl('path', {
        d: `M ${cxEnt - 38} 226 C ${cxEnt - 88} 72, ${cxEnt + 88} 72, ${cxEnt + 38} 226`,
        fill: 'none', stroke: '#0d9488', 'stroke-width': 2.4,
        'marker-start': 'url(#ecom-arrow-start)', 'marker-end': 'url(#ecom-arrow-end)'
      }));

      // 消費者 ⇄ 企業 雙向橫線
      const x1a = Math.min(cxCons, cxEnt) + 70;
      const x1b = Math.max(cxCons, cxEnt) - 70;
      g.appendChild(svgEl('line', {
        x1: x1a, y1: 270, x2: x1b, y2: 270,
        stroke: '#0d9488', 'stroke-width': 2.6,
        'marker-start': 'url(#ecom-arrow-start)', 'marker-end': 'url(#ecom-arrow-end)'
      }));

      // 企業 ⇄ 政府 雙向橫線
      const x2a = Math.min(cxEnt, cxGov) + 70;
      const x2b = Math.max(cxEnt, cxGov) - 70;
      g.appendChild(svgEl('line', {
        x1: x2a, y1: 270, x2: x2b, y2: 270,
        stroke: '#0d9488', 'stroke-width': 2.6,
        'marker-start': 'url(#ecom-arrow-start)', 'marker-end': 'url(#ecom-arrow-end)'
      }));

      // 企業 ⇄ 上下游廠商 雙向直線
      g.appendChild(svgEl('line', {
        x1: cxEnt, y1: 315, x2: cxEnt, y2: 440,
        stroke: '#0d9488', 'stroke-width': 2.6,
        'marker-start': 'url(#ecom-arrow-start)', 'marker-end': 'url(#ecom-arrow-end)'
      }));
    } else if (activeBoard === 'b2c_flow' && !manualArrowMode) {
      // 1. 消費者 → 網路商店（中橫線）
      g.appendChild(svgEl('line', {
        x1: 198, y1: 280, x2: 680, y2: 280,
        stroke: '#0d9488', 'stroke-width': 2.6, 'marker-end': 'url(#ecom-arrow-end)'
      }));
      // 2. 網路商店 → 物流業者（右下弧）
      g.appendChild(svgEl('path', {
        d: 'M 735 324 Q 690 470, 512 490',
        fill: 'none', stroke: '#0d9488', 'stroke-width': 2.6, 'marker-end': 'url(#ecom-arrow-end)'
      }));
      // 3. 物流業者 → 消費者（左下弧）
      g.appendChild(svgEl('path', {
        d: 'M 368 490 Q 190 470, 145 326',
        fill: 'none', stroke: '#0d9488', 'stroke-width': 2.6, 'marker-end': 'url(#ecom-arrow-end)'
      }));
      // 4. 網路商店 → 金融機構（右上弧）
      g.appendChild(svgEl('path', {
        d: 'M 735 236 Q 690 92, 512 76',
        fill: 'none', stroke: '#0d9488', 'stroke-width': 2.6, 'marker-end': 'url(#ecom-arrow-end)'
      }));
      // 5. 金融機構 → 消費者（左上弧）
      g.appendChild(svgEl('path', {
        d: 'M 368 76 Q 190 92, 145 234',
        fill: 'none', stroke: '#0d9488', 'stroke-width': 2.6, 'marker-end': 'url(#ecom-arrow-end)'
      }));
    } else if (activeBoard === 'b2c_flow' && manualArrowMode) {
      // 模擬訓練模式：不預先畫任何箭頭，改繪製使用者自行拉出的有向箭頭與步驟標籤
      userArrows.forEach((a) => {
        const s1 = slots.find((s) => s.id === a.from);
        const s2 = slots.find((s) => s.id === a.to);
        if (!s1 || !s2) return;
        const isSel = selectedArrowId === a.id;
        const strokeCol = isSel ? '#2563eb' : '#0d9488';

        // 課本標準 4 條外弧與 1 條橫線採用經典弧形，其餘任意組合自動微彎避免正反重疊
        const pairKey = `${a.from}->${a.to}`;
        const presetPaths = {
          'r_consumer->r_store':     { d: 'M 196 280 Q 440 280, 682 280', lx: 440, ly: 256 },
          'r_store->r_consumer':     { d: 'M 684 294 Q 440 322, 198 294', lx: 440, ly: 326 },
          'r_store->r_logistics':    { d: 'M 735 324 Q 690 470, 512 490', lx: 645, ly: 422 },
          'r_logistics->r_store':    { d: 'M 510 472 Q 645 430, 712 324', lx: 602, ly: 392 },
          'r_logistics->r_consumer': { d: 'M 368 490 Q 190 470, 145 326', lx: 235, ly: 422 },
          'r_consumer->r_logistics': { d: 'M 168 324 Q 235 430, 370 472', lx: 278, ly: 392 },
          'r_store->r_bank':         { d: 'M 735 236 Q 690 92, 512 76',   lx: 645, ly: 142 },
          'r_bank->r_store':         { d: 'M 510 94 Q 645 132, 712 236',  lx: 602, ly: 174 },
          'r_bank->r_consumer':      { d: 'M 368 76 Q 190 92, 145 234',   lx: 235, ly: 142 },
          'r_consumer->r_bank':      { d: 'M 168 236 Q 235 132, 370 94',  lx: 278, ly: 174 }
        };

        let pathD, lx, ly;
        if (presetPaths[pairKey]) {
          pathD = presetPaths[pairKey].d;
          lx = presetPaths[pairKey].lx;
          ly = presetPaths[pairKey].ly;
        } else {
          const dx = s2.x - s1.x;
          const dy = s2.y - s1.y;
          const dist = Math.hypot(dx, dy) || 1;
          const nx = -dy / dist;
          const ny = dx / dist;
          const x1 = s1.x + (dx / dist) * (s1.w / 2 + 4);
          const y1 = s1.y + (dy / dist) * (s1.h / 2 + 4);
          const x2 = s2.x - (dx / dist) * (s2.w / 2 + 8);
          const y2 = s2.y - (dy / dist) * (s2.h / 2 + 8);
          const cx = (x1 + x2) / 2 + nx * 36;
          const cy = (y1 + y2) / 2 + ny * 36;
          pathD = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
          ly = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
        }

        const ag = svgEl('g', {
          class: 'ecom-manual-arrow',
          'data-arrow-id': a.id,
          style: 'cursor:pointer;'
        });
        ag.appendChild(svgEl('path', {
          d: pathD, fill: 'none', stroke: 'transparent', 'stroke-width': 18
        }));
        ag.appendChild(svgEl('path', {
          d: pathD, fill: 'none', stroke: strokeCol,
          'stroke-width': isSel ? 3.4 : 2.6,
          'marker-end': isSel ? 'url(#ecom-arrow-sel)' : 'url(#ecom-arrow-end)'
        }));

        // 步驟編號 + 步驟內容標籤膠囊
        const actLabel = a.action && TOKEN_DEFS[a.action] ? TOKEN_DEFS[a.action].label : '';
        let badgeTxt = '點此設定步驟';
        if (a.stepNum && actLabel) badgeTxt = `${a.stepNum}. ${actLabel}`;
        else if (a.stepNum) badgeTxt = `${a.stepNum}. (未選動作)`;
        else if (actLabel) badgeTxt = `?. ${actLabel}`;

        const bw = Math.max(104, badgeTxt.length * 11 + 18);
        const bh = 28;
        const complete = Boolean(a.stepNum && actLabel);
        ag.appendChild(svgEl('rect', {
          x: lx - bw / 2, y: ly - bh / 2, width: bw, height: bh, rx: 7,
          fill: isSel ? '#eff6ff' : (complete ? '#ffffff' : '#fffbeb'),
          stroke: isSel ? '#2563eb' : (complete ? '#0d9488' : '#d97706'),
          'stroke-width': isSel ? 2.2 : 1.5
        }));
        const bt = svgEl('text', {
          x: lx, y: ly + 4.5,
          'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800,
          fill: isSel ? '#1d4ed8' : (complete ? '#0f172a' : '#92400e')
        });
        bt.textContent = badgeTxt;
        ag.appendChild(bt);
        g.appendChild(ag);
      });

      // 即時拖曳拉箭頭預覽虛線
      if (portDrag) {
        const src = slots.find((s) => s.id === portDrag.fromId);
        if (src) {
          g.appendChild(svgEl('line', {
            x1: src.x, y1: src.y, x2: portDrag.curX, y2: portDrag.curY,
            stroke: '#2563eb', 'stroke-width': 2.4, 'stroke-dasharray': '5,4',
            'marker-end': 'url(#ecom-arrow-sel)', style: 'pointer-events:none;'
          }));
        }
      }
    } else if (activeBoard === 'case_match') {
      // 供給者 ⇄ 交易對象 雙向箭頭
      g.appendChild(svgEl('line', {
        x1: 252, y1: 280, x2: 628, y2: 280,
        stroke: '#0d9488', 'stroke-width': 3,
        'marker-start': 'url(#ecom-arrow-start)', 'marker-end': 'url(#ecom-arrow-end)'
      }));
      const lbl1 = svgEl('text', { x: 175, y: 224, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#475569' });
      lbl1.textContent = '供給者角色';
      const lbl2 = svgEl('text', { x: 705, y: 224, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#475569' });
      lbl2.textContent = '交易對象角色';
      g.appendChild(lbl1);
      g.appendChild(lbl2);
    }

    return g;
  }

  function renderSlotGroup(slot) {
    const g = svgEl('g', {
      class: 'ecom-slot',
      'data-slot-id': slot.id,
      style: slot.locked ? 'cursor:default;' : 'cursor:pointer;'
    });

    const x = slot.x - slot.w / 2;
    const y = slot.y - slot.h / 2;
    const tok = slot.value ? TOKEN_DEFS[slot.value] : null;
    const isCorrectShown = subMode === 'challenge' && showSolution;
    const isHighlightTarget = !slot.locked && selectedToken && TOKEN_DEFS[selectedToken]?.cat === slot.cat;

    if (tok) {
      g.appendChild(svgEl('rect', {
        x, y, width: slot.w, height: slot.h, rx: slot.cat === 'role' ? 12 : 8,
        fill: tok.fill,
        stroke: isHighlightTarget ? '#2563eb' : tok.stroke,
        'stroke-width': slot.locked ? 1.8 : 2.2
      }));

      if (slot.cat === 'role') {
        drawRoleIcon(g, slot.value, slot.x, slot.y - 8, tok.stroke);
        const t = svgEl('text', {
          x: slot.x, y: slot.y + 25,
          'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: tok.text
        });
        t.textContent = tok.label;
        g.appendChild(t);
      } else {
        const t = svgEl('text', {
          x: slot.x, y: slot.y + 5,
          'text-anchor': 'middle', 'font-size': tok.label.length > 8 ? 12 : 13.5, 'font-weight': 800, fill: tok.text
        });
        t.textContent = tok.label;
        g.appendChild(t);
      }
    } else {
      g.appendChild(svgEl('rect', {
        x, y, width: slot.w, height: slot.h, rx: slot.cat === 'role' ? 12 : 8,
        fill: isHighlightTarget ? '#eff6ff' : '#ffffff',
        stroke: isHighlightTarget ? '#2563eb' : '#94a3b8',
        'stroke-width': isHighlightTarget ? 2.4 : 1.8,
        'stroke-dasharray': '6,4'
      }));
      const t = svgEl('text', {
        x: slot.x, y: slot.y + 4,
        'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700,
        fill: isHighlightTarget ? '#1d4ed8' : '#64748b'
      });
      t.textContent = slot.placeholder;
      g.appendChild(t);
    }

    // 檢視解答參考標籤（綠色小膠囊顯示正確答案）
    if (isCorrectShown && !slot.locked) {
      const ansDef = TOKEN_DEFS[slot.expect];
      const ansTxt = '答：' + (ansDef ? ansDef.label : slot.expect);
      const bw = Math.max(slot.w, ansTxt.length * 10 + 16);
      g.appendChild(svgEl('rect', {
        x: slot.x - bw / 2, y: y + slot.h + 3, width: bw, height: 20, rx: 6,
        fill: '#dcfce7', stroke: '#15803d', 'stroke-width': 1.2
      }));
      const at = svgEl('text', {
        x: slot.x, y: y + slot.h + 16.5,
        'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#15803d'
      });
      at.textContent = ansTxt;
      g.appendChild(at);
    }

    // 模擬訓練 B2C 自拉箭頭模式：在每個角色外框四邊顯示藍點連接埠，方便直接拖曳拉箭頭
    if (manualArrowMode && slot.cat === 'role') {
      const isConnSrc = arrowConnectFrom === slot.id;
      if (isConnSrc) {
        g.appendChild(svgEl('rect', {
          x: x - 4, y: y - 4, width: slot.w + 8, height: slot.h + 8, rx: 14,
          fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '5,3'
        }));
      }
      const ports = [
        { px: slot.x, py: y },
        { px: slot.x, py: y + slot.h },
        { px: x, py: slot.y },
        { px: x + slot.w, py: slot.y }
      ];
      ports.forEach((pt) => {
        g.appendChild(svgEl('circle', {
          cx: pt.px, cy: pt.py, r: 6,
          fill: '#ffffff', stroke: '#2563eb', 'stroke-width': 2.2,
          class: 'ecom-port',
          'data-port-slot': slot.id,
          style: 'cursor:crosshair;'
        }));
      });
    }

    return g;
  }

  function renderSvg() {
    if (!el.svg) return;
    el.svg.innerHTML = '';

    const defs = svgEl('defs');
    const mEnd = svgEl('marker', {
      id: 'ecom-arrow-end', viewBox: '0 0 10 10', refX: 8.5, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: 'auto'
    });
    mEnd.appendChild(svgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#0d9488' }));

    const mSel = svgEl('marker', {
      id: 'ecom-arrow-sel', viewBox: '0 0 10 10', refX: 8.5, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: 'auto'
    });
    mSel.appendChild(svgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#2563eb' }));

    const mStart = svgEl('marker', {
      id: 'ecom-arrow-start', viewBox: '0 0 10 10', refX: 1.5, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: 'auto'
    });
    mStart.appendChild(svgEl('path', { d: 'M 10 1 L 0 5 L 10 9 z', fill: '#0d9488' }));

    const pat = svgEl('pattern', { id: 'ecom-grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' });
    pat.appendChild(svgEl('circle', { cx: 10, cy: 10, r: 1, fill: '#cbd5e1' }));

    defs.appendChild(mEnd);
    defs.appendChild(mSel);
    defs.appendChild(mStart);
    defs.appendChild(pat);
    el.svg.appendChild(defs);

    el.svg.appendChild(svgEl('rect', { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: 'url(#ecom-grid)' }));
    el.svg.appendChild(renderBoardConnections());
    slots.forEach((s) => el.svg.appendChild(renderSlotGroup(s)));
  }

  function renderDock() {
    if (!el.dock) return;
    el.dock.innerHTML = '';

    dockGroups.forEach((grp) => {
      const wrap = document.createElement('div');
      wrap.className = 'sec-dock-group';

      const lbl = document.createElement('span');
      lbl.className = 'sec-dock-group-label';
      lbl.textContent = grp.title;
      wrap.appendChild(lbl);

      grp.tokens.forEach((tKey) => {
        const def = TOKEN_DEFS[tKey];
        if (!def) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sec-dock-item' + (selectedToken === tKey ? ' is-selected' : '');
        btn.dataset.token = tKey;
        btn.style.background = def.fill;
        btn.style.borderColor = selectedToken === tKey ? '#0f172a' : def.stroke;
        btn.style.color = def.text;
        if (selectedToken === tKey) {
          btn.style.boxShadow = '0 0 0 2px #2563eb';
        }
        btn.textContent = def.label;
        btn.title = `拖曳至畫布空格，或先點擊選取「${def.label}」再點畫布空格`;

        btn.addEventListener('pointerdown', (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          e.preventDefault();
          dragState = { token: tKey, startX: e.clientX, startY: e.clientY, moved: false };
          if (el.ghost) {
            el.ghost.textContent = def.label;
            el.ghost.style.background = def.fill;
            el.ghost.style.borderColor = def.stroke;
            el.ghost.style.color = def.text;
            el.ghost.style.left = e.clientX + 'px';
            el.ghost.style.top = e.clientY + 'px';
            el.ghost.classList.remove('hidden');
          }
        });

        wrap.appendChild(btn);
      });

      el.dock.appendChild(wrap);
    });

    // 模擬訓練 B2C 自拉箭頭模式：提供「拉箭頭工具」「刪除選取箭頭」與「步驟編號(1~5) ＋ 步驟內容」快選面板
    if (manualArrowMode) {
      const toolWrap = document.createElement('div');
      toolWrap.className = 'sec-dock-group';

      const btnConn = document.createElement('button');
      btnConn.type = 'button';
      btnConn.id = 'btn-ecom-arrow-mode';
      btnConn.className = 'btn' + (arrowConnectMode ? ' primary' : '');
      btnConn.textContent = arrowConnectMode ? '拉箭頭中（點起點→點終點）' : '拉箭頭工具';
      btnConn.addEventListener('click', () => {
        arrowConnectMode = !arrowConnectMode;
        arrowConnectFrom = null;
        selectedToken = null;
        render();
      });

      const btnDelA = document.createElement('button');
      btnDelA.type = 'button';
      btnDelA.id = 'btn-ecom-delete-arrow';
      btnDelA.className = 'btn danger';
      btnDelA.disabled = !selectedArrowId;
      btnDelA.textContent = '刪除選取箭頭';
      btnDelA.addEventListener('click', () => deleteManualArrow(selectedArrowId));

      toolWrap.appendChild(btnConn);
      toolWrap.appendChild(btnDelA);
      el.dock.appendChild(toolWrap);

      const selArrow = userArrows.find((a) => a.id === selectedArrowId);
      if (selArrow) {
        // 1. 步驟編號快選列（1~5）
        const numWrap = document.createElement('div');
        numWrap.className = 'sec-dock-group';
        const numLbl = document.createElement('span');
        numLbl.className = 'sec-dock-group-label';
        numLbl.textContent = '選取箭頭・步驟編號';
        numWrap.appendChild(numLbl);
        [1, 2, 3, 4, 5].forEach((n) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn' + (Number(selArrow.stepNum) === n ? ' primary' : '');
          b.textContent = `步驟 ${n}`;
          b.addEventListener('click', () => updateSelectedArrow({ stepNum: n }));
          numWrap.appendChild(b);
        });
        el.dock.appendChild(numWrap);

        // 2. 步驟內容快選列
        const actWrap = document.createElement('div');
        actWrap.className = 'sec-dock-group';
        const actLbl = document.createElement('span');
        actLbl.className = 'sec-dock-group-label';
        actLbl.textContent = '選取箭頭・步驟動作';
        actWrap.appendChild(actLbl);
        ['s1_raw', 's2_raw', 's3_raw', 's4_raw', 's5_raw'].forEach((k) => {
          const def = TOKEN_DEFS[k];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn' + (selArrow.action === k ? ' primary' : '');
          b.textContent = def.label;
          b.addEventListener('click', () => updateSelectedArrow({ action: k }));
          actWrap.appendChild(b);
        });
        el.dock.appendChild(actWrap);
      }
    }
  }

  function renderMap() {
    const startLv = worldPage * WORLD_SIZE + 1;
    const endLv = startLv + WORLD_SIZE - 1;
    const theme = WORLD_THEMES[Math.min(worldPage, WORLD_THEMES.length - 1)];

    el.mapWorldHeading.textContent = theme.name;
    el.worldPageLabel.textContent = `世界 ${worldPage + 1}（第 ${startLv}–${endLv} 關）`;
    el.mapTotalStars.textContent = String(totalStars());
    el.btnMapContinue.textContent = `▶ 挑戰第 ${campaign.unlockedLevel} 關`;
    el.btnWorldPrev.disabled = worldPage <= 0;

    el.mapGrid.innerHTML = '';
    for (let lv = startLv; lv <= endLv; lv++) {
      const unlocked = lv <= campaign.unlockedLevel;
      const st = Number(campaign.stars[String(lv)] || 0);
      const isCurrent = lv === campaign.unlockedLevel;

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'level-tile' + (unlocked ? (isCurrent ? ' current' : ' cleared') : ' locked');

      const num = document.createElement('div');
      num.className = 'tile-number';
      num.textContent = unlocked ? String(lv) : '🔒';
      tile.appendChild(num);

      const sub = document.createElement('div');
      sub.className = 'tile-stars';
      sub.textContent = unlocked ? ('★'.repeat(st) + '☆'.repeat(3 - st)) : `Lv ${lv}`;
      tile.appendChild(sub);

      tile.addEventListener('click', () => startLevel(lv));
      el.mapGrid.appendChild(tile);
    }
  }

  function renderPlayPanel() {
    if (!curPuzzle) return;
    const profile = getHintProfile(curLevel);

    el.levelBadge.textContent = `第 ${curLevel} 關`;
    el.tierBadge.textContent = profile.tier;
    el.assistMeter.textContent = `輔助：${profile.assistLabel}`;
    el.assistMeter.className = 'assist-meter ' + profile.assistClass;

    el.streak.textContent = String(campaign.streak || 0);
    el.unlocked.textContent = String(campaign.unlockedLevel || 1);
    const best = Number(campaign.stars[String(curLevel)] || 0);
    el.bestStars.textContent = '★'.repeat(best) + '☆'.repeat(3 - best);

    el.puzzleTitle.textContent = curPuzzle.title;
    el.goalTag.textContent = curPuzzle.tag;
    el.puzzleDesc.textContent = curPuzzle.desc;

    if (profile.showChecklist && curPuzzle.checklist && curPuzzle.checklist.length) {
      el.checklistWrap.classList.remove('hidden');
      el.checklistWrap.innerHTML = curPuzzle.checklist.map((c) => `<div>• ${c}</div>`).join('');
    } else {
      el.checklistWrap.classList.add('hidden');
      el.checklistWrap.innerHTML = '';
    }

    if (gradeResult) {
      el.feedbackBanner.className = 'feedback-banner visible ' + gradeResult.type;
      el.feedbackText.textContent = gradeResult.text;
    } else {
      el.feedbackBanner.className = 'feedback-banner';
      el.feedbackText.textContent = '';
    }

    const hasAnyFilled = slots.some((s) => !s.locked && Boolean(s.value)) || userArrows.length > 0;
    el.btnCheck.disabled = !hasAnyFilled;
    el.btnUndo.disabled = undoStack.length === 0;
    el.btnReset.disabled = !hasAnyFilled;
    el.btnNext.classList.toggle('hidden', !levelCleared);

    const hintsLeft = Math.max(0, profile.maxHints - hintsUsed);
    if (profile.maxHints === 0) {
      el.btnHint.disabled = true;
      el.btnHint.textContent = '無提示模式';
    } else {
      el.btnHint.disabled = hintsLeft <= 0;
      el.btnHint.textContent = profile.maxHints > 10 ? '提示下一步' : `提示（剩 ${hintsLeft}）`;
    }

    if (profile.solutionMode === 'none') {
      el.btnSolution.disabled = true;
      el.btnSolution.textContent = '無解答對照';
    } else if (profile.solutionMode === 'after2Fails' && wrongAttempts < 2 && !showSolution) {
      el.btnSolution.disabled = true;
      el.btnSolution.textContent = '答錯 2 次解鎖解答';
    } else {
      el.btnSolution.disabled = false;
      el.btnSolution.textContent = showSolution ? '隱藏解答' : '檢視解答';
    }
  }

  function render() {
    if (!initialized) return;
    const isChallenge = subMode === 'challenge';
    el.btnSubChallenge.classList.toggle('challenge-active', isChallenge);
    el.btnSubFree.classList.toggle('active', !isChallenge);

    if (isChallenge && view === 'map') {
      el.mapPanel.classList.remove('hidden');
      el.playPanel.classList.add('hidden');
      el.workspace.classList.add('hidden');
      renderMap();
      return;
    }

    el.mapPanel.classList.add('hidden');
    el.workspace.classList.remove('hidden');
    el.playPanel.classList.toggle('hidden', !isChallenge);
    el.challengeControls.classList.toggle('hidden', !isChallenge);
    el.freeControls.classList.toggle('hidden', isChallenge);

    if (isChallenge) {
      renderPlayPanel();
    } else {
      el.btnFreeEco.classList.toggle('primary', freeBoard === 'ecosystem');
      el.btnFreeB2C.classList.toggle('primary', freeBoard === 'b2c_flow');
      el.btnFreeUndo.disabled = undoStack.length === 0;
      el.btnFreeClear.disabled = !slots.some((s) => !s.locked && Boolean(s.value));
    }

    if (manualArrowMode) {
      if (arrowConnectMode) {
        el.stepHint.textContent = arrowConnectFrom
          ? '已選起點角色，請點擊終點角色建立流程箭頭'
          : '拉箭頭模式：請依序點擊起點角色 → 終點角色建立箭頭';
      } else if (selectedArrowId) {
        el.stepHint.textContent = '已選取箭頭：請在上方為此箭頭選擇「步驟編號（1～5）」與「步驟動作」';
      } else {
        el.stepHint.textContent = '請先填入 4 個角色，並從角色邊緣藍點拖曳（或開拉箭頭工具）拉出 5 條箭頭，點箭頭設定步驟編號與動作';
      }
    } else {
      el.stepHint.textContent = selectedToken
        ? `已選取「${TOKEN_DEFS[selectedToken]?.label || ''}」，請點擊畫布中發亮的藍色虛線空格填入`
        : '拖曳上方卡片放入畫布虛線空格（或先點卡片再點空格）；點擊已填入空格可清除';
    }

    renderDock();
    renderSvg();
  }

  function exportPng() {
    if (!el.svg) return;
    const clone = el.svg.cloneNode(true);
    clone.setAttribute('width', String(SVG_W));
    clone.setAttribute('height', String(SVG_H));
    const xml = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = SVG_W * 2;
      canvas.height = SVG_H * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = 'ecommerce-business-model.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  function findSlotAtSvg(x, y) {
    for (let i = slots.length - 1; i >= 0; i--) {
      const s = slots[i];
      if (s.locked) continue;
      if (Math.abs(x - s.x) <= s.w / 2 + 12 && Math.abs(y - s.y) <= s.h / 2 + 12) {
        return s;
      }
    }
    return null;
  }

  function bindEvents() {
    el.btnSubChallenge.addEventListener('click', () => {
      subMode = 'challenge';
      if (view !== 'play' || !curPuzzle) view = 'map';
      render();
    });
    el.btnSubFree.addEventListener('click', () => {
      subMode = 'free';
      setupFreeBoard(freeBoard, false);
    });

    el.btnMapContinue.addEventListener('click', () => startLevel(campaign.unlockedLevel));
    el.btnMapReset.addEventListener('click', () => {
      if (!confirm('確定要重置「電子商務」的所有關卡進度與星數嗎？')) return;
      campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
      saveProgress();
      worldPage = 0;
      render();
    });
    el.btnWorldPrev.addEventListener('click', () => { if (worldPage > 0) { worldPage--; render(); } });
    el.btnWorldNext.addEventListener('click', () => { worldPage++; render(); });

    el.btnBackMap.addEventListener('click', openMap);
    el.btnCheck.addEventListener('click', checkAnswer);
    el.btnHint.addEventListener('click', giveHint);
    el.btnSolution.addEventListener('click', () => {
      const profile = getHintProfile(curLevel);
      if (profile.solutionMode === 'none') return;
      if (profile.solutionMode === 'after2Fails' && wrongAttempts < 2 && !showSolution) return;
      showSolution = !showSolution;
      if (showSolution) viewedSolution = true;
      render();
    });
    el.btnReroll.addEventListener('click', () => startLevel(curLevel));
    el.btnUndo.addEventListener('click', restoreUndo);
    el.btnReset.addEventListener('click', clearSlots);
    el.btnNext.addEventListener('click', () => startLevel(curLevel + 1));

    el.btnFreeEco.addEventListener('click', () => setupFreeBoard('ecosystem', false));
    el.btnFreeB2C.addEventListener('click', () => setupFreeBoard('b2c_flow', false));
    el.btnFreeSample.addEventListener('click', () => setupFreeBoard(freeBoard, true));
    el.btnFreeUndo.addEventListener('click', restoreUndo);
    el.btnFreeClear.addEventListener('click', clearSlots);
    el.btnFreeExport.addEventListener('click', exportPng);

    // 畫布槽位、連接埠與自拉箭頭點擊互動
    el.svg.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;

      // 1. 模擬訓練自拉箭頭模式：點擊角色邊緣藍點開始拖曳拉箭頭
      if (manualArrowMode) {
        const portEl = e.target.closest('.ecom-port');
        if (portEl) {
          e.preventDefault();
          const fromId = portEl.getAttribute('data-port-slot');
          const pt = getClientToSvg(e.clientX, e.clientY);
          portDrag = { fromId, curX: pt.x, curY: pt.y };
          selectedArrowId = null;
          renderSvg();
          return;
        }
        const arrowEl = e.target.closest('.ecom-manual-arrow');
        if (arrowEl) {
          e.preventDefault();
          selectedArrowId = arrowEl.getAttribute('data-arrow-id');
          selectedToken = null;
          render();
          return;
        }
      }

      const slotEl = e.target.closest('.ecom-slot');
      if (!slotEl) {
        selectedToken = null;
        selectedArrowId = null;
        arrowConnectFrom = null;
        render();
        return;
      }
      const sid = slotEl.getAttribute('data-slot-id');
      const slot = slots.find((s) => s.id === sid);
      if (!slot) return;

      // 拉箭頭工具開啟時：依序點擊起點角色與終點角色
      if (manualArrowMode && arrowConnectMode && slot.cat === 'role') {
        e.preventDefault();
        if (!arrowConnectFrom) {
          arrowConnectFrom = sid;
        } else if (arrowConnectFrom === sid) {
          arrowConnectFrom = null;
        } else {
          addManualArrow(arrowConnectFrom, sid);
          arrowConnectFrom = null;
        }
        render();
        return;
      }

      if (slot.locked) return;
      if (selectedToken) {
        setSlotValue(sid, selectedToken);
        selectedToken = null;
        render();
      } else if (slot.value) {
        setSlotValue(sid, null);
      }
    });

    el.svg.addEventListener('contextmenu', (e) => {
      const arrowEl = e.target.closest('.ecom-manual-arrow');
      if (manualArrowMode && arrowEl) {
        e.preventDefault();
        deleteManualArrow(arrowEl.getAttribute('data-arrow-id'));
        return;
      }
      const slotEl = e.target.closest('.ecom-slot');
      if (slotEl) {
        e.preventDefault();
        setSlotValue(slotEl.getAttribute('data-slot-id'), null);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (portDrag) {
        const pt = getClientToSvg(e.clientX, e.clientY);
        portDrag.curX = pt.x;
        portDrag.curY = pt.y;
        renderSvg();
        return;
      }
      if (!dragState) return;
      if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) {
        dragState.moved = true;
      }
      if (el.ghost) {
        el.ghost.style.left = e.clientX + 'px';
        el.ghost.style.top = e.clientY + 'px';
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (portDrag) {
        const pd = portDrag;
        portDrag = null;
        const rect = el.svg.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          const pt = getClientToSvg(e.clientX, e.clientY);
          const hit = findSlotAtSvg(pt.x, pt.y);
          if (hit && hit.cat === 'role' && hit.id !== pd.fromId) {
            addManualArrow(pd.fromId, hit.id);
            return;
          }
        }
        renderSvg();
        return;
      }
      if (!dragState) return;
      const st = dragState;
      dragState = null;
      if (el.ghost) el.ghost.classList.add('hidden');

      if (!st.moved) {
        selectedToken = selectedToken === st.token ? null : st.token;
        render();
        return;
      }

      const rect = el.svg.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const pt = getClientToSvg(e.clientX, e.clientY);
        const hit = findSlotAtSvg(pt.x, pt.y);
        if (hit) {
          setSlotValue(hit.id, st.token);
          selectedToken = null;
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const root = document.getElementById('subject-ecom');
      if (!root || root.classList.contains('hidden')) return;
      if (subMode === 'challenge' && view === 'map') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        restoreUndo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && manualArrowMode && selectedArrowId) {
        e.preventDefault();
        deleteManualArrow(selectedArrowId);
      } else if (e.key === 'Escape') {
        selectedToken = null;
        selectedArrowId = null;
        arrowConnectMode = false;
        arrowConnectFrom = null;
        render();
      }
    });
  }

  function init() {
    if (initialized) return;
    el.btnSubChallenge = document.getElementById('ecom-submode-challenge');
    el.btnSubFree = document.getElementById('ecom-submode-free');
    el.mapPanel = document.getElementById('ecom-map-panel');
    el.mapWorldHeading = document.getElementById('ecom-map-world-heading');
    el.mapTotalStars = document.getElementById('ecom-map-total-stars');
    el.btnMapContinue = document.getElementById('btn-ecom-map-continue');
    el.btnMapReset = document.getElementById('btn-ecom-map-reset');
    el.mapToast = document.getElementById('ecom-map-toast');
    el.mapGrid = document.getElementById('ecom-map-grid');
    el.btnWorldPrev = document.getElementById('btn-ecom-world-prev');
    el.worldPageLabel = document.getElementById('ecom-world-page-label');
    el.btnWorldNext = document.getElementById('btn-ecom-world-next');

    el.playPanel = document.getElementById('ecom-play-panel');
    el.btnBackMap = document.getElementById('btn-ecom-back-map');
    el.levelBadge = document.getElementById('ecom-level-badge');
    el.tierBadge = document.getElementById('ecom-tier-badge');
    el.assistMeter = document.getElementById('ecom-assist-meter');
    el.streak = document.getElementById('ecom-streak');
    el.unlocked = document.getElementById('ecom-unlocked');
    el.bestStars = document.getElementById('ecom-best-stars');
    el.puzzleTitle = document.getElementById('ecom-puzzle-title');
    el.goalTag = document.getElementById('ecom-goal-tag');
    el.puzzleDesc = document.getElementById('ecom-puzzle-desc');
    el.checklistWrap = document.getElementById('ecom-checklist');
    el.feedbackBanner = document.getElementById('ecom-feedback-banner');
    el.feedbackText = document.getElementById('ecom-feedback-text');

    el.workspace = document.getElementById('ecom-workspace');
    el.challengeControls = document.getElementById('ecom-challenge-controls');
    el.freeControls = document.getElementById('ecom-free-controls');
    el.btnCheck = document.getElementById('btn-ecom-check');
    el.btnHint = document.getElementById('btn-ecom-hint');
    el.btnSolution = document.getElementById('btn-ecom-solution');
    el.btnReroll = document.getElementById('btn-ecom-reroll');
    el.btnUndo = document.getElementById('btn-ecom-undo');
    el.btnReset = document.getElementById('btn-ecom-reset');
    el.btnNext = document.getElementById('btn-ecom-next');

    el.btnFreeEco = document.getElementById('btn-ecom-free-eco');
    el.btnFreeB2C = document.getElementById('btn-ecom-free-b2c');
    el.btnFreeSample = document.getElementById('btn-ecom-free-sample');
    el.btnFreeUndo = document.getElementById('btn-ecom-free-undo');
    el.btnFreeClear = document.getElementById('btn-ecom-free-clear');
    el.btnFreeExport = document.getElementById('btn-ecom-free-export');

    el.dock = document.getElementById('ecom-shape-dock');
    el.stepHint = document.getElementById('ecom-step-hint');
    el.svg = document.getElementById('ecom-svg');
    el.ghost = document.getElementById('ecom-floating-ghost');

    if (!el.svg) return;

    loadProgress();
    bindEvents();
    initialized = true;
    render();
  }

  function reloadFromStorage() {
    loadProgress();
    worldPage = Math.floor((campaign.unlockedLevel - 1) / WORLD_SIZE);
    render();
  }

  window.EcommerceModule = {
    init,
    render,
    reloadFromStorage,
    startMockChallenge,
    endMockChallenge,
    getState: () => ({ subMode, view, curLevel, curPuzzle, slots, campaign })
  };
})();
