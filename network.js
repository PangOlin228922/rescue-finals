// =========================================================================
// 主題 C：網路通訊（OSI 參考模型 / 主從・對等・混合式網路 / 四大拓樸 / 網路設備）
// 依據 GOTOP 最新計算機概論 第五版 Chapter 8 設計
// 包含憤怒鳥風格無限選關、漸進提示消失、圖論拓樸批改與 OSI 多層拖曳拉線引擎
// =========================================================================
(function () {
  const NET_STORAGE_KEY = 'cs_network_campaign_v1';
  const LEVELS_PER_WORLD = 15;
  const SVG_W = 880;
  const SVG_H = 560;
  const GRID_SIZE = 10;

  // =========================================================
  // 1. 教材常數定義：網路設備圖示規格 & OSI 七層模型資料
  // =========================================================
  const DEVICES = {
    pc:         { label: '電腦',           short: '電腦',     w: 76,  h: 62, group: 'end',   color: '#dbeafe', stroke: '#1e3a8a' },
    server:     { label: '伺服器',         short: '伺服器',   w: 74,  h: 72, group: 'end',   color: '#fef3c7', stroke: '#92400e' },
    printer:    { label: '印表機',         short: '印表機',   w: 74,  h: 58, group: 'periph',color: '#f3e8ff', stroke: '#6b21a8' },
    shared:     { label: '週邊/分享資料',  short: '分享資源', w: 80,  h: 58, group: 'periph',color: '#fce7f3', stroke: '#9d174d' },
    bus:        { label: '匯流排主幹',     short: '匯流排',   w: 360, h: 22, group: 'link',  color: '#7dd3fc', stroke: '#0369a1' },
    terminator: { label: '終端電阻',       short: '終端電阻', w: 46,  h: 34, group: 'link',  color: '#334155', stroke: '#0f172a' },
    hub:        { label: '集線器 (Hub)',   short: '集線器',   w: 96,  h: 48, group: 'net',   color: '#e0f2fe', stroke: '#0369a1' },
    switch:     { label: '交換器 (Switch)',short: '交換器',   w: 98,  h: 48, group: 'net',   color: '#ccfbf1', stroke: '#0f766e' },
    repeater:   { label: '中繼器',         short: '中繼器',   w: 90,  h: 46, group: 'net',   color: '#fef9c3', stroke: '#a16207' },
    bridge:     { label: '橋接器',         short: '橋接器',   w: 90,  h: 46, group: 'net',   color: '#ffedd5', stroke: '#c2410c' },
    router:     { label: '路由器',         short: '路由器',   w: 92,  h: 52, group: 'net',   color: '#dcfce7', stroke: '#15803d' },
    gateway:    { label: '閘道器',         short: '閘道器',   w: 94,  h: 52, group: 'net',   color: '#fee2e2', stroke: '#b91c1c' },
    modem:      { label: '數據機',         short: '數據機',   w: 86,  h: 46, group: 'net',   color: '#ede9fe', stroke: '#5b21b6' },
    cloud:      { label: 'PSTN/異質網路',  short: '外部網路', w: 112, h: 64, group: 'net',   color: '#e0f2fe', stroke: '#0284c7' }
  };

  const DOCK_DEVICE_ORDER = [
    'pc', 'server', 'printer', 'shared', 'bus', 'terminator',
    'hub', 'switch', 'repeater', 'bridge', 'router', 'gateway', 'modem', 'cloud'
  ];

  // 教材 Page 6 的 OSI 七層色彩與定義（由 7 應用層 到 1 實體層）
  const OSI_LAYERS = [
    { num: 7, name: '應用層',     en: 'Application',  fill: '#fef08a', stroke: '#a16207', role: '提供應用程式網路介面與協定轉換' },
    { num: 6, name: '表達層',     en: 'Presentation', fill: '#fed7aa', stroke: '#c2410c', role: '負責資料格式轉換、加密與壓縮' },
    { num: 5, name: '會議層',     en: 'Session',      fill: '#fbcfe8', stroke: '#be185d', role: '建立、維持與管理通訊會議連線' },
    { num: 4, name: '傳輸層',     en: 'Transport',    fill: '#ddd6fe', stroke: '#6d28d9', role: '負責端對端可靠傳輸與流量控制' },
    { num: 3, name: '網路層',     en: 'Network',      fill: '#bfdbfe', stroke: '#1d4ed8', role: '決定封包路由路徑與邏輯位址 (IP)' },
    { num: 2, name: '資料連結層', en: 'Data Link',    fill: '#bae6fd', stroke: '#0369a1', role: '封裝訊框、MAC 定址與錯誤偵測' },
    { num: 1, name: '實體層',     en: 'Physical',     fill: '#e2e8f0', stroke: '#475569', role: '定義訊號、接頭與傳輸媒介位元流' }
  ];

  // 教材 8-8 設備與 OSI 層級對應
  const OSI_DEVICE_CARDS = [
    { id: 'dev_repeater', label: '中繼器 (Repeater)',       short: '中繼器',   layer: 1 },
    { id: 'dev_hub',      label: '集線器 (Hub)',            short: '集線器',   layer: 1 },
    { id: 'dev_modem',    label: '數據機 (Modem)',          short: '數據機',   layer: 1 },
    { id: 'dev_bridge',   label: '橋接器 (Bridge)',         short: '橋接器',   layer: 2 },
    { id: 'dev_sw2',      label: '第2層交換器 (L2 Switch)', short: 'L2交換器', layer: 2 },
    { id: 'dev_router',   label: '路由器 (Router)',         short: '路由器',   layer: 3 },
    { id: 'dev_sw3',      label: '第3層交換器 (L3 Switch)', short: 'L3交換器', layer: 3 },
    { id: 'dev_gateway',  label: '閘道器 (Gateway)',        short: '閘道器',   layer: 7 }
  ];

  // 教材 Page 6 三大環境外框
  const OSI_ENV_CARDS = [
    { id: 'env_net',  label: '網路環境 (L1–L3)',  slot: 'net' },
    { id: 'env_osi',  label: 'OSI 環境 (L1–L7)',  slot: 'osi' },
    { id: 'env_real', label: '真實系統環境',      slot: 'real' }
  ];

  // 高階 OSI 階層功能卡（Lv 16+ 擴充問答量）
  const OSI_ROLE_CARDS = [
    { id: 'role_7', label: '提供應用介面 (HTTP/FTP)', layer: 7 },
    { id: 'role_6', label: '資料加密與壓縮轉換',      layer: 6 },
    { id: 'role_5', label: '管理通訊會議與同步',      layer: 5 },
    { id: 'role_4', label: '端對端可靠傳輸 (TCP)',    layer: 4 },
    { id: 'role_3', label: '封包路由選擇 (IP)',       layer: 3 },
    { id: 'role_2', label: '訊框與區段橋接 (MAC)',    layer: 2 },
    { id: 'role_1', label: '位元訊號與線材傳輸',      layer: 1 }
  ];

  // 教材 TCP/IP 參考模型四層定義（比照圖 2：由 4 應用層 到 1 連結層，與 OSI 7→1 對應）
  const TCPIP_LAYERS = [
    { num: 4, name: '應用層', fill: '#fef08a', stroke: '#a16207', osiSpan: [7, 6, 5], rows: 3, role: '整合 OSI 應用／表達／會議層，涵蓋 FTP、DNS、HTTP 等應用協定' },
    { num: 3, name: '傳輸層', fill: '#ddd6fe', stroke: '#6d28d9', osiSpan: [4],       rows: 1, role: '對應 OSI 傳輸層，負責端對端傳輸（TCP / UDP）' },
    { num: 2, name: '網路層', fill: '#bfdbfe', stroke: '#1d4ed8', osiSpan: [3],       rows: 1, role: '對應 OSI 網路層，負責邏輯定址與封包路由（IP）' },
    { num: 1, name: '連結層', fill: '#93b4f0', stroke: '#1e3a8a', osiSpan: [2, 1],    rows: 2, role: '整合 OSI 資料連結層與實體層，負責實體網路與訊框傳輸' }
  ];

  // 教材圖 2：TCP/IP 各層核心協定方塊（11 項）
  const TCPIP_PROTOCOLS = [
    { id: 'proto_ftp',    label: 'FTP',    layer: 4 },
    { id: 'proto_dns',    label: 'DNS',    layer: 4 },
    { id: 'proto_smtp',   label: 'SMTP',   layer: 4 },
    { id: 'proto_telnet', label: 'Telnet', layer: 4 },
    { id: 'proto_pop',    label: 'POP',    layer: 4 },
    { id: 'proto_http',   label: 'HTTP',   layer: 4 },
    { id: 'proto_sntp',   label: 'SNTP',   layer: 4 },
    { id: 'proto_nntp',   label: 'NNTP',   layer: 4 },
    { id: 'proto_tcp',    label: 'TCP',    layer: 3 },
    { id: 'proto_udp',    label: 'UDP',    layer: 3 },
    { id: 'proto_ip',     label: 'IP',     layer: 2 }
  ];

  // =========================================================
  // 2. 漸進提示消失曲線 & 關卡分級（與前兩模式一致）
  // =========================================================
  function getNetHintProfile(level) {
    if (level <= 2) {
      return { dots: 5, label: '完整引導', showStepHintBar: 'full', maxHints: Infinity, hintStyle: 'exact', solutionMode: 'always', gradeDetail: 'full', markWrong: true };
    }
    if (level <= 4) {
      return { dots: 4, label: '有限提示', showStepHintBar: 'short', maxHints: 2, hintStyle: 'exact', solutionMode: 'always', gradeDetail: 'full', markWrong: true };
    }
    if (level <= 6) {
      return { dots: 3, label: '模糊提示', showStepHintBar: 'minimal', maxHints: 1, hintStyle: 'fuzzy', solutionMode: 'after2Fails', gradeDetail: 'stepOnly', markWrong: true };
    }
    if (level <= 9) {
      return { dots: 2, label: '嚴格考驗', showStepHintBar: 'none', maxHints: 0, hintStyle: 'none', solutionMode: 'none', gradeDetail: 'minimal', markWrong: true };
    }
    return { dots: 1, label: '無提示大師', showStepHintBar: 'none', maxHints: 0, hintStyle: 'none', solutionMode: 'none', gradeDetail: 'blind', markWrong: false };
  }

  function getNetTierMeta(level) {
    if (level <= 2) return { short: '暖身', name: '新手暖身', cls: '' };
    if (level <= 4) return { short: '基礎', name: '基礎拓樸與 OSI', cls: '' };
    if (level <= 6) return { short: '架構', name: '網路架構演練', cls: 'tier-hard' };
    if (level <= 9) return { short: '進階', name: '多機與設備分層', cls: 'tier-hard' };
    if (level <= 15) return { short: '魔鬼', name: '互聯網與全 OSI', cls: 'tier-extreme' };
    return { short: '煉獄', name: '無限網路煉獄', cls: 'tier-extreme' };
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // =========================================================
  // 3. 無限關卡生成器（Lv 1 → ∞：設備越來越多、線越複雜、OSI 問越多）
  // =========================================================
  function makeRadialNodes(count, cx, cy, rx, ry, type = 'pc', startAngle = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = startAngle + (2 * Math.PI * i) / count;
      out.push({ id: `s_${type}_${i}`, type, x: Math.round(cx + Math.cos(a) * rx), y: Math.round(cy + Math.sin(a) * ry) });
    }
    return out;
  }

  function buildBusLayout(busId, cx, cy, pcCount, opts = {}) {
    const nodes = [{ id: busId, type: 'bus', x: cx, y: cy }];
    const edges = [];
    if (opts.terminators) {
      nodes.push({ id: `${busId}_tL`, type: 'terminator', x: cx - 210, y: cy });
      nodes.push({ id: `${busId}_tR`, type: 'terminator', x: cx + 210, y: cy });
      edges.push({ from: `${busId}_tL`, to: busId }, { from: `${busId}_tR`, to: busId });
    }
    const items = opts.items || Array.from({ length: pcCount }, () => 'pc');
    const topCount = Math.ceil(items.length / 2);
    const botCount = items.length - topCount;
    items.forEach((tp, idx) => {
      const isTop = idx < topCount;
      const rowIdx = isTop ? idx : idx - topCount;
      const rowLen = isTop ? topCount : botCount;
      const span = Math.min(280, Math.max(120, (rowLen - 1) * 125));
      const x = rowLen === 1 ? cx : Math.round(cx - span / 2 + (rowIdx * span) / (rowLen - 1));
      const y = isTop ? cy - 86 : cy + 86;
      const id = `${busId}_d_${idx}`;
      nodes.push({ id, type: tp, x, y });
      edges.push({ from: id, to: busId });
    });
    return { nodes, edges };
  }

  function generateNetworkPuzzle(level) {
    const tier = getNetTierMeta(level);

    // --- Lv 1：星狀拓樸（基礎 3 台電腦 + 1 集線器） ---
    if (level === 1) {
      const pcs = makeRadialNodes(3, 440, 290, 210, 150, 'pc');
      return {
        level, kind: 'topo', badge: '8-6-2 網路拓樸', tierName: tier.name, tierClass: tier.cls,
        title: '星狀拓樸（Star Topology · 3 台電腦）',
        desc: '在星狀拓樸中，所有電腦必須各自拉一條網路線連接到中央的「集線器（Hub）」。請拖曳 1 台集線器與 3 台電腦並完成連線！',
        requirements: ['中央：1 台 集線器 (Hub)', '終端：3 台 電腦', '連線：每台電腦直連集線器（共 3 條線）'],
        rule: { kind: 'star', pcs: 3, centerTypes: ['hub'] },
        solution: {
          nodes: [{ id: 's_hub', type: 'hub', x: 440, y: 290 }, ...pcs],
          edges: pcs.map(p => ({ from: 's_hub', to: p.id }))
        }
      };
    }

    // --- Lv 2：匯流排拓樸（1 匯流排 + 2 終端電阻 + 3 台電腦） ---
    if (level === 2) {
      const sol = buildBusLayout('b1', 440, 280, 3, { terminators: true });
      return {
        level, kind: 'topo', badge: '8-6-1 網路拓樸', tierName: tier.name, tierClass: tier.cls,
        title: '匯流排拓樸（Bus Topology · 3 台電腦）',
        desc: '在匯流排拓樸中，所有電腦都連接到同一條「匯流排主幹」，且匯流排左右兩端必須裝上「終端電阻」吸收訊號反射。',
        requirements: ['骨幹：1 條 匯流排主幹', '端點：2 個 終端電阻（接在匯流排兩端）', '終端：3 台 電腦接上匯流排（共 5 條線）'],
        rule: { kind: 'bus', pcs: 3, requireTerminators: true },
        solution: sol
      };
    }

    // --- Lv 3：OSI 參考模型入門（圖 1 單柱精簡版，4 個空階層） ---
    if (level === 3) {
      const missingLayers = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort((a, b) => a - b);
      return {
        level, kind: 'osi', badge: '8-5 OSI 參考模型（單柱入門）', tierName: tier.name, tierClass: tier.cls,
        title: 'OSI 參考模型入門（拖曳填補 4 個空階層）',
        desc: '先從單柱精簡 OSI 參考模型開始！請將缺空的 4 張 OSI 階層名稱卡片拖曳（或輕點）至正確的層級編號（由下往上：1 實體層 → 7 應用層）。',
        requirements: ['填入 4 張缺空 OSI 階層卡至正確編號（1→7）', '其餘 3 層已預填作為參照'],
        osiConfig: {
          variant: 'osi_single',
          missingLayers,
          deviceTargets: [],
          askEnvs: false,
          peerLinkLayers: [],
          roleTargets: [],
          tcpipMissingLayers: [],
          tcpipProtocolTargets: [],
          distractors: []
        }
      };
    }

    // --- Lv 4：環狀拓樸（5 台電腦首尾相連，比照 Page 27） ---
    if (level === 4) {
      const pcs = makeRadialNodes(5, 440, 285, 220, 175, 'pc');
      return {
        level, kind: 'topo', badge: '8-6-3 網路拓樸', tierName: tier.name, tierClass: tier.cls,
        title: '環狀拓樸（Ring Topology · 5 台電腦）',
        desc: '在環狀拓樸中，所有電腦首尾相連成單一閉合迴圈（第 1 台連第 2 台……最後一台連回第 1 台，每台恰有 2 條連線）。',
        requirements: ['終端：5 台 電腦（不可放集線器或匯流排）', '連線：首尾相連成單一大環（共 5 條線）'],
        rule: { kind: 'ring', pcs: 5 },
        solution: {
          nodes: pcs,
          edges: pcs.map((p, i) => ({ from: p.id, to: pcs[(i + 1) % pcs.length].id }))
        }
      };
    }

    // --- Lv 5：TCP/IP 參考模型入門（圖 2 單柱：4 層名稱 + 6 個核心協定） ---
    if (level === 5) {
      const protoTargets = ['proto_ftp', 'proto_dns', 'proto_http', 'proto_tcp', 'proto_udp', 'proto_ip'];
      return {
        level, kind: 'osi', badge: 'TCP/IP 參考模型（10 題）', tierName: tier.name, tierClass: tier.cls,
        title: 'TCP/IP 四層參考模型 ＋ 核心協定歸位',
        desc: '熟悉教材 TCP/IP 參考模型：請將 4 個階層名稱（由下往上：1 連結層 → 4 應用層）與 6 個核心協定（FTP、DNS、HTTP、TCP、UDP、IP）拖曳至對應層級！',
        requirements: ['排好 TCP/IP 四層名稱（1 連結層 → 4 應用層）', '將 6 個核心協定放入正確階層（同層左右順序不限）'],
        osiConfig: {
          variant: 'tcpip_single',
          missingLayers: [],
          deviceTargets: [],
          askEnvs: false,
          peerLinkLayers: [],
          roleTargets: [],
          tcpipMissingLayers: [1, 2, 3, 4],
          tcpipProtocolTargets: protoTargets,
          distractors: []
        }
      };
    }

    // --- Lv 6：主從式網路（Client-Server，比照 Page 22） ---
    if (level === 6) {
      const sol = buildBusLayout('b1', 440, 280, 0, {
        terminators: false,
        items: ['server', 'pc', 'server', 'pc', 'printer']
      });
      return {
        level, kind: 'topo', badge: '8-3 網路運作方式', tierName: tier.name, tierClass: tier.cls,
        title: '主從式網路（Client-Server Network）',
        desc: '比照教材 8-3：主從式網路由專門的「伺服器」（如檔案／網頁伺服器）管理資源並提供服務給「用戶端電腦」與「網路印表機」。請用 1 條匯流排（或集線器）將所有設備串接起來！',
        requirements: ['骨幹：1 條 匯流排（或 1 台 集線器）', '服務端：2 台 伺服器', '用戶端：2 台 電腦 + 1 台 印表機，全部連至骨幹'],
        rule: { kind: 'client_server', servers: 2, pcs: 2, printers: 1 },
        solution: sol
      };
    }

    // --- Lv 7：OSI 精簡單柱七層全排 + 4 種網路設備對層（11 題） ---
    if (level === 7) {
      return {
        level, kind: 'osi', badge: '8-5 & 8-8 OSI 與設備（11 題）', tierName: tier.name, tierClass: tier.cls,
        title: 'OSI 七層全排序 ＋ 網路設備對應階層',
        desc: '單柱進階練習：請將全部 7 個 OSI 階層排妥，並將右側 4 項常見網路設備（集線器、橋接器、路由器、閘道器）放到正確的運作層級！',
        requirements: ['排好全部 7 層 OSI（1 實體層 → 7 應用層）', '設備對層：集線器、橋接器、路由器、閘道器（共 11 項）'],
        osiConfig: {
          variant: 'osi_single',
          missingLayers: [1, 2, 3, 4, 5, 6, 7],
          deviceTargets: ['dev_hub', 'dev_bridge', 'dev_router', 'dev_gateway'],
          askEnvs: false,
          peerLinkLayers: [],
          roleTargets: [],
          tcpipMissingLayers: [],
          tcpipProtocolTargets: [],
          distractors: []
        }
      };
    }

    // --- Lv 8：對等式網路（Peer-to-Peer，比照 Page 23） ---
    if (level === 8) {
      const nodes = [
        { id: 'b1', type: 'bus', x: 440, y: 280 },
        { id: 'p1', type: 'pc', x: 290, y: 185 },
        { id: 'p2', type: 'pc', x: 440, y: 185 },
        { id: 'p3', type: 'pc', x: 590, y: 185 },
        { id: 'p4', type: 'pc', x: 380, y: 375 },
        { id: 'sh1', type: 'shared', x: 165, y: 185 },
        { id: 'pr1', type: 'printer', x: 255, y: 375 },
        { id: 'sh2', type: 'shared', x: 515, y: 375 }
      ];
      const edges = [
        { from: 'p1', to: 'b1' }, { from: 'p2', to: 'b1' }, { from: 'p3', to: 'b1' }, { from: 'p4', to: 'b1' },
        { from: 'sh1', to: 'p1' }, { from: 'pr1', to: 'p4' }, { from: 'sh2', to: 'p4' }
      ];
      return {
        level, kind: 'topo', badge: '8-3 網路運作方式', tierName: tier.name, tierClass: tier.cls,
        title: '對等式網路（Peer-to-Peer Network）',
        desc: '比照教材 8-3：對等式網路中每台電腦地位相同（不可有伺服器！），4 台電腦連至同一匯流排（或集線器），且各別「印表機」與「週邊/分享資料」必須直接掛接在一般電腦上供他人分享！',
        requirements: ['禁止放置伺服器！', '骨幹：1 條 匯流排（或集線器）連接 4 台 電腦', '週邊：1 台 印表機 + 2 個 週邊/分享資料，各自直接連到電腦上'],
        rule: { kind: 'p2p', pcs: 4, printers: 1, shareds: 2 },
        solution: { nodes, edges }
      };
    }

    // --- Lv 9：OSI × TCP/IP 並排對照（圖 1 + 圖 2：OSI 缺 4 層 + TCP/IP 4 層 + 全部 11 個協定 = 19 題！） ---
    if (level === 9) {
      const missingLayers = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort((a, b) => a - b);
      const allProtos = TCPIP_PROTOCOLS.map(p => p.id);
      return {
        level, kind: 'osi', badge: 'OSI × TCP/IP 雙模型對照（19 題）', tierName: tier.name, tierClass: tier.cls,
        title: 'OSI 七層 × TCP/IP 四層與全協定對照',
        desc: '計概期末必考對照題！左柱補齊 4 個 OSI 階層，右柱排好 TCP/IP 4 層名稱並將教材全部 11 個協定（FTP/DNS/SMTP/Telnet/POP/HTTP/SNTP/NNTP/TCP/UDP/IP）歸位至對應層級！',
        requirements: ['左柱：補齊 4 個缺空 OSI 階層', '右柱：排好 TCP/IP 4 層 ＋ 全部 11 個協定歸位（共 19 項）'],
        osiConfig: {
          variant: 'osi_tcpip_compare',
          missingLayers,
          deviceTargets: [],
          askEnvs: false,
          peerLinkLayers: [],
          roleTargets: [],
          tcpipMissingLayers: [1, 2, 3, 4],
          tcpipProtocolTargets: allProtos,
          distractors: []
        }
      };
    }

    // --- Lv 10：網狀拓樸（Full Mesh · 4 台電腦，6 條線） ---
    if (level === 10) {
      const pcs = makeRadialNodes(4, 440, 285, 200, 165, 'pc', -Math.PI / 4);
      const edges = [];
      for (let i = 0; i < pcs.length; i++) for (let j = i + 1; j < pcs.length; j++) edges.push({ from: pcs[i].id, to: pcs[j].id });
      return {
        level, kind: 'topo', badge: '8-6-4 網路拓樸', tierName: tier.name, tierClass: tier.cls,
        title: '網狀拓樸（Full Mesh · 4 台電腦）',
        desc: '在全網狀拓樸中，任兩部電腦之間都必須有獨立網路線直接相連，任何單一線路中斷也不會造成網路癱瘓（4 台電腦共需 6 條線）。',
        requirements: ['終端：4 台 電腦', '連線：任兩台電腦皆互連（共 4×3÷2 = 6 條線）'],
        rule: { kind: 'mesh', pcs: 4 },
        solution: { nodes: pcs, edges }
      };
    }

    // --- Lv 11：橋接器雙區段區域網路（Page 18 & Page 39） ---
    if (level === 11) {
      const seg1 = buildBusLayout('b1', 440, 145, 3, { terminators: true });
      const seg2 = buildBusLayout('b2', 440, 425, 3, { terminators: true });
      seg1.nodes.forEach(n => { if (n.type === 'pc') n.y = 68; });
      seg2.nodes.forEach(n => { if (n.type === 'pc') n.y = 502; });
      return {
        level, kind: 'topo', badge: '8-2-1 & 8-8 橋接器', tierName: tier.name, tierClass: tier.cls,
        title: '橋接器連接雙區段 LAN（6 台電腦）',
        desc: '比照教材 Page 39：橋接器（Bridge）可連接兩個匯流排區段形成一個區域網路。請架設 2 條匯流排（各自裝上 2 個終端電阻與 3 台電腦），並以 1 台「橋接器」連接兩條匯流排！',
        requirements: ['2 條 匯流排，每條接 2 個終端電阻 + 3 台電腦', '以 1 台 橋接器 連接兩條匯流排（總計 13 設備、12 條線）'],
        rule: { kind: 'two_segment', connector: 'bridge', segA: 3, segB: 3, requireTerminators: true },
        solution: {
          nodes: [...seg1.nodes, ...seg2.nodes, { id: 'br1', type: 'bridge', x: 440, y: 285 }],
          edges: [...seg1.edges, ...seg2.edges, { from: 'br1', to: 'b1' }, { from: 'br1', to: 'b2' }]
        }
      };
    }

    // --- Lv 12：完整雙端 OSI 參考模型（7 層 + 3 大環境 + L7/L4/L3 對等線 = 13 題） ---
    if (level === 12) {
      return {
        level, kind: 'osi', badge: '8-5 OSI 完整雙端圖（13 題）', tierName: tier.name, tierClass: tier.cls,
        title: 'OSI 完整雙端模型（七層＋三大環境＋對等通訊線）',
        desc: '從本關起展開教材 Page 6 完整雙端 OSI 圖！請排好 7 層 OSI、填妥底部 3 大環境外框名稱，並拉出電腦 A ↔ 電腦 B 的第 7、4、3 層對等通訊線！',
        requirements: ['排好全部 7 層 OSI（1→7）', '填入 3 大環境外框（網路環境／OSI 環境／真實系統環境）', '拉出 L7、L4、L3 共 3 條電腦 A ↔ B 對等線'],
        osiConfig: {
          variant: 'osi_full',
          missingLayers: [1, 2, 3, 4, 5, 6, 7],
          deviceTargets: [],
          askEnvs: true,
          peerLinkLayers: [7, 4, 3],
          roleTargets: [],
          tcpipMissingLayers: [],
          tcpipProtocolTargets: [],
          distractors: []
        }
      };
    }

    // --- Lv 13：混合式網路 ＋ 雙集線器串聯（Page 24 & Page 38） ---
    if (level === 13) {
      const nodes = [
        { id: 'h1', type: 'hub', x: 300, y: 270 },
        { id: 'h2', type: 'hub', x: 580, y: 270 },
        { id: 'sv1', type: 'server', x: 300, y: 120 },
        { id: 'p1', type: 'pc', x: 140, y: 210 },
        { id: 'p2', type: 'pc', x: 160, y: 375 },
        { id: 'p3', type: 'pc', x: 580, y: 120 },
        { id: 'p4', type: 'pc', x: 740, y: 210 },
        { id: 'p5', type: 'pc', x: 720, y: 375 },
        { id: 'pr1', type: 'printer', x: 160, y: 485 },
        { id: 'sh1', type: 'shared', x: 720, y: 485 }
      ];
      const edges = [
        { from: 'h1', to: 'h2' },
        { from: 'sv1', to: 'h1' }, { from: 'p1', to: 'h1' }, { from: 'p2', to: 'h1' },
        { from: 'p3', to: 'h2' }, { from: 'p4', to: 'h2' }, { from: 'p5', to: 'h2' },
        { from: 'pr1', to: 'p2' }, { from: 'sh1', to: 'p5' }
      ];
      return {
        level, kind: 'topo', badge: '8-3 混合式 & 8-8 串聯集線器', tierName: tier.name, tierClass: tier.cls,
        title: '混合式網路 ＋ 雙集線器串聯擴充',
        desc: '結合「串聯多個集線器（Page 38）」與「混合式網路（主從＋對等）」：用 2 台互連的集線器串接 1 台伺服器與 5 台電腦（每台集線器至少接 2 台主機），且其中一般電腦需直接掛接 1 台印表機與 1 個分享資源進行對等共享！',
        requirements: ['2 台 集線器 互相串聯', '1 台 伺服器 + 5 台 電腦 接至集線器（每台集線器至少 2 台）', '1 台 印表機 + 1 個 週邊/分享資料 直接掛接於電腦上'],
        rule: { kind: 'hybrid_cascaded', hubs: 2, servers: 1, pcs: 5, printers: 1, shareds: 1 },
        solution: { nodes, edges }
      };
    }

    // --- Lv 14：路由器連接異質拓樸形成互聯網（比照 Page 40） ---
    if (level === 14) {
      const nodes = [
        { id: 'b1', type: 'bus', x: 250, y: 280 },
        { id: 'tL', type: 'terminator', x: 42, y: 280 },
        { id: 'tR', type: 'terminator', x: 458, y: 280 },
        { id: 'p1', type: 'pc', x: 130, y: 170 },
        { id: 'p2', type: 'pc', x: 250, y: 170 },
        { id: 'p3', type: 'pc', x: 370, y: 170 },
        { id: 'rt1', type: 'router', x: 495, y: 385 },
        { id: 'h1', type: 'hub', x: 690, y: 265 },
        { id: 'p4', type: 'pc', x: 690, y: 120 },
        { id: 'p5', type: 'pc', x: 805, y: 295 },
        { id: 'p6', type: 'pc', x: 690, y: 420 }
      ];
      const edges = [
        { from: 'tL', to: 'b1' }, { from: 'tR', to: 'b1' },
        { from: 'p1', to: 'b1' }, { from: 'p2', to: 'b1' }, { from: 'p3', to: 'b1' },
        { from: 'rt1', to: 'b1' }, { from: 'rt1', to: 'h1' },
        { from: 'p4', to: 'h1' }, { from: 'p5', to: 'h1' }, { from: 'p6', to: 'h1' }
      ];
      return {
        level, kind: 'topo', badge: '8-2-4 & 8-8 路由器互聯網', tierName: tier.name, tierClass: tier.cls,
        title: '路由器連接雙子網形成互聯網（匯流排 LAN + 星狀 LAN）',
        desc: '比照教材 8-8：路由器（Router）用來連接多個區域網路形成互聯網！請用 1 台「路由器」串連「匯流排 LAN（1 匯流排 + 2 終端電阻 + 3 電腦）」與「星狀 LAN（1 集線器或交換器 + 3 電腦）」。',
        requirements: ['子網 1：1 匯流排 + 2 終端電阻 + 3 台電腦', '子網 2：1 集線器（或交換器）+ 3 台電腦', '核心：1 台 路由器 連接兩子網骨幹（共 11 設備、10 條線）'],
        rule: { kind: 'router_bus_star', busPcs: 3, starPcs: 3 },
        solution: { nodes, edges }
      };
    }

    // --- Lv 15：OSI 全方位總考驗（7 層 + 6 設備 + 3 環境 + 3 對等線 = 19 題！） ---
    if (level === 15) {
      return {
        level, kind: 'osi', badge: '8-5 & 8-8 OSI 總考驗（19 題）', tierName: tier.name, tierClass: tier.cls,
        title: 'OSI 全方位大師考驗（七層＋六設備＋三大環境＋對等線）',
        desc: '一次考驗教材 Page 6 與 8-8 全部核心：排妥 7 層 OSI、將 6 種網路設備（中繼器、數據機、橋接器、第2層交換器、第3層交換器、閘道器）放到正確層級、填妥 3 大環境外框名稱，並拉出第 7、3、1 層的電腦 A ↔ B 對等通訊線！',
        requirements: ['7 層全排序 ＋ 6 種設備對層配對', '3 大環境外框（網路環境／OSI 環境／真實系統環境）', '拉出 L7、L3、L1 共 3 條對等連線（總計 19 項！）'],
        osiConfig: {
          variant: 'osi_full',
          missingLayers: [1, 2, 3, 4, 5, 6, 7],
          deviceTargets: ['dev_repeater', 'dev_modem', 'dev_bridge', 'dev_sw2', 'dev_sw3', 'dev_gateway'],
          askEnvs: true,
          peerLinkLayers: [7, 3, 1],
          roleTargets: [],
          tcpipMissingLayers: [],
          tcpipProtocolTargets: [],
          distractors: []
        }
      };
    }

    // --- Lv 16+：無限動態擴充（6 題循環：含完整 OSI、雙模型全清空對照、大型拓樸與互聯網） ---
    const cycle = (level - 16) % 6;
    const scale = Math.min(3, Math.floor((level - 16) / 6));

    if (cycle === 0) {
      const allDevIds = OSI_DEVICE_CARDS.map(d => d.id);
      const devCount = Math.min(allDevIds.length, 6 + scale);
      const deviceTargets = shuffle(allDevIds).slice(0, devCount);
      const peerCount = Math.min(7, 4 + scale);
      const peerLinkLayers = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, peerCount).sort((a, b) => b - a);
      const roleCount = Math.min(4, 2 + scale);
      const roleTargets = shuffle(OSI_ROLE_CARDS.map(r => r.id)).slice(0, roleCount);
      const totalQ = 7 + devCount + 3 + peerCount + roleCount;
      return {
        level, kind: 'osi', badge: `無限 OSI 試煉（${totalQ} 題）`, tierName: tier.name, tierClass: tier.cls,
        title: `OSI 全領域極限挑戰（共 ${totalQ} 項拖曳與拉線！）`,
        desc: `排好全部 7 層 OSI、配對 ${devCount} 項教材網路設備與 ${roleCount} 項階層核心職責、填妥 3 大環境外框，並拉出電腦 A ↔ 電腦 B 指定 ${peerCount} 條對等通訊線（L${peerLinkLayers.join('、L')}）！`,
        requirements: [
          `7 層 OSI 全排 ＋ ${devCount} 項設備對層 ＋ ${roleCount} 項職責對層`,
          `3 大環境外框 ＋ ${peerCount} 條對等通訊線（L${peerLinkLayers.join(', L')}）`
        ],
        osiConfig: {
          variant: 'osi_full',
          missingLayers: [1, 2, 3, 4, 5, 6, 7],
          deviceTargets,
          askEnvs: true,
          peerLinkLayers,
          roleTargets,
          tcpipMissingLayers: [],
          tcpipProtocolTargets: [],
          distractors: []
        }
      };
    }

    if (cycle === 1) {
      const n = Math.min(6, 5 + (scale >= 1 ? 1 : 0));
      const lineTotal = (n * (n - 1)) / 2;
      const pcs = makeRadialNodes(n, 440, 285, 250, 195, 'pc');
      const edges = [];
      for (let i = 0; i < pcs.length; i++) for (let j = i + 1; j < pcs.length; j++) edges.push({ from: pcs[i].id, to: pcs[j].id });
      return {
        level, kind: 'topo', badge: '無限網狀拓樸', tierName: tier.name, tierClass: tier.cls,
        title: `超大型全網狀拓樸（${n} 台電腦 · ${lineTotal} 條連線）`,
        desc: `將 ${n} 台電腦建構成全網狀拓樸，任兩部電腦之間皆須有獨立連線，缺一條都不算過關！`,
        requirements: [`${n} 台 電腦`, `兩兩互連共 ${lineTotal} 條連線（每台度數 = ${n - 1}）`],
        rule: { kind: 'mesh', pcs: n },
        solution: { nodes: pcs, edges }
      };
    }

    if (cycle === 2) {
      const allProtos = TCPIP_PROTOCOLS.map(p => p.id);
      return {
        level, kind: 'osi', badge: '無限雙模型對照（22 題）', tierName: tier.name, tierClass: tier.cls,
        title: 'OSI 七層 × TCP/IP 四層全清空終極對照（22 項）',
        desc: '左右兩大網路模型全部清空！請由下往上排妥 OSI 全部 7 層、TCP/IP 全部 4 層，並將全部 11 個協定歸位到正確層級！',
        requirements: ['左柱：OSI 全部 7 層全排序（1→7）', '右柱：TCP/IP 全部 4 層 ＋ 11 個核心協定歸位（共 22 項）'],
        osiConfig: {
          variant: 'osi_tcpip_compare',
          missingLayers: [1, 2, 3, 4, 5, 6, 7],
          deviceTargets: [],
          askEnvs: false,
          peerLinkLayers: [],
          roleTargets: [],
          tcpipMissingLayers: [1, 2, 3, 4],
          tcpipProtocolTargets: allProtos,
          distractors: []
        }
      };
    }

    if (cycle === 3) {
      const busPcs = 3 + Math.min(2, scale);
      const starPcs = 3 + Math.min(2, scale);
      const nodes = [
        { id: 'b1', type: 'bus', x: 245, y: 170 },
        { id: 'tL', type: 'terminator', x: 40, y: 170 },
        { id: 'tR', type: 'terminator', x: 450, y: 170 },
        { id: 'rt1', type: 'router', x: 485, y: 310 },
        { id: 'h1', type: 'hub', x: 700, y: 240 },
        { id: 'cl1', type: 'cloud', x: 260, y: 430 }
      ];
      const edges = [
        { from: 'tL', to: 'b1' }, { from: 'tR', to: 'b1' },
        { from: 'rt1', to: 'b1' }, { from: 'rt1', to: 'h1' }, { from: 'rt1', to: 'cl1' }
      ];
      for (let i = 0; i < busPcs; i++) {
        const id = `bp_${i}`;
        nodes.push({ id, type: 'pc', x: 110 + i * Math.round(280 / Math.max(1, busPcs - 1)), y: 78 });
        edges.push({ from: id, to: 'b1' });
      }
      const spcs = makeRadialNodes(starPcs, 700, 260, 125, 160, 'pc', -Math.PI / 2);
      spcs.forEach(p => { nodes.push(p); edges.push({ from: p.id, to: 'h1' }); });
      return {
        level, kind: 'topo', badge: '無限互聯網架構', tierName: tier.name, tierClass: tier.cls,
        title: `三域路由器互聯網（匯流排 ${busPcs} 機 + 星狀 ${starPcs} 機 + 外部雲端）`,
        desc: `使用 1 台「路由器」同時連接三大區域：① 匯流排 LAN（2 終端電阻 + ${busPcs} 台電腦）、② 星狀 LAN（1 集線器/交換器 + ${starPcs} 台電腦）、③ 1 個外部廣域網路雲端（PSTN/WAN）！`,
        requirements: [`匯流排 LAN：1 匯流排 + 2 終端電阻 + ${busPcs} 電腦`, `星狀 LAN：1 集線器/交換器 + ${starPcs} 電腦`, `1 台 路由器 同時連向匯流排、集線器與 1 個外部網路雲端`],
        rule: { kind: 'router_triple', busPcs, starPcs },
        solution: { nodes, edges }
      };
    }

    if (cycle === 4) {
      const hubs = 3;
      const pcs = 6 + Math.min(3, scale);
      const servers = 2;
      const nodes = [
        { id: 'h1', type: 'hub', x: 200, y: 270 },
        { id: 'h2', type: 'hub', x: 440, y: 270 },
        { id: 'h3', type: 'hub', x: 680, y: 270 },
        { id: 'sv1', type: 'server', x: 200, y: 120 },
        { id: 'sv2', type: 'server', x: 440, y: 120 },
        { id: 'pr1', type: 'printer', x: 680, y: 495 },
        { id: 'sh1', type: 'shared', x: 200, y: 495 }
      ];
      const edges = [
        { from: 'h1', to: 'h2' }, { from: 'h2', to: 'h3' },
        { from: 'sv1', to: 'h1' }, { from: 'sv2', to: 'h2' }
      ];
      for (let i = 0; i < pcs; i++) {
        const hIdx = i % 3;
        const hx = [200, 440, 680][hIdx];
        const col = Math.floor(i / 3);
        const colOffsets = [-64, 64, 0];
        const id = `cp_${i}`;
        nodes.push({ id, type: 'pc', x: hx + (colOffsets[col] ?? 0), y: col === 2 ? 430 : 385 });
        edges.push({ from: id, to: `h${hIdx + 1}` });
      }
      edges.push({ from: 'sh1', to: 'cp_0' }, { from: 'pr1', to: 'cp_2' });
      return {
        level, kind: 'topo', badge: '大型串聯混合網路', tierName: tier.name, tierClass: tier.cls,
        title: `三集線器串聯大型混合式網路（${pcs} 電腦 + ${servers} 伺服器）`,
        desc: `串聯 3 台集線器擴充網路規模，掛載 ${servers} 台伺服器與 ${pcs} 台用戶端電腦（每台集線器至少連 2 台主機），並由一般電腦對等分享 1 台印表機與 1 個分享資源！`,
        requirements: [`3 台 集線器 互連成樹狀/鏈狀骨幹`, `${servers} 台 伺服器 + ${pcs} 台 電腦 接至集線器`, `1 台 印表機 + 1 個 週邊/分享資料 直接連至電腦`],
        rule: { kind: 'hybrid_cascaded', hubs, servers, pcs, printers: 1, shareds: 1 },
        solution: { nodes, edges }
      };
    }

    // cycle === 5：遠距數據機 ＋ 閘道器跨協定連線（或雙區段擴充）
    if (scale === 0) {
      const nodes = [
        { id: 'pc0', type: 'pc', x: 82, y: 155 },
        { id: 'm1', type: 'modem', x: 200, y: 155 },
        { id: 'cl1', type: 'cloud', x: 350, y: 155 },
        { id: 'm2', type: 'modem', x: 500, y: 155 },
        { id: 'gw1', type: 'gateway', x: 440, y: 295 },
        { id: 'b1', type: 'bus', x: 440, y: 420 },
        { id: 'tL', type: 'terminator', x: 225, y: 420 },
        { id: 'tR', type: 'terminator', x: 655, y: 420 },
        { id: 'p1', type: 'pc', x: 300, y: 505 },
        { id: 'p2', type: 'pc', x: 440, y: 505 },
        { id: 'p3', type: 'pc', x: 580, y: 505 }
      ];
      const edges = [
        { from: 'pc0', to: 'm1' }, { from: 'm1', to: 'cl1' }, { from: 'cl1', to: 'm2' },
        { from: 'm2', to: 'gw1' }, { from: 'gw1', to: 'b1' },
        { from: 'tL', to: 'b1' }, { from: 'tR', to: 'b1' },
        { from: 'p1', to: 'b1' }, { from: 'p2', to: 'b1' }, { from: 'p3', to: 'b1' }
      ];
      return {
        level, kind: 'topo', badge: '8-8 數據機與閘道器', tierName: tier.name, tierClass: tier.cls,
        title: '遠距數據機撥接 ＋ 閘道器跨協定連線',
        desc: '整合教材 Page 36 與 Page 41：遠端電腦經「數據機 — PSTN(外部網路) — 數據機」連至「閘道器（轉換不同通訊協定）」，再接入總部的「匯流排 LAN（1 匯流排 + 2 終端電阻 + 3 台電腦）」！',
        requirements: ['遠端路徑：電腦 — 數據機 — PSTN/外部網路 — 數據機 — 閘道器', '區域網路：閘道器連接 匯流排（含 2 終端電阻 + 3 台電腦）'],
        rule: { kind: 'modem_gateway_bus', lanPcs: 3 },
        solution: { nodes, edges }
      };
    }

    const segA = 4 + Math.min(2, scale);
    const segB = 4 + Math.min(2, scale);
    const useRep = level % 2 === 1;
    const connType = useRep ? 'repeater' : 'bridge';
    const connName = useRep ? '中繼器' : '橋接器';
    const s1 = buildBusLayout('b1', 440, 145, segA, { terminators: true });
    const s2 = buildBusLayout('b2', 440, 425, segB, { terminators: true });
    s1.nodes.forEach(n => { if (n.type === 'pc') n.y = 66; });
    s2.nodes.forEach(n => { if (n.type === 'pc') n.y = 504; });
    return {
      level, kind: 'topo', badge: `雙區段${connName}擴充`, tierName: tier.name, tierClass: tier.cls,
      title: `大型雙區段匯流排（${segA} + ${segB} 台電腦 · ${connName}）`,
      desc: `架設 2 條含終端電阻的匯流排區段（區段 1 接 ${segA} 台電腦、區段 2 接 ${segB} 台電腦），並以 1 台「${connName}」連接兩條匯流排！`,
      requirements: [`2 條 匯流排（每條皆須 2 個終端電阻）`, `區段 1 接 ${segA} 台電腦、區段 2 接 ${segB} 台電腦`, `以 1 台 ${connName} 連接兩條匯流排`],
      rule: { kind: 'two_segment', connector: connType, segA, segB, requireTerminators: true },
      solution: {
        nodes: [...s1.nodes, ...s2.nodes, { id: 'cn1', type: connType, x: 440, y: 285 }],
        edges: [...s1.edges, ...s2.edges, { from: 'cn1', to: 'b1' }, { from: 'cn1', to: 'b2' }]
      }
    };
  }

  // =========================================================
  // 4. 狀態管理與持久化
  // =========================================================
  function loadProgress() {
    try {
      const raw = localStorage.getItem(NET_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Number(p.unlockedLevel) || 1),
          stars: p.stars && typeof p.stars === 'object' ? p.stars : {},
          streak: Math.max(0, Number(p.streak) || 0)
        };
      }
    } catch (_) {}
    return { unlockedLevel: 1, stars: {}, streak: 0 };
  }

  function saveProgress() {
    try {
      localStorage.setItem(NET_STORAGE_KEY, JSON.stringify({
        unlockedLevel: state.unlockedLevel,
        stars: state.stars,
        streak: state.streak
      }));
    } catch (_) {}
    if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
      window.CloudAuth.scheduleSync();
    }
  }

  function reloadFromStorage() {
    const p = loadProgress();
    state.unlockedLevel = p.unlockedLevel;
    state.stars = p.stars;
    state.streak = p.streak;
    state.level = Math.min(state.level, state.unlockedLevel);
    state.worldPage = Math.ceil(state.unlockedLevel / LEVELS_PER_WORLD);
    state.resetConfirmArmed = false;
    state.wrongAttempts = 0;
    state.hintsUsed = 0;
    state.viewedSolution = false;
    state.gradeResult = null;
    if (state.view === 'play' && state.level > state.unlockedLevel) {
      state.view = 'map';
      state.puzzle = null;
    }
    renderAll();
  }

  function createEmptyTopoCanvas() {
    return { nodes: [], edges: [], undoStack: [], nextNodeId: 1, nextEdgeId: 1 };
  }

  function createEmptyOsiCanvas(osiConfig = null) {
    const layers = {};
    const tcpipLayers = {};
    if (osiConfig) {
      const missOsi = osiConfig.missingLayers || [];
      if (osiConfig.variant !== 'tcpip_single') {
        OSI_LAYERS.forEach(l => {
          if (!missOsi.includes(l.num)) layers[l.num] = l.num;
        });
      }
      const missTcp = osiConfig.tcpipMissingLayers || [];
      if (osiConfig.variant === 'tcpip_single' || osiConfig.variant === 'osi_tcpip_compare') {
        TCPIP_LAYERS.forEach(l => {
          if (!missTcp.includes(l.num)) tcpipLayers[l.num] = l.num;
        });
      }
    }
    return {
      layers,         // { [slotNum 1..7]: placedLayerNum }
      devices: {},    // { [layerNum 1..7]: [cardId, ...] }
      roles: {},      // { [layerNum 1..7]: [roleId, ...] }
      envs: {},       // { net: cardId, osi: cardId, real: cardId }
      peerLinks: [],  // [ { id, fromLayer, toLayer } ]
      tcpipLayers,    // { [slotNum 1..4]: placedLayerNum }
      tcpipProtos: {},// { [layerNum 1..4]: [protoId, ...] }
      undoStack: [],
      nextLinkId: 1
    };
  }

  function getActiveModelConfig() {
    if (state.subMode === 'challenge' && state.puzzle?.osiConfig) {
      const c = state.puzzle.osiConfig;
      return {
        variant: c.variant || 'osi_full',
        missingLayers: c.missingLayers || [],
        deviceTargets: c.deviceTargets || [],
        roleTargets: c.roleTargets || [],
        askEnvs: Boolean(c.askEnvs),
        peerLinkLayers: c.peerLinkLayers || [],
        tcpipMissingLayers: c.tcpipMissingLayers || [],
        tcpipProtocolTargets: c.tcpipProtocolTargets || []
      };
    }
    if (state.freeKind === 'tcpip') {
      return {
        variant: 'tcpip_single',
        missingLayers: [],
        deviceTargets: [],
        roleTargets: [],
        askEnvs: false,
        peerLinkLayers: [],
        tcpipMissingLayers: [1, 2, 3, 4],
        tcpipProtocolTargets: TCPIP_PROTOCOLS.map(p => p.id)
      };
    }
    if (state.freeKind === 'compare') {
      return {
        variant: 'osi_tcpip_compare',
        missingLayers: [1, 2, 3, 4, 5, 6, 7],
        deviceTargets: [],
        roleTargets: [],
        askEnvs: false,
        peerLinkLayers: [],
        tcpipMissingLayers: [1, 2, 3, 4],
        tcpipProtocolTargets: TCPIP_PROTOCOLS.map(p => p.id)
      };
    }
    return {
      variant: 'osi_full',
      missingLayers: [1, 2, 3, 4, 5, 6, 7],
      deviceTargets: OSI_DEVICE_CARDS.map(d => d.id),
      roleTargets: [],
      askEnvs: true,
      peerLinkLayers: [7, 6, 5, 4, 3, 2, 1],
      tcpipMissingLayers: [],
      tcpipProtocolTargets: []
    };
  }

  const saved = loadProgress();
  const state = {
    subMode: 'challenge', // 'challenge' | 'free'
    freeKind: 'topo',     // 'topo' | 'osi'
    view: 'map',          // 'map' | 'play'
    worldPage: Math.ceil(saved.unlockedLevel / LEVELS_PER_WORLD),
    unlockedLevel: saved.unlockedLevel,
    stars: saved.stars,
    streak: saved.streak,
    level: 1,
    puzzle: null,

    challengeTopo: createEmptyTopoCanvas(),
    challengeOsi: createEmptyOsiCanvas(),
    freeTopo: createEmptyTopoCanvas(),
    freeOsi: createEmptyOsiCanvas(),

    wireToolActive: false,
    wirePendingFromId: null,
    osiWirePending: null, // { side: 'A'|'B', layer: 1..7 }
    armedDockPayload: null,
    selected: null,
    gradeResult: null,
    showSolution: false,
    wrongAttempts: 0,
    hintsUsed: 0,
    viewedSolution: false,
    passedThisPuzzle: false,
    resetConfirmArmed: false,
    mapToastTimer: null
  };

  let nodeDrag = null;
  let dockDrag = null;
  let wireDrag = null;
  let osiWireDrag = null;
  let hoveredNodeId = null;
  let hoveredEdgeId = null;
  let hoveredOsiTarget = null;
  let initialized = false;

  function safeSetCapture(el, pointerId) {
    try { el.setPointerCapture(pointerId); } catch (_) {}
  }
  function safeReleaseCapture(el, pointerId) {
    try { if (el.hasPointerCapture && el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId); } catch (_) {}
  }

  function findOpenTopoSpawnPos(canvas, deviceType) {
    const d = DEVICES[deviceType] || DEVICES.pc;
    const candidates = [
      { x: 440, y: 280 }, { x: 260, y: 200 }, { x: 620, y: 200 },
      { x: 260, y: 380 }, { x: 620, y: 380 }, { x: 440, y: 150 }, { x: 440, y: 420 }
    ];
    for (const pt of candidates) {
      if (!canvas.nodes.some(n => Math.abs(n.x - pt.x) < 68 && Math.abs(n.y - pt.y) < 52)) {
        return {
          x: Math.max(d.w / 2 + 12, Math.min(SVG_W - d.w / 2 - 12, snap(pt.x))),
          y: Math.max(d.h / 2 + 16, Math.min(SVG_H - d.h / 2 - 22, snap(pt.y)))
        };
      }
    }
    const idx = canvas.nodes.length;
    return {
      x: Math.max(d.w / 2 + 12, Math.min(SVG_W - d.w / 2 - 12, snap(180 + (idx * 70) % 520))),
      y: Math.max(d.h / 2 + 16, Math.min(SVG_H - d.h / 2 - 22, snap(130 + (idx * 50) % 300)))
    };
  }

  function placeOsiCardAtTarget(payload, hit) {
    if (!payload || !hit) return false;
    const o = activeOsi();
    if (payload.kind === 'osi_layer' && hit.kind === 'layer') {
      const allowSlot = state.subMode === 'free' || state.puzzle.osiConfig.missingLayers.includes(hit.layerNum);
      if (!allowSlot) return false;
      pushUndo();
      Object.keys(o.layers).forEach(k => {
        if (o.layers[k] === payload.layerNum && (state.subMode === 'free' || state.puzzle.osiConfig.missingLayers.includes(Number(k)))) {
          delete o.layers[k];
        }
      });
      o.layers[hit.layerNum] = payload.layerNum;
      if (state.subMode === 'challenge') state.gradeResult = null;
      return true;
    }
    if (payload.kind === 'osi_device' && hit.kind === 'device') {
      pushUndo();
      Object.keys(o.devices).forEach(k => { o.devices[k] = (o.devices[k] || []).filter(x => x !== payload.cardId); });
      o.devices[hit.layerNum] = [...(o.devices[hit.layerNum] || []), payload.cardId];
      if (state.subMode === 'challenge') state.gradeResult = null;
      return true;
    }
    if (payload.kind === 'osi_role' && hit.kind === 'role') {
      pushUndo();
      Object.keys(o.roles).forEach(k => { o.roles[k] = (o.roles[k] || []).filter(x => x !== payload.cardId); });
      o.roles[hit.layerNum] = [...(o.roles[hit.layerNum] || []), payload.cardId];
      if (state.subMode === 'challenge') state.gradeResult = null;
      return true;
    }
    if (payload.kind === 'osi_env' && hit.kind === 'env') {
      pushUndo();
      Object.keys(o.envs).forEach(k => { if (o.envs[k] === payload.cardId) delete o.envs[k]; });
      o.envs[hit.slot] = payload.cardId;
      if (state.subMode === 'challenge') state.gradeResult = null;
      return true;
    }
    if (payload.kind === 'tcpip_layer' && hit.kind === 'tcpip_layer') {
      const cfg = getActiveModelConfig();
      const allowSlot = state.subMode === 'free' || cfg.tcpipMissingLayers.includes(hit.layerNum);
      if (!allowSlot) return false;
      pushUndo();
      Object.keys(o.tcpipLayers).forEach(k => {
        if (o.tcpipLayers[k] === payload.layerNum && (state.subMode === 'free' || cfg.tcpipMissingLayers.includes(Number(k)))) {
          delete o.tcpipLayers[k];
        }
      });
      o.tcpipLayers[hit.layerNum] = payload.layerNum;
      if (state.subMode === 'challenge') state.gradeResult = null;
      return true;
    }
    if (payload.kind === 'tcpip_proto' && hit.kind === 'tcpip_proto') {
      pushUndo();
      Object.keys(o.tcpipProtos).forEach(k => {
        o.tcpipProtos[k] = (o.tcpipProtos[k] || []).filter(x => x !== payload.cardId);
      });
      o.tcpipProtos[hit.layerNum] = [...(o.tcpipProtos[hit.layerNum] || []), payload.cardId];
      if (state.subMode === 'challenge') state.gradeResult = null;
      return true;
    }
    return false;
  }

  function deleteSelectedNetItem() {
    if (!state.selected || (state.subMode === 'challenge' && state.showSolution)) return;
    if (currentKind() === 'topo') {
      const c = activeTopo();
      pushUndo();
      if (state.selected.kind === 'node') {
        c.nodes = c.nodes.filter(n => n.id !== state.selected.id);
        c.edges = c.edges.filter(ed => ed.from !== state.selected.id && ed.to !== state.selected.id);
        if (state.wirePendingFromId === state.selected.id) state.wirePendingFromId = null;
      } else if (state.selected.kind === 'edge') {
        c.edges = c.edges.filter(ed => ed.id !== state.selected.id);
      }
      state.selected = null;
      if (state.subMode === 'challenge') state.gradeResult = null;
      renderAll();
      return;
    }
    const o = activeOsi();
    if (state.selected.kind === 'osi_layer') {
      const slot = state.selected.slot;
      if (state.subMode === 'challenge' && !state.puzzle.osiConfig.missingLayers.includes(slot)) return;
      pushUndo();
      delete o.layers[slot];
    } else if (state.selected.kind === 'osi_dev') {
      pushUndo();
      o.devices[state.selected.slot] = (o.devices[state.selected.slot] || []).filter(x => x !== state.selected.id);
    } else if (state.selected.kind === 'osi_role') {
      pushUndo();
      o.roles[state.selected.slot] = (o.roles[state.selected.slot] || []).filter(x => x !== state.selected.id);
    } else if (state.selected.kind === 'osi_env') {
      pushUndo();
      delete o.envs[state.selected.slot];
    } else if (state.selected.kind === 'osi_peer') {
      pushUndo();
      o.peerLinks = o.peerLinks.filter(x => x.id !== state.selected.id);
    } else if (state.selected.kind === 'tcpip_layer') {
      const slot = state.selected.slot;
      if (state.subMode === 'challenge' && !(state.puzzle.osiConfig.tcpipMissingLayers || []).includes(slot)) return;
      pushUndo();
      delete o.tcpipLayers[slot];
    } else if (state.selected.kind === 'tcpip_proto') {
      pushUndo();
      o.tcpipProtos[state.selected.slot] = (o.tcpipProtos[state.selected.slot] || []).filter(x => x !== state.selected.id);
    } else {
      return;
    }
    state.selected = null;
    if (state.subMode === 'challenge') state.gradeResult = null;
    renderAll();
  }

  const currentKind = () => state.subMode === 'challenge' ? (state.puzzle?.kind || 'topo') : (state.freeKind === 'topo' ? 'topo' : 'osi');
  const activeTopo = () => state.subMode === 'challenge' ? state.challengeTopo : state.freeTopo;
  const activeOsi = () => state.subMode === 'challenge' ? state.challengeOsi : state.freeOsi;
  const snap = (v) => Math.round(v / GRID_SIZE) * GRID_SIZE;

  function pushUndo(customSnap) {
    if (currentKind() === 'topo') {
      const c = activeTopo();
      c.undoStack.push(customSnap || {
        nodes: c.nodes.map(n => ({ ...n })),
        edges: c.edges.map(e => ({ ...e })),
        nextNodeId: c.nextNodeId,
        nextEdgeId: c.nextEdgeId
      });
      if (c.undoStack.length > 50) c.undoStack.shift();
    } else {
      const o = activeOsi();
      o.undoStack.push(customSnap || JSON.parse(JSON.stringify({
        layers: o.layers, devices: o.devices, roles: o.roles, envs: o.envs, peerLinks: o.peerLinks,
        tcpipLayers: o.tcpipLayers, tcpipProtos: o.tcpipProtos, nextLinkId: o.nextLinkId
      })));
      if (o.undoStack.length > 50) o.undoStack.shift();
    }
  }

  function restoreUndo() {
    if (currentKind() === 'topo') {
      const c = activeTopo();
      if (!c.undoStack.length) return;
      const s = c.undoStack.pop();
      c.nodes = s.nodes; c.edges = s.edges; c.nextNodeId = s.nextNodeId; c.nextEdgeId = s.nextEdgeId;
    } else {
      const o = activeOsi();
      if (!o.undoStack.length) return;
      const s = o.undoStack.pop();
      o.layers = s.layers; o.devices = s.devices; o.roles = s.roles; o.envs = s.envs; o.peerLinks = s.peerLinks;
      o.tcpipLayers = s.tcpipLayers || {}; o.tcpipProtos = s.tcpipProtos || {}; o.nextLinkId = s.nextLinkId;
    }
    state.selected = null;
    if (state.subMode === 'challenge') state.gradeResult = null;
    renderAll();
  }

  function svgCreate(tag, attrs = {}, text = null) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (text !== null) el.textContent = text;
    return el;
  }

  function clientToSvg(svg, clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    return {
      x: ((clientX - rect.left) / rect.width) * vb.width,
      y: ((clientY - rect.top) / rect.height) * vb.height,
      inside: clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
    };
  }

  function getThemeColors(forcePaper = false) {
    if (forcePaper) return { bg: '#ffffff', grid: '#e5e7eb', ink: '#1e293b', primary: '#1d4ed8', success: '#15803d', error: '#dc2626', wire: '#0284c7', labelHalo: '#ffffff' };
    const cs = getComputedStyle(document.documentElement);
    const isAntigravity = Boolean(cs.getPropertyValue('--content').trim());
    if (!isAntigravity) return { bg: '#ffffff', grid: '#eef2f7', ink: '#1e293b', primary: '#1d4ed8', success: '#15803d', error: '#dc2626', wire: '#0284c7', labelHalo: '#ffffff' };
    const pickC = (v, fb) => cs.getPropertyValue(v).trim() || fb;
    return {
      bg: pickC('--content', '#ffffff'), grid: pickC('--card-border', '#e5e7eb'), ink: pickC('--foreground', '#1e293b'),
      primary: pickC('--primary', '#2563eb'), success: pickC('--success', '#16a34a'), error: pickC('--error', '#dc2626'),
      wire: pickC('--primary', '#0284c7'), labelHalo: pickC('--content', '#ffffff')
    };
  }

  // =========================================================
  // 5. 圖論拓樸批改引擎（完全不受螢幕座標與旋轉方向限制）
  // =========================================================
  function buildGraphHelper(canvas) {
    const byId = new Map(canvas.nodes.map(n => [n.id, n]));
    const adj = new Map(canvas.nodes.map(n => [n.id, new Set()]));
    const cleanEdges = [];
    const seenPair = new Set();

    canvas.edges.forEach(e => {
      if (e.from === e.to || !byId.has(e.from) || !byId.has(e.to)) return;
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      if (seenPair.has(key)) return;
      seenPair.add(key);
      adj.get(e.from).add(e.to);
      adj.get(e.to).add(e.from);
      cleanEdges.push(e);
    });

    const ofType = (...types) => canvas.nodes.filter(n => types.includes(n.type));
    const neighbors = (id) => [...(adj.get(id) || [])].map(nid => byId.get(nid));
    const isConnected = (ids) => {
      if (ids.length <= 1) return true;
      const allowed = new Set(ids);
      const vis = new Set([ids[0]]);
      const q = [ids[0]];
      while (q.length) {
        const cur = q.shift();
        for (const nb of (adj.get(cur) || [])) {
          if (allowed.has(nb) && !vis.has(nb)) { vis.add(nb); q.push(nb); }
        }
      }
      return vis.size === ids.length;
    };
    return { byId, adj, cleanEdges, ofType, neighbors, isConnected };
  }

  function validateTopoRule(canvas, rule) {
    const g = buildGraphHelper(canvas);
    const wrongNodes = new Set();
    const wrongEdges = new Set();
    const fail = (msg, brief) => ({ passed: false, msg, brief: brief || msg, wrongNodes, wrongEdges });

    const totalNodes = canvas.nodes.length;
    if (totalNodes === 0) return fail('畫布目前是空的，請從元件匣拖曳網路設備並拉線連接！', '畫布尚未放置設備');

    if (rule.kind === 'star') {
      const centers = g.ofType(...rule.centerTypes);
      const pcs = g.ofType('pc');
      if (centers.length !== 1) return fail(`星狀拓樸需要 1 台中央「集線器（Hub）」（目前 ${centers.length} 台）。`, '中央設備數量不符');
      if (pcs.length !== rule.pcs) return fail(`需要 ${rule.pcs} 台電腦（目前 ${pcs.length} 台）。`, '電腦數量不符');
      if (totalNodes !== rule.pcs + 1) return fail('畫布上有多餘的非題目設備，請右鍵移除多餘設備。', '存在多餘設備');
      const hub = centers[0];
      for (const pc of pcs) {
        const nbs = g.neighbors(pc.id);
        if (nbs.length !== 1 || nbs[0].id !== hub.id) wrongNodes.add(pc.id);
      }
      g.cleanEdges.forEach(e => {
        if (e.from !== hub.id && e.to !== hub.id) wrongEdges.add(e.id);
      });
      if (wrongNodes.size || wrongEdges.size || g.cleanEdges.length !== rule.pcs) {
        return fail(`星狀拓樸中，全部 ${rule.pcs} 台電腦都必須各自拉線直連中央集線器，且電腦之間不可互連！`, '星狀連線結構有誤');
      }
      return { passed: true };
    }

    if (rule.kind === 'bus') {
      const buses = g.ofType('bus');
      const terms = g.ofType('terminator');
      const pcs = g.ofType('pc');
      if (buses.length !== 1) return fail(`匯流排拓樸需要 1 條「匯流排主幹」（目前 ${buses.length} 條）。`, '匯流排數量不符');
      if (rule.requireTerminators && terms.length !== 2) return fail(`匯流排兩端必須裝上 2 個「終端電阻」（目前 ${terms.length} 個）來吸收訊號反射！`, '缺少終端電阻');
      if (pcs.length !== rule.pcs) return fail(`需要 ${rule.pcs} 台電腦（目前 ${pcs.length} 台）。`, '電腦數量不符');
      if (totalNodes !== rule.pcs + 1 + (rule.requireTerminators ? 2 : 0)) return fail('畫布上存在多餘設備，請移除。', '存在多餘設備');
      const bus = buses[0];
      [...terms, ...pcs].forEach(n => {
        const nbs = g.neighbors(n.id);
        if (nbs.length !== 1 || nbs[0].id !== bus.id) wrongNodes.add(n.id);
      });
      g.cleanEdges.forEach(e => { if (e.from !== bus.id && e.to !== bus.id) wrongEdges.add(e.id); });
      if (wrongNodes.size || wrongEdges.size) {
        return fail('所有電腦與 2 個終端電阻都必須直接連接到「匯流排主幹」上！', '匯流排連線有誤');
      }
      return { passed: true };
    }

    if (rule.kind === 'ring') {
      const pcs = g.ofType('pc');
      if (pcs.length !== rule.pcs || totalNodes !== rule.pcs) {
        return fail(`環狀拓樸只需 ${rule.pcs} 台電腦首尾相連（目前 ${pcs.length} 台電腦、總設備 ${totalNodes} 台），不需要集線器或匯流排！`, '設備種類或數量不符');
      }
      pcs.forEach(pc => { if (g.neighbors(pc.id).length !== 2) wrongNodes.add(pc.id); });
      if (wrongNodes.size) return fail(`環狀拓樸中每台電腦都必須剛好連接 2 條線（頭尾相接），目前有 ${wrongNodes.size} 台電腦連線數不為 2！`, '節點連線數不為 2');
      if (!g.isConnected(pcs.map(p => p.id))) return fail('這些電腦被拆成了多個獨立小圈，請將全部電腦首尾相連成單一大環！', '未連成單一閉合大環');
      return { passed: true };
    }

    if (rule.kind === 'mesh') {
      const pcs = g.ofType('pc');
      if (pcs.length !== rule.pcs || totalNodes !== rule.pcs) {
        return fail(`全網狀拓樸只需 ${rule.pcs} 台電腦兩兩互連（目前 ${pcs.length} 台電腦、總設備 ${totalNodes} 台）。`, '電腦數量不符');
      }
      const needEdges = (rule.pcs * (rule.pcs - 1)) / 2;
      pcs.forEach(pc => { if (g.neighbors(pc.id).length !== rule.pcs - 1) wrongNodes.add(pc.id); });
      if (wrongNodes.size || g.cleanEdges.length !== needEdges) {
        return fail(`全網狀拓樸中任兩部電腦之間都必須有連線！${rule.pcs} 台電腦共需 ${needEdges} 條線（目前已連 ${g.cleanEdges.length} 條）。`, `網狀連線不足（${g.cleanEdges.length}/${needEdges}）`);
      }
      return { passed: true };
    }

    if (rule.kind === 'client_server') {
      const backbones = g.ofType('bus', 'hub', 'switch');
      const servers = g.ofType('server');
      const pcs = g.ofType('pc');
      const printers = g.ofType('printer');
      const terms = g.ofType('terminator');
      if (backbones.length !== 1) return fail('請放置 1 條「匯流排主幹」（或 1 台「集線器」）作為主從式網路骨幹！', '缺少網路骨幹');
      if (servers.length !== rule.servers) return fail(`主從式網路需要 ${rule.servers} 台「伺服器」（目前 ${servers.length} 台）提供集中服務！`, '伺服器數量不符');
      if (pcs.length !== rule.pcs) return fail(`需要 ${rule.pcs} 台「電腦（用戶端）」（目前 ${pcs.length} 台）。`, '用戶端數量不符');
      if (printers.length !== rule.printers) return fail(`需要 ${rule.printers} 台「印表機（網路印表機）」（目前 ${printers.length} 台）。`, '印表機數量不符');
      const bb = backbones[0];
      const allowedTerms = bb.type === 'bus' ? terms.length : 0;
      if (bb.type === 'bus' && terms.length !== 0 && terms.length !== 2) return fail('若在匯流排加裝終端電阻，兩端請各放 1 個（共 2 個）。', '終端電阻數量不符');
      if (totalNodes !== 1 + rule.servers + rule.pcs + rule.printers + allowedTerms) return fail('畫布上有題目未要求的多餘設備，請右鍵移除。', '存在多餘設備');
      [...servers, ...pcs, ...printers, ...terms].forEach(n => {
        const nbs = g.neighbors(n.id);
        if (nbs.length !== 1 || nbs[0].id !== bb.id) wrongNodes.add(n.id);
      });
      if (wrongNodes.size) return fail('所有伺服器、用戶端電腦與網路印表機皆須連接到中央匯流排／集線器上！', '主從連線不完整');
      return { passed: true };
    }

    if (rule.kind === 'p2p') {
      const servers = g.ofType('server');
      if (servers.length > 0) {
        servers.forEach(s => wrongNodes.add(s.id));
        return fail('對等式網路（Peer-to-Peer）每部電腦地位均相同，絕對不可放置「伺服器」！', '對等式網路不可有伺服器');
      }
      const backbones = g.ofType('bus', 'hub', 'switch');
      const pcs = g.ofType('pc');
      const printers = g.ofType('printer');
      const shareds = g.ofType('shared');
      const terms = g.ofType('terminator');
      if (backbones.length !== 1) return fail('請放置 1 條「匯流排」（或 1 台「集線器」）來串連各部對等電腦。', '缺少骨幹');
      if (pcs.length !== rule.pcs) return fail(`需要 ${rule.pcs} 台對等「電腦」（目前 ${pcs.length} 台）。`, '電腦數量不符');
      if (printers.length !== rule.printers || shareds.length !== rule.shareds) {
        return fail(`需要 ${rule.printers} 台「印表機」與 ${rule.shareds} 個「週邊/分享資料」。`, '分享週邊數量不符');
      }
      const bb = backbones[0];
      const allowedTerms = bb.type === 'bus' ? terms.length : 0;
      if (bb.type === 'bus' && terms.length !== 0 && terms.length !== 2) return fail('匯流排終端電阻請放 0 個或兩端各 1 個（2 個）。', '終端電阻數量不符');
      if (totalNodes !== 1 + rule.pcs + rule.printers + rule.shareds + allowedTerms) return fail('畫布上有額外未要求的設備，請移除。', '存在多餘設備');

      pcs.forEach(pc => {
        const nbs = g.neighbors(pc.id);
        if (!g.adj.get(pc.id).has(bb.id) || nbs.some(n => n.id !== bb.id && n.type !== 'printer' && n.type !== 'shared')) wrongNodes.add(pc.id);
      });
      terms.forEach(t => { if (g.neighbors(t.id).length !== 1 || g.neighbors(t.id)[0].id !== bb.id) wrongNodes.add(t.id); });
      [...printers, ...shareds].forEach(per => {
        const nbs = g.neighbors(per.id);
        if (nbs.length !== 1 || nbs[0].type !== 'pc') wrongNodes.add(per.id);
      });
      const expectedEdges = rule.pcs + rule.printers + rule.shareds + allowedTerms;
      if (wrongNodes.size || g.cleanEdges.length !== expectedEdges) return fail('對等式網路中，所有電腦應連上骨幹，且「印表機／分享資料」必須直接掛接在一般電腦上（不可多拉電腦間捷徑線）！', '對等週邊或電腦連線錯誤');
      return { passed: true };
    }

    if (rule.kind === 'two_segment') {
      const buses = g.ofType('bus');
      const conns = g.ofType(rule.connector);
      const pcs = g.ofType('pc');
      const terms = g.ofType('terminator');
      const connLabel = DEVICES[rule.connector].label;
      if (buses.length !== 2) return fail(`雙區段網路需要 2 條「匯流排主幹」（目前 ${buses.length} 條）。`, '匯流排數量需為 2');
      if (conns.length !== 1) return fail(`需要 1 台「${connLabel}」連接兩個匯流排區段（目前 ${conns.length} 台）。`, `缺少 ${connLabel}`);
      if (pcs.length !== rule.segA + rule.segB) return fail(`兩個區段共需 ${rule.segA + rule.segB} 台電腦（目前 ${pcs.length} 台）。`, '電腦總數不符');
      if (rule.requireTerminators && terms.length !== 4) return fail(`2 條匯流排各自兩端都須加裝終端電阻，共需 4 個（目前 ${terms.length} 個）。`, '終端電阻數量不足');
      if (totalNodes !== 2 + 1 + rule.segA + rule.segB + (rule.requireTerminators ? 4 : 0)) return fail('畫布上有多餘設備，請移除。', '存在多餘設備');

      const conn = conns[0];
      const connNbs = g.neighbors(conn.id);
      if (connNbs.length !== 2 || !connNbs.every(n => n.type === 'bus')) {
        wrongNodes.add(conn.id);
        return fail(`「${connLabel}」必須直接連接兩條匯流排（一端連區段 1，另一端連區段 2）！`, `${connLabel} 未正確橋接兩區段`);
      }
      if (g.adj.get(buses[0].id).has(buses[1].id)) {
        g.cleanEdges.forEach(e => {
          if ((e.from === buses[0].id && e.to === buses[1].id) || (e.from === buses[1].id && e.to === buses[0].id)) wrongEdges.add(e.id);
        });
        return fail(`兩條匯流排不可直接相連，必須透過「${connLabel}」橋接！`, '存在繞過連接設備的捷徑線');
      }
      const counts = buses.map(b => {
        const bPcs = g.neighbors(b.id).filter(n => n.type === 'pc');
        const bTerms = g.neighbors(b.id).filter(n => n.type === 'terminator');
        return { b, pcCount: bPcs.length, termCount: bTerms.length };
      });
      pcs.forEach(p => { const nb = g.neighbors(p.id); if (nb.length !== 1 || nb[0].type !== 'bus') wrongNodes.add(p.id); });
      terms.forEach(t => { const nb = g.neighbors(t.id); if (nb.length !== 1 || nb[0].type !== 'bus') wrongNodes.add(t.id); });
      if (wrongNodes.size) return fail('每台電腦與每個終端電阻都必須直接連接在其中一條匯流排上！', '有設備未正確接上匯流排');
      if (rule.requireTerminators && !counts.every(c => c.termCount === 2)) return fail('每一條匯流排兩端都必須剛好接 2 個終端電阻！', '各區段終端電阻分配不均');
      const pcCountsSorted = counts.map(c => c.pcCount).sort((a, b) => a - b);
      const wantSorted = [rule.segA, rule.segB].sort((a, b) => a - b);
      if (pcCountsSorted[0] !== wantSorted[0] || pcCountsSorted[1] !== wantSorted[1]) {
        return fail(`兩區段的電腦數應為 ${rule.segA} 台與 ${rule.segB} 台（目前為 ${pcCountsSorted[0]} 台與 ${pcCountsSorted[1]} 台）。`, '兩區段電腦分配不符');
      }
      return { passed: true };
    }

    if (rule.kind === 'hybrid_cascaded') {
      const hubs = g.ofType('hub', 'switch');
      const servers = g.ofType('server');
      const pcs = g.ofType('pc');
      const printers = g.ofType('printer');
      const shareds = g.ofType('shared');
      if (hubs.length !== rule.hubs) return fail(`需要 ${rule.hubs} 台「集線器（Hub）」串聯（目前 ${hubs.length} 台）。`, '集線器數量不符');
      if (servers.length !== rule.servers) return fail(`混合式網路需要 ${rule.servers} 台「伺服器」（目前 ${servers.length} 台）。`, '伺服器數量不符');
      if (pcs.length !== rule.pcs) return fail(`需要 ${rule.pcs} 台「電腦」（目前 ${pcs.length} 台）。`, '電腦數量不符');
      if (printers.length !== rule.printers || shareds.length !== rule.shareds) return fail(`需要 ${rule.printers} 台印表機與 ${rule.shareds} 個週邊/分享資料掛接於一般電腦。`, '對等週邊數量不符');
      if (totalNodes !== rule.hubs + rule.servers + rule.pcs + rule.printers + rule.shareds) return fail('畫布上有額外設備，請移除。', '存在多餘設備');

      const hubIds = hubs.map(h => h.id);
      const hubSet = new Set(hubIds);
      let hubToHubEdges = 0;
      g.cleanEdges.forEach(e => { if (hubSet.has(e.from) && hubSet.has(e.to)) hubToHubEdges++; });
      if (!g.isConnected(hubIds) || hubToHubEdges !== rule.hubs - 1) {
        hubs.forEach(h => wrongNodes.add(h.id));
        return fail(`${rule.hubs} 台集線器之間必須串聯連通（共 ${rule.hubs - 1} 條集線器互連線，不可形成迴圈）！`, '集線器未正確串聯');
      }
      servers.forEach(s => { const nb = g.neighbors(s.id); if (nb.length !== 1 || !hubSet.has(nb[0].id)) wrongNodes.add(s.id); });
      pcs.forEach(p => {
        const nbs = g.neighbors(p.id);
        const hubNbs = nbs.filter(n => hubSet.has(n.id));
        if (hubNbs.length !== 1 || nbs.some(n => !hubSet.has(n.id) && n.type !== 'printer' && n.type !== 'shared')) wrongNodes.add(p.id);
      });
      [...printers, ...shareds].forEach(per => { const nb = g.neighbors(per.id); if (nb.length !== 1 || nb[0].type !== 'pc') wrongNodes.add(per.id); });
      hubs.forEach(h => {
        const hostCount = g.neighbors(h.id).filter(n => n.type === 'pc' || n.type === 'server').length;
        if (hostCount < 2) wrongNodes.add(h.id);
      });
      const expectedEdges = (rule.hubs - 1) + rule.servers + rule.pcs + rule.printers + rule.shareds;
      if (wrongNodes.size || g.cleanEdges.length !== expectedEdges) return fail('每台集線器至少須接 2 台主機（伺服器或電腦），印表機／分享資源必須直連一般電腦，且不可多拉電腦間額外連線！', '混合式串聯連線不符');
      return { passed: true };
    }

    if (rule.kind === 'router_bus_star' || rule.kind === 'router_triple') {
      const routers = g.ofType('router');
      const buses = g.ofType('bus');
      const hubs = g.ofType('hub', 'switch');
      const terms = g.ofType('terminator');
      const pcs = g.ofType('pc');
      const clouds = g.ofType('cloud');
      const needClouds = rule.kind === 'router_triple' ? 1 : 0;

      if (routers.length !== 1) return fail('需要 1 台「路由器（Router）」連接各子網形成互聯網！', '缺少路由器');
      if (buses.length !== 1) return fail('需要 1 條「匯流排主幹」組成匯流排 LAN。', '缺少匯流排 LAN');
      if (hubs.length !== 1) return fail('需要 1 台「集線器（或交換器）」組成星狀 LAN。', '缺少星狀 LAN');
      if (terms.length !== 2) return fail('匯流排 LAN 兩端需要 2 個「終端電阻」。', '匯流排缺少終端電阻');
      if (clouds.length !== needClouds) return fail(needClouds ? '需要 1 個「PSTN/異質網路雲端」接至路由器。' : '本關不需放置外部雲端。', '雲端數量不符');
      if (pcs.length !== rule.busPcs + rule.starPcs) return fail(`兩子網共需 ${rule.busPcs + rule.starPcs} 台電腦（目前 ${pcs.length} 台）。`, '電腦數量不符');
      if (totalNodes !== 1 + 1 + 1 + 2 + needClouds + rule.busPcs + rule.starPcs) return fail('畫布上有多餘設備，請移除。', '存在多餘設備');

      const rt = routers[0], bus = buses[0], hub = hubs[0];
      const rtAdj = g.adj.get(rt.id);
      if (!rtAdj.has(bus.id) || !rtAdj.has(hub.id) || (needClouds && !rtAdj.has(clouds[0].id)) || rtAdj.size !== 2 + needClouds) {
        wrongNodes.add(rt.id);
        return fail(needClouds ? '路由器必須直接連接匯流排、集線器與外部網路雲端！' : '路由器必須直接連接匯流排與集線器（各 1 條線）！', '路由器未正確連接各子網');
      }
      terms.forEach(t => { const nb = g.neighbors(t.id); if (nb.length !== 1 || nb[0].id !== bus.id) wrongNodes.add(t.id); });
      let bCount = 0, hCount = 0;
      pcs.forEach(p => {
        const nb = g.neighbors(p.id);
        if (nb.length === 1 && nb[0].id === bus.id) bCount++;
        else if (nb.length === 1 && nb[0].id === hub.id) hCount++;
        else wrongNodes.add(p.id);
      });
      if (wrongNodes.size || bCount !== rule.busPcs || hCount !== rule.starPcs) {
        return fail(`匯流排 LAN 須接 ${rule.busPcs} 台電腦 + 2 終端電阻，星狀 LAN 須接 ${rule.starPcs} 台電腦（目前匯流排 ${bCount} 台、星狀 ${hCount} 台）。`, '子網電腦連線不符');
      }
      const expectedEdges = (2 + needClouds) + 2 + rule.busPcs + rule.starPcs;
      if (g.cleanEdges.length !== expectedEdges) {
        g.cleanEdges.forEach(e => {
          const isShortcut = (e.from === bus.id && e.to === hub.id) || (e.from === hub.id && e.to === bus.id) ||
            (needClouds && ((e.from === clouds[0].id && e.to !== rt.id) || (e.to === clouds[0].id && e.from !== rt.id)));
          if (isShortcut) wrongEdges.add(e.id);
        });
        return fail('各子網與外部雲端必須透過「路由器」互連，不可繞過路由器直接相連！', '存在繞過路由器的多餘連線');
      }
      return { passed: true };
    }

    if (rule.kind === 'modem_gateway_bus') {
      const modems = g.ofType('modem'), clouds = g.ofType('cloud'), gws = g.ofType('gateway');
      const buses = g.ofType('bus'), terms = g.ofType('terminator'), pcs = g.ofType('pc');
      if (modems.length !== 2 || clouds.length !== 1 || gws.length !== 1 || buses.length !== 1 || terms.length !== 2 || pcs.length !== rule.lanPcs + 1 || totalNodes !== 7 + rule.lanPcs + 1) {
        return fail(`設備數量不符！需 2 台數據機、1 個外部網路(PSTN)、1 台閘道器、1 條匯流排、2 個終端電阻與 ${rule.lanPcs + 1} 台電腦（1 台遠端 + ${rule.lanPcs} 台總部 LAN）。`, '設備種類或數量不符');
      }
      const cl = clouds[0], gw = gws[0], bus = buses[0];
      const clNbs = g.neighbors(cl.id);
      if (clNbs.length !== 2 || !clNbs.every(n => n.type === 'modem')) {
        wrongNodes.add(cl.id);
        return fail('外部網路（PSTN）兩端必須各連接 1 台「數據機」！', 'PSTN 須連 2 台數據機');
      }
      // 區分遠端數據機（接 PC）與總部數據機（接 Gateway）
      const mRemote = modems.find(m => g.neighbors(m.id).some(n => n.type === 'pc'));
      const mLocal = modems.find(m => g.neighbors(m.id).some(n => n.type === 'gateway'));
      if (!mRemote || !mLocal || mRemote.id === mLocal.id) {
        modems.forEach(m => wrongNodes.add(m.id));
        return fail('1 台數據機應接遠端電腦與 PSTN，另 1 台數據機應接 PSTN 與閘道器！', '數據機連線路徑錯誤');
      }
      if (g.adj.get(mRemote.id).size !== 2 || g.adj.get(mLocal.id).size !== 2) {
        if (g.adj.get(mRemote.id).size !== 2) wrongNodes.add(mRemote.id);
        if (g.adj.get(mLocal.id).size !== 2) wrongNodes.add(mLocal.id);
        return fail('兩台數據機不可繞過 PSTN 彼此直連或直接連接匯流排！', '數據機存在多餘捷徑連線');
      }
      if (!g.adj.get(gw.id).has(bus.id) || g.adj.get(gw.id).size !== 2) {
        wrongNodes.add(gw.id);
        return fail('閘道器必須連接總部數據機與匯流排主幹！', '閘道器連線錯誤');
      }
      terms.forEach(t => { const nb = g.neighbors(t.id); if (nb.length !== 1 || nb[0].id !== bus.id) wrongNodes.add(t.id); });
      const remotePcs = pcs.filter(p => g.neighbors(p.id).length === 1 && g.neighbors(p.id)[0].id === mRemote.id);
      const lanPcs = pcs.filter(p => g.neighbors(p.id).length === 1 && g.neighbors(p.id)[0].id === bus.id);
      if (wrongNodes.size || remotePcs.length !== 1 || lanPcs.length !== rule.lanPcs) {
        return fail(`須有 1 台遠端電腦直連數據機，其餘 ${rule.lanPcs} 台電腦與 2 個終端電阻接上總部匯流排！`, '遠端或總部電腦連線有誤');
      }
      return { passed: true };
    }

    return { passed: true };
  }

  // =========================================================
  // 6. OSI / TCP/IP 參考模型批改引擎（階層 + 設備 + 環境 + 職責 + 對等線 + TCP/IP 協定）
  // =========================================================
  function validateOsiCanvas(osi, cfg) {
    const wrongLayerSlots = new Set();
    const wrongDeviceCards = new Set();
    const wrongRoleCards = new Set();
    const wrongEnvSlots = new Set();
    const wrongPeerIds = new Set();
    const wrongTcpipLayerSlots = new Set();
    const wrongTcpipProtos = new Set();
    const errors = [];

    // 1. 檢查缺空 OSI 階層是否全部放對
    if ((cfg.missingLayers || []).length > 0) {
      let missingLayerCount = 0;
      cfg.missingLayers.forEach(slotNum => {
        const placed = osi.layers[slotNum];
        if (!placed) { missingLayerCount++; wrongLayerSlots.add(slotNum); }
        else if (placed !== slotNum) wrongLayerSlots.add(slotNum);
      });
      if (missingLayerCount > 0) errors.push(`還有 ${missingLayerCount} 個 OSI 階層槽位尚未填入`);
      else if (wrongLayerSlots.size > 0) errors.push(`有 ${wrongLayerSlots.size} 個 OSI 階層順序排錯了（提醒：由下往上為 1 實體層 → 7 應用層）`);
    }

    // 2. 檢查設備對層配對
    if ((cfg.deviceTargets || []).length > 0) {
      const placedDevMap = new Map();
      Object.entries(osi.devices).forEach(([ln, arr]) => (arr || []).forEach(cid => placedDevMap.set(cid, Number(ln))));
      let unplacedDev = 0, wrongDev = 0;
      cfg.deviceTargets.forEach(cid => {
        const card = OSI_DEVICE_CARDS.find(d => d.id === cid);
        const placedLayer = placedDevMap.get(cid);
        if (!placedLayer) unplacedDev++;
        else if (placedLayer !== card.layer) { wrongDev++; wrongDeviceCards.add(cid); }
      });
      if (unplacedDev > 0) errors.push(`還有 ${unplacedDev} 項網路設備尚未拖曳至右側對應的 OSI 層級`);
      if (wrongDev > 0) errors.push(`有 ${wrongDev} 項網路設備放到錯誤的 OSI 層級（已標紅）`);
    }

    // 3. 檢查階層職責卡（Lv 16+）
    if ((cfg.roleTargets || []).length > 0) {
      const placedRoleMap = new Map();
      Object.entries(osi.roles).forEach(([ln, arr]) => (arr || []).forEach(rid => placedRoleMap.set(rid, Number(ln))));
      let unplacedRole = 0, wrongRole = 0;
      cfg.roleTargets.forEach(rid => {
        const card = OSI_ROLE_CARDS.find(r => r.id === rid);
        const placedLayer = placedRoleMap.get(rid);
        if (!placedLayer) unplacedRole++;
        else if (placedLayer !== card.layer) { wrongRole++; wrongRoleCards.add(rid); }
      });
      if (unplacedRole > 0) errors.push(`還有 ${unplacedRole} 張階層職責卡尚未放入`);
      if (wrongRole > 0) errors.push(`有 ${wrongRole} 張階層職責卡對應層級不符`);
    }

    // 4. 檢查三大環境外框（Lv 12+）
    if (cfg.askEnvs) {
      let unplacedEnv = 0, wrongEnv = 0;
      OSI_ENV_CARDS.forEach(ev => {
        const placed = osi.envs[ev.slot];
        if (!placed) { unplacedEnv++; wrongEnvSlots.add(ev.slot); }
        else if (placed !== ev.id) { wrongEnv++; wrongEnvSlots.add(ev.slot); }
      });
      if (unplacedEnv > 0) errors.push(`還有 ${unplacedEnv} 個環境外框（網路環境／OSI 環境／真實系統環境）尚未填入`);
      else if (wrongEnv > 0) errors.push(`有 ${wrongEnv} 個環境外框放錯範圍（提示：網路環境包 L1–L3、OSI 環境包 L1–L7）`);
    }

    // 5. 檢查電腦 A ↔ 電腦 B 同層對等通訊線
    if ((cfg.peerLinkLayers || []).length > 0) {
      const wantSet = new Set(cfg.peerLinkLayers);
      const foundSet = new Set();
      osi.peerLinks.forEach(lk => {
        if (lk.fromLayer !== lk.toLayer) {
          wrongPeerIds.add(lk.id);
        } else if (!wantSet.has(lk.fromLayer)) {
          wrongPeerIds.add(lk.id);
        } else {
          foundSet.add(lk.fromLayer);
        }
      });
      const missingPeers = cfg.peerLinkLayers.filter(l => !foundSet.has(l));
      if (wrongPeerIds.size > 0) errors.push('對等通訊線必須連接電腦 A 與電腦 B 的「相同且指定階層」（誤連線已標紅，右鍵可刪）');
      if (missingPeers.length > 0) errors.push(`尚未拉出第 ${missingPeers.join('、')} 層的電腦 A ↔ B 對等通訊線`);
    }

    // 6. 檢查 TCP/IP 四層名稱
    if ((cfg.tcpipMissingLayers || []).length > 0) {
      let missTcp = 0;
      cfg.tcpipMissingLayers.forEach(slotNum => {
        const placed = (osi.tcpipLayers || {})[slotNum];
        if (!placed) { missTcp++; wrongTcpipLayerSlots.add(slotNum); }
        else if (placed !== slotNum) wrongTcpipLayerSlots.add(slotNum);
      });
      if (missTcp > 0) errors.push(`還有 ${missTcp} 個 TCP/IP 階層名稱尚未填入`);
      else if (wrongTcpipLayerSlots.size > 0) errors.push(`有 ${wrongTcpipLayerSlots.size} 個 TCP/IP 階層順序排錯了（由下往上：1 連結層 → 2 網路層 → 3 傳輸層 → 4 應用層）`);
    }

    // 7. 檢查 TCP/IP 協定歸位（只看所屬層級是否正確，不限同層左右順序）
    if ((cfg.tcpipProtocolTargets || []).length > 0) {
      const placedProtoMap = new Map();
      Object.entries(osi.tcpipProtos || {}).forEach(([ln, arr]) => (arr || []).forEach(pid => placedProtoMap.set(pid, Number(ln))));
      let unplacedProto = 0, wrongProto = 0;
      cfg.tcpipProtocolTargets.forEach(pid => {
        const spec = TCPIP_PROTOCOLS.find(x => x.id === pid);
        const placedLayer = placedProtoMap.get(pid);
        if (!placedLayer) unplacedProto++;
        else if (placedLayer !== spec.layer) { wrongProto++; wrongTcpipProtos.add(pid); }
      });
      if (unplacedProto > 0) errors.push(`還有 ${unplacedProto} 個 TCP/IP 協定方塊尚未放入對應層級`);
      if (wrongProto > 0) errors.push(`有 ${wrongProto} 個協定方塊放錯層級（已標紅，可選取退回重放）`);
    }

    if (errors.length === 0) return { passed: true };
    return {
      passed: false,
      msg: errors.join('；') + '！',
      brief: errors[0],
      wrongLayerSlots, wrongDeviceCards, wrongRoleCards, wrongEnvSlots, wrongPeerIds,
      wrongTcpipLayerSlots, wrongTcpipProtos
    };
  }

  // =========================================================
  // 7. 闖關操作、批改入口與提示系統
  // =========================================================
  function startNetLevel(levelNum) {
    if (levelNum > state.unlockedLevel) {
      showNetMapToast(`第 ${levelNum} 關尚未解鎖！不可跳關，請先通過第 ${state.unlockedLevel} 關。`);
      return;
    }
    if (window.TextbookDiagrams && window.TextbookDiagrams.shouldRunAtLevel('ch89', levelNum)) {
      state.subMode = 'challenge';
      state.view = 'play';
      state.level = levelNum;
      state.worldPage = Math.ceil(levelNum / LEVELS_PER_WORLD);
      state.puzzle = null;
      state.passedThisPuzzle = false;
      state.resetConfirmArmed = false;
      renderAll();
      window.TextbookDiagrams.startCampaignStage({
        chapterId: 'ch89',
        subjectElId: 'subject-net',
        containerId: 'ch89-diagrams-root',
        level: levelNum,
        getMeta: () => ({ streak: state.streak, unlockedLevel: state.unlockedLevel, bestStars: state.stars[levelNum] || 0 }),
        onPass: (earnedStars) => {
          if (earnedStars > (state.stars[levelNum] || 0)) state.stars[levelNum] = earnedStars;
          if (levelNum >= state.unlockedLevel) state.unlockedLevel = levelNum + 1;
          if (!state.passedThisPuzzle) { state.passedThisPuzzle = true; state.streak += 1; }
          saveProgress();
          if (window.StageQuiz) {
            setTimeout(() => window.StageQuiz.trigger({
              subject: 'net',
              level: levelNum,
              onNextLevel: () => startNetLevel(levelNum + 1),
              onBackMap: openNetMap
            }), 380);
          }
        },
        onFail: () => { state.streak = 0; saveProgress(); },
        onBackMap: openNetMap,
        onNextLevel: () => startNetLevel(levelNum + 1)
      });
      return;
    }
    if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-net');
    state.view = 'play';
    state.level = levelNum;
    state.worldPage = Math.ceil(levelNum / LEVELS_PER_WORLD);
    state.puzzle = generateNetworkPuzzle(levelNum);
    if (state.puzzle.kind === 'topo') {
      state.challengeTopo = createEmptyTopoCanvas();
    } else {
      state.challengeOsi = createEmptyOsiCanvas(state.puzzle.osiConfig);
    }
    state.wireToolActive = false;
    state.wirePendingFromId = null;
    state.osiWirePending = null;
    state.armedDockPayload = null;
    state.selected = null;
    state.gradeResult = null;
    state.showSolution = false;
    state.wrongAttempts = 0;
    state.hintsUsed = 0;
    state.viewedSolution = false;
    state.passedThisPuzzle = false;
    state.resetConfirmArmed = false;
    renderAll();
  }

  function openNetMap() {
    if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-net');
    state.view = 'map';
    state.wirePendingFromId = null;
    state.osiWirePending = null;
    state.armedDockPayload = null;
    state.resetConfirmArmed = false;
    state.worldPage = Math.ceil(state.level / LEVELS_PER_WORLD);
    renderAll();
  }

  function showNetMapToast(msg) {
    const el = document.getElementById('net-map-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    el.classList.add('visible');
    if (state.mapToastTimer) clearTimeout(state.mapToastTimer);
    state.mapToastTimer = setTimeout(() => { el.classList.remove('visible'); el.classList.add('hidden'); }, 2400);
  }

  function gradeNetChallenge() {
    const p = state.puzzle;
    if (!p) return;
    const profile = getNetHintProfile(p.level);
    const res = p.kind === 'topo'
      ? validateTopoRule(state.challengeTopo, p.rule)
      : validateOsiCanvas(state.challengeOsi, p.osiConfig);

    if (res.passed) {
      if (!state.passedThisPuzzle) {
        state.passedThisPuzzle = true;
        state.streak += 1;
      }
      const earnedStars = state.viewedSolution ? 1 : (state.wrongAttempts === 0 && state.hintsUsed === 0 ? 3 : (state.wrongAttempts <= 1 && state.hintsUsed <= 1 ? 2 : 1));
      if (earnedStars > (state.stars[p.level] || 0)) state.stars[p.level] = earnedStars;
      const newlyUnlocked = p.level >= state.unlockedLevel;
      if (newlyUnlocked) state.unlockedLevel = p.level + 1;
      saveProgress();
      const st = '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
      const passNote = p.kind === 'topo'
        ? '網路設備與拓樸連線 100% 正確'
        : (p.osiConfig?.variant === 'tcpip_single' ? 'TCP/IP 四層架構與核心協定完全正確' : (p.osiConfig?.variant === 'osi_tcpip_compare' ? 'OSI 與 TCP/IP 雙模型對照及協定完全正確' : 'OSI 參考模型作答完全正確'));
      state.gradeResult = {
        passed: true, type: 'success',
        message: `恭喜通過第 ${p.level} 關（${st}）！${passNote}，${newlyUnlocked ? `已解鎖第 ${p.level + 1} 關！` : '可挑戰下一關或重玩衝三星！'}`
      };
      renderAll();
      if (window.StageQuiz) {
        const curLv = p.level;
        setTimeout(() => window.StageQuiz.trigger({
          subject: 'net',
          level: curLv,
          onNextLevel: () => startNetLevel(curLv + 1),
          onBackMap: openNetMap
        }), 380);
      }
      return;
    }

    state.wrongAttempts += 1;
    state.streak = 0;
    saveProgress();

    let message = res.msg;
    if (profile.gradeDetail === 'stepOnly') message = `${res.brief}（請對照教材概念檢查已標紅處）。`;
    else if (profile.gradeDetail === 'minimal') message = '結構或對應有誤！請仔細檢視標紅位置並重新調整。';
    else if (profile.gradeDetail === 'blind') message = '答案尚未完全正確（無提示大師模式不揭露錯誤位置，請獨立排查！）。';

    state.gradeResult = {
      passed: false, type: 'error', message,
      wrongNodes: profile.markWrong ? (res.wrongNodes || new Set()) : new Set(),
      wrongEdges: profile.markWrong ? (res.wrongEdges || new Set()) : new Set(),
      wrongLayerSlots: profile.markWrong ? (res.wrongLayerSlots || new Set()) : new Set(),
      wrongDeviceCards: profile.markWrong ? (res.wrongDeviceCards || new Set()) : new Set(),
      wrongRoleCards: profile.markWrong ? (res.wrongRoleCards || new Set()) : new Set(),
      wrongEnvSlots: profile.markWrong ? (res.wrongEnvSlots || new Set()) : new Set(),
      wrongPeerIds: profile.markWrong ? (res.wrongPeerIds || new Set()) : new Set(),
      wrongTcpipLayerSlots: profile.markWrong ? (res.wrongTcpipLayerSlots || new Set()) : new Set(),
      wrongTcpipProtos: profile.markWrong ? (res.wrongTcpipProtos || new Set()) : new Set()
    };
    renderAll();
  }

  function giveNetHint() {
    const p = state.puzzle;
    if (!p || state.showSolution) return;
    const profile = getNetHintProfile(p.level);
    if (profile.maxHints === 0 || (profile.maxHints !== Infinity && state.hintsUsed >= profile.maxHints)) return;
    state.hintsUsed += 1;

    let msg = '';
    if (p.kind === 'topo') {
      const check = validateTopoRule(state.challengeTopo, p.rule);
      if (check.passed) msg = '看起來已經完成囉，請按「✓ 送出答案檢查」！';
      else if (profile.hintStyle === 'fuzzy') msg = `模糊提示：請確認本題關鍵設備數量與連接對象（${p.requirements[0]}）。`;
      else msg = `下一步提示：${check.msg}`;
    } else {
      const osi = state.challengeOsi, cfg = p.osiConfig;
      const missingL = (cfg.missingLayers || []).find(ln => osi.layers[ln] !== ln);
      const missingTcp = (cfg.tcpipMissingLayers || []).find(ln => (osi.tcpipLayers || {})[ln] !== ln);
      if (missingL) {
        const layerObj = OSI_LAYERS.find(l => l.num === missingL);
        msg = profile.hintStyle === 'fuzzy'
          ? `模糊提示：檢查看看 OSI 第 ${missingL} 層（口訣由下往上：實、資、網、傳、會、表、應）。`
          : `下一步提示：OSI 第 ${missingL} 層應放入「${layerObj.name}」（${layerObj.role}）。`;
      } else if (missingTcp) {
        const tcpObj = TCPIP_LAYERS.find(l => l.num === missingTcp);
        msg = profile.hintStyle === 'fuzzy'
          ? `模糊提示：檢查看看 TCP/IP 第 ${missingTcp} 層（由下往上：連結、網路、傳輸、應用）。`
          : `下一步提示：TCP/IP 第 ${missingTcp} 層應放入「${tcpObj.name}」（${tcpObj.role}）。`;
      } else if ((cfg.tcpipProtocolTargets || []).length > 0) {
        const placedProtoMap = new Map();
        Object.entries(osi.tcpipProtos || {}).forEach(([ln, arr]) => (arr || []).forEach(pid => placedProtoMap.set(pid, Number(ln))));
        const badPid = cfg.tcpipProtocolTargets.find(pid => {
          const sp = TCPIP_PROTOCOLS.find(x => x.id === pid);
          return placedProtoMap.get(pid) !== sp.layer;
        });
        if (badPid) {
          const sp = TCPIP_PROTOCOLS.find(x => x.id === badPid);
          const layerObj = TCPIP_LAYERS.find(l => l.num === sp.layer);
          msg = profile.hintStyle === 'fuzzy'
            ? `模糊提示：檢查協定「${sp.label}」所屬的 TCP/IP 階層（應用／傳輸／網路）。`
            : `下一步提示：協定「${sp.label}」屬於 TCP/IP 第 ${sp.layer} 層「${layerObj.name}」。`;
        } else {
          const check = validateOsiCanvas(osi, cfg);
          msg = check.passed ? '全部都放對了，快按「✓ 送出答案檢查」！' : `提示：${check.brief}`;
        }
      } else {
        const check = validateOsiCanvas(osi, cfg);
        msg = check.passed ? '全部都放對了，快按「✓ 送出答案檢查」！' : `提示：${check.brief}`;
      }
    }
    state.gradeResult = { passed: false, type: 'info', message: msg };
    renderAll();
  }

  // =========================================================
  // 8. 教科書級 SVG 設備圖示繪製（Topology Canvas）
  // =========================================================
  function drawDeviceArtwork(g, node, pal, strokeColor, strokeW) {
    const d = DEVICES[node.type] || DEVICES.pc;
    const { x, y } = node;
    const { w, h } = d;

    if (node.type === 'bus') {
      // 天藍色水平匯流排骨幹條（比照 Page 22/25/39）
      g.appendChild(svgCreate('rect', {
        x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 9, ry: 9,
        fill: 'url(#net-bus-grad)', stroke: strokeColor, 'stroke-width': strokeW
      }));
      g.appendChild(svgCreate('text', {
        x, y: y + 4, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700',
        fill: '#0c4a6e', 'pointer-events': 'none'
      }, '匯流排主幹 (Bus)'));
      return;
    }

    if (node.type === 'terminator') {
      g.appendChild(svgCreate('rect', {
        x: x - 14, y: y - 12, width: 28, height: 24, rx: 3,
        fill: '#334155', stroke: strokeColor, 'stroke-width': strokeW
      }));
      g.appendChild(svgCreate('line', { x1: x - 7, y1: y - 6, x2: x - 7, y2: y + 6, stroke: '#94a3b8', 'stroke-width': '2' }));
      g.appendChild(svgCreate('line', { x1: x + 7, y1: y - 6, x2: x + 7, y2: y + 6, stroke: '#94a3b8', 'stroke-width': '2' }));
      g.appendChild(svgCreate('text', { x, y: y + 26, 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: pal.ink, 'pointer-events': 'none' }, '終端電阻'));
      return;
    }

    // 卡片底框（隱形微邊框增強選取辨識）
    if (strokeColor === pal.primary || strokeColor === pal.error || strokeColor === pal.success) {
      g.appendChild(svgCreate('rect', {
        x: x - w / 2 - 4, y: y - h / 2 - 4, width: w + 8, height: h + 18, rx: 10,
        fill: strokeColor === pal.error ? 'rgba(220,38,38,0.08)' : (strokeColor === pal.success ? 'rgba(22,163,74,0.07)' : 'rgba(37,99,235,0.08)'),
        stroke: strokeColor, 'stroke-width': '2', 'stroke-dasharray': strokeColor === pal.primary ? '4,3' : ''
      }));
    }

    if (node.type === 'pc') {
      // 螢幕外殼 + 畫面 + 底座 + 鍵盤
      g.appendChild(svgCreate('rect', { x: x - 24, y: y - 26, width: 48, height: 32, rx: 4, fill: '#f8fafc', stroke: '#1e293b', 'stroke-width': '1.6' }));
      g.appendChild(svgCreate('rect', { x: x - 19, y: y - 21, width: 38, height: 22, rx: 2, fill: '#bae6fd', stroke: '#0284c7', 'stroke-width': '1' }));
      g.appendChild(svgCreate('rect', { x: x - 8, y: y + 6, width: 16, height: 5, fill: '#64748b' }));
      g.appendChild(svgCreate('polygon', { points: `${x - 24},${y + 13} ${x + 24},${y + 13} ${x + 28},${y + 21} ${x - 28},${y + 21}`, fill: '#e2e8f0', stroke: '#334155', 'stroke-width': '1.2' }));
    } else if (node.type === 'server') {
      // 直立伺服器機櫃 + 燈號
      g.appendChild(svgCreate('rect', { x: x - 20, y: y - 32, width: 40, height: 54, rx: 4, fill: '#fef3c7', stroke: '#92400e', 'stroke-width': '1.7' }));
      g.appendChild(svgCreate('rect', { x: x - 14, y: y - 25, width: 28, height: 8, rx: 1.5, fill: '#ffffff', stroke: '#b45309', 'stroke-width': '1' }));
      g.appendChild(svgCreate('rect', { x: x - 14, y: y - 13, width: 28, height: 8, rx: 1.5, fill: '#ffffff', stroke: '#b45309', 'stroke-width': '1' }));
      g.appendChild(svgCreate('circle', { cx: x + 9, cy: y + 4, r: '3', fill: '#16a34a' }));
      g.appendChild(svgCreate('circle', { cx: x + 1, cy: y + 4, r: '3', fill: '#f59e0b' }));
      g.appendChild(svgCreate('line', { x1: x - 13, y1: y + 13, x2: x + 13, y2: y + 13, stroke: '#92400e', 'stroke-width': '1.5' }));
    } else if (node.type === 'printer') {
      g.appendChild(svgCreate('rect', { x: x - 15, y: y - 26, width: 30, height: 14, fill: '#ffffff', stroke: '#6b21a8', 'stroke-width': '1.3' }));
      g.appendChild(svgCreate('rect', { x: x - 25, y: y - 14, width: 50, height: 24, rx: 4, fill: '#f3e8ff', stroke: '#6b21a8', 'stroke-width': '1.6' }));
      g.appendChild(svgCreate('rect', { x: x - 14, y: y + 4, width: 28, height: 12, fill: '#ffffff', stroke: '#6b21a8', 'stroke-width': '1.2' }));
      g.appendChild(svgCreate('circle', { cx: x + 17, cy: y - 6, r: '2.6', fill: '#16a34a' }));
    } else if (node.type === 'shared') {
      // 圓柱資料磁碟 / 掃描器共享圖示（比照 Page 23）
      g.appendChild(svgCreate('path', {
        d: `M ${x - 20} ${y - 14} L ${x - 20} ${y + 12} A 20 8 0 0 0 ${x + 20} ${y + 12} L ${x + 20} ${y - 14} Z`,
        fill: '#fce7f3', stroke: '#9d174d', 'stroke-width': '1.6'
      }));
      g.appendChild(svgCreate('ellipse', { cx: x, cy: y - 14, rx: 20, ry: 7.5, fill: '#fbcfe8', stroke: '#9d174d', 'stroke-width': '1.6' }));
      g.appendChild(svgCreate('line', { x1: x - 10, y1: y + 2, x2: x + 10, y2: y + 2, stroke: '#be185d', 'stroke-width': '1.4' }));
    } else if (node.type === 'cloud') {
      g.appendChild(svgCreate('path', {
        d: `M ${x - 30} ${y + 14} C ${x - 48} ${y + 14}, ${x - 48} ${y - 10}, ${x - 28} ${y - 12} C ${x - 24} ${y - 28}, ${x + 4} ${y - 30}, ${x + 14} ${y - 16} C ${x + 38} ${y - 20}, ${x + 48} ${y + 2}, ${x + 32} ${y + 14} Z`,
        fill: '#e0f2fe', stroke: '#0284c7', 'stroke-width': '1.8'
      }));
      g.appendChild(svgCreate('text', { x, y: y + 2, 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '800', fill: '#0369a1', 'pointer-events': 'none' }, 'PSTN / WAN'));
    } else {
      // 網路設備機盒（Hub / Switch / Repeater / Bridge / Router / Gateway / Modem）
      const bw = w - 12, bh = 30;
      g.appendChild(svgCreate('rect', {
        x: x - bw / 2, y: y - bh / 2 - 4, width: bw, height: bh, rx: 6,
        fill: d.color, stroke: d.stroke, 'stroke-width': '1.8'
      }));
      // 連接埠燈點與圖徽
      if (node.type === 'hub' || node.type === 'switch') {
        for (let k = -3; k <= 3; k++) {
          g.appendChild(svgCreate('rect', { x: x + k * 9 - 2.5, y: y - 8, width: 5, height: 6, rx: 1, fill: d.stroke }));
        }
        g.appendChild(svgCreate('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': '9.5', 'font-weight': '800', fill: d.stroke, 'pointer-events': 'none' }, node.type === 'hub' ? 'HUB' : 'SWITCH'));
      } else if (node.type === 'router') {
        g.appendChild(svgCreate('text', { x, y: y, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '900', fill: d.stroke, 'pointer-events': 'none' }, '⇄ ROUTER'));
      } else if (node.type === 'gateway') {
        g.appendChild(svgCreate('text', { x, y: y, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '900', fill: d.stroke, 'pointer-events': 'none' }, 'GATEWAY'));
      } else if (node.type === 'bridge') {
        g.appendChild(svgCreate('text', { x, y: y, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '900', fill: d.stroke, 'pointer-events': 'none' }, '⫘ BRIDGE'));
      } else if (node.type === 'repeater') {
        g.appendChild(svgCreate('text', { x, y: y, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '900', fill: d.stroke, 'pointer-events': 'none' }, 'REPEATER'));
      } else if (node.type === 'modem') {
        g.appendChild(svgCreate('text', { x, y: y, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '900', fill: d.stroke, 'pointer-events': 'none' }, '∿ MODEM'));
      }
    }

    // 底部標籤
    const caption = node.caption || d.short;
    g.appendChild(svgCreate('text', {
      x, y: y + h / 2 + 12, 'text-anchor': 'middle', 'font-size': '12.5', 'font-weight': '700',
      fill: pal.ink, stroke: pal.labelHalo, 'stroke-width': '3.5', 'paint-order': 'stroke',
      class: 'diagram-serif', 'pointer-events': 'none'
    }, caption));
  }

  function computeTopoWirePoints(fn, tn) {
    // 若其中一端為匯流排主幹，自動做垂直/端點貼合（完美重現 Page 25 & Page 39！）
    const attachBus = (bus, other) => {
      const bw = DEVICES.bus.w;
      if (other.type === 'terminator') {
        const leftSide = other.x <= bus.x;
        return { bx: bus.x + (leftSide ? -bw / 2 : bw / 2), by: bus.y, ox: other.x + (leftSide ? 14 : -14), oy: other.y };
      }
      const clampedX = Math.max(bus.x - bw / 2 + 22, Math.min(bus.x + bw / 2 - 22, other.x));
      const od = DEVICES[other.type] || DEVICES.pc;
      const above = other.y < bus.y;
      return { bx: clampedX, by: bus.y + (above ? -11 : 11), ox: other.x, oy: other.y + (above ? od.h / 2 - 4 : -od.h / 2 + 4) };
    };

    if (fn.type === 'bus' && tn.type !== 'bus') {
      const p = attachBus(fn, tn);
      if (tn.type === 'terminator') return `M ${p.bx} ${p.by} L ${p.ox} ${p.oy}`;
      if (Math.abs(p.bx - p.ox) < 8) return `M ${p.bx} ${p.by} L ${p.ox} ${p.oy}`;
      return `M ${p.bx} ${p.by} L ${p.bx} ${p.oy} L ${p.ox} ${p.oy}`;
    }
    if (tn.type === 'bus' && fn.type !== 'bus') {
      const p = attachBus(tn, fn);
      if (fn.type === 'terminator') return `M ${p.ox} ${p.oy} L ${p.bx} ${p.by}`;
      if (Math.abs(p.bx - p.ox) < 8) return `M ${p.ox} ${p.oy} L ${p.bx} ${p.by}`;
      return `M ${p.ox} ${p.oy} L ${p.bx} ${p.oy} L ${p.bx} ${p.by}`;
    }
    return `M ${fn.x} ${fn.y} L ${tn.x} ${tn.y}`;
  }

  function findTopoNodeAt(svgX, svgY, canvas, excludeId = null) {
    for (let i = canvas.nodes.length - 1; i >= 0; i--) {
      const n = canvas.nodes[i];
      if (n.id === excludeId) continue;
      const d = DEVICES[n.type] || DEVICES.pc;
      if (Math.abs(svgX - n.x) <= d.w / 2 + 12 && Math.abs(svgY - n.y) <= d.h / 2 + 14) return n;
    }
    return null;
  }

  function renderTopoSvg(svg, pal, forcePaper = false) {
    const isSol = state.subMode === 'challenge' && state.showSolution && state.puzzle?.solution;
    const data = isSol ? state.puzzle.solution : activeTopo();
    const gr = state.subMode === 'challenge' ? state.gradeResult : null;

    svg.setAttribute('viewBox', `0 0 ${SVG_W} ${SVG_H}`);
    svg.innerHTML = '';

    const defs = svgCreate('defs');
    const busGrad = svgCreate('linearGradient', { id: 'net-bus-grad', x1: '0', y1: '0', x2: '0', y2: '1' });
    busGrad.appendChild(svgCreate('stop', { offset: '0%', 'stop-color': '#bae6fd' }));
    busGrad.appendChild(svgCreate('stop', { offset: '55%', 'stop-color': '#7dd3fc' }));
    busGrad.appendChild(svgCreate('stop', { offset: '100%', 'stop-color': '#38bdf8' }));
    defs.appendChild(busGrad);

    const gridPat = svgCreate('pattern', { id: 'net-grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' });
    gridPat.appendChild(svgCreate('circle', { cx: '1', cy: '1', r: '1', fill: pal.grid }));
    defs.appendChild(gridPat);
    svg.appendChild(defs);

    svg.appendChild(svgCreate('rect', { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: pal.bg }));
    if (!forcePaper) svg.appendChild(svgCreate('rect', { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: 'url(#net-grid)', opacity: '0.85' }));

    if (isSol && !forcePaper) {
      const bar = svgCreate('g', { 'pointer-events': 'none' });
      bar.appendChild(svgCreate('rect', { x: 18, y: 12, width: 255, height: 26, rx: 13, fill: pal.success }));
      bar.appendChild(svgCreate('text', { x: 145, y: 29, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#ffffff' }, '✓ 標準參考拓樸預覽（唯讀）'));
      svg.appendChild(bar);
    }

    if (data.nodes.length === 0 && !forcePaper) {
      svg.appendChild(svgCreate('text', {
        x: SVG_W / 2, y: SVG_H / 2 - 6, 'text-anchor': 'middle', 'font-size': '16', 'font-weight': '700',
        fill: '#94a3b8', 'pointer-events': 'none'
      }, '從上方元件匣拖曳網路設備到此畫布，再由設備圓點拉出網路線！'));
    }

    // 繪製網路線
    const edgesG = svgCreate('g');
    data.edges.forEach((edge, idx) => {
      const fn = data.nodes.find(n => n.id === edge.from);
      const tn = data.nodes.find(n => n.id === edge.to);
      if (!fn || !tn) return;
      const dPath = computeTopoWirePoints(fn, tn);
      const isPeerDash = (fn.type === 'shared' || fn.type === 'printer') && (tn.type === 'pc') || (tn.type === 'shared' || tn.type === 'printer') && (fn.type === 'pc');
      const isWrong = !isSol && gr?.wrongEdges?.has(edge.id);
      const isPassed = !isSol && gr?.passed;
      const isSel = !isSol && state.selected?.kind === 'edge' && state.selected.id === edge.id;
      const isHov = !isSol && hoveredEdgeId === edge.id;

      let stroke = pal.wire;
      if (isSol || isPassed) stroke = pal.success;
      else if (isWrong) stroke = pal.error;
      else if (isSel || isHov) stroke = pal.primary;

      const eg = svgCreate('g', { style: isSol ? '' : 'cursor: pointer;' });
      if (!isSol) eg.appendChild(svgCreate('path', { d: dPath, fill: 'none', stroke: 'transparent', 'stroke-width': '16' }));
      // 雙軌藍線質感（比照教材 Page 26–28 藍白雙線風格）
      eg.appendChild(svgCreate('path', {
        d: dPath, fill: 'none', stroke, 'stroke-width': (isSel || isHov || isWrong) ? '4.2' : '3.2',
        'stroke-dasharray': isPeerDash ? '6,4' : '', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      }));
      if (!isPeerDash && !isWrong) {
        eg.appendChild(svgCreate('path', {
          d: dPath, fill: 'none', stroke: '#e0f2fe', 'stroke-width': '1.2', 'pointer-events': 'none'
        }));
      }

      if (!isSol && !forcePaper && isSel) {
        const mx = (fn.x + tn.x) / 2;
        const my = (fn.y + tn.y) / 2;
        const delG = svgCreate('g', { style: 'cursor: pointer;' });
        delG.appendChild(svgCreate('circle', { cx: mx, cy: my, r: '18', fill: 'transparent' }));
        delG.appendChild(svgCreate('circle', { cx: mx, cy: my, r: '10', fill: pal.error, stroke: '#ffffff', 'stroke-width': '1.5' }));
        delG.appendChild(svgCreate('text', { x: mx, y: my + 4, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#ffffff', 'pointer-events': 'none' }, '×'));
        delG.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.selected = { kind: 'edge', id: edge.id };
          deleteSelectedNetItem();
        });
        eg.appendChild(delG);
      }

      if (!isSol) {
        eg.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || nodeDrag || wireDrag) return; hoveredEdgeId = edge.id; renderNetSvg(); });
        eg.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; if (hoveredEdgeId === edge.id) { hoveredEdgeId = null; renderNetSvg(); } });
        eg.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.stopPropagation();
          state.selected = { kind: 'edge', id: edge.id };
          renderAll();
        });
        eg.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          state.selected = { kind: 'edge', id: edge.id };
          deleteSelectedNetItem();
        });
      }
      edgesG.appendChild(eg);
    });
    svg.appendChild(edgesG);

    // 繪製設備節點
    const nodesG = svgCreate('g');
    data.nodes.forEach(node => {
      const d = DEVICES[node.type] || DEVICES.pc;
      const isSel = !isSol && state.selected?.kind === 'node' && state.selected.id === node.id;
      const isWirePending = !isSol && state.wirePendingFromId === node.id;
      const isHov = !isSol && hoveredNodeId === node.id;
      const isWrong = !isSol && gr?.wrongNodes?.has(node.id);
      const isPassed = !isSol && gr?.passed;

      let strokeColor = d.stroke, strokeW = '1.8';
      if (isSol || isPassed) { strokeColor = pal.success; strokeW = '2.2'; }
      else if (isWrong) { strokeColor = pal.error; strokeW = '2.8'; }
      else if (isSel || isWirePending) { strokeColor = pal.primary; strokeW = '2.6'; }

      const ng = svgCreate('g', { style: isSol ? '' : (state.wireToolActive ? 'cursor: crosshair;' : 'cursor: grab;') });
      drawDeviceArtwork(ng, node, pal, strokeColor, strokeW);

      // 選取時顯示快捷刪除「×」鈕（手機友善）
      if (!isSol && !forcePaper && isSel) {
        const dx = node.x + d.w / 2;
        const dy = node.y - d.h / 2;
        const delG = svgCreate('g', { style: 'cursor: pointer;' });
        delG.appendChild(svgCreate('circle', { cx: dx, cy: dy, r: '18', fill: 'transparent' }));
        delG.appendChild(svgCreate('circle', { cx: dx, cy: dy, r: '10.5', fill: pal.error, stroke: '#ffffff', 'stroke-width': '1.5' }));
        delG.appendChild(svgCreate('text', { x: dx, y: dy + 4, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#ffffff', 'pointer-events': 'none' }, '×'));
        delG.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.selected = { kind: 'node', id: node.id };
          deleteSelectedNetItem();
        });
        ng.appendChild(delG);
      }

      // 連線小圓點（懸停、選取、拉線工具啟動或拖線中顯示，含觸控放大感應區）
      if (!isSol && !forcePaper && (isHov || isSel || isWirePending || state.wireToolActive || Boolean(wireDrag))) {
        const portPts = node.type === 'bus'
          ? [{ x: node.x - d.w / 2, y: node.y }, { x: node.x + d.w / 2, y: node.y }, { x: node.x, y: node.y - 11 }, { x: node.x, y: node.y + 11 }]
          : [{ x: node.x, y: node.y - d.h / 2 }, { x: node.x, y: node.y + d.h / 2 }, { x: node.x - d.w / 2, y: node.y }, { x: node.x + d.w / 2, y: node.y }];
        portPts.forEach(pt => {
          const pg = svgCreate('g', { style: 'cursor: crosshair;' });
          pg.appendChild(svgCreate('circle', { cx: pt.x, cy: pt.y, r: '18', fill: 'transparent' }));
          pg.appendChild(svgCreate('circle', {
            cx: pt.x, cy: pt.y, r: wireDrag ? '6.5' : '5.5',
            fill: '#ffffff', stroke: pal.primary, 'stroke-width': '2'
          }));
          pg.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.stopPropagation();
            wireDrag = { fromId: node.id, pointerId: e.pointerId, startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y, moved: false };
            safeSetCapture(svg, e.pointerId);
            renderNetSvg();
          });
          ng.appendChild(pg);
        });
      }

      if (!isSol) {
        ng.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || nodeDrag || wireDrag) return; hoveredNodeId = node.id; renderNetSvg(); });
        ng.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; if (hoveredNodeId === node.id) { hoveredNodeId = null; if (!nodeDrag && !wireDrag) renderNetSvg(); } });
        ng.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.stopPropagation();
          if (state.wireToolActive) {
            if (state.wirePendingFromId && state.wirePendingFromId !== node.id) {
              const c = activeTopo();
              if (!c.edges.some(ed => (ed.from === state.wirePendingFromId && ed.to === node.id) || (ed.from === node.id && ed.to === state.wirePendingFromId))) {
                pushUndo();
                c.edges.push({ id: 'ne_' + c.nextEdgeId++, from: state.wirePendingFromId, to: node.id });
                if (state.subMode === 'challenge') state.gradeResult = null;
              }
              state.wirePendingFromId = null;
              renderAll();
              return;
            }
            wireDrag = { fromId: node.id, pointerId: e.pointerId, startX: node.x, startY: node.y, curX: node.x, curY: node.y, moved: false };
            safeSetCapture(svg, e.pointerId);
            renderNetSvg();
            return;
          }
          state.selected = { kind: 'node', id: node.id };
          const pt = clientToSvg(svg, e.clientX, e.clientY);
          nodeDrag = { nodeId: node.id, pointerId: e.pointerId, offsetX: pt.x - node.x, offsetY: pt.y - node.y, snapshot: { nodes: activeTopo().nodes.map(n => ({ ...n })), edges: activeTopo().edges.map(ed => ({ ...ed })), nextNodeId: activeTopo().nextNodeId, nextEdgeId: activeTopo().nextEdgeId }, moved: false };
          safeSetCapture(svg, e.pointerId);
          renderAll();
        });
        ng.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          state.selected = { kind: 'node', id: node.id };
          hoveredNodeId = null;
          deleteSelectedNetItem();
        });
      }
      nodesG.appendChild(ng);
    });
    svg.appendChild(nodesG);

    if (wireDrag && !forcePaper) {
      svg.appendChild(svgCreate('line', {
        x1: wireDrag.startX, y1: wireDrag.startY, x2: wireDrag.curX, y2: wireDrag.curY,
        stroke: pal.primary, 'stroke-width': '2.6', 'stroke-dasharray': '6,4', 'pointer-events': 'none'
      }));
    }
  }

  // =========================================================
  // 9. 網路參考模型 SVG 渲染（圖 1 單柱 OSI / 圖 2 TCP/IP / 雙模型對照 / 完整雙端 OSI）
  // =========================================================
  function getOsiLayout(hasRightCol) {
    const rowTop = 122;
    const rowH = 38;
    const colAW = hasRightCol ? 160 : 208;
    const colAX = hasRightCol ? 70 : 138;
    const gapW = hasRightCol ? 84 : 188;
    const colBX = colAX + colAW + gapW;
    const colBW = colAW;
    const rightX = colBX + colBW + 16;
    const rightW = 810 - rightX;
    return { rowTop, rowH, colAX, colAW, colBX, colBW, rightX, rightW, hasRightCol };
  }

  function getCompactModelLayout(cfg) {
    const variant = cfg.variant || 'osi_full';
    const hasRight = (cfg.deviceTargets && cfg.deviceTargets.length > 0) || (cfg.roleTargets && cfg.roleTargets.length > 0);
    const rowTop = 74;
    const unitH = 62;
    if (variant === 'osi_single') {
      const osiX = hasRight ? 116 : 290;
      const osiW = hasRight ? 270 : 300;
      const rightX = hasRight ? 426 : 0;
      const rightW = hasRight ? 350 : 0;
      return { variant, rowTop, unitH, osiX, osiW, hasRight, rightX, rightW };
    }
    if (variant === 'tcpip_single') {
      return { variant, rowTop, unitH, tcpX: 230, tcpW: 400 };
    }
    if (variant === 'osi_tcpip_compare') {
      return { variant, rowTop, unitH, osiX: 74, osiW: 246, tcpX: 404, tcpW: 410 };
    }
    return { variant: 'osi_full', ...getOsiLayout(hasRight) };
  }

  function getTcpipLayerRects(tcpX, tcpW, rowTop, unitH) {
    // 4(應用): 3 格, 3(傳輸): 1 格, 2(網路): 1 格, 1(連結): 2 格（總高 7 格與 OSI 完美對齊）
    return [
      { num: 4, x: tcpX, y: rowTop,               w: tcpW, h: unitH * 3 },
      { num: 3, x: tcpX, y: rowTop + unitH * 3,   w: tcpW, h: unitH },
      { num: 2, x: tcpX, y: rowTop + unitH * 4,   w: tcpW, h: unitH },
      { num: 1, x: tcpX, y: rowTop + unitH * 5,   w: tcpW, h: unitH * 2 }
    ];
  }

  function buildOsiSolutionData(cfg) {
    const layers = {};
    OSI_LAYERS.forEach(l => { layers[l.num] = l.num; });
    const devices = {};
    (cfg.deviceTargets || []).forEach(cid => {
      const card = OSI_DEVICE_CARDS.find(d => d.id === cid);
      if (card) { (devices[card.layer] = devices[card.layer] || []).push(cid); }
    });
    const roles = {};
    (cfg.roleTargets || []).forEach(rid => {
      const card = OSI_ROLE_CARDS.find(r => r.id === rid);
      if (card) { (roles[card.layer] = roles[card.layer] || []).push(rid); }
    });
    const envs = { net: 'env_net', osi: 'env_osi', real: 'env_real' };
    const peerLinks = (cfg.peerLinkLayers || []).map((l, i) => ({ id: `sol_p_${i}`, fromLayer: l, toLayer: l }));
    const tcpipLayers = { 4: 4, 3: 3, 2: 2, 1: 1 };
    const tcpipProtos = {};
    (cfg.tcpipProtocolTargets || []).forEach(pid => {
      const sp = TCPIP_PROTOCOLS.find(p => p.id === pid);
      if (sp) { (tcpipProtos[sp.layer] = tcpipProtos[sp.layer] || []).push(pid); }
    });
    return { layers, devices, roles, envs, peerLinks, tcpipLayers, tcpipProtos };
  }

  function hitTestOsiDrop(svgX, svgY, dragKind) {
    const cfg = getActiveModelConfig();
    const M = getCompactModelLayout(cfg);

    if (M.variant === 'osi_single' || M.variant === 'osi_tcpip_compare') {
      if (dragKind === 'osi_layer') {
        for (let idx = 0; idx < 7; idx++) {
          const layerNum = 7 - idx;
          const ry = M.rowTop + idx * M.unitH;
          if (svgY >= ry - 2 && svgY <= ry + M.unitH + 2 && svgX >= M.osiX - 10 && svgX <= M.osiX + M.osiW + 10) {
            return { kind: 'layer', layerNum };
          }
        }
        return null;
      }
      if ((dragKind === 'osi_device' || dragKind === 'osi_role') && M.hasRight) {
        for (let idx = 0; idx < 7; idx++) {
          const layerNum = 7 - idx;
          const ry = M.rowTop + idx * M.unitH;
          if (svgY >= ry - 2 && svgY <= ry + M.unitH + 2 && svgX >= M.rightX - 10 && svgX <= M.rightX + M.rightW + 12) {
            return { kind: dragKind === 'osi_device' ? 'device' : 'role', layerNum };
          }
        }
        return null;
      }
    }

    if (M.variant === 'tcpip_single' || M.variant === 'osi_tcpip_compare') {
      if (dragKind === 'tcpip_layer' || dragKind === 'tcpip_proto') {
        const rects = getTcpipLayerRects(M.tcpX, M.tcpW, M.rowTop, M.unitH);
        for (const r of rects) {
          if (svgX >= r.x - 10 && svgX <= r.x + r.w + 10 && svgY >= r.y - 2 && svgY <= r.y + r.h + 2) {
            return { kind: dragKind, layerNum: r.num };
          }
        }
        return null;
      }
    }

    if (M.variant !== 'osi_full') return null;
    const L = M;

    if (dragKind === 'osi_layer') {
      for (let idx = 0; idx < 7; idx++) {
        const layerNum = 7 - idx;
        const ry = L.rowTop + idx * L.rowH;
        if (svgY >= ry - 2 && svgY <= ry + L.rowH + 2 && ((svgX >= L.colAX - 6 && svgX <= L.colAX + L.colAW + 6) || (svgX >= L.colBX - 6 && svgX <= L.colBX + L.colBW + 6))) {
          return { kind: 'layer', layerNum };
        }
      }
      return null;
    }

    if (dragKind === 'osi_device' || dragKind === 'osi_role') {
      if (!L.hasRightCol) return null;
      for (let idx = 0; idx < 7; idx++) {
        const layerNum = 7 - idx;
        const ry = L.rowTop + idx * L.rowH;
        if (svgY >= ry - 2 && svgY <= ry + L.rowH + 2 && svgX >= L.rightX - 10 && svgX <= L.rightX + L.rightW + 12) {
          return { kind: dragKind === 'osi_device' ? 'device' : 'role', layerNum };
        }
      }
      return null;
    }

    if (dragKind === 'osi_env') {
      const slots = [
        { slot: 'net',  x: 290, y: 450, w: 300, h: 30 },
        { slot: 'osi',  x: 290, y: 486, w: 300, h: 30 },
        { slot: 'real', x: 290, y: 521, w: 300, h: 30 }
      ];
      for (const s of slots) {
        if (svgX >= s.x - 20 && svgX <= s.x + s.w + 20 && svgY >= s.y - 6 && svgY <= s.y + s.h + 6) {
          return { kind: 'env', slot: s.slot };
        }
      }
      return null;
    }
    return null;
  }

  function drawCompactOsiColumn(svg, pal, osi, cfg, M, isSol, gr, forcePaper) {
    // 頂部標題（完全比照圖 1）
    svg.appendChild(svgCreate('text', {
      x: M.osiX + M.osiW / 2, y: M.rowTop - 18, 'text-anchor': 'middle',
      'font-size': '21', 'font-weight': '700', fill: pal.ink, class: 'diagram-serif'
    }, 'OSI 參考模型'));

    OSI_LAYERS.forEach((layerSpec, idx) => {
      const slotNum = layerSpec.num;
      const ry = M.rowTop + idx * M.unitH;
      const isMissingSlot = (cfg.missingLayers || []).includes(slotNum);
      const placedNum = osi.layers[slotNum];
      const placedObj = placedNum ? OSI_LAYERS.find(x => x.num === placedNum) : null;
      const isSlotWrong = !isSol && gr?.wrongLayerSlots?.has(slotNum);
      const isHoverSlot = hoveredOsiTarget?.kind === 'layer' && hoveredOsiTarget.layerNum === slotNum;
      const isArmedTarget = !isSol && isMissingSlot && state.armedDockPayload?.kind === 'osi_layer';
      const isSelCell = !isSol && state.selected?.kind === 'osi_layer' && state.selected.slot === slotNum;

      // 左側編號（比照圖 1 放在柱外左側）
      svg.appendChild(svgCreate('text', {
        x: M.osiX - 20, y: ry + M.unitH / 2 + 7, 'text-anchor': 'middle',
        'font-size': '19', 'font-weight': '600', fill: pal.ink, class: 'diagram-serif'
      }, String(slotNum)));

      const g = svgCreate('g', { style: (!isSol && (isMissingSlot || isArmedTarget)) ? 'cursor: pointer;' : '' });
      const fill = placedObj ? placedObj.fill : ((isHoverSlot || isArmedTarget) ? '#dbeafe' : '#ffffff');
      const stroke = isSlotWrong ? pal.error : ((isHoverSlot || isSelCell || isArmedTarget) ? pal.primary : '#1e293b');
      g.appendChild(svgCreate('rect', {
        x: M.osiX, y: ry, width: M.osiW, height: M.unitH,
        fill, stroke, 'stroke-width': (isSlotWrong || isHoverSlot || isSelCell || isArmedTarget) ? '2.6' : '1.4',
        'stroke-dasharray': placedObj ? '' : '6,4'
      }));

      const label = placedObj ? placedObj.name : (forcePaper ? '' : (isArmedTarget ? '點此放入階層卡' : '拖曳或點擊放入'));
      g.appendChild(svgCreate('text', {
        x: M.osiX + M.osiW / 2, y: ry + M.unitH / 2 + 7, 'text-anchor': 'middle',
        'font-size': placedObj ? '20' : '13', 'font-weight': placedObj ? '600' : '500',
        fill: placedObj ? '#111111' : (isArmedTarget ? pal.primary : '#64748b'),
        class: placedObj ? 'diagram-serif' : '', 'pointer-events': 'none'
      }, label));

      if (!isSol && isMissingSlot) {
        g.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.stopPropagation();
          if (state.armedDockPayload?.kind === 'osi_layer') {
            if (placeOsiCardAtTarget(state.armedDockPayload, { kind: 'layer', layerNum: slotNum })) {
              state.armedDockPayload = null; state.selected = null; renderAll();
            }
            return;
          }
          if (placedObj) { state.selected = { kind: 'osi_layer', slot: slotNum }; renderAll(); }
        });
      }
      if (!isSol && isMissingSlot && placedObj) {
        g.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          state.selected = { kind: 'osi_layer', slot: slotNum };
          deleteSelectedNetItem();
        });
      }
      svg.appendChild(g);

      // 若單柱模式帶有右側設備／職責槽
      if (M.hasRight) {
        const isArmedR = !isSol && (state.armedDockPayload?.kind === 'osi_device' || state.armedDockPayload?.kind === 'osi_role');
        const isHoverR = (hoveredOsiTarget?.kind === 'device' || hoveredOsiTarget?.kind === 'role') && hoveredOsiTarget.layerNum === slotNum;
        const devIds = osi.devices[slotNum] || [];
        const roleIds = osi.roles[slotNum] || [];
        const hasAny = devIds.length > 0 || roleIds.length > 0;
        const rSlot = svgCreate('rect', {
          x: M.rightX, y: ry + 4, width: M.rightW, height: M.unitH - 8, rx: 6,
          fill: (isHoverR || isArmedR) ? '#dbeafe' : 'rgba(255,255,255,0.92)',
          stroke: (isHoverR || isArmedR) ? pal.primary : '#94a3b8',
          'stroke-width': (isHoverR || isArmedR) ? '2.2' : '1.3',
          'stroke-dasharray': hasAny ? '' : '5,3',
          style: isArmedR ? 'cursor: pointer;' : ''
        });
        if (!isSol) {
          rSlot.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0 || !isArmedR) return;
            e.stopPropagation();
            const hitKind = state.armedDockPayload.kind === 'osi_device' ? 'device' : 'role';
            if (placeOsiCardAtTarget(state.armedDockPayload, { kind: hitKind, layerNum: slotNum })) {
              state.armedDockPayload = null; renderAll();
            }
          });
        }
        svg.appendChild(rSlot);

        if (!hasAny && !forcePaper) {
          svg.appendChild(svgCreate('text', {
            x: M.rightX + M.rightW / 2, y: ry + M.unitH / 2 + 4, 'text-anchor': 'middle', 'font-size': '12',
            fill: isArmedR ? pal.primary : '#94a3b8', 'pointer-events': 'none'
          }, isArmedR ? `點此放入第 ${slotNum} 層` : `第 ${slotNum} 層對應設備區`));
        } else {
          const badges = [
            ...devIds.map(cid => ({ id: cid, kind: 'dev', text: OSI_DEVICE_CARDS.find(d => d.id === cid)?.label || cid, wrong: !isSol && gr?.wrongDeviceCards?.has(cid) })),
            ...roleIds.map(rid => ({ id: rid, kind: 'role', text: OSI_ROLE_CARDS.find(r => r.id === rid)?.label || rid, wrong: !isSol && gr?.wrongRoleCards?.has(rid) }))
          ];
          const cols = Math.min(2, Math.max(1, badges.length));
          const rows = Math.ceil(badges.length / cols);
          const chipW = Math.floor((M.rightW - 14) / cols) - 4;
          const chipH = rows > 1 ? 22 : 34;
          badges.forEach((b, bi) => {
            const row = Math.floor(bi / cols), col = bi % cols;
            const bx = M.rightX + 8 + col * (chipW + 5);
            const by = rows > 1 ? (ry + 8 + row * 24) : (ry + 14);
            const isSelB = !isSol && state.selected?.kind === (b.kind === 'dev' ? 'osi_dev' : 'osi_role') && state.selected.slot === slotNum && state.selected.id === b.id;
            const bg = svgCreate('g', { style: isSol ? '' : 'cursor: pointer;' });
            bg.appendChild(svgCreate('rect', {
              x: bx, y: by, width: chipW, height: chipH, rx: 5,
              fill: b.wrong ? '#fee2e2' : (b.kind === 'dev' ? '#e0f2fe' : '#fef3c7'),
              stroke: isSelB ? pal.primary : (b.wrong ? pal.error : (b.kind === 'dev' ? '#0284c7' : '#d97706')),
              'stroke-width': isSelB ? '2.2' : '1.4'
            }));
            bg.appendChild(svgCreate('text', {
              x: bx + chipW / 2, y: by + (rows > 1 ? 15 : 22), 'text-anchor': 'middle',
              'font-size': rows > 1 ? '10.5' : '12.5', 'font-weight': '700',
              fill: b.wrong ? pal.error : '#0f172a', 'pointer-events': 'none'
            }, b.text));
            if (!isSol) {
              bg.addEventListener('pointerdown', (e) => {
                if (!e.isPrimary || e.button !== 0) return;
                e.stopPropagation();
                if (isArmedR) {
                  const hitKind = state.armedDockPayload.kind === 'osi_device' ? 'device' : 'role';
                  if (placeOsiCardAtTarget(state.armedDockPayload, { kind: hitKind, layerNum: slotNum })) {
                    state.armedDockPayload = null; renderAll();
                  }
                  return;
                }
                state.selected = { kind: b.kind === 'dev' ? 'osi_dev' : 'osi_role', slot: slotNum, id: b.id };
                renderAll();
              });
              bg.addEventListener('contextmenu', (e) => {
                e.preventDefault(); e.stopPropagation();
                state.selected = { kind: b.kind === 'dev' ? 'osi_dev' : 'osi_role', slot: slotNum, id: b.id };
                deleteSelectedNetItem();
              });
            }
            svg.appendChild(bg);
          });
        }
      }
    });

    if (M.hasRight) {
      svg.appendChild(svgCreate('rect', { x: M.rightX, y: M.rowTop - 36, width: M.rightW, height: 28, rx: 6, fill: '#1e293b' }));
      svg.appendChild(svgCreate('text', { x: M.rightX + M.rightW / 2, y: M.rowTop - 17, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#ffffff' }, '對應網路設備 ／ 階層職責'));
    }
  }

  function drawTcpipColumn(svg, pal, osi, cfg, M, isSol, gr, forcePaper) {
    // 頂部標題（完全比照圖 2）
    svg.appendChild(svgCreate('text', {
      x: M.tcpX + M.tcpW / 2, y: M.rowTop - 18, 'text-anchor': 'middle',
      'font-size': '21', 'font-weight': '700', fill: pal.ink, class: 'diagram-serif'
    }, 'TCP/IP 參考模型'));

    const rects = getTcpipLayerRects(M.tcpX, M.tcpW, M.rowTop, M.unitH);
    const missLayers = cfg.tcpipMissingLayers || [];
    const askProtos = (cfg.tcpipProtocolTargets || []).length > 0;

    rects.forEach(r => {
      const spec = TCPIP_LAYERS.find(x => x.num === r.num);
      const isMissing = missLayers.includes(r.num);
      const placedNum = (osi.tcpipLayers || {})[r.num];
      const placedObj = placedNum ? TCPIP_LAYERS.find(x => x.num === placedNum) : null;
      const isLayerWrong = !isSol && gr?.wrongTcpipLayerSlots?.has(r.num);
      const isHoverLayer = hoveredOsiTarget?.kind === 'tcpip_layer' && hoveredOsiTarget.layerNum === r.num;
      const isHoverProto = hoveredOsiTarget?.kind === 'tcpip_proto' && hoveredOsiTarget.layerNum === r.num;
      const isArmedLayer = !isSol && isMissing && state.armedDockPayload?.kind === 'tcpip_layer';
      const isArmedProto = !isSol && askProtos && state.armedDockPayload?.kind === 'tcpip_proto';
      const isSelLayer = !isSol && state.selected?.kind === 'tcpip_layer' && state.selected.slot === r.num;

      // 右側層號（比照圖 2：4, 3, 2, 1 位於右側！）
      svg.appendChild(svgCreate('text', {
        x: r.x + r.w + 22, y: r.y + r.h / 2 + 7, 'text-anchor': 'middle',
        'font-size': '19', 'font-weight': '600', fill: pal.ink, class: 'diagram-serif'
      }, String(r.num)));

      // 層背景大框
      const boxG = svgCreate('g', { style: (!isSol && (isArmedLayer || isArmedProto)) ? 'cursor: pointer;' : '' });
      const bgFill = placedObj ? placedObj.fill : ((isHoverLayer || isHoverProto || isArmedLayer || isArmedProto) ? '#eff6ff' : '#f8fafc');
      const bgStroke = isLayerWrong ? pal.error : ((isHoverLayer || isHoverProto || isSelLayer || isArmedLayer || isArmedProto) ? pal.primary : '#1e293b');
      boxG.appendChild(svgCreate('rect', {
        x: r.x, y: r.y, width: r.w, height: r.h,
        fill: bgFill, stroke: bgStroke,
        'stroke-width': (isLayerWrong || isHoverLayer || isHoverProto || isSelLayer || isArmedLayer || isArmedProto) ? '2.6' : '1.4'
      }));
      if (!isSol) {
        boxG.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.stopPropagation();
          if (state.armedDockPayload?.kind === 'tcpip_layer' && isMissing) {
            if (placeOsiCardAtTarget(state.armedDockPayload, { kind: 'tcpip_layer', layerNum: r.num })) {
              state.armedDockPayload = null; state.selected = null; renderAll();
            }
            return;
          }
          if (state.armedDockPayload?.kind === 'tcpip_proto' && askProtos) {
            if (placeOsiCardAtTarget(state.armedDockPayload, { kind: 'tcpip_proto', layerNum: r.num })) {
              state.armedDockPayload = null; state.selected = null; renderAll();
            }
            return;
          }
          if (isMissing && placedObj) {
            state.selected = { kind: 'tcpip_layer', slot: r.num };
            renderAll();
          }
        });
        if (isMissing && placedObj) {
          boxG.addEventListener('contextmenu', (e) => {
            e.preventDefault(); e.stopPropagation();
            state.selected = { kind: 'tcpip_layer', slot: r.num };
            deleteSelectedNetItem();
          });
        }
      }
      svg.appendChild(boxG);

      // 層名稱顯示（或待填虛線框）
      const labelPos = r.num === 4
        ? { x: r.x + 18, y: r.y + 14, w: 152, h: 36, ty: r.y + 40 }
        : (r.num === 1
          ? { x: r.x + 18, y: r.y + r.h / 2 - 18, w: 168, h: 36, ty: r.y + r.h / 2 + 8 }
          : { x: r.x + 14, y: r.y + 12, w: 132, h: 38, ty: r.y + 39 });

      if (placedObj) {
        svg.appendChild(svgCreate('text', {
          x: labelPos.x + 6, y: labelPos.ty, 'text-anchor': 'start',
          'font-size': '21', 'font-weight': '600', fill: isLayerWrong ? pal.error : '#111111',
          class: 'diagram-serif', 'pointer-events': 'none'
        }, placedObj.name));
      } else if (!forcePaper) {
        svg.appendChild(svgCreate('rect', {
          x: labelPos.x, y: labelPos.y, width: labelPos.w, height: labelPos.h, rx: 6,
          fill: isArmedLayer ? '#dbeafe' : 'rgba(255,255,255,0.85)',
          stroke: isLayerWrong ? pal.error : (isArmedLayer ? pal.primary : '#94a3b8'),
          'stroke-width': isArmedLayer ? '2' : '1.4', 'stroke-dasharray': '5,3', 'pointer-events': 'none'
        }));
        svg.appendChild(svgCreate('text', {
          x: labelPos.x + labelPos.w / 2, y: labelPos.y + labelPos.h / 2 + 5, 'text-anchor': 'middle',
          'font-size': '12', 'font-weight': '700', fill: isArmedLayer ? pal.primary : '#64748b', 'pointer-events': 'none'
        }, isArmedLayer ? `點此放入第 ${r.num} 層` : `第 ${r.num} 層名稱`));
      }

      // 協定方塊區（完全比照圖 2：層 4 底部 2 排×4 格；層 3 右側 2 格；層 2 右側 1 格；層 1 若誤放也顯示）
      const placedPids = (osi.tcpipProtos || {})[r.num] || [];
      if (askProtos) {
        if (placedPids.length === 0 && !forcePaper && (r.num === 4 || r.num === 3 || r.num === 2)) {
          const phRect = r.num === 4
            ? { x: r.x + 16, y: r.y + 72, w: r.w - 32, h: 98, txt: isArmedProto ? '點此放入協定方塊' : '此區放置應用層協定方塊' }
            : { x: r.x + 164, y: r.y + 11, w: r.w - 178, h: 40, txt: isArmedProto ? '點此放入協定' : '放置協定方塊' };
          svg.appendChild(svgCreate('rect', {
            x: phRect.x, y: phRect.y, width: phRect.w, height: phRect.h, rx: 5,
            fill: isArmedProto ? 'rgba(219,234,254,0.8)' : 'rgba(255,255,255,0.52)',
            stroke: isArmedProto ? pal.primary : '#94a3b8', 'stroke-width': isArmedProto ? '1.8' : '1.2',
            'stroke-dasharray': '4,3', 'pointer-events': 'none'
          }));
          svg.appendChild(svgCreate('text', {
            x: phRect.x + phRect.w / 2, y: phRect.y + phRect.h / 2 + 4, 'text-anchor': 'middle',
            'font-size': '11.5', 'font-weight': '600', fill: isArmedProto ? pal.primary : '#64748b', 'pointer-events': 'none'
          }, phRect.txt));
        } else if (placedPids.length > 0) {
          const isL4 = r.num === 4;
          const cols = isL4 ? 4 : Math.max(2, placedPids.length);
          const areaX = isL4 ? (r.x + 14) : (r.x + 162);
          const areaW = isL4 ? (r.w - 28) : (r.w - 174);
          const gap = 8;
          const cardW = Math.floor((areaW - gap * (cols - 1)) / cols);
          const cardH = isL4 ? 40 : 38;
          const startY = isL4 ? (r.y + 74) : (r.y + Math.floor((r.h - cardH) / 2));

          placedPids.forEach((pid, pi) => {
            const pSpec = TCPIP_PROTOCOLS.find(x => x.id === pid);
            const labelTxt = pSpec ? pSpec.label : pid;
            const isWrongP = !isSol && gr?.wrongTcpipProtos?.has(pid);
            const isSelP = !isSol && state.selected?.kind === 'tcpip_proto' && state.selected.slot === r.num && state.selected.id === pid;
            const row = isL4 ? Math.floor(pi / 4) : 0;
            const col = isL4 ? (pi % 4) : pi;
            // 若層 2 僅 1 個協定（IP），靠右對齊比照圖 2！
            const bx = (!isL4 && placedPids.length === 1)
              ? (r.x + r.w - 14 - cardW)
              : (areaX + col * (cardW + gap));
            const by = startY + row * (cardH + 10);

            const pg = svgCreate('g', { style: isSol ? '' : 'cursor: pointer;' });
            pg.appendChild(svgCreate('rect', {
              x: bx, y: by, width: cardW, height: cardH, rx: 2,
              fill: isWrongP ? '#fee2e2' : (placedObj ? placedObj.fill : '#ffffff'),
              stroke: isSelP ? pal.primary : (isWrongP ? pal.error : '#1e293b'),
              'stroke-width': (isSelP || isWrongP) ? '2.4' : '1.4'
            }));
            pg.appendChild(svgCreate('text', {
              x: bx + cardW / 2, y: by + cardH / 2 + 6, 'text-anchor': 'middle',
              'font-size': cardW < 64 ? '12' : '15', 'font-weight': '600',
              fill: isWrongP ? pal.error : '#111111', class: 'diagram-serif', 'pointer-events': 'none'
            }, labelTxt));
            if (!isSol) {
              pg.addEventListener('pointerdown', (e) => {
                if (!e.isPrimary || e.button !== 0) return;
                e.stopPropagation();
                if (state.armedDockPayload?.kind === 'tcpip_proto') {
                  if (placeOsiCardAtTarget(state.armedDockPayload, { kind: 'tcpip_proto', layerNum: r.num })) {
                    state.armedDockPayload = null; state.selected = null; renderAll();
                  }
                  return;
                }
                state.selected = { kind: 'tcpip_proto', slot: r.num, id: pid };
                renderAll();
              });
              pg.addEventListener('contextmenu', (e) => {
                e.preventDefault(); e.stopPropagation();
                state.selected = { kind: 'tcpip_proto', slot: r.num, id: pid };
                deleteSelectedNetItem();
              });
            }
            svg.appendChild(pg);
          });
        }
      }
    });
  }

  function renderOsiSvg(svg, pal, forcePaper = false) {
    const isChallenge = state.subMode === 'challenge';
    const cfg = getActiveModelConfig();
    const isSol = isChallenge && state.showSolution;
    const osi = isSol ? buildOsiSolutionData(cfg) : activeOsi();
    const gr = isChallenge ? state.gradeResult : null;
    const M = getCompactModelLayout(cfg);

    svg.setAttribute('viewBox', `0 0 ${SVG_W} ${SVG_H}`);
    svg.innerHTML = '';

    // ===== 精簡模式（圖 1 單柱 OSI / 圖 2 單柱 TCP/IP / 圖 1+圖 2 並排對照） =====
    if (M.variant !== 'osi_full') {
      svg.appendChild(svgCreate('rect', { x: 10, y: 10, width: SVG_W - 20, height: SVG_H - 20, rx: 12, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': '1.2' }));

      if (isSol && !forcePaper) {
        const bar = svgCreate('g', { 'pointer-events': 'none' });
        bar.appendChild(svgCreate('rect', { x: 24, y: 18, width: 220, height: 24, rx: 12, fill: pal.success }));
        bar.appendChild(svgCreate('text', { x: 134, y: 34, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: '#ffffff' }, '✓ 標準解答對照（唯讀）'));
        svg.appendChild(bar);
      }

      if (M.variant === 'osi_single') {
        drawCompactOsiColumn(svg, pal, osi, cfg, M, isSol, gr, forcePaper);
      } else if (M.variant === 'tcpip_single') {
        drawTcpipColumn(svg, pal, osi, cfg, M, isSol, gr, forcePaper);
      } else if (M.variant === 'osi_tcpip_compare') {
        // 中間水平對齊虛線（標示 OSI 7-5 ↔ TCP/IP 4、OSI 4 ↔ TCP/IP 3、OSI 3 ↔ TCP/IP 2、OSI 2-1 ↔ TCP/IP 1）
        [0, 3, 4, 5, 7].forEach(rowIdx => {
          const ly = M.rowTop + rowIdx * M.unitH;
          svg.appendChild(svgCreate('line', {
            x1: M.osiX + M.osiW + 4, y1: ly, x2: M.tcpX - 4, y2: ly,
            stroke: '#94a3b8', 'stroke-width': '1.4', 'stroke-dasharray': '5,4'
          }));
        });
        drawCompactOsiColumn(svg, pal, osi, cfg, M, isSol, gr, forcePaper);
        drawTcpipColumn(svg, pal, osi, cfg, M, isSol, gr, forcePaper);
      }
      return;
    }

    // ===== 完整教材 Page 6 雙端 OSI + 三大環境 + 對等連線大圖 =====
    const hasRight = M.hasRightCol;
    const L = M;

    const defs = svgCreate('defs');
    const addDualMk = (id, fill, dir) => {
      const mk = svgCreate('marker', { id, markerWidth: '9', markerHeight: '7', refX: dir === 'end' ? '7.5' : '1.5', refY: '3.5', orient: 'auto' });
      mk.appendChild(svgCreate('polygon', { points: dir === 'end' ? '0 0.7, 8.5 3.5, 0 6.3' : '8.5 0.7, 0 3.5, 8.5 6.3', fill }));
      defs.appendChild(mk);
    };
    addDualMk('osi-arr-end', '#2563eb', 'end');
    addDualMk('osi-arr-start', '#2563eb', 'start');
    addDualMk('osi-arr-ok-end', '#15803d', 'end');
    addDualMk('osi-arr-ok-start', '#15803d', 'start');
    addDualMk('osi-arr-err-end', '#dc2626', 'end');
    addDualMk('osi-arr-err-start', '#dc2626', 'start');
    svg.appendChild(defs);

    // 1. 最外框：真實系統環境 (Real Systems Environment，教材 Page 6 淺藍底)
    svg.appendChild(svgCreate('rect', { x: 16, y: 8, width: SVG_W - 32, height: SVG_H - 16, rx: 10, fill: '#dbeafe', stroke: '#64748b', 'stroke-width': '1.5' }));

    // 2. 中層框：OSI 環境 (OSI Environment，教材 Page 6 粉白框)
    svg.appendChild(svgCreate('rect', { x: 40, y: 112, width: SVG_W - 80, height: 406, rx: 8, fill: '#fdf2f8', stroke: '#f43f5e', 'stroke-width': '1.5' }));

    // 3. 內層框：網路環境 (Network Environment，包住 L1–L3 與資料網路，教材淡綠底)
    const netTopY = L.rowTop + 4 * L.rowH - 4; // L3 上緣
    svg.appendChild(svgCreate('rect', { x: 60, y: netTopY, width: SVG_W - 120, height: 478 - netTopY, rx: 7, fill: '#dcfce7', stroke: '#22c55e', 'stroke-width': '1.5' }));

    if (isSol && !forcePaper) {
      const bar = svgCreate('g', { 'pointer-events': 'none' });
      bar.appendChild(svgCreate('rect', { x: 28, y: 16, width: 235, height: 24, rx: 12, fill: pal.success }));
      bar.appendChild(svgCreate('text', { x: 145, y: 32, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: '#ffffff' }, '✓ OSI 標準解答對照（唯讀）'));
      svg.appendChild(bar);
    }

    // 電腦 A / 電腦 B 頂部標題與「應用程式」橢圓（比照 Page 6）
    const drawHostHead = (cx, title) => {
      svg.appendChild(svgCreate('rect', { x: cx - 54, y: 18, width: 108, height: 26, rx: 4, fill: '#e0e7ff', stroke: '#6366f1', 'stroke-width': '1.3' }));
      svg.appendChild(svgCreate('text', { x: cx, y: 36, 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '700', fill: '#1e1b4b', class: 'diagram-serif' }, title));
      svg.appendChild(svgCreate('rect', { x: cx - (L.colAW / 2), y: 52, width: L.colAW, height: 60, fill: '#bbf7d0', stroke: '#15803d', 'stroke-width': '1.2' }));
      svg.appendChild(svgCreate('ellipse', { cx, cy: 76, rx: 52, ry: 16, fill: '#f1f5f9', stroke: '#475569', 'stroke-width': '1.2' }));
      svg.appendChild(svgCreate('text', { x: cx, y: 81, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#111111', class: 'diagram-serif' }, '應用程式'));
      svg.appendChild(svgCreate('line', { x1: cx, y1: 93, x2: cx, y2: 112, stroke: '#9a3412', 'stroke-width': '3' }));
    };
    const hostACx = L.colAX + L.colAW / 2;
    const hostBCx = L.colBX + L.colBW / 2;
    drawHostHead(hostACx, '電腦 A');
    drawHostHead(hostBCx, '電腦 B');
    // 應用程式間雙向藍色箭頭
    svg.appendChild(svgCreate('line', {
      x1: L.colAX + L.colAW + 10, y1: 76, x2: L.colBX - 10, y2: 76,
      stroke: '#2563eb', 'stroke-width': '2', 'marker-start': 'url(#osi-arr-start)', 'marker-end': 'url(#osi-arr-end)'
    }));

    // 底部「資料網路 (data network)」條（比照 Page 6）
    const dnLeft = L.colAX;
    const dnW = (L.colBX + L.colBW) - L.colAX;
    svg.appendChild(svgCreate('line', { x1: hostACx, y1: L.rowTop + 7 * L.rowH + 3, x2: hostACx, y2: 416, stroke: '#9a3412', 'stroke-width': '4' }));
    svg.appendChild(svgCreate('line', { x1: hostBCx, y1: L.rowTop + 7 * L.rowH + 3, x2: hostBCx, y2: 416, stroke: '#9a3412', 'stroke-width': '4' }));
    svg.appendChild(svgCreate('rect', { x: dnLeft, y: 416, width: dnW, height: 26, rx: 4, fill: '#fef9c3', stroke: '#a16207', 'stroke-width': '1.3' }));
    svg.appendChild(svgCreate('text', { x: dnLeft + dnW / 2, y: 434, 'text-anchor': 'middle', 'font-size': '13.5', 'font-weight': '700', fill: '#111111', class: 'diagram-serif' }, '資料網路 (data network)'));

    // 右側設備／職責欄位表頭
    if (hasRight) {
      svg.appendChild(svgCreate('rect', { x: L.rightX, y: 80, width: L.rightW, height: 26, rx: 6, fill: '#1e293b' }));
      svg.appendChild(svgCreate('text', { x: L.rightX + L.rightW / 2, y: 97, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#ffffff' }, '對應網路設備 ／ 階層職責'));
    }

    // 繪製 7 層插槽（電腦 A、中間對等線區、電腦 B、右側設備／職責槽）
    const askPeers = cfg.peerLinkLayers && cfg.peerLinkLayers.length > 0;
    OSI_LAYERS.forEach((layerSpec, idx) => {
      const slotNum = layerSpec.num; // 7 → 1
      const ry = L.rowTop + idx * L.rowH;
      const isMissingSlot = cfg.missingLayers.includes(slotNum);
      const placedNum = osi.layers[slotNum];
      const placedObj = placedNum ? OSI_LAYERS.find(x => x.num === placedNum) : null;
      const isSlotWrong = !isSol && gr?.wrongLayerSlots?.has(slotNum);
      const isHoverSlot = hoveredOsiTarget?.kind === 'layer' && hoveredOsiTarget.layerNum === slotNum;

      const drawStackCell = (x, w, isLeft) => {
        const isArmedTarget = !isSol && isMissingSlot && state.armedDockPayload?.kind === 'osi_layer';
        const isSelCell = !isSol && state.selected?.kind === 'osi_layer' && state.selected.slot === slotNum;
        const g = svgCreate('g', { style: (!isSol && (isMissingSlot || isArmedTarget)) ? 'cursor: pointer;' : '' });
        const fill = placedObj ? placedObj.fill : ((isHoverSlot || isArmedTarget) ? '#dbeafe' : '#ffffff');
        const stroke = isSlotWrong ? pal.error : ((isHoverSlot || isSelCell || isArmedTarget) ? pal.primary : (placedObj ? placedObj.stroke : '#94a3b8'));
        g.appendChild(svgCreate('rect', {
          x, y: ry + 2, width: w, height: L.rowH - 4, rx: 3,
          fill, stroke, 'stroke-width': (isSlotWrong || isHoverSlot || isSelCell || isArmedTarget) ? '2.4' : '1.3',
          'stroke-dasharray': placedObj ? '' : '5,3'
        }));
        // 層號（左側在左，右側在右，完全比照 Page 6！）
        g.appendChild(svgCreate('text', {
          x: isLeft ? x + 14 : x + w - 14, y: ry + 24, 'text-anchor': 'middle',
          'font-size': '13', 'font-weight': '800', fill: '#334155', 'pointer-events': 'none'
        }, String(slotNum)));
        // 階層名稱
        const label = placedObj ? placedObj.name : (forcePaper ? '' : (isArmedTarget ? '點此放入卡片' : '拖曳或點擊放入'));
        g.appendChild(svgCreate('text', {
          x: x + w / 2 + (isLeft ? 6 : -6), y: ry + 24, 'text-anchor': 'middle',
          'font-size': placedObj ? '14.5' : '11', 'font-weight': placedObj ? '700' : '500',
          fill: placedObj ? '#111111' : (isArmedTarget ? pal.primary : '#64748b'), class: placedObj ? 'diagram-serif' : '',
          'pointer-events': 'none'
        }, label));

        if (!isSol && isMissingSlot) {
          g.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.stopPropagation();
            if (state.armedDockPayload?.kind === 'osi_layer') {
              if (placeOsiCardAtTarget(state.armedDockPayload, { kind: 'layer', layerNum: slotNum })) {
                state.armedDockPayload = null;
                state.selected = null;
                renderAll();
              }
              return;
            }
            if (placedObj) {
              state.selected = { kind: 'osi_layer', slot: slotNum };
              renderAll();
            }
          });
        }
        if (!isSol && isMissingSlot && placedObj) {
          g.addEventListener('contextmenu', (e) => {
            e.preventDefault(); e.stopPropagation();
            state.selected = { kind: 'osi_layer', slot: slotNum };
            deleteSelectedNetItem();
          });
        }
        svg.appendChild(g);
      };

      drawStackCell(L.colAX, L.colAW, true);
      drawStackCell(L.colBX, L.colBW, false);

      // 若題目不考對等連線，直接畫上教材藍色參考虛線箭頭；若要考對等連線，則畫出可拉線／點擊的左右連接埠！
      const midY = ry + L.rowH / 2;
      if (!askPeers) {
        svg.appendChild(svgCreate('line', {
          x1: L.colAX + L.colAW + 8, y1: midY, x2: L.colBX - 8, y2: midY,
          stroke: '#93c5fd', 'stroke-width': '1.6', 'marker-start': 'url(#osi-arr-start)', 'marker-end': 'url(#osi-arr-end)'
        }));
      } else if (!isSol && !forcePaper) {
        const isTargetPeer = cfg.peerLinkLayers.includes(slotNum);
        const makeOsiPort = (side, cx) => {
          const isPending = state.osiWirePending && state.osiWirePending.side === side && state.osiWirePending.layer === slotNum;
          const pg = svgCreate('g', { style: 'cursor: crosshair;' });
          pg.appendChild(svgCreate('circle', { cx, cy: midY, r: '18', fill: 'transparent' }));
          pg.appendChild(svgCreate('circle', {
            cx, cy: midY, r: isPending ? '7.5' : '6',
            fill: isPending ? pal.primary : (isTargetPeer ? '#dbeafe' : '#ffffff'),
            stroke: pal.primary, 'stroke-width': '2'
          }));
          pg.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.stopPropagation();
            if (state.osiWirePending && state.osiWirePending.side !== side) {
              const fromLayer = state.osiWirePending.side === 'A' ? state.osiWirePending.layer : slotNum;
              const toLayer = state.osiWirePending.side === 'A' ? slotNum : state.osiWirePending.layer;
              const o = activeOsi();
              if (!o.peerLinks.some(lk => lk.fromLayer === fromLayer && lk.toLayer === toLayer)) {
                pushUndo();
                o.peerLinks.push({ id: 'pl_' + o.nextLinkId++, fromLayer, toLayer });
                if (isChallenge) state.gradeResult = null;
              }
              state.osiWirePending = null;
              renderAll();
              return;
            }
            osiWireDrag = { side, fromLayer: slotNum, pointerId: e.pointerId, startX: cx, startY: midY, curX: cx, curY: midY, moved: false };
            safeSetCapture(svg, e.pointerId);
            renderNetSvg();
          });
          svg.appendChild(pg);
        };
        makeOsiPort('A', L.colAX + L.colAW + 3);
        makeOsiPort('B', L.colBX - 3);
      }

      // 右側設備與職責拖放槽
      if (hasRight) {
        const isArmedR = !isSol && (state.armedDockPayload?.kind === 'osi_device' || state.armedDockPayload?.kind === 'osi_role');
        const isHoverR = (hoveredOsiTarget?.kind === 'device' || hoveredOsiTarget?.kind === 'role') && hoveredOsiTarget.layerNum === slotNum;
        const devIds = osi.devices[slotNum] || [];
        const roleIds = osi.roles[slotNum] || [];
        const hasAny = devIds.length > 0 || roleIds.length > 0;

        const rSlot = svgCreate('rect', {
          x: L.rightX, y: ry + 2, width: L.rightW, height: L.rowH - 4, rx: 5,
          fill: (isHoverR || isArmedR) ? '#dbeafe' : 'rgba(255,255,255,0.85)',
          stroke: (isHoverR || isArmedR) ? pal.primary : '#94a3b8', 'stroke-width': (isHoverR || isArmedR) ? '2.2' : '1.2',
          'stroke-dasharray': hasAny ? '' : '4,3',
          style: isArmedR ? 'cursor: pointer;' : ''
        });
        if (!isSol) {
          rSlot.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0 || !isArmedR) return;
            e.stopPropagation();
            const hitKind = state.armedDockPayload.kind === 'osi_device' ? 'device' : 'role';
            if (placeOsiCardAtTarget(state.armedDockPayload, { kind: hitKind, layerNum: slotNum })) {
              state.armedDockPayload = null;
              renderAll();
            }
          });
        }
        svg.appendChild(rSlot);

        if (!hasAny && !forcePaper) {
          svg.appendChild(svgCreate('text', {
            x: L.rightX + L.rightW / 2, y: ry + 23, 'text-anchor': 'middle', 'font-size': '10.5',
            fill: isArmedR ? pal.primary : '#94a3b8', 'pointer-events': 'none'
          }, isArmedR ? `點此放入 L${slotNum}` : `L${slotNum} 對應區`));
        } else {
          const badges = [
            ...devIds.map(cid => ({ id: cid, kind: 'dev', text: OSI_DEVICE_CARDS.find(d => d.id === cid)?.short || cid, fullText: OSI_DEVICE_CARDS.find(d => d.id === cid)?.label || cid, wrong: !isSol && gr?.wrongDeviceCards?.has(cid) })),
            ...roleIds.map(rid => ({ id: rid, kind: 'role', text: OSI_ROLE_CARDS.find(r => r.id === rid)?.label || rid, fullText: OSI_ROLE_CARDS.find(r => r.id === rid)?.label || rid, wrong: !isSol && gr?.wrongRoleCards?.has(rid) }))
          ];
          const twoRows = badges.length > 2;
          const cols = twoRows ? Math.ceil(badges.length / 2) : badges.length;
          const chipW = Math.floor((L.rightW - 10) / Math.max(1, cols)) - 3;
          const chipH = twoRows ? 15 : (L.rowH - 12);
          badges.forEach((b, bi) => {
            const row = twoRows ? Math.floor(bi / cols) : 0;
            const col = twoRows ? (bi % cols) : bi;
            const bx = L.rightX + 5 + col * (chipW + 3);
            const by = twoRows ? (ry + 3 + row * 16) : (ry + 6);
            const isSelB = !isSol && state.selected?.kind === (b.kind === 'dev' ? 'osi_dev' : 'osi_role') && state.selected.slot === slotNum && state.selected.id === b.id;
            const maxChars = Math.max(4, Math.floor(chipW / (twoRows ? 9.5 : 11)));
            const dispText = b.text.length > maxChars ? b.text.slice(0, maxChars - 1) + '…' : b.text;

            const bg = svgCreate('g', { style: isSol ? '' : 'cursor: pointer;' });
            bg.appendChild(svgCreate('title', {}, b.fullText));
            bg.appendChild(svgCreate('rect', {
              x: bx, y: by, width: chipW, height: chipH, rx: 4,
              fill: b.wrong ? '#fee2e2' : (b.kind === 'dev' ? '#e0f2fe' : '#fef3c7'),
              stroke: isSelB ? pal.primary : (b.wrong ? pal.error : (b.kind === 'dev' ? '#0284c7' : '#d97706')),
              'stroke-width': isSelB ? '2.2' : '1.4'
            }));
            bg.appendChild(svgCreate('text', {
              x: bx + chipW / 2, y: by + (twoRows ? 11.5 : 17), 'text-anchor': 'middle',
              'font-size': twoRows ? '9' : (badges.length >= 2 ? '10' : '11.5'), 'font-weight': '700',
              fill: b.wrong ? pal.error : '#0f172a', 'pointer-events': 'none'
            }, dispText));
            if (!isSol) {
              bg.addEventListener('pointerdown', (e) => {
                if (!e.isPrimary || e.button !== 0) return;
                e.stopPropagation();
                if (isArmedR) {
                  const hitKind = state.armedDockPayload.kind === 'osi_device' ? 'device' : 'role';
                  if (placeOsiCardAtTarget(state.armedDockPayload, { kind: hitKind, layerNum: slotNum })) {
                    state.armedDockPayload = null;
                    renderAll();
                  }
                  return;
                }
                state.selected = { kind: b.kind === 'dev' ? 'osi_dev' : 'osi_role', slot: slotNum, id: b.id };
                renderAll();
              });
              bg.addEventListener('contextmenu', (e) => {
                e.preventDefault(); e.stopPropagation();
                state.selected = { kind: b.kind === 'dev' ? 'osi_dev' : 'osi_role', slot: slotNum, id: b.id };
                deleteSelectedNetItem();
              });
            }
            svg.appendChild(bg);
          });
        }
      }
    });

    // 繪製使用者拉出的「電腦 A ↔ 電腦 B 對等通訊線」
    if (askPeers) {
      osi.peerLinks.forEach(lk => {
        const y1 = L.rowTop + (7 - lk.fromLayer) * L.rowH + L.rowH / 2;
        const y2 = L.rowTop + (7 - lk.toLayer) * L.rowH + L.rowH / 2;
        const isWrong = !isSol && gr?.wrongPeerIds?.has(lk.id);
        const isSelLk = !isSol && state.selected?.kind === 'osi_peer' && state.selected.id === lk.id;
        const isOk = isSol || (!isWrong && gr?.passed);
        const stroke = isWrong ? pal.error : (isOk ? pal.success : (isSelLk ? '#1d4ed8' : '#2563eb'));
        const mkS = isWrong ? 'url(#osi-arr-err-start)' : (isOk ? 'url(#osi-arr-ok-start)' : 'url(#osi-arr-start)');
        const mkE = isWrong ? 'url(#osi-arr-err-end)' : (isOk ? 'url(#osi-arr-ok-end)' : 'url(#osi-arr-end)');
        const lg = svgCreate('g', { style: isSol ? '' : 'cursor: pointer;' });
        if (!isSol) lg.appendChild(svgCreate('line', { x1: L.colAX + L.colAW + 8, y1, x2: L.colBX - 8, y2, stroke: 'transparent', 'stroke-width': '22' }));
        lg.appendChild(svgCreate('line', {
          x1: L.colAX + L.colAW + 10, y1, x2: L.colBX - 10, y2,
          stroke, 'stroke-width': isSelLk ? '3.4' : '2.4', 'marker-start': mkS, 'marker-end': mkE
        }));
        if (!isSol) {
          lg.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.stopPropagation();
            state.selected = { kind: 'osi_peer', id: lk.id };
            renderAll();
          });
          lg.addEventListener('contextmenu', (e) => {
            e.preventDefault(); e.stopPropagation();
            state.selected = { kind: 'osi_peer', id: lk.id };
            deleteSelectedNetItem();
          });
        }
        svg.appendChild(lg);
      });

      if (osiWireDrag && !forcePaper) {
        svg.appendChild(svgCreate('line', {
          x1: osiWireDrag.startX, y1: osiWireDrag.startY, x2: osiWireDrag.curX, y2: osiWireDrag.curY,
          stroke: pal.primary, 'stroke-width': '2.4', 'stroke-dasharray': '5,4', 'pointer-events': 'none'
        }));
      }
    }

    // 三大環境框底部標籤（若 askEnvs 為 true 則為拖放／點擊槽！）
    const envDefs = [
      { slot: 'net',  y: 452, text: '網路環境 (network environment)' },
      { slot: 'osi',  y: 488, text: 'OSI 環境 (OSI environment)' },
      { slot: 'real', y: 523, text: '真實系統環境 (real systems environment)' }
    ];
    envDefs.forEach(ev => {
      if (!cfg.askEnvs) {
        svg.appendChild(svgCreate('text', { x: SVG_W / 2, y: ev.y + 18, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#1e293b', class: 'diagram-serif' }, ev.text));
      } else {
        const placedId = osi.envs[ev.slot];
        const placedCard = placedId ? OSI_ENV_CARDS.find(c => c.id === placedId) : null;
        const isWrong = !isSol && gr?.wrongEnvSlots?.has(ev.slot);
        const isHov = hoveredOsiTarget?.kind === 'env' && hoveredOsiTarget.slot === ev.slot;
        const isArmedEnv = !isSol && state.armedDockPayload?.kind === 'osi_env';
        const isSelEnv = !isSol && state.selected?.kind === 'osi_env' && state.selected.slot === ev.slot;
        const eg = svgCreate('g', { style: (!isSol && (placedCard || isArmedEnv)) ? 'cursor: pointer;' : '' });
        eg.appendChild(svgCreate('rect', {
          x: SVG_W / 2 - 140, y: ev.y, width: 280, height: 26, rx: 6,
          fill: placedCard ? (isWrong ? '#fee2e2' : '#ffffff') : ((isHov || isArmedEnv) ? '#dbeafe' : 'rgba(255,255,255,0.85)'),
          stroke: isWrong ? pal.error : ((isHov || isSelEnv || isArmedEnv) ? pal.primary : (placedCard ? '#0f172a' : '#64748b')),
          'stroke-width': (isWrong || isHov || isSelEnv || isArmedEnv) ? '2.2' : '1.3', 'stroke-dasharray': placedCard ? '' : '5,3'
        }));
        eg.appendChild(svgCreate('text', {
          x: SVG_W / 2, y: ev.y + 17, 'text-anchor': 'middle',
          'font-size': placedCard ? '12.5' : '11', 'font-weight': '700',
          fill: isWrong ? pal.error : (placedCard ? '#0f172a' : (isArmedEnv ? pal.primary : '#64748b')), 'pointer-events': 'none'
        }, placedCard ? placedCard.label : (isArmedEnv ? '點此放入環境卡' : '拖曳或點擊放入環境名稱卡')));
        if (!isSol) {
          eg.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.stopPropagation();
            if (isArmedEnv) {
              if (placeOsiCardAtTarget(state.armedDockPayload, { kind: 'env', slot: ev.slot })) {
                state.armedDockPayload = null;
                state.selected = null;
                renderAll();
              }
              return;
            }
            if (placedCard) {
              state.selected = { kind: 'osi_env', slot: ev.slot };
              renderAll();
            }
          });
        }
        if (!isSol && placedCard) {
          eg.addEventListener('contextmenu', (e) => {
            e.preventDefault(); e.stopPropagation();
            state.selected = { kind: 'osi_env', slot: ev.slot };
            deleteSelectedNetItem();
          });
        }
        svg.appendChild(eg);
      }
    });
  }

  function renderNetSvg(forcePaper = false) {
    const svg = document.getElementById('net-svg');
    if (!svg) return;
    const pal = getThemeColors(forcePaper);
    if (currentKind() === 'topo') renderTopoSvg(svg, pal, forcePaper);
    else renderOsiSvg(svg, pal, forcePaper);
  }

  // =========================================================
  // 10. 元件匣渲染與滑鼠拖曳放置（支援拓樸設備 + OSI 卡片）
  // =========================================================
  function bindDockDrag(el, payload) {
    const ghost = document.getElementById('net-floating-ghost');
    const svg = document.getElementById('net-svg');

    el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || (state.subMode === 'challenge' && state.showSolution)) return;
      e.preventDefault();
      dockDrag = { payload, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, isTouch: e.pointerType === 'touch' };
      safeSetCapture(el, e.pointerId);
      const yOff = e.pointerType === 'touch' ? 56 : 14;
      ghost.style.display = 'inline-flex';
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY - yOff}px`;
      ghost.textContent = `拖曳放置：${payload.label}`;
    });

    el.addEventListener('pointermove', (e) => {
      if (!dockDrag || dockDrag.pointerId !== e.pointerId) return;
      if (!dockDrag.moved && Math.hypot(e.clientX - dockDrag.startX, e.clientY - dockDrag.startY) > 6) {
        dockDrag.moved = true;
      }
      const yOff = dockDrag.isTouch ? 56 : 14;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY - yOff}px`;
      if (currentKind() === 'osi') {
        const pt = clientToSvg(svg, e.clientX, e.clientY);
        const hit = pt.inside ? hitTestOsiDrop(pt.x, pt.y, payload.kind) : null;
        if (JSON.stringify(hoveredOsiTarget) !== JSON.stringify(hit)) {
          hoveredOsiTarget = hit;
          renderNetSvg();
        }
      }
    });

    const cancel = (e) => {
      if (!dockDrag || dockDrag.pointerId !== e.pointerId) return;
      ghost.style.display = 'none';
      safeReleaseCapture(el, e.pointerId);
      dockDrag = null;
      hoveredOsiTarget = null;
      renderNetSvg();
    };

    const finish = (e) => {
      if (!dockDrag || dockDrag.pointerId !== e.pointerId) return;
      const wasMoved = dockDrag.moved;
      const pt = clientToSvg(svg, e.clientX, e.clientY);
      ghost.style.display = 'none';

      if (!wasMoved) {
        // 手機／桌機皆支援「輕點」：拓樸模式直接放到畫布空位，OSI 模式點選卡片後再點目標槽位放入
        if (payload.kind === 'topo_device') {
          const c = activeTopo();
          const pos = findOpenTopoSpawnPos(c, payload.deviceType);
          pushUndo();
          const id = 'nd_' + c.nextNodeId++;
          c.nodes.push({ id, type: payload.deviceType, x: pos.x, y: pos.y });
          state.selected = { kind: 'node', id };
          if (state.subMode === 'challenge') state.gradeResult = null;
          if (window.innerWidth <= 760) svg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          const sameArmed = state.armedDockPayload && JSON.stringify(state.armedDockPayload) === JSON.stringify(payload);
          state.armedDockPayload = sameArmed ? null : payload;
          if (!sameArmed && window.innerWidth <= 760) svg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else if (pt.inside) {
        if (payload.kind === 'topo_device') {
          const c = activeTopo();
          const d = DEVICES[payload.deviceType];
          const x = Math.max(d.w / 2 + 12, Math.min(SVG_W - d.w / 2 - 12, snap(pt.x)));
          const y = Math.max(d.h / 2 + 16, Math.min(SVG_H - d.h / 2 - 22, snap(pt.y)));
          pushUndo();
          const id = 'nd_' + c.nextNodeId++;
          c.nodes.push({ id, type: payload.deviceType, x, y });
          state.selected = { kind: 'node', id };
          if (state.subMode === 'challenge') state.gradeResult = null;
        } else {
          const hit = hitTestOsiDrop(pt.x, pt.y, payload.kind);
          if (hit) {
            placeOsiCardAtTarget(payload, hit);
            state.armedDockPayload = null;
          }
        }
      }

      safeReleaseCapture(el, e.pointerId);
      dockDrag = null;
      hoveredOsiTarget = null;
      renderAll();
    };

    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', cancel);
  }

  function renderPalette() {
    const dock = document.getElementById('net-palette-dock');
    const titleEl = document.getElementById('net-dock-title');
    if (!dock) return;
    dock.innerHTML = '';

    const isArmedMatch = (payload) => Boolean(state.armedDockPayload && JSON.stringify(state.armedDockPayload) === JSON.stringify(payload));
    const canDeleteSel = Boolean(state.selected && !(state.subMode === 'challenge' && state.showSolution));

    if (currentKind() === 'topo') {
      titleEl.textContent = '網路設備元件匣（拖曳或輕點設備放到畫布，再用拉線工具點擊或拖曳連接）';
      DOCK_DEVICE_ORDER.forEach(devType => {
        const d = DEVICES[devType];
        const chip = document.createElement('div');
        chip.className = 'flow-dock-item';
        chip.dataset.netDevice = devType;
        chip.innerHTML = `<span style="width:12px;height:12px;border-radius:3px;background:${d.color};border:1.5px solid ${d.stroke};display:inline-block;"></span><span>${d.label}</span>`;
        bindDockDrag(chip, { kind: 'topo_device', deviceType: devType, label: d.label });
        dock.appendChild(chip);
      });

      const div = document.createElement('span');
      div.className = 'flow-dock-divider';
      dock.appendChild(div);

      const wb = document.createElement('button');
      wb.type = 'button';
      wb.id = 'btn-net-wire-tool';
      wb.className = `flow-dock-tool${state.wireToolActive ? ' active' : ''}`;
      wb.innerHTML = `<span>${state.wireToolActive ? '拉網路線中（點此關閉）' : '拉網路線工具'}</span>`;
      wb.addEventListener('click', () => { state.wireToolActive = !state.wireToolActive; state.wirePendingFromId = null; renderAll(); });
      dock.appendChild(wb);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.id = 'btn-net-delete-sel';
      delBtn.className = 'flow-dock-tool danger-tool';
      delBtn.disabled = !canDeleteSel;
      delBtn.textContent = '刪除選取';
      delBtn.addEventListener('click', deleteSelectedNetItem);
      dock.appendChild(delBtn);
      return;
    }

    // 網路模型卡片元件匣（依關卡或自由模式自動呈現 OSI / TCP/IP / 協定 / 設備 / 環境卡片）
    const cfg = getActiveModelConfig();
    const modelName = cfg.variant === 'tcpip_single' ? 'TCP/IP 模型' : (cfg.variant === 'osi_tcpip_compare' ? 'OSI × TCP/IP 對照' : 'OSI 模型');
    titleEl.textContent = state.armedDockPayload
      ? `已選取「${state.armedDockPayload.label}」— 請直接點擊下方高亮槽位放入（或再點卡片取消）`
      : `${modelName}卡片元件匣（拖曳卡片放入，或手機輕點卡片→再點目標槽位；點已放卡片可選取退回）`;
    const osi = activeOsi();
    let hasSection = false;

    // 1. OSI 階層卡（固定打散順序避免劇透）
    if ((cfg.missingLayers || []).length > 0) {
      hasSection = true;
      const placedLayers = new Set(Object.values(osi.layers || {}));
      const displayOrder = [3, 6, 1, 5, 7, 2, 4];
      displayOrder.forEach(lnum => {
        if (!cfg.missingLayers.includes(lnum)) return;
        const spec = OSI_LAYERS.find(l => l.num === lnum);
        const used = placedLayers.has(lnum);
        const payload = { kind: 'osi_layer', layerNum: lnum, label: spec.name };
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${isArmedMatch(payload) ? ' armed' : ''}`;
        chip.dataset.osiLayer = String(lnum);
        chip.innerHTML = `<span style="width:12px;height:12px;border-radius:3px;background:${spec.fill};border:1.5px solid ${spec.stroke};display:inline-block;"></span><span>${spec.name}</span>`;
        bindDockDrag(chip, payload);
        dock.appendChild(chip);
      });
    }

    // 2. TCP/IP 四層名稱卡（固定打散順序：2, 4, 1, 3）
    if ((cfg.tcpipMissingLayers || []).length > 0) {
      if (hasSection) { const div = document.createElement('span'); div.className = 'flow-dock-divider'; dock.appendChild(div); }
      hasSection = true;
      const placedTcp = new Set(Object.values(osi.tcpipLayers || {}));
      [2, 4, 1, 3].forEach(lnum => {
        if (!cfg.tcpipMissingLayers.includes(lnum)) return;
        const spec = TCPIP_LAYERS.find(l => l.num === lnum);
        const used = placedTcp.has(lnum);
        const payload = { kind: 'tcpip_layer', layerNum: lnum, label: `TCP/IP ${spec.name}` };
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${isArmedMatch(payload) ? ' armed' : ''}`;
        chip.dataset.tcpipLayer = String(lnum);
        chip.innerHTML = `<span style="width:12px;height:12px;border-radius:3px;background:${spec.fill};border:1.5px solid ${spec.stroke};display:inline-block;"></span><span>${spec.name}</span>`;
        bindDockDrag(chip, payload);
        dock.appendChild(chip);
      });
    }

    // 3. TCP/IP 核心協定方塊卡（固定交錯順序避免分群劇透）
    if ((cfg.tcpipProtocolTargets || []).length > 0) {
      if (hasSection) { const div = document.createElement('span'); div.className = 'flow-dock-divider'; dock.appendChild(div); }
      hasSection = true;
      const placedProtos = new Set(Object.values(osi.tcpipProtos || {}).flat());
      const protoOrder = ['proto_http', 'proto_tcp', 'proto_dns', 'proto_ip', 'proto_ftp', 'proto_udp', 'proto_smtp', 'proto_pop', 'proto_telnet', 'proto_sntp', 'proto_nntp'];
      protoOrder.forEach(pid => {
        if (!cfg.tcpipProtocolTargets.includes(pid)) return;
        const sp = TCPIP_PROTOCOLS.find(p => p.id === pid);
        if (!sp) return;
        const used = placedProtos.has(pid);
        const payload = { kind: 'tcpip_proto', cardId: pid, label: sp.label };
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${isArmedMatch(payload) ? ' armed' : ''}`;
        chip.dataset.tcpipProto = pid;
        chip.innerHTML = `<span style="font-weight:800;">${sp.label}</span>`;
        bindDockDrag(chip, payload);
        dock.appendChild(chip);
      });
    }

    // 4. 設備對層卡
    if ((cfg.deviceTargets || []).length > 0) {
      if (hasSection) { const div = document.createElement('span'); div.className = 'flow-dock-divider'; dock.appendChild(div); }
      hasSection = true;
      const placedDevs = new Set(Object.values(osi.devices || {}).flat());
      cfg.deviceTargets.forEach(cid => {
        const card = OSI_DEVICE_CARDS.find(d => d.id === cid);
        if (!card) return;
        const used = placedDevs.has(cid);
        const payload = { kind: 'osi_device', cardId: cid, label: card.label };
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${isArmedMatch(payload) ? ' armed' : ''}`;
        chip.dataset.osiDevice = cid;
        chip.innerHTML = `<span>${card.label}</span>`;
        bindDockDrag(chip, payload);
        dock.appendChild(chip);
      });
    }

    // 5. 階層職責卡（Lv 16+）
    if ((cfg.roleTargets || []).length > 0) {
      if (hasSection) { const div = document.createElement('span'); div.className = 'flow-dock-divider'; dock.appendChild(div); }
      hasSection = true;
      const placedRoles = new Set(Object.values(osi.roles || {}).flat());
      cfg.roleTargets.forEach(rid => {
        const card = OSI_ROLE_CARDS.find(r => r.id === rid);
        if (!card) return;
        const used = placedRoles.has(rid);
        const payload = { kind: 'osi_role', cardId: rid, label: card.label };
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${isArmedMatch(payload) ? ' armed' : ''}`;
        chip.dataset.osiRole = rid;
        chip.innerHTML = `<span>${card.label}</span>`;
        bindDockDrag(chip, payload);
        dock.appendChild(chip);
      });
    }

    // 6. 三大環境卡（Lv 12+）
    if (cfg.askEnvs) {
      if (hasSection) { const div = document.createElement('span'); div.className = 'flow-dock-divider'; dock.appendChild(div); }
      const placedEnvs = new Set(Object.values(osi.envs || {}));
      [OSI_ENV_CARDS[2], OSI_ENV_CARDS[0], OSI_ENV_CARDS[1]].forEach(ev => {
        const used = placedEnvs.has(ev.id);
        const payload = { kind: 'osi_env', cardId: ev.id, label: ev.label };
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${isArmedMatch(payload) ? ' armed' : ''}`;
        chip.dataset.osiEnv = ev.id;
        chip.innerHTML = `<span>${ev.label}</span>`;
        bindDockDrag(chip, payload);
        dock.appendChild(chip);
      });
    }

    const delDiv = document.createElement('span'); delDiv.className = 'flow-dock-divider'; dock.appendChild(delDiv);
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.id = 'btn-net-delete-sel';
    delBtn.className = 'flow-dock-tool danger-tool';
    delBtn.disabled = !canDeleteSel;
    delBtn.textContent = '退回選取';
    delBtn.addEventListener('click', deleteSelectedNetItem);
    dock.appendChild(delBtn);
  }

  // =========================================================
  // 11. 憤怒鳥選關地圖 & 遊玩面板渲染
  // =========================================================
  function renderNetLevelMap() {
    const page = state.worldPage, startLv = (page - 1) * LEVELS_PER_WORLD + 1, endLv = page * LEVELS_PER_WORLD;
    const worldTitles = ['世界 1：網路拓樸與 OSI 啟蒙', '世界 2：互聯網架構試煉', '世界 3：無盡通訊大師'];
    document.getElementById('net-map-world-heading').textContent = page <= worldTitles.length ? worldTitles[page - 1] : `世界 ${page}：無盡網路深淵`;
    document.getElementById('net-world-page-label').textContent = `世界 ${page}（第 ${startLv}–${endLv} 關）`;

    const totalStars = Object.values(state.stars).reduce((acc, s) => acc + (Number(s) || 0), 0);
    document.getElementById('net-map-total-stars').textContent = String(totalStars);
    document.getElementById('btn-net-map-continue').textContent = `▶ 挑戰第 ${state.unlockedLevel} 關`;
    document.getElementById('btn-net-map-reset').textContent = state.resetConfirmArmed ? '再點一次確認重置' : '重置進度';
    document.getElementById('btn-net-world-prev').disabled = page <= 1;
    document.getElementById('btn-net-world-next').disabled = page >= Math.ceil(state.unlockedLevel / LEVELS_PER_WORLD) + 1;

    const grid = document.getElementById('net-map-grid');
    grid.innerHTML = '';
    for (let lv = startLv; lv <= endLv; lv++) {
      const isUnlocked = lv <= state.unlockedLevel, stars = state.stars[lv] || 0, isCleared = stars > 0;
      const isCurrent = lv === state.unlockedLevel && !isCleared;
      const isOsiLv = lv === 3 || lv === 7 || lv === 12 || lv === 15 || (lv >= 16 && (lv - 16) % 6 === 0);
      const isTcpipLv = lv === 5;
      const isCompareLv = lv === 9 || (lv >= 16 && (lv - 16) % 6 === 2);
      const tagText = isTcpipLv ? 'TCP/IP' : (isCompareLv ? '模型對照' : (isOsiLv ? 'OSI' : getNetTierMeta(lv).short));

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.netLevel = String(lv);
      if (!isUnlocked) {
        tile.className = 'level-tile locked';
        tile.innerHTML = `<span class="tile-tag">${tagText}</span><span class="tile-lock">🔒</span><span style="font-size:12px;font-weight:700;">第 ${lv} 關</span>`;
        tile.addEventListener('click', () => {
          tile.classList.remove('shake', 'tile-shake'); void tile.offsetWidth; tile.classList.add('shake', 'tile-shake');
          showNetMapToast(`第 ${lv} 關尚未解鎖！不可跳關，請先通過第 ${state.unlockedLevel} 關。`);
        });
      } else {
        tile.className = `level-tile ${isCleared ? 'cleared' : 'current'}`;
        const starsHtml = [1, 2, 3].map(s => `<span class="${s <= stars ? 'star-on' : 'star-off'}">${s <= stars ? '★' : '☆'}</span>`).join('');
        tile.innerHTML = `<span class="tile-tag">${isCurrent ? 'PLAY · ' + tagText : tagText}</span><span class="tile-number">${lv}</span><span class="tile-stars">${starsHtml}</span>`;
        tile.addEventListener('click', () => startNetLevel(lv));
      }
      grid.appendChild(tile);
    }
  }

  function renderNetPlayPanel() {
    const p = state.puzzle;
    if (!p) return;
    const profile = getNetHintProfile(p.level);

    document.getElementById('net-level-badge').textContent = `第 ${p.level} 關`;
    const tierEl = document.getElementById('net-tier-badge');
    tierEl.textContent = p.tierName;
    tierEl.className = `tier-pill${p.tierClass ? ' ' + p.tierClass : ''}`;
    const dotsHtml = [1, 2, 3, 4, 5].map(i => `<span class="assist-dot${i <= profile.dots ? ' on' + (profile.dots <= 2 ? ' low' : '') : ''}"></span>`).join('');
    document.getElementById('net-assist-meter').innerHTML = `輔助：${profile.label} <span class="assist-dots">${dotsHtml}</span>`;

    document.getElementById('net-streak').textContent = String(state.streak);
    document.getElementById('net-unlocked').textContent = String(state.unlockedLevel);
    const bs = state.stars[p.level] || 0;
    const bsEl = document.getElementById('net-best-stars');
    bsEl.textContent = '★'.repeat(bs) + '☆'.repeat(3 - bs);
    bsEl.style.color = bs > 0 ? '#d97706' : '#94a3b8';

    document.getElementById('net-mission-badge').textContent = p.badge;
    document.getElementById('net-puzzle-title').textContent = p.title;
    document.getElementById('net-puzzle-desc').textContent = p.desc;

    const checklistEl = document.getElementById('net-checklist-box');
    checklistEl.innerHTML = p.requirements.map(r => `<div style="display:flex;align-items:flex-start;gap:6px;font-size:12.5px;line-height:1.45;"><span style="color:#2563eb;font-weight:800;">•</span><span>${r}</span></div>`).join('');

    const fb = document.getElementById('net-feedback-banner');
    const fbText = document.getElementById('net-feedback-text');
    const fbActions = document.getElementById('net-feedback-actions');
    const gr = state.gradeResult, passed = Boolean(gr && gr.passed);

    if (gr) {
      fb.className = `feedback-banner visible ${gr.type}`;
      fbText.textContent = gr.message;
      fbActions.innerHTML = '';
      if (passed) {
        const mb = document.createElement('button'); mb.className = 'btn'; mb.textContent = '☰ 返回選關'; mb.addEventListener('click', openNetMap); fbActions.appendChild(mb);
        const nb = document.createElement('button'); nb.className = 'btn success'; nb.textContent = `挑戰第 ${p.level + 1} 關 →`; nb.addEventListener('click', () => startNetLevel(p.level + 1)); fbActions.appendChild(nb);
      }
    } else fb.className = 'feedback-banner';

    const btnHint = document.getElementById('btn-net-hint');
    const btnSol = document.getElementById('btn-net-solution');
    const btnCheck = document.getElementById('btn-net-check');
    const btnUndo = document.getElementById('btn-net-undo');
    const btnReset = document.getElementById('btn-net-reset');
    const btnNext = document.getElementById('btn-net-next');

    if (profile.maxHints === 0) btnHint.classList.add('hidden');
    else {
      btnHint.classList.remove('hidden');
      const rem = profile.maxHints === Infinity ? '∞' : Math.max(0, profile.maxHints - state.hintsUsed);
      const pf = profile.hintStyle === 'fuzzy' ? '模糊提示' : '提示下一步';
      btnHint.textContent = profile.maxHints === Infinity ? pf : `${pf}（剩 ${rem}）`;
      btnHint.disabled = passed || state.showSolution || (profile.maxHints !== Infinity && state.hintsUsed >= profile.maxHints);
    }

    if (profile.solutionMode === 'none') btnSol.classList.add('hidden');
    else if (profile.solutionMode === 'after2Fails') {
      btnSol.classList.remove('hidden');
      const locked = state.wrongAttempts < 2 && !state.showSolution;
      btnSol.disabled = locked;
      btnSol.textContent = locked ? `檢視解答（再錯 ${2 - state.wrongAttempts} 次解鎖）` : (state.showSolution ? '返回我的作答' : '檢視解答');
    } else {
      btnSol.classList.remove('hidden');
      btnSol.disabled = false;
      btnSol.textContent = state.showSolution ? '返回我的作答' : '檢視解答';
    }

    const osiCfg = p.osiConfig || {};
    const prefilledOsi = osiCfg.variant === 'tcpip_single' ? 0 : (7 - (osiCfg.missingLayers || []).length);
    const prefilledTcp = (osiCfg.variant === 'tcpip_single' || osiCfg.variant === 'osi_tcpip_compare') ? (4 - (osiCfg.tcpipMissingLayers || []).length) : 0;
    const hasWork = p.kind === 'topo'
      ? (state.challengeTopo.nodes.length > 0 || state.challengeTopo.edges.length > 0)
      : (
        Object.keys(state.challengeOsi.layers || {}).length > prefilledOsi
        || Object.values(state.challengeOsi.devices || {}).flat().length > 0
        || Object.values(state.challengeOsi.roles || {}).flat().length > 0
        || Object.keys(state.challengeOsi.envs || {}).length > 0
        || (state.challengeOsi.peerLinks || []).length > 0
        || Object.keys(state.challengeOsi.tcpipLayers || {}).length > prefilledTcp
        || Object.values(state.challengeOsi.tcpipProtos || {}).flat().length > 0
      );
    const undoLen = p.kind === 'topo' ? state.challengeTopo.undoStack.length : state.challengeOsi.undoStack.length;

    btnCheck.disabled = passed || state.showSolution || !hasWork;
    btnUndo.disabled = undoLen === 0 || state.showSolution;
    btnReset.disabled = !hasWork || state.showSolution;
    btnNext.classList.toggle('hidden', !passed);
    if (passed) btnNext.textContent = `下一關（第 ${p.level + 1} 關）→`;

    const hintBar = document.getElementById('net-hint-bar');
    const stepHint = document.getElementById('net-step-hint');
    const extraHint = document.getElementById('net-extra-hint');
    if (profile.showStepHintBar === 'none') hintBar.classList.add('hidden');
    else {
      hintBar.classList.remove('hidden');
      stepHint.classList.toggle('faded', profile.showStepHintBar === 'minimal');
      if (p.kind === 'topo') {
        stepHint.innerHTML = profile.showStepHintBar === 'full'
          ? '操作提示：<strong>拖曳網路設備</strong>放到畫布 → 從設備四邊藍色圓點（或開啟拉線工具）<strong>拖曳拉線</strong>連接設備！'
          : '拖曳所需網路設備並拉線完成指定拓樸結構（擺放位置與旋轉不限）';
        extraHint.textContent = '已放置設備可拖曳微調 · 選取後點「刪除選取」或右鍵刪除';
      } else if (osiCfg.variant === 'tcpip_single') {
        stepHint.innerHTML = profile.showStepHintBar === 'full'
          ? '操作提示：<strong>拖曳或輕點 TCP/IP 四層名稱卡</strong>（1 連結層 → 4 應用層）與<strong>協定方塊</strong>放入對應層級！'
          : '將 TCP/IP 四層名稱與核心協定歸位（同層內左右順序不限）';
        extraHint.textContent = '點選已放入卡片再按「退回選取」或右鍵可移除';
      } else if (osiCfg.variant === 'osi_tcpip_compare') {
        stepHint.innerHTML = profile.showStepHintBar === 'full'
          ? '操作提示：左柱排入 <strong>OSI 七層</strong>，右柱排入 <strong>TCP/IP 四層名稱與核心協定</strong>，對照虛線檢查層級對應！'
          : '完成左側 OSI 七層與右側 TCP/IP 四層及協定對照';
        extraHint.textContent = '點選已放入卡片再按「退回選取」或右鍵可移除';
      } else if (osiCfg.variant === 'osi_single') {
        stepHint.innerHTML = profile.showStepHintBar === 'full'
          ? '操作提示：<strong>拖曳或輕點 OSI 階層卡</strong>放入正確編號（由下往上 1 實體層 → 7 應用層）！'
          : '依序放入 OSI 階層卡與對應網路設備（右鍵或點選可退回）';
        extraHint.textContent = '點選已放入卡片再按「退回選取」或右鍵可移除';
      } else {
        stepHint.innerHTML = profile.showStepHintBar === 'full'
          ? '操作提示：<strong>拖曳 OSI 階層卡</strong>放入編號槽位（由下往上 1→7）→ 若有對等線任務請從電腦 A 圓點拉至電腦 B！'
          : '依序拖曳 OSI 階層、設備與環境卡至正確位置（右鍵卡片可退回）';
        extraHint.textContent = '右鍵已放入的卡片或連線即可退回／刪除';
      }
    }
  }

  function renderAll() {
    const isChallenge = state.subMode === 'challenge';
    const isMap = isChallenge && state.view === 'map';
    const isPlay = isChallenge && state.view === 'play';

    const btnSubChallenge = document.getElementById('net-submode-challenge');
    const btnSubFree = document.getElementById('net-submode-free');
    btnSubChallenge.className = `mode-btn${isChallenge ? ' challenge-active' : ''}`;
    btnSubChallenge.setAttribute('aria-selected', String(isChallenge));
    btnSubFree.className = `mode-btn${!isChallenge ? ' active' : ''}`;
    btnSubFree.setAttribute('aria-selected', String(!isChallenge));
    document.getElementById('net-map-panel').classList.toggle('hidden', !isMap);
    document.getElementById('net-play-panel').classList.toggle('hidden', !isPlay);
    document.getElementById('net-workspace').classList.toggle('hidden', isMap);
    document.getElementById('net-challenge-controls').classList.toggle('hidden', !isChallenge);
    document.getElementById('net-free-controls').classList.toggle('hidden', isChallenge);

    if (isMap) { renderNetLevelMap(); return; }
    if (isPlay) renderNetPlayPanel();
    else {
      document.getElementById('net-free-kind-topo').className = `btn${state.freeKind === 'topo' ? ' primary' : ''}`;
      document.getElementById('net-free-kind-osi').className = `btn${state.freeKind === 'osi' ? ' primary' : ''}`;
      const btnFreeTcp = document.getElementById('net-free-kind-tcpip');
      const btnFreeCmp = document.getElementById('net-free-kind-compare');
      if (btnFreeTcp) btnFreeTcp.className = `btn${state.freeKind === 'tcpip' ? ' primary' : ''}`;
      if (btnFreeCmp) btnFreeCmp.className = `btn${state.freeKind === 'compare' ? ' primary' : ''}`;
      const hintBar = document.getElementById('net-hint-bar');
      hintBar.classList.remove('hidden');
      const stepHint = document.getElementById('net-step-hint');
      stepHint.classList.remove('faded');
      const freeHintMap = {
        topo: '自由練習模式（拓樸／架構）：拖曳或輕點網路設備放上畫布，並用拉線工具連接！',
        osi: '自由練習模式（OSI 七層模型）：拖曳或輕點卡片放入階層／設備／環境槽位，並連接電腦 A ↔ B 對等通訊線！',
        tcpip: '自由練習模式（TCP/IP 四層模型）：拖曳或輕點四層名稱與 11 個教材核心協定歸位！',
        compare: '自由練習模式（OSI × TCP/IP 對照）：同時練習 OSI 七層與 TCP/IP 四層及全部協定對應！'
      };
      stepHint.innerHTML = freeHintMap[state.freeKind] || freeHintMap.topo;
      document.getElementById('net-extra-hint').textContent = '選取後可點「刪除／退回」或右鍵刪除 · 可載入教材範例與匯出 PNG';
      const undoLen = state.freeKind === 'topo' ? state.freeTopo.undoStack.length : state.freeOsi.undoStack.length;
      document.getElementById('btn-net-free-undo').disabled = undoLen === 0;
    }

    renderPalette();
    renderNetSvg(false);
  }

  function exportNetPng() {
    renderNetSvg(true);
    const svg = document.getElementById('net-svg');
    const str = new XMLSerializer().serializeToString(svg);
    const vb = svg.viewBox.baseVal;
    renderNetSvg(false);
    const url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = vb.width * 2; c.height = vb.height * 2;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.scale(2, 2); ctx.drawImage(img, 0, 0); URL.revokeObjectURL(url);
      const a = document.createElement('a'); a.download = currentKind() === 'osi' ? 'osi-model.png' : 'network-topology.png'; a.href = c.toDataURL('image/png'); a.click();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  // =========================================================
  // 12. 事件綁定與初始化
  // =========================================================
  function initNetworkModule() {
    if (initialized) return;
    const svg = document.getElementById('net-svg');
    if (!svg) return;
    initialized = true;

    svg.addEventListener('pointerdown', () => {
      state.selected = null;
      state.wirePendingFromId = null;
      state.osiWirePending = null;
      renderAll();
    });

    svg.addEventListener('pointermove', (e) => {
      const pt = clientToSvg(svg, e.clientX, e.clientY);
      if (nodeDrag && nodeDrag.pointerId === e.pointerId) {
        const nd = activeTopo().nodes.find(n => n.id === nodeDrag.nodeId);
        if (nd) {
          const d = DEVICES[nd.type] || DEVICES.pc;
          const nx = Math.max(d.w / 2 + 10, Math.min(SVG_W - d.w / 2 - 10, snap(pt.x - nodeDrag.offsetX)));
          const ny = Math.max(d.h / 2 + 12, Math.min(SVG_H - d.h / 2 - 20, snap(pt.y - nodeDrag.offsetY)));
          if (nd.x !== nx || nd.y !== ny) { nd.x = nx; nd.y = ny; nodeDrag.moved = true; renderNetSvg(); }
        }
      } else if (wireDrag && wireDrag.pointerId === e.pointerId) {
        if (!wireDrag.moved && Math.hypot(pt.x - wireDrag.startX, pt.y - wireDrag.startY) > 8) wireDrag.moved = true;
        wireDrag.curX = pt.x; wireDrag.curY = pt.y; renderNetSvg();
      } else if (osiWireDrag && osiWireDrag.pointerId === e.pointerId) {
        if (!osiWireDrag.moved && Math.hypot(pt.x - osiWireDrag.startX, pt.y - osiWireDrag.startY) > 8) osiWireDrag.moved = true;
        osiWireDrag.curX = pt.x; osiWireDrag.curY = pt.y; renderNetSvg();
      }
    });

    const cancelPtr = (e) => {
      if (nodeDrag && nodeDrag.pointerId === e.pointerId) {
        if (nodeDrag.moved) {
          const c = activeTopo();
          c.nodes = nodeDrag.snapshot.nodes;
          c.edges = nodeDrag.snapshot.edges;
        }
        safeReleaseCapture(svg, e.pointerId);
        nodeDrag = null; renderAll();
      } else if (wireDrag && wireDrag.pointerId === e.pointerId) {
        safeReleaseCapture(svg, e.pointerId);
        wireDrag = null; renderAll();
      } else if (osiWireDrag && osiWireDrag.pointerId === e.pointerId) {
        safeReleaseCapture(svg, e.pointerId);
        osiWireDrag = null; renderAll();
      }
    };

    const endPtr = (e) => {
      if (nodeDrag && nodeDrag.pointerId === e.pointerId) {
        if (nodeDrag.moved) pushUndo(nodeDrag.snapshot);
        safeReleaseCapture(svg, e.pointerId);
        nodeDrag = null; renderAll();
      } else if (wireDrag && wireDrag.pointerId === e.pointerId) {
        const pt = clientToSvg(svg, e.clientX, e.clientY), c = activeTopo();
        if (!wireDrag.moved && state.wireToolActive) {
          state.wirePendingFromId = wireDrag.fromId;
          state.selected = { kind: 'node', id: wireDrag.fromId };
        } else {
          const tgt = findTopoNodeAt(pt.x, pt.y, c, wireDrag.fromId);
          if (tgt && !c.edges.some(ed => (ed.from === wireDrag.fromId && ed.to === tgt.id) || (ed.from === tgt.id && ed.to === wireDrag.fromId))) {
            pushUndo();
            c.edges.push({ id: 'ne_' + c.nextEdgeId++, from: wireDrag.fromId, to: tgt.id });
            if (state.subMode === 'challenge') state.gradeResult = null;
          }
          state.wirePendingFromId = null;
        }
        safeReleaseCapture(svg, e.pointerId);
        wireDrag = null; renderAll();
      } else if (osiWireDrag && osiWireDrag.pointerId === e.pointerId) {
        if (!osiWireDrag.moved) {
          state.osiWirePending = { side: osiWireDrag.side, layer: osiWireDrag.fromLayer };
        } else {
          const pt = clientToSvg(svg, e.clientX, e.clientY);
          const cfg = state.subMode === 'challenge' ? state.puzzle.osiConfig : { deviceTargets: ['1'] };
          const hasRight = (cfg.deviceTargets && cfg.deviceTargets.length > 0) || (cfg.roleTargets && cfg.roleTargets.length > 0);
          const L = getOsiLayout(hasRight);
          // 支援由電腦 A → 電腦 B 或 電腦 B → 電腦 A 雙向拉對等通訊線
          const hitB = osiWireDrag.side === 'A' && pt.x >= L.colBX - 28 && pt.x <= L.colBX + L.colBW + 10;
          const hitA = osiWireDrag.side === 'B' && pt.x >= L.colAX - 10 && pt.x <= L.colAX + L.colAW + 28;
          if (hitB || hitA) {
            const idx = Math.floor((pt.y - L.rowTop) / L.rowH);
            if (idx >= 0 && idx < 7) {
              const dropLayer = 7 - idx;
              const fromLayer = osiWireDrag.side === 'A' ? osiWireDrag.fromLayer : dropLayer;
              const toLayer = osiWireDrag.side === 'A' ? dropLayer : osiWireDrag.fromLayer;
              const o = activeOsi();
              if (!o.peerLinks.some(lk => lk.fromLayer === fromLayer && lk.toLayer === toLayer)) {
                pushUndo();
                o.peerLinks.push({ id: 'pl_' + o.nextLinkId++, fromLayer, toLayer });
                if (state.subMode === 'challenge') state.gradeResult = null;
              }
            }
          }
          state.osiWirePending = null;
        }
        safeReleaseCapture(svg, e.pointerId);
        osiWireDrag = null; renderAll();
      }
    };
    svg.addEventListener('pointerup', endPtr);
    svg.addEventListener('pointercancel', cancelPtr);

    document.getElementById('net-submode-challenge').addEventListener('click', () => { state.subMode = 'challenge'; state.armedDockPayload = null; state.wirePendingFromId = null; state.osiWirePending = null; if (!state.puzzle) { state.view = 'map'; if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-net'); } renderAll(); });
    document.getElementById('net-submode-free').addEventListener('click', () => { if (window.TextbookDiagrams) window.TextbookDiagrams.hideStage('subject-net'); state.subMode = 'free'; state.armedDockPayload = null; state.wirePendingFromId = null; state.osiWirePending = null; renderAll(); });
    document.getElementById('net-free-kind-topo').addEventListener('click', () => { state.freeKind = 'topo'; state.armedDockPayload = null; state.selected = null; renderAll(); });
    document.getElementById('net-free-kind-osi').addEventListener('click', () => { state.freeKind = 'osi'; state.armedDockPayload = null; state.selected = null; renderAll(); });
    document.getElementById('net-free-kind-tcpip')?.addEventListener('click', () => { state.freeKind = 'tcpip'; state.armedDockPayload = null; state.selected = null; renderAll(); });
    document.getElementById('net-free-kind-compare')?.addEventListener('click', () => { state.freeKind = 'compare'; state.armedDockPayload = null; state.selected = null; renderAll(); });

    document.getElementById('btn-net-map-continue').addEventListener('click', () => startNetLevel(state.unlockedLevel));
    document.getElementById('btn-net-map-reset').addEventListener('click', () => {
      if (!state.resetConfirmArmed) { state.resetConfirmArmed = true; renderNetLevelMap(); return; }
      state.unlockedLevel = 1; state.stars = {}; state.streak = 0; state.level = 1; state.puzzle = null; state.worldPage = 1; state.resetConfirmArmed = false;
      saveProgress(); showNetMapToast('進度已重置，請從第 1 關重新開始挑戰！'); renderAll();
    });
    document.getElementById('btn-net-world-prev').addEventListener('click', () => { if (state.worldPage > 1) { state.worldPage -= 1; renderNetLevelMap(); } });
    document.getElementById('btn-net-world-next').addEventListener('click', () => { if (state.worldPage < Math.ceil(state.unlockedLevel / LEVELS_PER_WORLD) + 1) { state.worldPage += 1; renderNetLevelMap(); } });

    document.getElementById('btn-net-back-map').addEventListener('click', openNetMap);
    document.getElementById('btn-net-check').addEventListener('click', gradeNetChallenge);
    document.getElementById('btn-net-hint').addEventListener('click', giveNetHint);
    document.getElementById('btn-net-solution').addEventListener('click', () => {
      const pf = getNetHintProfile(state.level);
      if (pf.solutionMode === 'none') return;
      if (pf.solutionMode === 'after2Fails' && state.wrongAttempts < 2 && !state.showSolution) return;
      state.showSolution = !state.showSolution;
      if (state.showSolution) state.viewedSolution = true;
      renderAll();
    });
    document.getElementById('btn-net-reroll').addEventListener('click', () => startNetLevel(state.level));
    document.getElementById('btn-net-undo').addEventListener('click', restoreUndo);
    document.getElementById('btn-net-reset').addEventListener('click', () => {
      pushUndo();
      if (state.puzzle.kind === 'topo') state.challengeTopo = { ...createEmptyTopoCanvas(), undoStack: state.challengeTopo.undoStack };
      else state.challengeOsi = { ...createEmptyOsiCanvas(state.puzzle.osiConfig), undoStack: state.challengeOsi.undoStack };
      state.gradeResult = null; state.selected = null; state.wirePendingFromId = null; state.osiWirePending = null; state.armedDockPayload = null; renderAll();
    });
    document.getElementById('btn-net-next').addEventListener('click', () => startNetLevel(state.level + 1));

    document.getElementById('btn-net-free-sample').addEventListener('click', () => {
      pushUndo();
      if (state.freeKind === 'topo') {
        const sample = generateNetworkPuzzle(14).solution;
        state.freeTopo.nodes = sample.nodes.map(n => ({ ...n }));
        state.freeTopo.edges = sample.edges.map((e, i) => ({ id: 'se_' + i, from: e.from, to: e.to }));
        state.freeTopo.nextNodeId = 30; state.freeTopo.nextEdgeId = 30;
      } else {
        const cfg = getActiveModelConfig();
        const sol = buildOsiSolutionData(cfg);
        state.freeOsi.layers = sol.layers; state.freeOsi.devices = sol.devices; state.freeOsi.roles = {};
        state.freeOsi.envs = sol.envs; state.freeOsi.peerLinks = sol.peerLinks;
        state.freeOsi.tcpipLayers = sol.tcpipLayers; state.freeOsi.tcpipProtos = sol.tcpipProtos;
      }
      renderAll();
    });
    document.getElementById('btn-net-free-undo').addEventListener('click', restoreUndo);
    document.getElementById('btn-net-free-clear').addEventListener('click', () => {
      pushUndo();
      if (state.freeKind === 'topo') { state.freeTopo.nodes = []; state.freeTopo.edges = []; }
      else { state.freeOsi.layers = {}; state.freeOsi.devices = {}; state.freeOsi.roles = {}; state.freeOsi.envs = {}; state.freeOsi.peerLinks = []; state.freeOsi.tcpipLayers = {}; state.freeOsi.tcpipProtos = {}; }
      state.selected = null; state.wirePendingFromId = null; state.osiWirePending = null; state.armedDockPayload = null; renderAll();
    });
    document.getElementById('btn-net-free-export').addEventListener('click', exportNetPng);

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const subEl = document.getElementById('subject-net');
      if (!subEl || subEl.classList.contains('hidden')) return;
      if (state.subMode === 'challenge' && (state.view === 'map' || state.showSolution)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); restoreUndo(); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected) {
        e.preventDefault();
        deleteSelectedNetItem();
      }
    });

    window.addEventListener('themechange', () => renderAll());
    renderAll();
  }

  window.NetworkModule = {
    init: initNetworkModule,
    render: renderAll,
    reloadFromStorage,
    getState: () => state
  };
})();
