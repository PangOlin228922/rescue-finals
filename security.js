// =========================================================================
// 主主題 D：資訊安全互動繪圖與無限闖關引擎（Ch10 資訊安全）
// 涵蓋三大核心流程圖：對稱式加密、非對稱式加密（保密／來源證明）、數位簽章
// 固定甲方與乙方兩台電腦，由題目指定發訊端與收訊端，支援拖曳與手機輕點
// =========================================================================
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'cs_security_campaign_v1';
  const SVG_W = 880;
  const SVG_H = 560;
  const WORLD_SIZE = 15;

  const WORLD_THEMES = [
    { name: '世界 1：加密與簽章啟蒙', bg: '#f0f9ff' },
    { name: '世界 2：金鑰攻防與反向考驗', bg: '#fefce8' },
    { name: '世界 3：數位簽章實戰大師', bg: '#fdf2f8' },
    { name: '世界 4：資訊安全無盡殿堂', bg: '#f5f3ff' }
  ];

  // 所有元件定義（固定端點 + 可拖曳方塊 + 金鑰）
  const NODE_DEFS = {
    partyA: {
      label: '甲方',
      w: 84, h: 72, fixed: true, group: 'party',
      fill: '#f8fafc', stroke: '#334155', textFill: '#0f172a'
    },
    partyB: {
      label: '乙方',
      w: 84, h: 72, fixed: true, group: 'party',
      fill: '#f8fafc', stroke: '#334155', textFill: '#0f172a'
    },
    encrypt: {
      label: '加密',
      w: 92, h: 46, group: 'proc',
      fill: '#dbeafe', stroke: '#1d4ed8', textFill: '#1e3a8a'
    },
    decrypt: {
      label: '解密',
      w: 92, h: 46, group: 'proc',
      fill: '#dcfce7', stroke: '#15803d', textFill: '#14532d'
    },
    hash: {
      label: '雜湊函數運算',
      w: 118, h: 46, group: 'proc',
      fill: '#ffedd5', stroke: '#c2410c', textFill: '#7c2d12'
    },
    info: {
      label: '資訊',
      w: 78, h: 42, group: 'data',
      fill: '#fef9c3', stroke: '#a16207', textFill: '#713f12'
    },
    digest: {
      label: '摘要',
      w: 78, h: 42, group: 'data',
      fill: '#fef3c7', stroke: '#b45309', textFill: '#78350f'
    },
    signed_digest: {
      label: '簽署摘要',
      w: 96, h: 42, group: 'data',
      fill: '#fce7f3', stroke: '#be185d', textFill: '#831843'
    },
    packet: {
      label: '資訊加上簽署摘要',
      w: 146, h: 44, group: 'data',
      fill: '#ede9fe', stroke: '#6d28d9', textFill: '#4c1d95'
    },
    compare: {
      label: '比對',
      w: 82, h: 44, group: 'data',
      fill: '#cffafe', stroke: '#0e7490', textFill: '#164e63'
    },
    key_secret: {
      label: '秘密金鑰',
      w: 108, h: 48, group: 'key',
      fill: '#eff6ff', stroke: '#2563eb', textFill: '#1e40af', keyColor: '#2563eb'
    },
    key_a_pub: {
      label: '甲方的公鑰',
      w: 116, h: 48, group: 'key',
      fill: '#f0fdf4', stroke: '#16a34a', textFill: '#166534', keyColor: '#16a34a'
    },
    key_a_priv: {
      label: '甲方的私鑰',
      w: 116, h: 48, group: 'key',
      fill: '#eff6ff', stroke: '#1d4ed8', textFill: '#1e3a8a', keyColor: '#1d4ed8'
    },
    key_b_pub: {
      label: '乙方的公鑰',
      w: 116, h: 48, group: 'key',
      fill: '#ecfdf5', stroke: '#059669', textFill: '#065f46', keyColor: '#059669'
    },
    key_b_priv: {
      label: '乙方的私鑰',
      w: 116, h: 48, group: 'key',
      fill: '#eef2ff', stroke: '#4338ca', textFill: '#312e81', keyColor: '#4338ca'
    }
  };

  const DOCK_GROUPS = [
    {
      title: '運算方塊',
      types: ['encrypt', 'decrypt', 'hash']
    },
    {
      title: '數位簽章方塊',
      types: ['info', 'digest', 'signed_digest', 'packet', 'compare']
    },
    {
      title: '金鑰元件',
      types: ['key_secret', 'key_a_pub', 'key_a_priv', 'key_b_pub', 'key_b_priv']
    }
  ];

  const EDGE_LABEL_CYCLE = ['', '本文', '密文'];

  // 輔助強度隨關卡漸消規則
  function getHintProfile(level) {
    if (level <= 2) {
      return {
        tier: '新手暖身',
        assistLabel: '完整引導',
        assistClass: 'full',
        showChecklist: true,
        maxHints: 99,
        solutionMode: 'always'
      };
    }
    if (level <= 4) {
      return {
        tier: '基礎實戰',
        assistLabel: '有限提示',
        assistClass: 'mid',
        showChecklist: true,
        maxHints: 3,
        solutionMode: 'always'
      };
    }
    if (level <= 6) {
      return {
        tier: '進階運用',
        assistLabel: '模糊提示',
        assistClass: 'low',
        showChecklist: false,
        maxHints: 2,
        solutionMode: 'after2Fails'
      };
    }
    if (level <= 9) {
      return {
        tier: '高階挑戰',
        assistLabel: '嚴格考驗',
        assistClass: 'strict',
        showChecklist: false,
        maxHints: 1,
        solutionMode: 'after2Fails'
      };
    }
    return {
      tier: '資安大師',
      assistLabel: '無提示大師',
      assistClass: 'none',
      showChecklist: false,
      maxHints: 0,
      solutionMode: 'none'
    };
  }

  function partyName(id) {
    return id === 'partyA' ? '甲方' : '乙方';
  }

  function keyTypeOf(partyId, kind) {
    if (partyId === 'partyA') return kind === 'pub' ? 'key_a_pub' : 'key_a_priv';
    return kind === 'pub' ? 'key_b_pub' : 'key_b_priv';
  }

  function keyLabelOf(type) {
    return NODE_DEFS[type] ? NODE_DEFS[type].label : type;
  }

  // 依關卡編號產生題目（Lv 1-9 固定教學順序，Lv 10+ 無限循環隨機發訊方向與題型）
  function buildPuzzle(level) {
    const fixedPlan = [
      { kind: 'symmetric', sender: 'partyA' },        // Lv 1: 對稱式加密（甲方→乙方）
      { kind: 'asymmetric_conf', sender: 'partyA' },  // Lv 2: 非對稱保密（甲方→乙方）
      { kind: 'asymmetric_auth', sender: 'partyA' },  // Lv 3: 非對稱來源證明（甲方→乙方）
      { kind: 'asymmetric_conf', sender: 'partyB' },  // Lv 4: 反向非對稱保密（乙方→甲方）
      { kind: 'signature_sign', sender: 'partyA' },   // Lv 5: 數位簽章入門：發訊端簽署（甲方→乙方）
      { kind: 'symmetric', sender: 'partyB' },        // Lv 6: 反向對稱式加密（乙方→甲方）
      { kind: 'asymmetric_auth', sender: 'partyB' },  // Lv 7: 反向非對稱來源證明（乙方→甲方）
      { kind: 'signature_full', sender: 'partyA' },   // Lv 8: 完整數位簽章（甲方→乙方）
      { kind: 'signature_full', sender: 'partyB' }    // Lv 9: 完整數位簽章・反向（乙方→甲方）
    ];

    let spec;
    if (level >= 1 && level <= fixedPlan.length) {
      spec = fixedPlan[level - 1];
    } else {
      const kinds = ['symmetric', 'asymmetric_conf', 'asymmetric_auth', 'signature_full'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const sender = Math.random() < 0.5 ? 'partyA' : 'partyB';
      spec = { kind, sender };
    }

    const sender = spec.sender;
    const receiver = sender === 'partyA' ? 'partyB' : 'partyA';
    const sName = partyName(sender);
    const rName = partyName(receiver);

    if (spec.kind === 'symmetric') {
      return {
        level,
        kind: 'symmetric',
        sender,
        receiver,
        title: `對稱式加密（${sName}發訊 → ${rName}收訊）`,
        goalTag: '對稱式加密（Symmetric Encryption）',
        desc: `請建構由「${sName}」傳送機密訊息給「${rName}」的對稱式加密流程圖。加解密雙方使用同一把秘密金鑰。`,
        checklist: [
          `主路徑：${sName} → 加密 → 解密 → ${rName}`,
          `金鑰連線：將「秘密金鑰」同時拉箭頭指向「加密」與「解密」`
        ],
        hints: [
          `先從元件匣拖曳「加密」、「解密」與「秘密金鑰」到畫布中央。`,
          `主線箭頭方向為：${sName} → 加密 → 解密 → ${rName}。`,
          `將同一把「秘密金鑰」分別拉箭頭連到「加密」與「解密」。`
        ]
      };
    }

    if (spec.kind === 'asymmetric_conf') {
      const encKey = keyTypeOf(receiver, 'pub');
      const decKey = keyTypeOf(receiver, 'priv');
      return {
        level,
        kind: 'asymmetric_conf',
        sender,
        receiver,
        title: `非對稱式加密・資訊保密（${sName}發訊 → ${rName}收訊）`,
        goalTag: '非對稱式加密 — 確保機密性',
        desc: `「${sName}」要傳送機密文件給「${rName}」，必須確保只有「${rName}」能解開密文。請選擇正確的公鑰與私鑰完成流程圖。`,
        checklist: [
          `主路徑：${sName} → 加密 → 解密 → ${rName}`,
          `保密原則：用收訊端（${rName}）的公鑰加密，再由收訊端（${rName}）的私鑰解密`
        ],
        hints: [
          `先放上「加密」與「解密」，連出主線：${sName} → 加密 → 解密 → ${rName}。`,
          `要做到「資訊保密」，發訊端必須使用收訊端（${rName}）的公鑰來加密。`,
          `將「${keyLabelOf(encKey)}」連到「加密」，將「${keyLabelOf(decKey)}」連到「解密」。`
        ]
      };
    }

    if (spec.kind === 'asymmetric_auth') {
      const encKey = keyTypeOf(sender, 'priv');
      const decKey = keyTypeOf(sender, 'pub');
      return {
        level,
        kind: 'asymmetric_auth',
        sender,
        receiver,
        title: `非對稱式加密・來源證明（${sName}發訊 → ${rName}收訊）`,
        goalTag: '非對稱式加密 — 驗證發訊者身分',
        desc: `「${sName}」要傳送公告給「${rName}」，重點是讓「${rName}」確認此訊息確實由「${sName}」本人發出（不可否認性）。請選擇正確金鑰完成流程圖。`,
        checklist: [
          `主路徑：${sName} → 加密 → 解密 → ${rName}`,
          `來源證明原則：用發訊端（${sName}）的私鑰加密，再由收訊端以發訊端（${sName}）的公鑰解密`
        ],
        hints: [
          `先連出主線：${sName} → 加密 → 解密 → ${rName}。`,
          `要證明訊息確實來自「${sName}」，必須由「${sName}」用自己的私鑰加密。`,
          `將「${keyLabelOf(encKey)}」連到「加密」，將「${keyLabelOf(decKey)}」連到「解密」。`
        ]
      };
    }

    if (spec.kind === 'signature_sign') {
      const signKey = keyTypeOf(sender, 'priv');
      return {
        level,
        kind: 'signature_sign',
        sender,
        receiver,
        title: `數位簽章入門・發訊端簽署（${sName}發訊 → ${rName}收訊）`,
        goalTag: '數位簽章 — 製作簽署摘要並封裝傳送',
        desc: `先練習數位簽章的「發訊端簽署」流程：「${sName}」將「資訊」送出兩條支路，一路經「雜湊函數運算」得「摘要」並以正確金鑰「加密」成「簽署摘要」，另一路將原始「資訊」一併合入「資訊加上簽署摘要」後送給「${rName}」。`,
        checklist: [
          `起點：${sName} → 資訊`,
          `簽署支路：資訊 → 雜湊函數運算 → 摘要 → 加密（輸入${keyLabelOf(signKey)}）→ 簽署摘要 → 資訊加上簽署摘要`,
          `原文支路與傳送：資訊 → 資訊加上簽署摘要 → ${rName}`
        ],
        hints: [
          `從「${sName}」拉箭頭到「資訊」，再從「資訊」拉出兩條路：一條往「雜湊函數運算」，一條直達「資訊加上簽署摘要」。`,
          `簽署支路順序為：雜湊函數運算 → 摘要 → 加密 → 簽署摘要 → 資訊加上簽署摘要。`,
          `數位簽章使用發訊端的私鑰加密摘要：將「${keyLabelOf(signKey)}」連到「加密」，最後從「資訊加上簽署摘要」連到「${rName}」。`
        ]
      };
    }

    // signature_full
    const signKey = keyTypeOf(sender, 'priv');
    const verifyKey = keyTypeOf(sender, 'pub');
    return {
      level,
      kind: 'signature_full',
      sender,
      receiver,
      title: `完整數位簽章流程（${sName}發訊 → ${rName}收訊）`,
      goalTag: '數位簽章 — 完整發訊簽署與收訊驗證',
      desc: `請還原課本完整數位簽章流程圖：由「${sName}」對「資訊」進行雜湊與私鑰加密簽署，組成「資訊加上簽署摘要」；接收端「${rName}」收到後同步進行「公鑰解密還原摘要」與「重新雜湊產生摘要」，最後送入「比對」。`,
      checklist: [
        `發訊簽署：${sName} → 資訊 → 雜湊函數運算 → 摘要 → 加密（${keyLabelOf(signKey)}）→ 簽署摘要 → 資訊加上簽署摘要（且 資訊 → 資訊加上簽署摘要）`,
        `收訊驗證路徑 1：資訊加上簽署摘要 → 解密（${keyLabelOf(verifyKey)}）→ 摘要 → 比對`,
        `收訊驗證路徑 2：資訊加上簽署摘要 → 雜湊函數運算 → 摘要 → 比對（可再連向 ${rName}）`
      ],
      hints: [
        `發訊端需要：資訊 → 雜湊函數運算 → 摘要 → 加密（輸入${keyLabelOf(signKey)}）→ 簽署摘要 → 資訊加上簽署摘要，別忘了「資訊」也要直接連到「資訊加上簽署摘要」。`,
        `收訊端從「資訊加上簽署摘要」分兩路到「比對」：一路走「解密（輸入${keyLabelOf(verifyKey)}）→ 摘要 → 比對」。`,
        `收訊端另一路走「雜湊函數運算 → 摘要 → 比對」（整張圖共需 2 個雜湊函數運算、3 個摘要）。`
      ]
    };
  }

  // 建立標準解答節點與箭頭座標（正向甲方→乙方；若乙方→甲方則自動水平鏡像）
  function buildSolutionGraph(kind, sender) {
    const mirror = sender === 'partyB';
    const mx = (x) => (mirror ? SVG_W - x : x);

    const nodes = [
      { id: 'partyA', type: 'partyA', x: 74, y: 285 },
      { id: 'partyB', type: 'partyB', x: 806, y: 285 }
    ];
    const edges = [];
    const sId = sender;
    const rId = sender === 'partyA' ? 'partyB' : 'partyA';

    if (kind === 'symmetric') {
      nodes.push(
        { id: 's_enc', type: 'encrypt', x: mx(295), y: 285 },
        { id: 's_dec', type: 'decrypt', x: mx(585), y: 285 },
        { id: 's_key', type: 'key_secret', x: mx(440), y: 120 }
      );
      edges.push(
        { from: sId, to: 's_enc', label: '本文' },
        { from: 's_enc', to: 's_dec', label: '密文' },
        { from: 's_dec', to: rId, label: '本文' },
        { from: 's_key', to: 's_enc', label: '' },
        { from: 's_key', to: 's_dec', label: '' }
      );
    } else if (kind === 'asymmetric_conf') {
      const encK = keyTypeOf(rId, 'pub');
      const decK = keyTypeOf(rId, 'priv');
      nodes.push(
        { id: 's_enc', type: 'encrypt', x: mx(295), y: 285 },
        { id: 's_dec', type: 'decrypt', x: mx(585), y: 285 },
        { id: 's_k1', type: encK, x: mx(295), y: 120 },
        { id: 's_k2', type: decK, x: mx(585), y: 120 }
      );
      edges.push(
        { from: sId, to: 's_enc', label: '本文' },
        { from: 's_enc', to: 's_dec', label: '密文' },
        { from: 's_dec', to: rId, label: '本文' },
        { from: 's_k1', to: 's_enc', label: '' },
        { from: 's_k2', to: 's_dec', label: '' }
      );
    } else if (kind === 'asymmetric_auth') {
      const encK = keyTypeOf(sId, 'priv');
      const decK = keyTypeOf(sId, 'pub');
      nodes.push(
        { id: 's_enc', type: 'encrypt', x: mx(295), y: 285 },
        { id: 's_dec', type: 'decrypt', x: mx(585), y: 285 },
        { id: 's_k1', type: encK, x: mx(295), y: 120 },
        { id: 's_k2', type: decK, x: mx(585), y: 120 }
      );
      edges.push(
        { from: sId, to: 's_enc', label: '本文' },
        { from: 's_enc', to: 's_dec', label: '密文' },
        { from: 's_dec', to: rId, label: '本文' },
        { from: 's_k1', to: 's_enc', label: '' },
        { from: 's_k2', to: 's_dec', label: '' }
      );
    } else if (kind === 'signature_sign') {
      const signK = keyTypeOf(sId, 'priv');
      nodes.push(
        { id: 's_info', type: 'info', x: mx(195), y: 285 },
        { id: 's_h1', type: 'hash', x: mx(315), y: 140 },
        { id: 's_d1', type: 'digest', x: mx(445), y: 140 },
        { id: 's_enc', type: 'encrypt', x: mx(565), y: 140 },
        { id: 's_k1', type: signK, x: mx(565), y: 52 },
        { id: 's_sd', type: 'signed_digest', x: mx(565), y: 245 },
        { id: 's_pkt', type: 'packet', x: mx(565), y: 360 }
      );
      edges.push(
        { from: sId, to: 's_info', label: '' },
        { from: 's_info', to: 's_h1', label: '' },
        { from: 's_h1', to: 's_d1', label: '' },
        { from: 's_d1', to: 's_enc', label: '' },
        { from: 's_k1', to: 's_enc', label: '' },
        { from: 's_enc', to: 's_sd', label: '' },
        { from: 's_sd', to: 's_pkt', label: '' },
        { from: 's_info', to: 's_pkt', label: '' },
        { from: 's_pkt', to: rId, label: '' }
      );
    } else {
      // signature_full：上下雙層清爽佈局（左側發訊簽署、中央資訊加上簽署摘要、右側收訊驗證）
      const signK = keyTypeOf(sId, 'priv');
      const verifyK = keyTypeOf(sId, 'pub');
      nodes.push(
        // 發訊側
        { id: 's_info', type: 'info', x: mx(175), y: 285 },
        { id: 's_h1', type: 'hash', x: mx(225), y: 140 },
        { id: 's_d1', type: 'digest', x: mx(350), y: 140 },
        { id: 's_enc', type: 'encrypt', x: mx(350), y: 235 },
        { id: 's_k1', type: signK, x: mx(458), y: 115 },
        { id: 's_sd', type: 'signed_digest', x: mx(350), y: 330 },
        // 中央封包
        { id: 's_pkt', type: 'packet', x: mx(350), y: 455 },
        // 收訊側
        { id: 's_dec', type: 'decrypt', x: mx(555), y: 195 },
        { id: 's_k2', type: verifyK, x: mx(555), y: 75 },
        { id: 's_d2', type: 'digest', x: mx(680), y: 195 },
        { id: 's_h2', type: 'hash', x: mx(555), y: 455 },
        { id: 's_d3', type: 'digest', x: mx(680), y: 455 },
        { id: 's_cmp', type: 'compare', x: mx(680), y: 325 }
      );
      edges.push(
        { from: sId, to: 's_info', label: '' },
        { from: 's_info', to: 's_h1', label: '' },
        { from: 's_h1', to: 's_d1', label: '' },
        { from: 's_d1', to: 's_enc', label: '' },
        { from: 's_k1', to: 's_enc', label: '' },
        { from: 's_enc', to: 's_sd', label: '' },
        { from: 's_sd', to: 's_pkt', label: '' },
        { from: 's_info', to: 's_pkt', label: '' },
        { from: 's_pkt', to: 's_dec', label: '' },
        { from: 's_k2', to: 's_dec', label: '' },
        { from: 's_dec', to: 's_d2', label: '' },
        { from: 's_d2', to: 's_cmp', label: '' },
        { from: 's_pkt', to: 's_h2', label: '' },
        { from: 's_h2', to: 's_d3', label: '' },
        { from: 's_d3', to: 's_cmp', label: '' },
        { from: 's_cmp', to: rId, label: '' }
      );
    }

    return { nodes, edges };
  }

  // =========================================================
  // 批改引擎（圖論有向邊拓樸驗證，不限制元件座標位置）
  // =========================================================
  function evaluateDiagram(puzzle, nodes, edges) {
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const outMap = new Map();
    const inMap = new Map();
    nodes.forEach((n) => {
      outMap.set(n.id, []);
      inMap.set(n.id, []);
    });
    edges.forEach((e) => {
      if (nodeById.has(e.from) && nodeById.has(e.to)) {
        outMap.get(e.from).push(e.to);
        inMap.get(e.to).push(e.from);
      }
    });

    const hasEdge = (a, b) => (outMap.get(a) || []).includes(b);
    const nodesOfType = (t) => nodes.filter((n) => n.type === t);

    const errors = [];
    const sId = puzzle.sender;
    const rId = puzzle.receiver;
    const sName = partyName(sId);
    const rName = partyName(rId);

    // 輔助檢查：主線 sender -> encrypt -> decrypt -> receiver
    function findBasicEncDecPair() {
      const encs = nodesOfType('encrypt');
      const decs = nodesOfType('decrypt');
      for (const enc of encs) {
        if (!hasEdge(sId, enc.id)) continue;
        for (const dec of decs) {
          if (hasEdge(enc.id, dec.id) && hasEdge(dec.id, rId)) {
            return { enc, dec };
          }
        }
      }
      return null;
    }

    if (puzzle.kind === 'symmetric') {
      const pair = findBasicEncDecPair();
      if (!pair) {
        errors.push(`主路徑不完整：請建立「${sName} → 加密 → 解密 → ${rName}」的連續箭頭。`);
      }
      const secrets = nodesOfType('key_secret');
      const hasAsymKeys = nodes.some((n) =>
        ['key_a_pub', 'key_a_priv', 'key_b_pub', 'key_b_priv'].includes(n.type)
      );
      if (hasAsymKeys) {
        errors.push('對稱式加密僅使用「秘密金鑰」，請移除公鑰或私鑰元件。');
      }
      if (secrets.length === 0) {
        errors.push('缺少「秘密金鑰」元件。');
      } else if (pair) {
        const validKey = secrets.some((k) => hasEdge(k.id, pair.enc.id) && hasEdge(k.id, pair.dec.id));
        if (!validKey) {
          errors.push('請將同一把「秘密金鑰」同時拉箭頭指向「加密」與「解密」。');
        }
      }
      return { ok: errors.length === 0, errors };
    }

    if (puzzle.kind === 'asymmetric_conf' || puzzle.kind === 'asymmetric_auth') {
      const isConf = puzzle.kind === 'asymmetric_conf';
      const wantEncKey = isConf ? keyTypeOf(rId, 'pub') : keyTypeOf(sId, 'priv');
      const wantDecKey = isConf ? keyTypeOf(rId, 'priv') : keyTypeOf(sId, 'pub');

      const pair = findBasicEncDecPair();
      if (!pair) {
        errors.push(`主路徑不完整：請建立「${sName} → 加密 → 解密 → ${rName}」的連續箭頭。`);
      }
      if (nodesOfType('key_secret').length > 0) {
        errors.push('非對稱式加密應使用成對的「公鑰與私鑰」，請移除「秘密金鑰」。');
      }

      if (pair) {
        const encInputs = (inMap.get(pair.enc.id) || []).map((id) => nodeById.get(id)).filter((n) => n && NODE_DEFS[n.type]?.group === 'key');
        const decInputs = (inMap.get(pair.dec.id) || []).map((id) => nodeById.get(id)).filter((n) => n && NODE_DEFS[n.type]?.group === 'key');

        if (!encInputs.some((k) => k.type === wantEncKey) || encInputs.some((k) => k.type !== wantEncKey)) {
          errors.push(
            isConf
              ? `加密金鑰錯誤：資訊保密需使用收訊端（${rName}）的「${keyLabelOf(wantEncKey)}」連入「加密」。`
              : `加密金鑰錯誤：來源證明需使用發訊端（${sName}）的「${keyLabelOf(wantEncKey)}」連入「加密」。`
          );
        }
        if (!decInputs.some((k) => k.type === wantDecKey) || decInputs.some((k) => k.type !== wantDecKey)) {
          errors.push(
            isConf
              ? `解密金鑰錯誤：資訊保密需使用收訊端（${rName}）的「${keyLabelOf(wantDecKey)}」連入「解密」。`
              : `解密金鑰錯誤：來源證明需使用發訊端（${sName}）的「${keyLabelOf(wantDecKey)}」連入「解密」。`
          );
        }
      }
      return { ok: errors.length === 0, errors };
    }

    if (puzzle.kind === 'signature_sign' || puzzle.kind === 'signature_full') {
      const signKeyType = keyTypeOf(sId, 'priv');
      const verifyKeyType = keyTypeOf(sId, 'pub');

      const infos = nodesOfType('info');
      const hashes = nodesOfType('hash');
      const digests = nodesOfType('digest');
      const encs = nodesOfType('encrypt');
      const sds = nodesOfType('signed_digest');
      const pkts = nodesOfType('packet');

      // 找尋發訊簽署端合法組合
      let signMatch = null;
      for (const info of infos) {
        if (!hasEdge(sId, info.id)) continue;
        for (const pkt of pkts) {
          if (!hasEdge(info.id, pkt.id)) continue;
          for (const h1 of hashes) {
            if (!hasEdge(info.id, h1.id)) continue;
            for (const d1 of digests) {
              if (!hasEdge(h1.id, d1.id)) continue;
              for (const enc of encs) {
                if (!hasEdge(d1.id, enc.id)) continue;
                const encKeys = (inMap.get(enc.id) || []).map((id) => nodeById.get(id)).filter((n) => n && NODE_DEFS[n.type]?.group === 'key');
                const keyOk = encKeys.some((k) => k.type === signKeyType) && !encKeys.some((k) => k.type !== signKeyType);
                if (!keyOk) continue;
                for (const sd of sds) {
                  if (hasEdge(enc.id, sd.id) && hasEdge(sd.id, pkt.id)) {
                    signMatch = { info, h1, d1, enc, sd, pkt };
                    break;
                  }
                }
                if (signMatch) break;
              }
              if (signMatch) break;
            }
            if (signMatch) break;
          }
          if (signMatch) break;
        }
        if (signMatch) break;
      }

      if (!signMatch) {
        // 給予更精細的缺漏診斷
        if (!infos.some((i) => hasEdge(sId, i.id))) {
          errors.push(`請先從「${sName}」拉箭頭連向「資訊」。`);
        }
        if (hashes.length === 0 || digests.length === 0 || encs.length === 0 || sds.length === 0 || pkts.length === 0) {
          errors.push('發訊端簽署流程缺少元件：需包含「資訊、雜湊函數運算、摘要、加密、簽署摘要、資訊加上簽署摘要」。');
        } else {
          const hasCorrectSignKey = encs.some((enc) =>
            (inMap.get(enc.id) || []).some((id) => nodeById.get(id)?.type === signKeyType)
          );
          if (!hasCorrectSignKey) {
            errors.push(`簽署加密金鑰錯誤：請將發訊端的「${keyLabelOf(signKeyType)}」連入「加密」。`);
          }
          const hasDirectInfoToPkt = infos.some((i) => pkts.some((p) => hasEdge(i.id, p.id)));
          if (!hasDirectInfoToPkt) {
            errors.push('別忘了從「資訊」直接拉一條箭頭到「資訊加上簽署摘要」（保留原始資訊）。');
          }
          if (errors.length === 0) {
            errors.push('發訊端連線順序有誤，應為：資訊 → 雜湊函數運算 → 摘要 → 加密 → 簽署摘要 → 資訊加上簽署摘要。');
          }
        }
      }

      if (puzzle.kind === 'signature_sign') {
        if (signMatch && !hasEdge(signMatch.pkt.id, rId)) {
          errors.push(`請將「資訊加上簽署摘要」拉箭頭傳送給收訊端「${rName}」。`);
        }
        return { ok: errors.length === 0, errors };
      }

      // 完整數位簽章：加上收訊端兩路驗證（解密支路 + 雜湊支路 -> 比對）
      const decs = nodesOfType('decrypt');
      const cmps = nodesOfType('compare');

      if (signMatch) {
        let verifyMatch = null;
        for (const cmp of cmps) {
          // 支路 A: pkt -> dec(with verifyKey) -> d2 -> cmp
          let branchA = null;
          for (const dec of decs) {
            if (!hasEdge(signMatch.pkt.id, dec.id)) continue;
            const decKeys = (inMap.get(dec.id) || []).map((id) => nodeById.get(id)).filter((n) => n && NODE_DEFS[n.type]?.group === 'key');
            const keyOk = decKeys.some((k) => k.type === verifyKeyType) && !decKeys.some((k) => k.type !== verifyKeyType);
            if (!keyOk) continue;
            for (const d2 of digests) {
              if (d2.id === signMatch.d1.id) continue;
              if (hasEdge(dec.id, d2.id) && hasEdge(d2.id, cmp.id)) {
                branchA = { dec, d2 };
                break;
              }
            }
            if (branchA) break;
          }

          // 支路 B: pkt -> h2 -> d3 -> cmp
          let branchB = null;
          for (const h2 of hashes) {
            if (h2.id === signMatch.h1.id) continue;
            if (!hasEdge(signMatch.pkt.id, h2.id)) continue;
            for (const d3 of digests) {
              if (d3.id === signMatch.d1.id || (branchA && d3.id === branchA.d2.id)) continue;
              if (hasEdge(h2.id, d3.id) && hasEdge(d3.id, cmp.id)) {
                branchB = { h2, d3 };
                break;
              }
            }
            if (branchB) break;
          }

          if (branchA && branchB) {
            verifyMatch = { cmp, branchA, branchB };
            break;
          }
        }

        if (!verifyMatch) {
          const hasCorrectVerifyKey = decs.some((dec) =>
            (inMap.get(dec.id) || []).some((id) => nodeById.get(id)?.type === verifyKeyType)
          );
          if (!hasCorrectVerifyKey) {
            errors.push(`驗證解密金鑰錯誤：收訊端需使用發訊端的「${keyLabelOf(verifyKeyType)}」連入「解密」。`);
          }
          if (cmps.length === 0) {
            errors.push('收訊端缺少「比對」方塊，請將兩路摘要都連入「比對」。');
          } else {
            errors.push('收訊端驗證不完整：請從「資訊加上簽署摘要」分兩路到「比對」——一路經「解密 → 摘要 → 比對」，另一路經「雜湊函數運算 → 摘要 → 比對」。');
          }
        }
      }
      return { ok: errors.length === 0, errors };
    }

    return { ok: false, errors: ['未知的題型'] };
  }

  // =========================================================
  // 模組內部狀態
  // =========================================================
  let subMode = 'challenge'; // 'challenge' | 'free'
  let campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
  let view = 'map'; // 'map' | 'play'
  let worldPage = 0;

  let curLevel = 1;
  let curPuzzle = null;
  let wrongAttempts = 0;
  let hintsUsed = 0;
  let showSolution = false;
  let viewedSolution = false;
  let levelCleared = false;
  let gradeResult = null;

  let nodes = [];
  let edges = [];
  let nextId = 1;
  let undoStack = [];
  let selectedNodeId = null;
  let selectedEdgeId = null;
  let connectMode = false;
  let connectFromId = null;

  // 互動拖曳暫存
  let dragState = null; // { kind: 'node' | 'port' | 'dock', ... }
  let initialized = false;

  // DOM 參照
  const el = {};

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        campaign = {
          unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
          stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
          streak: Math.max(0, Number(parsed.streak) || 0)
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
    return Object.values(campaign.stars || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);
  }

  function defaultFixedNodes() {
    return [
      { id: 'partyA', type: 'partyA', x: 74, y: 285 },
      { id: 'partyB', type: 'partyB', x: 806, y: 285 }
    ];
  }

  function snapshotState() {
    return {
      nodes: nodes.map((n) => ({ ...n })),
      edges: edges.map((e) => ({ ...e })),
      nextId
    };
  }

  function pushUndo() {
    undoStack.push(snapshotState());
    if (undoStack.length > 40) undoStack.shift();
  }

  function restoreUndo() {
    if (undoStack.length === 0) return;
    const prev = undoStack.pop();
    nodes = prev.nodes;
    edges = prev.edges;
    nextId = prev.nextId;
    selectedNodeId = null;
    selectedEdgeId = null;
    connectFromId = null;
    gradeResult = null;
    render();
  }

  function clearCanvas() {
    pushUndo();
    nodes = defaultFixedNodes();
    edges = [];
    selectedNodeId = null;
    selectedEdgeId = null;
    connectFromId = null;
    gradeResult = null;
    render();
  }

  function addNode(type, x, y) {
    const def = NODE_DEFS[type];
    if (!def || def.fixed) return null;
    pushUndo();
    const padX = def.w / 2 + 12;
    const padY = def.h / 2 + 12;
    const clampedX = Math.max(padX, Math.min(SVG_W - padX, Math.round(x)));
    const clampedY = Math.max(padY, Math.min(SVG_H - padY, Math.round(y)));
    const node = { id: 'sec_n_' + nextId++, type, x: clampedX, y: clampedY };
    nodes.push(node);
    selectedNodeId = node.id;
    selectedEdgeId = null;
    gradeResult = null;
    render();
    return node;
  }

  function addEdge(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    if (edges.some((e) => e.from === fromId && e.to === toId)) return;
    pushUndo();
    const edge = { id: 'sec_e_' + nextId++, from: fromId, to: toId, label: '' };
    edges.push(edge);
    selectedEdgeId = edge.id;
    selectedNodeId = null;
    gradeResult = null;
    render();
  }

  function deleteSelection() {
    if (selectedEdgeId) {
      pushUndo();
      edges = edges.filter((e) => e.id !== selectedEdgeId);
      selectedEdgeId = null;
      gradeResult = null;
      render();
      return;
    }
    if (selectedNodeId) {
      const target = nodes.find((n) => n.id === selectedNodeId);
      if (!target || NODE_DEFS[target.type]?.fixed) return;
      pushUndo();
      nodes = nodes.filter((n) => n.id !== selectedNodeId);
      edges = edges.filter((e) => e.from !== selectedNodeId && e.to !== selectedNodeId);
      selectedNodeId = null;
      if (connectFromId === target.id) connectFromId = null;
      gradeResult = null;
      render();
    }
  }

  function deleteNodeById(id) {
    const target = nodes.find((n) => n.id === id);
    if (!target || NODE_DEFS[target.type]?.fixed) return;
    pushUndo();
    nodes = nodes.filter((n) => n.id !== id);
    edges = edges.filter((e) => e.from !== id && e.to !== id);
    if (selectedNodeId === id) selectedNodeId = null;
    if (connectFromId === id) connectFromId = null;
    gradeResult = null;
    render();
  }

  function deleteEdgeById(id) {
    pushUndo();
    edges = edges.filter((e) => e.id !== id);
    if (selectedEdgeId === id) selectedEdgeId = null;
    gradeResult = null;
    render();
  }

  function cycleEdgeLabel(edgeId) {
    const edge = edges.find((e) => e.id === edgeId);
    if (!edge) return;
    pushUndo();
    const idx = EDGE_LABEL_CYCLE.indexOf(edge.label || '');
    edge.label = EDGE_LABEL_CYCLE[(idx + 1) % EDGE_LABEL_CYCLE.length];
    render();
  }

  function loadFreeSample(kind) {
    pushUndo();
    const sol = buildSolutionGraph(kind, 'partyA');
    nodes = sol.nodes.map((n) => ({ ...n }));
    edges = sol.edges.map((e, i) => ({ id: 'sec_e_' + (nextId + i), ...e }));
    nextId += edges.length + 1;
    selectedNodeId = null;
    selectedEdgeId = null;
    connectFromId = null;
    gradeResult = null;
    render();
  }

  // =========================================================
  // 關卡流程與地圖控制
  // =========================================================
  function openMap() {
    if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-sec');
    subMode = 'challenge';
    view = 'map';
    worldPage = Math.floor((campaign.unlockedLevel - 1) / WORLD_SIZE);
    render();
  }

  function startLevel(level) {
    if (level > campaign.unlockedLevel) {
      showMapToast(`第 ${level} 關尚未解鎖，請先通過第 ${campaign.unlockedLevel} 關！`);
      return;
    }
    if (window.TextbookDiagrams && window.TextbookDiagrams.shouldRunAtLevel('ch10', level)) {
      subMode = 'challenge';
      view = 'play';
      curLevel = level;
      curPuzzle = null;
      levelCleared = false;
      render();
      window.TextbookDiagrams.startCampaignStage({
        chapterId: 'ch10',
        subjectElId: 'subject-sec',
        containerId: 'ch10-diagrams-root',
        level,
        getMeta: () => ({ streak: campaign.streak || 0, unlockedLevel: campaign.unlockedLevel, bestStars: Number(campaign.stars[String(level)] || 0) }),
        onPass: (starsEarned) => {
          const prevStars = Number(campaign.stars[String(level)] || 0);
          campaign.stars[String(level)] = Math.max(prevStars, starsEarned);
          if (!levelCleared) {
            levelCleared = true;
            campaign.streak = (campaign.streak || 0) + 1;
          }
          if (level >= campaign.unlockedLevel) campaign.unlockedLevel = level + 1;
          saveProgress();
          if (window.StageQuiz && typeof window.StageQuiz.trigger === 'function') {
            setTimeout(() => window.StageQuiz.trigger({
              subject: 'sec',
              level,
              onNextLevel: () => startLevel(level + 1),
              onBackMap: openMap
            }), 380);
          }
        },
        onFail: () => { campaign.streak = 0; saveProgress(); },
        onBackMap: openMap,
        onNextLevel: () => startLevel(level + 1)
      });
      return;
    }
    if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-sec');
    subMode = 'challenge';
    view = 'play';
    curLevel = level;
    curPuzzle = buildPuzzle(level);
    wrongAttempts = 0;
    hintsUsed = 0;
    showSolution = false;
    viewedSolution = false;
    levelCleared = false;
    gradeResult = null;
    nodes = defaultFixedNodes();
    edges = [];
    undoStack = [];
    selectedNodeId = null;
    selectedEdgeId = null;
    connectMode = false;
    connectFromId = null;
    render();
  }

  function showMapToast(msg) {
    if (!el.mapToast) return;
    el.mapToast.textContent = msg;
    el.mapToast.classList.remove('hidden');
    clearTimeout(showMapToast._t);
    showMapToast._t = setTimeout(() => {
      el.mapToast.classList.add('hidden');
    }, 2600);
  }

  function giveHint() {
    if (!curPuzzle) return;
    const profile = getHintProfile(curLevel);
    if (profile.maxHints <= 0 || hintsUsed >= profile.maxHints) return;
    const idx = Math.min(hintsUsed, curPuzzle.hints.length - 1);
    const hintMsg = curPuzzle.hints[idx];
    hintsUsed++;
    gradeResult = {
      type: 'info',
      text: `提示 ${hintsUsed}：${hintMsg}`
    };
    render();
    el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function checkAnswer() {
    if (!curPuzzle) return;
    const res = evaluateDiagram(curPuzzle, nodes, edges);
    if (res.ok) {
      let starsEarned = 3;
      if (viewedSolution) {
        starsEarned = 1;
      } else if (wrongAttempts > 0 || hintsUsed > 0) {
        starsEarned = 2;
      }
      const prevStars = Number(campaign.stars[String(curLevel)] || 0);
      campaign.stars[String(curLevel)] = Math.max(prevStars, starsEarned);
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
          subject: 'sec',
          level: curLevel,
          onNextLevel: () => startLevel(curLevel + 1),
          onBackMap: openMap
        });
      }
    } else {
      wrongAttempts++;
      campaign.streak = 0;
      saveProgress();
      gradeResult = {
        type: 'error',
        text: `尚未完全正確（第 ${wrongAttempts} 次嘗試）：${res.errors.join(' ')}`
      };
      render();
      el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // =========================================================
  // SVG 繪製輔助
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

  // 計算兩節點外框邊緣的最佳起訖點，讓箭頭剛好指在方塊邊緣不穿過文字
  function computeEdgeEndpoints(n1, n2) {
    const d1 = NODE_DEFS[n1.type];
    const d2 = NODE_DEFS[n2.type];
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    if (Math.hypot(dx, dy) < 1) {
      return { x1: n1.x, y1: n1.y, x2: n2.x, y2: n2.y };
    }

    function intersectBox(cx, cy, hw, hh, vx, vy) {
      const tx = vx !== 0 ? hw / Math.abs(vx) : Infinity;
      const ty = vy !== 0 ? hh / Math.abs(vy) : Infinity;
      const t = Math.min(tx, ty);
      return { x: cx + vx * t, y: cy + vy * t };
    }

    const p1 = intersectBox(n1.x, n1.y, d1.w / 2 + 2, d1.h / 2 + 2, dx, dy);
    const p2 = intersectBox(n2.x, n2.y, d2.w / 2 + 5, d2.h / 2 + 5, -dx, -dy);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  }

  function drawKeyIcon(g, cx, cy, color) {
    // 精緻向量鑰匙圖示（左圓環 + 右齒）
    g.appendChild(svgEl('circle', {
      cx: cx - 10, cy: cy, r: 5.5,
      fill: '#ffffff', stroke: color, 'stroke-width': 2.2
    }));
    g.appendChild(svgEl('line', {
      x1: cx - 4.5, y1: cy, x2: cx + 13, y2: cy,
      stroke: color, 'stroke-width': 2.4, 'stroke-linecap': 'round'
    }));
    g.appendChild(svgEl('line', {
      x1: cx + 6, y1: cy, x2: cx + 6, y2: cy + 5,
      stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round'
    }));
    g.appendChild(svgEl('line', {
      x1: cx + 11, y1: cy, x2: cx + 11, y2: cy + 5,
      stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round'
    }));
  }

  function drawComputerIcon(g, cx, cy, stroke) {
    // 簡潔電腦螢幕 + 底座
    g.appendChild(svgEl('rect', {
      x: cx - 18, y: cy - 22, width: 36, height: 24, rx: 3,
      fill: '#e2e8f0', stroke: stroke, 'stroke-width': 1.8
    }));
    g.appendChild(svgEl('rect', {
      x: cx - 14, y: cy - 18, width: 28, height: 16, rx: 1.5,
      fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1
    }));
    g.appendChild(svgEl('line', {
      x1: cx, y1: cy + 2, x2: cx, y2: cy + 8,
      stroke: stroke, 'stroke-width': 2.2
    }));
    g.appendChild(svgEl('line', {
      x1: cx - 11, y1: cy + 8, x2: cx + 11, y2: cy + 8,
      stroke: stroke, 'stroke-width': 2.2, 'stroke-linecap': 'round'
    }));
  }

  function renderNodeGroup(node, isGhost = false) {
    const def = NODE_DEFS[node.type];
    const isSel = !isGhost && selectedNodeId === node.id;
    const isConnSrc = !isGhost && connectFromId === node.id;

    const g = svgEl('g', {
      class: 'sec-node' + (isGhost ? ' is-ghost' : ''),
      'data-node-id': node.id,
      opacity: isGhost ? '0.42' : '1',
      style: isGhost ? 'pointer-events:none;' : (def.fixed ? 'cursor:pointer;' : 'cursor:grab;')
    });

    const x = node.x - def.w / 2;
    const y = node.y - def.h / 2;

    if (def.group === 'party') {
      const isSender = subMode === 'challenge' && curPuzzle && curPuzzle.sender === node.id;
      const isReceiver = subMode === 'challenge' && curPuzzle && curPuzzle.receiver === node.id;
      const borderCol = isSel || isConnSrc ? '#2563eb' : (isSender ? '#2563eb' : (isReceiver ? '#15803d' : def.stroke));
      const bgCol = isSender ? '#eff6ff' : (isReceiver ? '#f0fdf4' : def.fill);

      g.appendChild(svgEl('rect', {
        x, y, width: def.w, height: def.h, rx: 12,
        fill: bgCol,
        stroke: borderCol,
        'stroke-width': isSel || isConnSrc ? 3 : 2.2
      }));
      drawComputerIcon(g, node.x, node.y - 4, borderCol);
      const labelEl = svgEl('text', {
        x: node.x, y: node.y + 24,
        'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800,
        fill: def.textFill
      });
      labelEl.textContent = def.label;
      g.appendChild(labelEl);

      // 發訊端 / 收訊端動態徽章
      if (!isGhost && (isSender || isReceiver)) {
        const badgeW = 62;
        const badgeH = 22;
        const badgeCol = isSender ? '#2563eb' : '#15803d';
        g.appendChild(svgEl('rect', {
          x: node.x - badgeW / 2, y: y - badgeH - 7, width: badgeW, height: badgeH, rx: 11,
          fill: badgeCol
        }));
        const bText = svgEl('text', {
          x: node.x, y: y - badgeH / 2 - 2.5,
          'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#ffffff'
        });
        bText.textContent = isSender ? '發訊端' : '收訊端';
        g.appendChild(bText);
      }
    } else if (def.group === 'key') {
      g.appendChild(svgEl('rect', {
        x, y, width: def.w, height: def.h, rx: 10,
        fill: def.fill,
        stroke: isSel || isConnSrc ? '#0f172a' : def.stroke,
        'stroke-width': isSel || isConnSrc ? 2.8 : 1.8,
        'stroke-dasharray': isGhost ? '5,4' : 'none'
      }));
      drawKeyIcon(g, node.x, node.y - 10, def.keyColor);
      const labelEl = svgEl('text', {
        x: node.x, y: node.y + 15,
        'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800,
        fill: def.textFill
      });
      labelEl.textContent = def.label;
      g.appendChild(labelEl);
    } else {
      g.appendChild(svgEl('rect', {
        x, y, width: def.w, height: def.h, rx: 8,
        fill: def.fill,
        stroke: isSel || isConnSrc ? '#0f172a' : def.stroke,
        'stroke-width': isSel || isConnSrc ? 2.8 : 1.8,
        'stroke-dasharray': isGhost ? '5,4' : 'none'
      }));
      const labelEl = svgEl('text', {
        x: node.x, y: node.y + 5,
        'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800,
        fill: def.textFill
      });
      labelEl.textContent = def.label;
      g.appendChild(labelEl);
    }

    // 連接埠（四邊小圓點，可直接拖曳拉箭頭）
    if (!isGhost) {
      const ports = [
        { x: node.x, y: y },
        { x: node.x, y: y + def.h },
        { x: x, y: node.y },
        { x: x + def.w, y: node.y }
      ];
      ports.forEach((pt) => {
        const dot = svgEl('circle', {
          cx: pt.x, cy: pt.y, r: 5.5,
          fill: '#ffffff', stroke: '#2563eb', 'stroke-width': 2,
          class: 'sec-port',
          'data-port-node': node.id,
          style: 'cursor:crosshair;'
        });
        g.appendChild(dot);
      });
    }

    return g;
  }

  function renderEdgeGroup(edge, nodeList, isGhost = false) {
    const n1 = nodeList.find((n) => n.id === edge.from);
    const n2 = nodeList.find((n) => n.id === edge.to);
    if (!n1 || !n2) return null;

    const { x1, y1, x2, y2 } = computeEdgeEndpoints(n1, n2);
    const isSel = !isGhost && selectedEdgeId === edge.id;
    const strokeCol = isGhost ? '#15803d' : (isSel ? '#2563eb' : '#1e293b');

    const g = svgEl('g', {
      class: 'sec-edge',
      'data-edge-id': edge.id || '',
      opacity: isGhost ? '0.48' : '1',
      style: isGhost ? 'pointer-events:none;' : 'cursor:pointer;'
    });

    // 透明加粗點擊熱區
    if (!isGhost) {
      g.appendChild(svgEl('line', {
        x1, y1, x2, y2,
        stroke: 'transparent', 'stroke-width': 14
      }));
    }

    g.appendChild(svgEl('line', {
      x1, y1, x2, y2,
      stroke: strokeCol,
      'stroke-width': isSel ? 3 : 2,
      'stroke-dasharray': isGhost ? '6,4' : 'none',
      'marker-end': isGhost ? 'url(#sec-arrow-ghost)' : (isSel ? 'url(#sec-arrow-sel)' : 'url(#sec-arrow)')
    }));

    if (edge.label) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - 8;
      const tw = edge.label.length * 13 + 12;
      g.appendChild(svgEl('rect', {
        x: mx - tw / 2, y: my - 11, width: tw, height: 18, rx: 5,
        fill: '#ffffff', stroke: isSel ? '#2563eb' : '#cbd5e1', 'stroke-width': 1
      }));
      const txt = svgEl('text', {
        x: mx, y: my + 2,
        'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700,
        fill: isGhost ? '#15803d' : '#0f172a'
      });
      txt.textContent = edge.label;
      g.appendChild(txt);
    }

    return g;
  }

  function renderSvg() {
    if (!el.svg) return;
    el.svg.innerHTML = '';

    // 定義箭頭 marker 與網格背景
    const defs = svgEl('defs');
    const makeMarker = (id, color) => {
      const m = svgEl('marker', {
        id, viewBox: '0 0 10 10', refX: 8.5, refY: 5,
        markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse'
      });
      m.appendChild(svgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: color }));
      return m;
    };
    defs.appendChild(makeMarker('sec-arrow', '#1e293b'));
    defs.appendChild(makeMarker('sec-arrow-sel', '#2563eb'));
    defs.appendChild(makeMarker('sec-arrow-ghost', '#15803d'));

    const pat = svgEl('pattern', {
      id: 'sec-grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse'
    });
    pat.appendChild(svgEl('circle', { cx: 10, cy: 10, r: 1, fill: '#cbd5e1' }));
    defs.appendChild(pat);
    el.svg.appendChild(defs);

    el.svg.appendChild(svgEl('rect', {
      x: 0, y: 0, width: SVG_W, height: SVG_H, fill: 'url(#sec-grid)'
    }));

    // 顯示標準答案對照層（當使用者開啟「檢視解答」）
    if (subMode === 'challenge' && showSolution && curPuzzle) {
      const sol = buildSolutionGraph(curPuzzle.kind, curPuzzle.sender);
      const solGroup = svgEl('g', { id: 'sec-solution-layer' });
      sol.edges.forEach((e) => {
        const eg = renderEdgeGroup(e, sol.nodes, true);
        if (eg) solGroup.appendChild(eg);
      });
      sol.nodes.forEach((n) => {
        if (!NODE_DEFS[n.type].fixed) {
          solGroup.appendChild(renderNodeGroup(n, true));
        }
      });
      el.svg.appendChild(solGroup);
    }

    // 繪製使用者箭頭
    edges.forEach((e) => {
      const eg = renderEdgeGroup(e, nodes, false);
      if (eg) el.svg.appendChild(eg);
    });

    // 拖曳拉線預覽虛線
    if (dragState && dragState.kind === 'port') {
      const src = nodes.find((n) => n.id === dragState.fromId);
      if (src) {
        el.svg.appendChild(svgEl('line', {
          x1: src.x, y1: src.y, x2: dragState.curX, y2: dragState.curY,
          stroke: '#2563eb', 'stroke-width': 2.2, 'stroke-dasharray': '5,4',
          'marker-end': 'url(#sec-arrow-sel)', style: 'pointer-events:none;'
        }));
      }
    }

    // 繪製節點
    nodes.forEach((n) => {
      el.svg.appendChild(renderNodeGroup(n, false));
    });
  }

  // =========================================================
  // 元件匣與畫面整體渲染
  // =========================================================
  function renderDock() {
    if (!el.dock) return;
    el.dock.innerHTML = '';

    DOCK_GROUPS.forEach((grp) => {
      const wrap = document.createElement('div');
      wrap.className = 'sec-dock-group';

      const title = document.createElement('span');
      title.className = 'sec-dock-group-label';
      title.textContent = grp.title;
      wrap.appendChild(title);

      grp.types.forEach((type) => {
        const def = NODE_DEFS[type];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sec-dock-item';
        btn.dataset.type = type;
        btn.style.background = def.fill;
        btn.style.borderColor = def.stroke;
        btn.style.color = def.textFill;
        btn.textContent = def.label;
        btn.title = `拖曳或點擊即可放置「${def.label}」到畫布`;

        btn.addEventListener('pointerdown', (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          e.preventDefault();
          dragState = {
            kind: 'dock',
            type,
            startX: e.clientX,
            startY: e.clientY,
            moved: false
          };
          if (el.ghost) {
            el.ghost.textContent = def.label;
            el.ghost.style.background = def.fill;
            el.ghost.style.borderColor = def.stroke;
            el.ghost.style.color = def.textFill;
            el.ghost.style.left = e.clientX + 'px';
            el.ghost.style.top = e.clientY + 'px';
            el.ghost.classList.remove('hidden');
          }
        });

        wrap.appendChild(btn);
      });

      el.dock.appendChild(wrap);
    });

    // 互動工具鈕（拉箭頭工具 + 刪除選取）
    const toolWrap = document.createElement('div');
    toolWrap.className = 'sec-dock-group';

    const btnConn = document.createElement('button');
    btnConn.type = 'button';
    btnConn.id = 'btn-sec-connect-mode';
    btnConn.className = 'btn' + (connectMode ? ' primary' : '');
    btnConn.textContent = connectMode ? '拉箭頭中（點兩元件連線）' : '拉箭頭工具';
    btnConn.addEventListener('click', () => {
      connectMode = !connectMode;
      connectFromId = null;
      render();
    });

    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.id = 'btn-sec-delete-sel';
    btnDel.className = 'btn danger';
    const canDel = Boolean(
      selectedEdgeId ||
      (selectedNodeId && !NODE_DEFS[nodes.find((n) => n.id === selectedNodeId)?.type]?.fixed)
    );
    btnDel.disabled = !canDel;
    btnDel.textContent = '刪除選取';
    btnDel.addEventListener('click', deleteSelection);

    toolWrap.appendChild(btnConn);
    toolWrap.appendChild(btnDel);
    el.dock.appendChild(toolWrap);
  }

  function renderMap() {
    const startLv = worldPage * WORLD_SIZE + 1;
    const endLv = startLv + WORLD_SIZE - 1;
    const theme = WORLD_THEMES[Math.min(worldPage, WORLD_THEMES.length - 1)];

    el.mapWorldHeading.textContent = `${theme.name}`;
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
    el.senderBadge.textContent = `發訊端：${partyName(curPuzzle.sender)}`;
    el.receiverBadge.textContent = `收訊端：${partyName(curPuzzle.receiver)}`;
    el.goalTag.textContent = curPuzzle.goalTag;
    el.puzzleDesc.textContent = curPuzzle.desc;

    if (profile.showChecklist && curPuzzle.checklist) {
      el.checklistWrap.classList.remove('hidden');
      el.checklistWrap.innerHTML = curPuzzle.checklist
        .map((item) => `<div class="sec-check-item">• ${item}</div>`)
        .join('');
    } else {
      el.checklistWrap.classList.add('hidden');
      el.checklistWrap.innerHTML = '';
    }

    // 回饋橫幅（必須使用 .visible 才會顯示）
    if (gradeResult) {
      el.feedbackBanner.className = 'feedback-banner visible ' + gradeResult.type;
      el.feedbackText.textContent = gradeResult.text;
    } else {
      el.feedbackBanner.className = 'feedback-banner';
      el.feedbackText.textContent = '';
    }

    // 挑戰操作鈕狀態
    el.btnCheck.disabled = nodes.length <= 2 && edges.length === 0;
    el.btnUndo.disabled = undoStack.length === 0;
    el.btnReset.disabled = nodes.length <= 2 && edges.length === 0;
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
      el.btnSolution.textContent = `答錯 2 次解鎖解答`;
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
      el.btnFreeUndo.disabled = undoStack.length === 0;
      el.btnFreeClear.disabled = nodes.length <= 2 && edges.length === 0;
    }

    if (connectMode) {
      el.stepHint.textContent = connectFromId
        ? `已選起點「${NODE_DEFS[nodes.find((n) => n.id === connectFromId)?.type]?.label || ''}」，請點擊終點元件建立箭頭`
        : '拉箭頭模式：請先點擊起點元件，再點擊終點元件';
    } else {
      el.stepHint.textContent = '拖曳（或點擊）上方方塊與金鑰到畫布；可從元件邊緣藍點拖曳拉箭頭，點擊箭頭可切換 本文 / 密文 標籤';
    }

    renderDock();
    renderSvg();
  }

  // =========================================================
  // 匯出 PNG（自由繪圖模式）
  // =========================================================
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
      a.download = 'information-security-diagram.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  // =========================================================
  // 畫布指標與鍵盤互動
  // =========================================================
  function findNodeAtSvg(x, y) {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const d = NODE_DEFS[n.type];
      if (Math.abs(x - n.x) <= d.w / 2 + 8 && Math.abs(y - n.y) <= d.h / 2 + 8) {
        return n;
      }
    }
    return null;
  }

  function bindEvents() {
    el.btnSubChallenge.addEventListener('click', () => {
      subMode = 'challenge';
      if (view !== 'play' || !curPuzzle) {
        view = 'map';
        if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-sec');
      }
      render();
    });

    el.btnSubFree.addEventListener('click', () => {
      if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-sec');
      subMode = 'free';
      showSolution = false;
      gradeResult = null;
      if (nodes.length === 0) nodes = defaultFixedNodes();
      render();
    });

    el.btnMapContinue.addEventListener('click', () => startLevel(campaign.unlockedLevel));
    el.btnMapReset.addEventListener('click', () => {
      if (!confirm('確定要重置「資訊安全」的所有關卡進度與星數嗎？')) return;
      campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
      saveProgress();
      worldPage = 0;
      render();
    });
    el.btnWorldPrev.addEventListener('click', () => {
      if (worldPage > 0) {
        worldPage--;
        render();
      }
    });
    el.btnWorldNext.addEventListener('click', () => {
      worldPage++;
      render();
    });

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
    el.btnReset.addEventListener('click', clearCanvas);
    el.btnNext.addEventListener('click', () => startLevel(curLevel + 1));

    el.btnFreeSym.addEventListener('click', () => loadFreeSample('symmetric'));
    el.btnFreeAsym.addEventListener('click', () => loadFreeSample('asymmetric_conf'));
    el.btnFreeSig.addEventListener('click', () => loadFreeSample('signature_full'));
    el.btnFreeUndo.addEventListener('click', restoreUndo);
    el.btnFreeClear.addEventListener('click', clearCanvas);
    el.btnFreeExport.addEventListener('click', exportPng);

    // SVG 畫布滑鼠／觸控事件
    el.svg.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return; // 右鍵交給 contextmenu
      const portEl = e.target.closest('.sec-port');
      const nodeEl = e.target.closest('.sec-node');
      const edgeEl = e.target.closest('.sec-edge');
      const pt = getClientToSvg(e.clientX, e.clientY);

      if (portEl) {
        e.preventDefault();
        const fromId = portEl.getAttribute('data-port-node');
        dragState = { kind: 'port', fromId, curX: pt.x, curY: pt.y };
        selectedNodeId = fromId;
        selectedEdgeId = null;
        renderSvg();
        return;
      }

      if (nodeEl) {
        const nid = nodeEl.getAttribute('data-node-id');
        const node = nodes.find((n) => n.id === nid);
        if (!node) return;

        if (connectMode) {
          e.preventDefault();
          if (!connectFromId) {
            connectFromId = nid;
            selectedNodeId = nid;
            selectedEdgeId = null;
          } else if (connectFromId === nid) {
            connectFromId = null;
          } else {
            addEdge(connectFromId, nid);
            connectFromId = null;
          }
          render();
          return;
        }

        selectedNodeId = nid;
        selectedEdgeId = null;
        const def = NODE_DEFS[node.type];
        if (!def.fixed) {
          e.preventDefault();
          pushUndo();
          dragState = {
            kind: 'node',
            nodeId: nid,
            offsetX: pt.x - node.x,
            offsetY: pt.y - node.y,
            moved: false
          };
        }
        render();
        return;
      }

      if (edgeEl) {
        const eid = edgeEl.getAttribute('data-edge-id');
        if (selectedEdgeId === eid) {
          cycleEdgeLabel(eid);
        } else {
          selectedEdgeId = eid;
          selectedNodeId = null;
          render();
        }
        return;
      }

      // 點擊空白處取消選取
      selectedNodeId = null;
      selectedEdgeId = null;
      connectFromId = null;
      render();
    });

    el.svg.addEventListener('contextmenu', (e) => {
      const nodeEl = e.target.closest('.sec-node');
      const edgeEl = e.target.closest('.sec-edge');
      if (nodeEl) {
        e.preventDefault();
        deleteNodeById(nodeEl.getAttribute('data-node-id'));
      } else if (edgeEl) {
        e.preventDefault();
        deleteEdgeById(edgeEl.getAttribute('data-edge-id'));
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragState) return;
      if (dragState.kind === 'dock') {
        if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) {
          dragState.moved = true;
        }
        if (el.ghost) {
          el.ghost.style.left = e.clientX + 'px';
          el.ghost.style.top = e.clientY + 'px';
        }
        return;
      }

      const pt = getClientToSvg(e.clientX, e.clientY);
      if (dragState.kind === 'node') {
        const node = nodes.find((n) => n.id === dragState.nodeId);
        if (!node) return;
        const def = NODE_DEFS[node.type];
        const padX = def.w / 2 + 10;
        const padY = def.h / 2 + 10;
        node.x = Math.max(padX, Math.min(SVG_W - padX, Math.round(pt.x - dragState.offsetX)));
        node.y = Math.max(padY, Math.min(SVG_H - padY, Math.round(pt.y - dragState.offsetY)));
        dragState.moved = true;
        renderSvg();
      } else if (dragState.kind === 'port') {
        dragState.curX = pt.x;
        dragState.curY = pt.y;
        renderSvg();
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragState) return;
      const st = dragState;
      dragState = null;

      if (st.kind === 'dock') {
        if (el.ghost) el.ghost.classList.add('hidden');
        const rect = el.svg.getBoundingClientRect();
        const insideSvg =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;

        if (st.moved && insideSvg) {
          const pt = getClientToSvg(e.clientX, e.clientY);
          addNode(st.type, pt.x, pt.y);
        } else if (!st.moved) {
          // 輕點元件：智慧放到畫布中央偏錯開位置（友善手機操作）
          const idx = nodes.length - 2;
          const col = idx % 4;
          const row = Math.floor(idx / 4) % 3;
          addNode(st.type, 250 + col * 125, 160 + row * 115);
        }
        return;
      }

      if (st.kind === 'node') {
        if (!st.moved && undoStack.length > 0) {
          undoStack.pop(); // 未實際移動不佔復原步驟
        }
        render();
        return;
      }

      if (st.kind === 'port') {
        const pt = getClientToSvg(e.clientX, e.clientY);
        const target = findNodeAtSvg(pt.x, pt.y);
        if (target && target.id !== st.fromId) {
          addEdge(st.fromId, target.id);
        } else {
          renderSvg();
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const secRoot = document.getElementById('subject-sec');
      if (!secRoot || secRoot.classList.contains('hidden')) return;
      if (subMode === 'challenge' && view === 'map') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        restoreUndo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId || selectedEdgeId) {
          e.preventDefault();
          deleteSelection();
        }
      } else if (e.key === 'Escape') {
        connectMode = false;
        connectFromId = null;
        selectedNodeId = null;
        selectedEdgeId = null;
        render();
      }
    });
  }

  function init() {
    if (initialized) return;
    el.btnSubChallenge = document.getElementById('sec-submode-challenge');
    el.btnSubFree = document.getElementById('sec-submode-free');
    el.mapPanel = document.getElementById('sec-map-panel');
    el.mapWorldHeading = document.getElementById('sec-map-world-heading');
    el.mapTotalStars = document.getElementById('sec-map-total-stars');
    el.btnMapContinue = document.getElementById('btn-sec-map-continue');
    el.btnMapReset = document.getElementById('btn-sec-map-reset');
    el.mapToast = document.getElementById('sec-map-toast');
    el.mapGrid = document.getElementById('sec-map-grid');
    el.btnWorldPrev = document.getElementById('btn-sec-world-prev');
    el.worldPageLabel = document.getElementById('sec-world-page-label');
    el.btnWorldNext = document.getElementById('btn-sec-world-next');

    el.playPanel = document.getElementById('sec-play-panel');
    el.btnBackMap = document.getElementById('btn-sec-back-map');
    el.levelBadge = document.getElementById('sec-level-badge');
    el.tierBadge = document.getElementById('sec-tier-badge');
    el.assistMeter = document.getElementById('sec-assist-meter');
    el.streak = document.getElementById('sec-streak');
    el.unlocked = document.getElementById('sec-unlocked');
    el.bestStars = document.getElementById('sec-best-stars');
    el.puzzleTitle = document.getElementById('sec-puzzle-title');
    el.senderBadge = document.getElementById('sec-sender-badge');
    el.receiverBadge = document.getElementById('sec-receiver-badge');
    el.goalTag = document.getElementById('sec-goal-tag');
    el.puzzleDesc = document.getElementById('sec-puzzle-desc');
    el.checklistWrap = document.getElementById('sec-checklist');
    el.feedbackBanner = document.getElementById('sec-feedback-banner');
    el.feedbackText = document.getElementById('sec-feedback-text');

    el.workspace = document.getElementById('sec-workspace');
    el.challengeControls = document.getElementById('sec-challenge-controls');
    el.freeControls = document.getElementById('sec-free-controls');
    el.btnCheck = document.getElementById('btn-sec-check');
    el.btnHint = document.getElementById('btn-sec-hint');
    el.btnSolution = document.getElementById('btn-sec-solution');
    el.btnReroll = document.getElementById('btn-sec-reroll');
    el.btnUndo = document.getElementById('btn-sec-undo');
    el.btnReset = document.getElementById('btn-sec-reset');
    el.btnNext = document.getElementById('btn-sec-next');

    el.btnFreeSym = document.getElementById('btn-sec-free-sym');
    el.btnFreeAsym = document.getElementById('btn-sec-free-asym');
    el.btnFreeSig = document.getElementById('btn-sec-free-sig');
    el.btnFreeUndo = document.getElementById('btn-sec-free-undo');
    el.btnFreeClear = document.getElementById('btn-sec-free-clear');
    el.btnFreeExport = document.getElementById('btn-sec-free-export');

    el.dock = document.getElementById('sec-shape-dock');
    el.stepHint = document.getElementById('sec-step-hint');
    el.svg = document.getElementById('sec-svg');
    el.ghost = document.getElementById('sec-floating-ghost');

    if (!el.svg) return;

    loadProgress();
    nodes = defaultFixedNodes();
    bindEvents();
    initialized = true;
    render();
  }

  function reloadFromStorage() {
    loadProgress();
    worldPage = Math.floor((campaign.unlockedLevel - 1) / WORLD_SIZE);
    render();
  }

  window.SecurityModule = {
    init,
    render,
    reloadFromStorage,
    getState: () => ({ subMode, view, curLevel, curPuzzle, nodes, edges, campaign })
  };
})();
