// =========================================================================
// 搶救期末考｜教科書重點流程圖互動闖關引擎（Ch6 / Ch7 / Ch8-9 / Ch10 / Ch11）
// 支援：拖曳卡片放入槽位 + 手機輕點選卡再點槽位 + 提示/批改/星等 + 標準圖解背誦模式
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY = 'cs_textbook_diagrams_v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // =========================================================
  // 1. 各章節重要教科書流程圖題庫（依據 GOTOP 最新計算機概論 第五版）
  // =========================================================
  const CHAPTER_PACKS = {
    ch6: {
      id: 'ch6',
      title: 'Ch6 作業系統｜重點流程圖',
      subtitle: '涵蓋 6-9 行程狀態圖、6-4 作業系統分層架構、6-6 批次處理流程與 6-8 虛擬記憶體／需求分頁法',
      diagrams: [
        {
          id: 'ch6_process_state',
          section: '6-9-1 行程狀態圖（P.6-32）',
          title: '行程五種狀態轉換流程圖',
          desc: '每個行程進入「建立」後，會在「就緒」、「執行中」、「等待中」輪流切換，最後進入「結束」狀態。請補齊關鍵狀態與轉換條件！',
          w: 880, h: 420,
          nodes: [
            { id: 'n_new', x: 105, y: 120, w: 112, h: 50, shape: 'oval', label: '建立', fill: '#dbeafe', stroke: '#1d4ed8', blank: true },
            { id: 'n_ready', x: 345, y: 120, w: 112, h: 50, shape: 'oval', label: '就緒', fill: '#dbeafe', stroke: '#1d4ed8', blank: true },
            { id: 'n_run', x: 595, y: 120, w: 112, h: 50, shape: 'oval', label: '執行中', fill: '#dbeafe', stroke: '#1d4ed8', blank: true },
            { id: 'n_exit', x: 800, y: 120, w: 104, h: 50, shape: 'oval', label: '結束', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'n_wait', x: 345, y: 340, w: 118, h: 50, shape: 'oval', label: '等待中', fill: '#fef3c7', stroke: '#b45309', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'n_new', to: 'n_ready', label: '允許進入主記憶體', lx: 225, ly: 96, blank: true },
            { id: 'e2', from: 'n_ready', to: 'n_run', curve: -22, label: '開始使用 CPU', lx: 470, ly: 82, blank: true },
            { id: 'e3', from: 'n_run', to: 'n_ready', curve: -22, label: '時間配額終止', lx: 470, ly: 158, blank: true },
            { id: 'e4', from: 'n_run', to: 'n_exit', label: '離開', lx: 700, ly: 98, blank: false },
            { id: 'e5', from: 'n_run', to: 'n_wait', label: '等待 I/O 或其它資源', lx: 530, ly: 256, blank: true },
            { id: 'e6', from: 'n_wait', to: 'n_ready', label: 'I/O 完成或已取得資源', lx: 245, ly: 235, blank: true }
          ],
          distractors: ['暫停中', '重新開機']
        },
        {
          id: 'ch6_os_layers',
          section: '6-4 認識作業系統（P.6-10~11）',
          title: '電腦系統軟體與硬體分層架構圖',
          desc: '作業系統介於電腦硬體與應用軟體之間，與公用程式、程式開發工具合稱為「系統軟體」。請將各層名稱放入正確位置！',
          w: 880, h: 410,
          nodes: [
            { id: 'u1', x: 240, y: 55, w: 110, h: 40, shape: 'rect', label: '使用者', fill: '#dbeafe', stroke: '#2563eb', blank: false },
            { id: 'u2', x: 440, y: 55, w: 110, h: 40, shape: 'rect', label: '使用者', fill: '#dbeafe', stroke: '#2563eb', blank: false },
            { id: 'u3', x: 640, y: 55, w: 110, h: 40, shape: 'rect', label: '使用者', fill: '#dbeafe', stroke: '#2563eb', blank: false },
            { id: 'app', x: 440, y: 155, w: 510, h: 58, shape: 'rect', label: '應用軟體（Word、薪資系統等）', fill: '#f1f5f9', stroke: '#475569', blank: true },
            { id: 'util', x: 312, y: 225, w: 254, h: 48, shape: 'rect', label: '公用程式', fill: '#fef9c3', stroke: '#a16207', blank: true },
            { id: 'dev', x: 568, y: 225, w: 254, h: 48, shape: 'rect', label: '程式開發工具', fill: '#fef9c3', stroke: '#a16207', blank: true },
            { id: 'os', x: 440, y: 285, w: 510, h: 50, shape: 'rect', label: '作業系統（OS）', fill: '#e0f2fe', stroke: '#0369a1', blank: true },
            { id: 'hw', x: 440, y: 348, w: 510, h: 50, shape: 'rect', label: '電腦硬體', fill: '#e2e8f0', stroke: '#334155', blank: true },
            { id: 'sys_tag', x: 775, y: 255, w: 118, h: 44, shape: 'oval', label: '系統軟體', fill: '#ede9fe', stroke: '#6d28d9', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'u1', to: 'app', bidir: true, label: '' },
            { id: 'e2', from: 'u2', to: 'app', bidir: true, label: '' },
            { id: 'e3', from: 'u3', to: 'app', bidir: true, label: '' },
            { id: 'e4', from: 'dev', to: 'sys_tag', dashed: true, label: '' },
            { id: 'e5', from: 'os', to: 'sys_tag', dashed: true, label: '' }
          ],
          distractors: ['瀏覽器', '資料庫管理員']
        },
        {
          id: 'ch6_batch',
          section: '6-6-1 批次系統（P.6-14）',
          title: '批次處理（Batch Processing）作業流程圖',
          desc: '早期電腦操作員將多位使用者提交的類似工作集中排序成「批次」，再分批交給電腦執行。請還原批次處理的流程！',
          w: 880, h: 360,
          nodes: [
            { id: 'j1', x: 130, y: 90, w: 140, h: 44, shape: 'rect', label: '使用者工作 1', fill: '#f1f5f9', stroke: '#475569', blank: false },
            { id: 'j2', x: 130, y: 180, w: 140, h: 44, shape: 'rect', label: '使用者工作 2', fill: '#f1f5f9', stroke: '#475569', blank: false },
            { id: 'j3', x: 130, y: 270, w: 140, h: 44, shape: 'rect', label: '使用者工作 3', fill: '#f1f5f9', stroke: '#475569', blank: false },
            { id: 'op', x: 365, y: 180, w: 126, h: 72, shape: 'oval', label: '操作員', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 'b1', x: 585, y: 125, w: 136, h: 50, shape: 'rect', label: '批次 1（同類工作）', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'b2', x: 585, y: 235, w: 136, h: 50, shape: 'rect', label: '批次 2（同類工作）', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'pc', x: 785, y: 180, w: 120, h: 66, shape: 'rect', label: '電腦分批執行', fill: '#dcfce7', stroke: '#15803d', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'j1', to: 'op', label: '' },
            { id: 'e2', from: 'j2', to: 'op', label: '' },
            { id: 'e3', from: 'j3', to: 'op', label: '' },
            { id: 'e4', from: 'op', to: 'b1', label: '分類集中', lx: 472, ly: 136, blank: true },
            { id: 'e5', from: 'op', to: 'b2', label: '' },
            { id: 'e6', from: 'b1', to: 'pc', label: '' },
            { id: 'e7', from: 'b2', to: 'pc', label: '' }
          ],
          distractors: ['分散式網路', '虛擬記憶體']
        },
        {
          id: 'ch6_virtual_mem',
          section: '6-8-6 / 6-8-7 虛擬記憶體與需求分頁法',
          title: '虛擬記憶體與需求分頁運作圖',
          desc: '需求分頁法不必將整個程式載入主記憶體，透過「分頁表（有效 V / 無效 i）」記錄分頁位置，並與磁碟上的虛擬記憶體進行交換！',
          w: 880, h: 370,
          nodes: [
            { id: 'cpu', x: 95, y: 185, w: 100, h: 54, shape: 'rect', label: 'CPU', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'pt', x: 295, y: 185, w: 162, h: 86, shape: 'rect', label: '分頁表（V 有效 / i 無效）', fill: '#fef9c3', stroke: '#a16207', blank: true },
            { id: 'ram', x: 525, y: 185, w: 152, h: 120, shape: 'rect', label: '主記憶體（頁框 Frame）', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'disk', x: 765, y: 185, w: 154, h: 120, shape: 'cylinder', label: '磁碟（虛擬記憶體）', fill: '#f3e8ff', stroke: '#6b21a8', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'cpu', to: 'pt', label: '查詢邏輯分頁', lx: 182, ly: 155, blank: true },
            { id: 'e2', from: 'pt', to: 'ram', label: 'V：對應頁框', lx: 412, ly: 155, blank: true },
            { id: 'e3', from: 'ram', to: 'disk', curve: -28, label: '交換（換出）', lx: 645, ly: 126, blank: true },
            { id: 'e4', from: 'disk', to: 'ram', curve: -28, label: 'i：載入所需分頁', lx: 645, ly: 245, blank: true }
          ],
          distractors: ['快取記憶體', '終端電阻']
        }
      ]
    },

    ch7: {
      id: 'ch7',
      title: 'Ch7 程式語言｜重點流程圖',
      subtitle: '涵蓋 7-1 程式執行完整流程（前處理→編譯→偵錯→連結載入）、組譯流程與 switch 多向選擇流程圖',
      diagrams: [
        {
          id: 'ch7_exec_process',
          section: '7-1 <資訊部落> 程式的執行過程',
          title: '程式從撰寫到記憶體執行的五大步驟流程圖',
          desc: '高階／組合語言程式需依序經過編輯、巨集處理、編譯／組譯（含偵錯）、連結／載入，才會變成可在記憶體執行的單一目的碼！',
          w: 880, h: 420,
          nodes: [
            { id: 's1', x: 115, y: 78, w: 170, h: 52, shape: 'rect', label: '① 文字編輯器 / 開發工具', fill: '#bae6fd', stroke: '#0369a1', blank: false },
            { id: 'src', x: 115, y: 205, w: 136, h: 48, shape: 'rect', label: '原始程式', fill: '#e0f2fe', stroke: '#0284c7', blank: true },
            { id: 's2', x: 295, y: 205, w: 134, h: 52, shape: 'rect', label: '② 巨集處理程式', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 's3', x: 475, y: 205, w: 152, h: 52, shape: 'rect', label: '③ 組譯程式或編譯程式', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 's4', x: 475, y: 335, w: 140, h: 50, shape: 'rect', label: '④ 偵錯程式', fill: '#fee2e2', stroke: '#dc2626', blank: true },
            { id: 'obj', x: 632, y: 205, w: 102, h: 48, shape: 'rect', label: '目的碼', fill: '#e0f2fe', stroke: '#0284c7', blank: true },
            { id: 'lib', x: 780, y: 78, w: 156, h: 50, shape: 'rect', label: '其它目的碼或函數庫', fill: '#fef9c3', stroke: '#a16207', blank: false },
            { id: 's5', x: 780, y: 205, w: 156, h: 52, shape: 'rect', label: '⑤ 連結程式 / 載入程式', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 'run', x: 780, y: 335, w: 164, h: 56, shape: 'rect', label: '單一目的碼在記憶體執行', fill: '#dcfce7', stroke: '#15803d', blank: true }
          ],
          edges: [
            { id: 'e1', from: 's1', to: 'src', label: '' },
            { id: 'e2', from: 'src', to: 's2', label: '' },
            { id: 'e3', from: 's2', to: 's3', label: '' },
            { id: 'e4', from: 's3', to: 's4', label: '有誤除錯', lx: 520, ly: 270, blank: false },
            { id: 'e5', from: 's3', to: 'obj', label: '' },
            { id: 'e6', from: 'obj', to: 's5', label: '' },
            { id: 'e7', from: 'lib', to: 's5', label: '' },
            { id: 'e8', from: 's5', to: 'run', label: '' }
          ],
          distractors: ['直譯程式', '作業系統核心']
        },
        {
          id: 'ch7_assembler',
          section: '7-1-2 組合語言轉換流程',
          title: '組譯程式（Assembler）與載入程式流程圖',
          desc: '組合語言程式必須先經由組譯程式轉換為目的碼，再透過載入程式載入記憶體執行。請填入完整轉換流程！',
          w: 880, h: 300,
          nodes: [
            { id: 'a1', x: 120, y: 150, w: 170, h: 64, shape: 'rect', label: '組合語言原始程式', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'a2', x: 335, y: 150, w: 145, h: 64, shape: 'rect', label: '組譯程式 (Assembler)', fill: '#fce7f3', stroke: '#be185d', blank: true },
            { id: 'a3', x: 540, y: 150, w: 135, h: 64, shape: 'rect', label: '目的碼 (Object Code)', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'a4', x: 755, y: 150, w: 175, h: 64, shape: 'rect', label: '載入程式 (Loader) 載入執行', fill: '#fce7f3', stroke: '#be185d', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'a1', to: 'a2', label: '' },
            { id: 'e2', from: 'a2', to: 'a3', label: '' },
            { id: 'e3', from: 'a3', to: 'a4', label: '' }
          ],
          distractors: ['自然語言處理器', '網頁瀏覽器']
        },
        {
          id: 'ch7_switch',
          section: '7-3-2 第三種判斷結構（P.7-23）',
          title: 'switch-case 多向選擇結構流程圖',
          desc: 'switch 會依據運算式的值直接分派到對應的 case 敘述（值 1、值 2、值 3），若皆不符合則執行 default（其它）分支！',
          w: 880, h: 380,
          nodes: [
            { id: 'sw', x: 440, y: 80, w: 170, h: 72, shape: 'diamond', label: '運算式 (switch)', fill: '#f7e4cd', stroke: '#9a3412', blank: true },
            { id: 's1', x: 135, y: 245, w: 130, h: 48, shape: 'rect', label: '敘述 1', fill: '#c9f7f5', stroke: '#0f766e', blank: true },
            { id: 's2', x: 340, y: 245, w: 130, h: 48, shape: 'rect', label: '敘述 2', fill: '#c9f7f5', stroke: '#0f766e', blank: false },
            { id: 's3', x: 540, y: 245, w: 130, h: 48, shape: 'rect', label: '敘述 3', fill: '#c9f7f5', stroke: '#0f766e', blank: false },
            { id: 'sn', x: 745, y: 245, w: 140, h: 48, shape: 'rect', label: '敘述 N (default)', fill: '#fbe0ff', stroke: '#7e22ce', blank: true },
            { id: 'end', x: 440, y: 342, w: 112, h: 40, shape: 'oval', label: '匯合結束', fill: '#f8fafc', stroke: '#334155', blank: false }
          ],
          edges: [
            { id: 'e1', from: 'sw', to: 's1', label: '值 1 (case 1)', lx: 220, ly: 146, blank: true },
            { id: 'e2', from: 'sw', to: 's2', label: '值 2', lx: 375, ly: 162, blank: false },
            { id: 'e3', from: 'sw', to: 's3', label: '值 3', lx: 505, ly: 162, blank: false },
            { id: 'e4', from: 'sw', to: 'sn', label: '其它 (default)', lx: 660, ly: 146, blank: true },
            { id: 'e5', from: 's1', to: 'end', label: '' },
            { id: 'e6', from: 's2', to: 'end', label: '' },
            { id: 'e7', from: 's3', to: 'end', label: '' },
            { id: 'e8', from: 'sn', to: 'end', label: '' }
          ],
          distractors: ['True(非0)', 'while 迴圈']
        }
      ]
    },

    ch89: {
      id: 'ch89',
      title: 'Ch8-9 網路與網際網路｜重點流程圖',
      subtitle: '涵蓋 9-4 TCP/IP 與 OSI 參考模型對照、9-8 網頁設計四階段與 9-2 ADSL / HFC 寬頻上網架構圖',
      diagrams: [
        {
          id: 'ch9_tcpip',
          section: '9-4 TCP/IP 參考模型（P.9-16）',
          title: 'TCP/IP 四層模型與 OSI 七層對應圖',
          desc: 'TCP/IP 將 OSI 的 7~5 層整併為「應用層」、保留「傳輸層」與「網路層」，並將 2~1 層整併為「連結層」。請配對各層名稱與代表協定！',
          w: 880, h: 430,
          nodes: [
            { id: 'o7', x: 185, y: 70, w: 180, h: 42, shape: 'rect', label: '7 應用層', fill: '#fef08a', stroke: '#a16207', blank: false },
            { id: 'o6', x: 185, y: 118, w: 180, h: 42, shape: 'rect', label: '6 表達層', fill: '#fed7aa', stroke: '#c2410c', blank: false },
            { id: 'o5', x: 185, y: 166, w: 180, h: 42, shape: 'rect', label: '5 會議層', fill: '#fbcfe8', stroke: '#be185d', blank: false },
            { id: 'o4', x: 185, y: 222, w: 180, h: 44, shape: 'rect', label: '4 傳輸層', fill: '#ddd6fe', stroke: '#6d28d9', blank: false },
            { id: 'o3', x: 185, y: 274, w: 180, h: 44, shape: 'rect', label: '3 網路層', fill: '#bfdbfe', stroke: '#1d4ed8', blank: false },
            { id: 'o2', x: 185, y: 330, w: 180, h: 42, shape: 'rect', label: '2 資料連結層', fill: '#bae6fd', stroke: '#0369a1', blank: false },
            { id: 'o1', x: 185, y: 378, w: 180, h: 42, shape: 'rect', label: '1 實體層', fill: '#e2e8f0', stroke: '#475569', blank: false },

            { id: 't4', x: 470, y: 118, w: 190, h: 130, shape: 'rect', label: '4 應用層', fill: '#fef08a', stroke: '#a16207', blank: true },
            { id: 't3', x: 470, y: 222, w: 190, h: 44, shape: 'rect', label: '3 傳輸層', fill: '#ddd6fe', stroke: '#6d28d9', blank: true },
            { id: 't2', x: 470, y: 274, w: 190, h: 44, shape: 'rect', label: '2 網路層', fill: '#bfdbfe', stroke: '#1d4ed8', blank: true },
            { id: 't1', x: 470, y: 354, w: 190, h: 86, shape: 'rect', label: '1 連結層', fill: '#93c5fd', stroke: '#1e40af', blank: true },

            { id: 'p4', x: 730, y: 118, w: 230, h: 74, shape: 'rect', label: 'HTTP / FTP / DNS / SMTP / POP', fill: '#fffbeb', stroke: '#d97706', blank: true },
            { id: 'p3', x: 730, y: 222, w: 230, h: 44, shape: 'rect', label: 'TCP / UDP', fill: '#f5f3ff', stroke: '#7c3aed', blank: true },
            { id: 'p2', x: 730, y: 274, w: 230, h: 44, shape: 'rect', label: 'IP', fill: '#eff6ff', stroke: '#2563eb', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'o6', to: 't4', dashed: true, label: '' },
            { id: 'e2', from: 'o4', to: 't3', dashed: true, label: '' },
            { id: 'e3', from: 'o3', to: 't2', dashed: true, label: '' },
            { id: 'e4', from: 'o2', to: 't1', dashed: true, label: '' },
            { id: 'e5', from: 't4', to: 'p4', label: '' },
            { id: 'e6', from: 't3', to: 'p3', label: '' },
            { id: 'e7', from: 't2', to: 'p2', label: '' }
          ],
          distractors: ['表達層', 'ARP / MAC 實體層']
        },
        {
          id: 'ch9_web_design',
          section: '9-8-1 網頁設計的流程（P.9-31~32）',
          title: '網頁設計四階段流程圖',
          desc: '設計一個網站大致可分為四個連續階段。請依正確順序排入四個階段！',
          w: 880, h: 280,
          nodes: [
            { id: 'w1', x: 115, y: 140, w: 170, h: 76, shape: 'rect', label: '階段一：蒐集資料與規劃網站架構', fill: '#bae6fd', stroke: '#0284c7', blank: true },
            { id: 'w2', x: 330, y: 140, w: 170, h: 76, shape: 'rect', label: '階段二：網頁製作與測試', fill: '#bae6fd', stroke: '#0284c7', blank: true },
            { id: 'w3', x: 545, y: 140, w: 175, h: 76, shape: 'rect', label: '階段三：上傳 Web 伺服器並推廣', fill: '#bae6fd', stroke: '#0284c7', blank: true },
            { id: 'w4', x: 765, y: 140, w: 170, h: 76, shape: 'rect', label: '階段四：網站的更新與維護', fill: '#bae6fd', stroke: '#0284c7', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'w1', to: 'w2', label: '' },
            { id: 'e2', from: 'w2', to: 'w3', label: '' },
            { id: 'e3', from: 'w3', to: 'w4', label: '' }
          ],
          distractors: ['階段五：拆除伺服器']
        },
        {
          id: 'ch9_adsl',
          section: '9-2 連上網際網路的方式（圖 9.4a）',
          title: 'ADSL 寬頻上網連線架構圖',
          desc: 'ADSL 透過既有電話線同時傳輸語音與數據：由機房進入用戶端「ADSL 分波器」後，一路接電話，另一路經「ADSL 數據機」接至電腦！',
          w: 880, h: 360,
          nodes: [
            { id: 'isp', x: 110, y: 270, w: 136, h: 52, shape: 'rect', label: '服務廠商機房', fill: '#e2e8f0', stroke: '#334155', blank: false },
            { id: 'pub', x: 110, y: 120, w: 140, h: 54, shape: 'rect', label: '機房端公眾網路', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'spl', x: 375, y: 120, w: 155, h: 52, shape: 'rect', label: 'ADSL 分波器', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'tel', x: 735, y: 120, w: 130, h: 50, shape: 'rect', label: '電話', fill: '#f1f5f9', stroke: '#475569', blank: true },
            { id: 'mdm', x: 430, y: 260, w: 150, h: 52, shape: 'rect', label: 'ADSL 數據機', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'pc', x: 735, y: 260, w: 142, h: 52, shape: 'rect', label: '用戶端設備 PC', fill: '#dbeafe', stroke: '#1d4ed8', blank: false }
          ],
          edges: [
            { id: 'e1', from: 'isp', to: 'pub', label: '' },
            { id: 'e2', from: 'pub', to: 'spl', label: '' },
            { id: 'e3', from: 'spl', to: 'tel', label: '電話線', lx: 560, ly: 100, blank: true },
            { id: 'e4', from: 'spl', to: 'mdm', label: '' },
            { id: 'e5', from: 'mdm', to: 'pc', label: '網路線', lx: 585, ly: 240, blank: true }
          ],
          distractors: ['纜線數據機 (Cable Modem)', '同軸電纜']
        },
        {
          id: 'ch9_hfc',
          section: '9-2 連上網際網路的方式（圖 9.4b）',
          title: 'Cable Modem / HFC 寬頻上網架構圖',
          desc: '有線電視業者透過 HFC（混合式光纖同軸電纜網路）送達用戶端「分配器」，分別連接家用電視、纜線數據機與機上盒！',
          w: 880, h: 380,
          nodes: [
            { id: 'he', x: 115, y: 110, w: 136, h: 48, shape: 'rect', label: '頭端機房', fill: '#fed7aa', stroke: '#c2410c', blank: false },
            { id: 'hfc', x: 115, y: 235, w: 158, h: 72, shape: 'rect', label: 'HFC 光纖同軸電纜網路', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 'sp', x: 375, y: 120, w: 124, h: 52, shape: 'rect', label: '分配器', fill: '#e2e8f0', stroke: '#334155', blank: true },
            { id: 'tv', x: 720, y: 80, w: 132, h: 48, shape: 'rect', label: '家用電視', fill: '#f1f5f9', stroke: '#475569', blank: false },
            { id: 'cm', x: 475, y: 215, w: 158, h: 52, shape: 'rect', label: '纜線數據機 (Cable Modem)', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'pc', x: 720, y: 215, w: 132, h: 48, shape: 'rect', label: '個人電腦', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'stb', x: 475, y: 315, w: 158, h: 52, shape: 'rect', label: '機上盒 (Set Top Box)', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'vod', x: 720, y: 315, w: 132, h: 48, shape: 'rect', label: '電影上網', fill: '#f3e8ff', stroke: '#6b21a8', blank: false }
          ],
          edges: [
            { id: 'e1', from: 'he', to: 'hfc', label: '' },
            { id: 'e2', from: 'hfc', to: 'sp', label: '' },
            { id: 'e3', from: 'sp', to: 'tv', label: '' },
            { id: 'e4', from: 'sp', to: 'cm', label: '' },
            { id: 'e5', from: 'cm', to: 'pc', label: '' },
            { id: 'e6', from: 'cm', to: 'stb', label: '' },
            { id: 'e7', from: 'stb', to: 'vod', label: '' }
          ],
          distractors: ['ADSL 分波器', '無線基地台 (AP)']
        }
      ]
    },

    ch10: {
      id: 'ch10',
      title: 'Ch10 資訊安全｜重點流程圖',
      subtitle: '涵蓋 10-1 主動/被動攻擊、10-5 對稱加密、非對稱加密、數位簽章完整流程、10-6 防火牆與代理人伺服器',
      diagrams: [
        {
          id: 'ch10_attacks',
          section: '10-1-1 安全攻擊（P.10-3）',
          title: '主動式攻擊 vs 被動式攻擊比較圖',
          desc: '主動式攻擊會「攔截並竄改訊息」影響資料完整性；被動式攻擊僅「偷窺訊息」而不改動內容，破壞保密性！',
          w: 880, h: 390,
          nodes: [
            { id: 'a1', x: 115, y: 120, w: 108, h: 50, shape: 'rect', label: '甲方（發訊）', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'n1', x: 440, y: 120, w: 130, h: 54, shape: 'cloud', label: '網路', fill: '#f1f5f9', stroke: '#64748b', blank: false },
            { id: 'b1', x: 765, y: 120, w: 108, h: 50, shape: 'rect', label: '乙方（收訊）', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'act', x: 440, y: 40, w: 196, h: 44, shape: 'rect', label: '主動式攻擊：攔截並竄改訊息', fill: '#fee2e2', stroke: '#dc2626', blank: true },

            { id: 'a2', x: 115, y: 315, w: 108, h: 50, shape: 'rect', label: '甲方（發訊）', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'n2', x: 440, y: 315, w: 130, h: 54, shape: 'cloud', label: '網路', fill: '#f1f5f9', stroke: '#64748b', blank: false },
            { id: 'b2', x: 765, y: 315, w: 108, h: 50, shape: 'rect', label: '乙方（收訊）', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'pas', x: 440, y: 230, w: 186, h: 44, shape: 'rect', label: '被動式攻擊：偷窺訊息', fill: '#fef3c7', stroke: '#b45309', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'a1', to: 'n1', label: '' },
            { id: 'e2', from: 'n1', to: 'act', label: '攔截', lx: 392, ly: 82, blank: true },
            { id: 'e3', from: 'act', to: 'n1', label: '竄改後送出', lx: 500, ly: 82, blank: true },
            { id: 'e4', from: 'n1', to: 'b1', label: '' },
            { id: 'e5', from: 'a2', to: 'n2', label: '' },
            { id: 'e6', from: 'n2', to: 'pas', label: '旁路竊聽', lx: 492, ly: 272, blank: true },
            { id: 'e7', from: 'n2', to: 'b2', label: '' }
          ],
          distractors: ['數位憑證驗證', '完整備份']
        },
        {
          id: 'ch10_symmetric',
          section: '10-5-1 對稱式加密（P.10-21）',
          title: '對稱式加密（秘密金鑰）流程圖',
          desc: '發訊端（甲方）與收訊端（乙方）共用同一把不公開的「秘密金鑰」進行加密與解密。請填入完整加解密流程！',
          w: 880, h: 330,
          nodes: [
            { id: 'alice', x: 95, y: 215, w: 108, h: 54, shape: 'rect', label: '甲方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'enc', x: 315, y: 215, w: 120, h: 50, shape: 'rect', label: '加密', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'dec', x: 565, y: 215, w: 120, h: 50, shape: 'rect', label: '解密', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'bob', x: 785, y: 215, w: 108, h: 54, shape: 'rect', label: '乙方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'key', x: 440, y: 82, w: 164, h: 48, shape: 'oval', label: '🔑 秘密金鑰（共用）', fill: '#fef9c3', stroke: '#a16207', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'alice', to: 'enc', label: '本文（明文）', lx: 205, ly: 192, blank: true },
            { id: 'e2', from: 'enc', to: 'dec', label: '密文', lx: 440, ly: 192, blank: true },
            { id: 'e3', from: 'dec', to: 'bob', label: '本文（明文）', lx: 675, ly: 192, blank: false },
            { id: 'e4', from: 'key', to: 'enc', label: '' },
            { id: 'e5', from: 'key', to: 'dec', label: '' }
          ],
          distractors: ['乙方的公鑰', '雜湊摘要']
        },
        {
          id: 'ch10_asymmetric',
          section: '10-5-2 非對稱式加密（P.10-22）',
          title: '非對稱式加密（公鑰／私鑰）雙情境圖',
          desc: '上方 (a) 追求保密性：用「乙方公鑰」加密、「乙方私鑰」解密；下方 (b) 證明來源：用「甲方私鑰」加密、「甲方公鑰」解密！',
          w: 880, h: 420,
          nodes: [
            { id: 'a1', x: 95, y: 145, w: 96, h: 48, shape: 'rect', label: '(a) 甲方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'e1', x: 315, y: 145, w: 112, h: 46, shape: 'rect', label: '加密', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'd1', x: 565, y: 145, w: 112, h: 46, shape: 'rect', label: '解密', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'b1', x: 785, y: 145, w: 96, h: 48, shape: 'rect', label: '乙方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'k1', x: 315, y: 55, w: 148, h: 42, shape: 'oval', label: '🔑 乙方的公鑰', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'k2', x: 565, y: 55, w: 148, h: 42, shape: 'oval', label: '🔑 乙方的私鑰', fill: '#bae6fd', stroke: '#0369a1', blank: true },

            { id: 'a2', x: 95, y: 350, w: 96, h: 48, shape: 'rect', label: '(b) 甲方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'e2', x: 315, y: 350, w: 112, h: 46, shape: 'rect', label: '加密', fill: '#fef3c7', stroke: '#b45309', blank: false },
            { id: 'd2', x: 565, y: 350, w: 112, h: 46, shape: 'rect', label: '解密', fill: '#fef3c7', stroke: '#b45309', blank: false },
            { id: 'b2', x: 785, y: 350, w: 96, h: 48, shape: 'rect', label: '乙方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'k3', x: 315, y: 260, w: 148, h: 42, shape: 'oval', label: '🔑 甲方的私鑰', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 'k4', x: 565, y: 260, w: 148, h: 42, shape: 'oval', label: '🔑 甲方的公鑰', fill: '#dcfce7', stroke: '#15803d', blank: true }
          ],
          edges: [
            { id: 'l1', from: 'a1', to: 'e1', label: '本文', lx: 205, ly: 128 },
            { id: 'l2', from: 'e1', to: 'd1', label: '密文（保密性）', lx: 440, ly: 128 },
            { id: 'l3', from: 'd1', to: 'b1', label: '本文', lx: 675, ly: 128 },
            { id: 'l4', from: 'k1', to: 'e1', label: '' },
            { id: 'l5', from: 'k2', to: 'd1', label: '' },

            { id: 'l6', from: 'a2', to: 'e2', label: '本文', lx: 205, ly: 333 },
            { id: 'l7', from: 'e2', to: 'd2', label: '密文（來源證明）', lx: 440, ly: 333 },
            { id: 'l8', from: 'd2', to: 'b2', label: '本文', lx: 675, ly: 333 },
            { id: 'l9', from: 'k3', to: 'e2', label: '' },
            { id: 'l10', from: 'k4', to: 'd2', label: '' }
          ],
          distractors: ['秘密金鑰（共用）']
        },
        {
          id: 'ch10_digital_sig',
          section: '10-5-3 數位簽章（P.10-23）',
          title: '數位簽章產生與驗證完整流程圖',
          desc: '甲方先對資訊做「雜湊函數運算」得摘要，再用「甲方私鑰」加密產生「簽署摘要」；乙方用「甲方公鑰」解密並重算雜湊，兩份摘要「比對」一致即驗證成功！',
          w: 880, h: 450,
          nodes: [
            { id: 'alice', x: 80, y: 235, w: 86, h: 48, shape: 'rect', label: '甲方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'msg', x: 225, y: 235, w: 100, h: 42, shape: 'rect', label: '資訊', fill: '#fef08a', stroke: '#a16207', blank: false },
            { id: 'h1', x: 225, y: 152, w: 132, h: 42, shape: 'rect', label: '雜湊函數運算', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'd1', x: 225, y: 74, w: 96, h: 42, shape: 'rect', label: '摘要', fill: '#f3e8ff', stroke: '#7e22ce', blank: true },
            { id: 'kpriv', x: 80, y: 74, w: 112, h: 40, shape: 'oval', label: '甲方的私鑰', fill: '#bae6fd', stroke: '#0369a1', blank: true },
            { id: 'enc', x: 390, y: 74, w: 98, h: 42, shape: 'rect', label: '加密', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'sig', x: 545, y: 74, w: 112, h: 44, shape: 'rect', label: '簽署摘要', fill: '#e2e8f0', stroke: '#334155', blank: true },

            { id: 'pkg', x: 590, y: 235, w: 196, h: 44, shape: 'rect', label: '資訊加上簽署摘要', fill: '#fef08a', stroke: '#a16207', blank: false },
            { id: 'bob', x: 800, y: 235, w: 86, h: 48, shape: 'rect', label: '乙方', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },

            { id: 'kpub', x: 320, y: 320, w: 112, h: 40, shape: 'oval', label: '甲方的公鑰', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'dec', x: 525, y: 320, w: 98, h: 42, shape: 'rect', label: '解密', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'h2', x: 685, y: 320, w: 132, h: 42, shape: 'rect', label: '雜湊函數運算', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'cmp', x: 605, y: 408, w: 146, h: 44, shape: 'diamond', label: '摘要比對', fill: '#fce7f3', stroke: '#be185d', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'alice', to: 'msg', label: '' },
            { id: 'e2', from: 'msg', to: 'h1', label: '' },
            { id: 'e3', from: 'h1', to: 'd1', label: '' },
            { id: 'e4', from: 'd1', to: 'enc', label: '' },
            { id: 'e5', from: 'kpriv', to: 'enc', curve: -28, label: '' },
            { id: 'e6', from: 'enc', to: 'sig', label: '' },
            { id: 'e7', from: 'sig', to: 'pkg', label: '' },
            { id: 'e8', from: 'msg', to: 'pkg', label: '' },
            { id: 'e9', from: 'pkg', to: 'bob', label: '' },
            { id: 'e10', from: 'pkg', to: 'dec', label: '' },
            { id: 'e11', from: 'kpub', to: 'dec', label: '' },
            { id: 'e12', from: 'pkg', to: 'h2', label: '' },
            { id: 'e13', from: 'dec', to: 'cmp', label: '摘要', lx: 540, ly: 372 },
            { id: 'e14', from: 'h2', to: 'cmp', label: '摘要', lx: 672, ly: 372 }
          ],
          distractors: ['乙方的私鑰', '秘密金鑰']
        },
        {
          id: 'ch10_firewall',
          section: '10-6-4 防火牆（P.10-31）',
          title: '防火牆封包過濾架構圖',
          desc: '防火牆連接私人網路與公眾網路，工作站只能與防火牆對談，再經由防火牆過濾封包並透過 IP 路由器連往網際網路！',
          w: 880, h: 350,
          nodes: [
            { id: 'ws1', x: 145, y: 100, w: 132, h: 48, shape: 'rect', label: '內部工作站 A', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'ws2', x: 145, y: 265, w: 132, h: 48, shape: 'rect', label: '內部工作站 B', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'fw', x: 405, y: 182, w: 150, h: 66, shape: 'rect', label: '防火牆 (Firewall)', fill: '#fee2e2', stroke: '#dc2626', blank: true },
            { id: 'rt', x: 615, y: 182, w: 134, h: 58, shape: 'rect', label: 'IP 路由器', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'inet', x: 795, y: 182, w: 136, h: 68, shape: 'cloud', label: '網際網路 (Internet)', fill: '#e0f2fe', stroke: '#0284c7', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'ws1', to: 'fw', bidir: true, label: '僅能與防火牆對談', lx: 270, ly: 118, blank: true },
            { id: 'e2', from: 'ws2', to: 'fw', bidir: true, label: '' },
            { id: 'e3', from: 'fw', to: 'rt', bidir: true, label: '過濾規則放行', lx: 510, ly: 152, blank: true },
            { id: 'e4', from: 'rt', to: 'inet', bidir: true, label: '' }
          ],
          distractors: ['集線器 (Hub)', '中繼器']
        },
        {
          id: 'ch10_firewall_proxy',
          section: '10-6-5 代理人伺服器（P.10-32）',
          title: '代理人伺服器（Proxy Server）四步驟運作流程圖',
          desc: '代理人伺服器位居私人網路與網際網路之間擔任中介角色：1. 要求服務 → 2. 轉送要求 → 3. 回應 → 4. 轉送回應！',
          w: 880, h: 330,
          nodes: [
            { id: 'lan', x: 135, y: 170, w: 156, h: 74, shape: 'cloud', label: '私人網路', fill: '#e2e8f0', stroke: '#475569', blank: true },
            { id: 'px', x: 440, y: 170, w: 168, h: 76, shape: 'rect', label: '代理人伺服器 (Proxy)', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'wan', x: 745, y: 170, w: 164, h: 74, shape: 'cloud', label: '網際網路 (Internet)', fill: '#dbeafe', stroke: '#1d4ed8', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'lan', to: 'px', curve: -26, label: '1. 要求服務', lx: 288, ly: 116, blank: true },
            { id: 'e2', from: 'px', to: 'wan', curve: -26, label: '2. 轉送要求', lx: 592, ly: 116, blank: true },
            { id: 'e3', from: 'wan', to: 'px', curve: -26, label: '3. 回應', lx: 592, ly: 224, blank: true },
            { id: 'e4', from: 'px', to: 'lan', curve: -26, label: '4. 轉送回應', lx: 288, ly: 224, blank: true }
          ],
          distractors: ['5. 雜湊簽章', '集線器 (Hub)']
        }
      ]
    },

    ch11: {
      id: 'ch11',
      title: 'Ch11 電子商務｜重點流程圖',
      subtitle: '涵蓋 11-2 B2C 與四大經營模式、11-4 現金式／加密信用卡／第三者認證付款流程與 11-5 SET 安全交易架構',
      diagrams: [
        {
          id: 'ch11_b2c',
          section: '11-2-1 B2C 電子商務（P.11-6）',
          title: 'B2C 電子商務五步驟交易流程圖',
          desc: '消費者上網購買後，商店通知物流業者送貨到府，並向金融機構請款，最後由金融機構向消費者清算！',
          w: 880, h: 400,
          nodes: [
            { id: 'cust', x: 145, y: 205, w: 124, h: 56, shape: 'oval', label: '消費者', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'shop', x: 735, y: 205, w: 136, h: 56, shape: 'rect', label: '網路商店', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'bank', x: 440, y: 65, w: 138, h: 54, shape: 'rect', label: '金融機構', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'logi', x: 440, y: 345, w: 138, h: 54, shape: 'rect', label: '物流業者', fill: '#f3e8ff', stroke: '#7e22ce', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'cust', to: 'shop', label: '1. 上網購買產品或服務', lx: 440, ly: 185, blank: true },
            { id: 'e2', from: 'shop', to: 'logi', label: '2. 通知送貨', lx: 620, ly: 295, blank: true },
            { id: 'e3', from: 'logi', to: 'cust', label: '3. 送貨到府', lx: 260, ly: 295, blank: true },
            { id: 'e4', from: 'shop', to: 'bank', label: '4. 請款', lx: 615, ly: 118, blank: true },
            { id: 'e5', from: 'bank', to: 'cust', label: '5. 清算', lx: 265, ly: 118, blank: true }
          ],
          distractors: ['6. 申請憑證', '認證中心']
        },
        {
          id: 'ch11_models',
          section: '11-2 電子商務的經營模式（P.11-10）',
          title: 'B2C / B2B / C2C / B2G 與三網（Internet/Intranet/Extranet）架構圖',
          desc: '企業內部使用 Intranet、企業與上下游廠商間為 B2B（Extranet），而 B2C、C2C、B2G 則透過 Internet 運作！',
          w: 880, h: 410,
          nodes: [
            { id: 'c', x: 145, y: 175, w: 124, h: 56, shape: 'oval', label: '消費者', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 'b', x: 440, y: 175, w: 136, h: 56, shape: 'rect', label: '企業', fill: '#fef3c7', stroke: '#b45309', blank: false },
            { id: 'g', x: 735, y: 175, w: 128, h: 56, shape: 'rect', label: '政府', fill: '#e2e8f0', stroke: '#334155', blank: false },
            { id: 's', x: 440, y: 345, w: 156, h: 54, shape: 'rect', label: '上下游廠商', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'c2c', x: 145, y: 65, w: 162, h: 44, shape: 'oval', label: 'C2C (Internet)', fill: '#e0f2fe', stroke: '#0284c7', blank: true },
            { id: 'intra', x: 440, y: 65, w: 162, h: 44, shape: 'oval', label: '企業內部 (Intranet)', fill: '#fce7f3', stroke: '#be185d', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'c', to: 'c2c', bidir: true, label: '' },
            { id: 'e2', from: 'b', to: 'intra', bidir: true, label: '' },
            { id: 'e3', from: 'c', to: 'b', bidir: true, label: 'B2C (Internet)', lx: 292, ly: 152, blank: true },
            { id: 'e4', from: 'b', to: 'g', bidir: true, label: 'B2G (Internet)', lx: 588, ly: 152, blank: true },
            { id: 'e5', from: 'b', to: 's', bidir: true, label: 'B2B (Extranet)', lx: 525, ly: 262, blank: true }
          ],
          distractors: ['G2C (VPN)', 'P2P (LAN)']
        },
        {
          id: 'ch11_ecash',
          section: '11-4-1 現金式電子付款系統（P.11-12~13）',
          title: '現金式電子付款 7 步驟流程圖',
          desc: '消費者先向金融機構 A 提領電子現金，購物後由商店向金融機構 B 驗證，兩金融機構完成授權清算後，付款並通知交易完成！',
          w: 880, h: 410,
          nodes: [
            { id: 'c', x: 160, y: 95, w: 132, h: 52, shape: 'oval', label: '消費者', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 's', x: 720, y: 95, w: 136, h: 52, shape: 'rect', label: '網路商店', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'ba', x: 160, y: 330, w: 146, h: 54, shape: 'rect', label: '金融機構 A', fill: '#fef3c7', stroke: '#b45309', blank: false },
            { id: 'bb', x: 720, y: 330, w: 146, h: 54, shape: 'rect', label: '金融機構 B', fill: '#fef3c7', stroke: '#b45309', blank: false }
          ],
          edges: [
            { id: 'e1', from: 'ba', to: 'c', label: '1. 提領電子現金', lx: 88, ly: 212, blank: true },
            { id: 'e2', from: 'c', to: 's', curve: -20, label: '2. 以電子現金購買商品', lx: 440, ly: 54, blank: true },
            { id: 'e3', from: 's', to: 'bb', curve: 22, label: '3. 驗證電子現金', lx: 798, ly: 212, blank: true },
            { id: 'e4', from: 'ba', to: 'bb', curve: -18, label: '4. 電子現金驗證授權', lx: 440, ly: 292, blank: true },
            { id: 'e5', from: 'bb', to: 'ba', curve: -18, label: '5. 清算', lx: 440, ly: 372, blank: true },
            { id: 'e6', from: 'bb', to: 's', curve: 22, label: '6. 付款', lx: 645, ly: 212, blank: true },
            { id: 'e7', from: 's', to: 'c', curve: -20, label: '7. 傳送交易完成訊息', lx: 440, ly: 138, blank: false }
          ],
          distractors: ['8. 寄發帳單']
        },
        {
          id: 'ch11_credit',
          section: '11-4-3 後付式：加密信用卡',
          title: '加密信用卡 8 步驟付款流程圖',
          desc: '消費者傳送加密信用卡給商店 → 收單機構向發卡機構驗證授權 → 完成交易、清算付款 → 最後由發卡機構寄發帳單給消費者繳款！',
          w: 880, h: 410,
          nodes: [
            { id: 'c', x: 165, y: 95, w: 132, h: 52, shape: 'oval', label: '消費者', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 's', x: 715, y: 95, w: 136, h: 52, shape: 'rect', label: '網路商店', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'iss', x: 165, y: 330, w: 146, h: 54, shape: 'rect', label: '發卡機構', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'acq', x: 715, y: 330, w: 146, h: 54, shape: 'rect', label: '收單機構', fill: '#f3e8ff', stroke: '#7e22ce', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'c', to: 's', curve: -20, label: '1. 購買並傳送加密信用卡', lx: 440, ly: 54, blank: true },
            { id: 'e2', from: 's', to: 'acq', curve: 22, label: '2. 驗證信用卡', lx: 794, ly: 212, blank: true },
            { id: 'e3', from: 'iss', to: 'acq', curve: -18, label: '3. 信用卡驗證授權', lx: 440, ly: 292, blank: true },
            { id: 'e4', from: 's', to: 'c', curve: -20, label: '4. 傳送交易完成訊息', lx: 440, ly: 138, blank: false },
            { id: 'e5', from: 'acq', to: 'iss', curve: -18, label: '5. 清算', lx: 440, ly: 372, blank: false },
            { id: 'e6', from: 'acq', to: 's', curve: 22, label: '6. 付款', lx: 642, ly: 212, blank: false },
            { id: 'e7', from: 'iss', to: 'c', curve: 22, label: '7. 寄發帳單', lx: 238, ly: 212, blank: true },
            { id: 'e8', from: 'c', to: 'iss', curve: 22, label: '8. 繳款', lx: 90, ly: 212, blank: true }
          ],
          distractors: ['1. 提領電子現金']
        },
        {
          id: 'ch11_third_party',
          section: '11-4-3 後付式：第三者認證',
          title: '第三者認證 6 步驟付款流程圖',
          desc: '消費者不直接給商店卡號，而是傳送「第三者認證帳戶」；由第三者認證機構向消費者再次確認付款後，再通知商店交易完成！',
          w: 880, h: 410,
          nodes: [
            { id: 'c', x: 165, y: 95, w: 132, h: 52, shape: 'oval', label: '消費者', fill: '#dbeafe', stroke: '#1d4ed8', blank: false },
            { id: 's', x: 715, y: 95, w: 136, h: 52, shape: 'rect', label: '網路商店', fill: '#dcfce7', stroke: '#15803d', blank: false },
            { id: 'fin', x: 165, y: 335, w: 146, h: 54, shape: 'rect', label: '金融系統', fill: '#e2e8f0', stroke: '#334155', blank: false },
            { id: 'tp', x: 715, y: 335, w: 166, h: 54, shape: 'rect', label: '第三者認證機構', fill: '#fef3c7', stroke: '#b45309', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'c', to: 's', curve: -20, label: '1. 購買並傳送認證帳戶', lx: 440, ly: 54, blank: true },
            { id: 'e2', from: 's', to: 'tp', curve: 22, label: '2. 驗證帳戶真偽及額度', lx: 790, ly: 215, blank: true },
            { id: 'e3', from: 'tp', to: 'c', curve: -24, label: '3. 詢問是否付款？', lx: 470, ly: 185, blank: true },
            { id: 'e4', from: 'c', to: 'tp', curve: -24, label: '4. 是，確定要付款', lx: 405, ly: 252, blank: true },
            { id: 'e5', from: 'tp', to: 's', curve: 22, label: '5. 傳送付款確認訊息', lx: 632, ly: 215, blank: true },
            { id: 'e6', from: 's', to: 'c', curve: -20, label: '6. 傳送交易完成訊息', lx: 440, ly: 138, blank: false },
            { id: 'e7', from: 'c', to: 'fin', bidir: true, label: '銀行/現金', lx: 112, ly: 220 },
            { id: 'e8', from: 'fin', to: 'tp', bidir: true, label: '' }
          ],
          distractors: ['寄發紙本帳單']
        },
        {
          id: 'ch11_set',
          section: '11-5 線上交易的安全機制（P.11-19~22）',
          title: 'SET 安全電子交易六大參與角色架構圖',
          desc: 'SET 機制整合 6 大角色：認證中心發放憑證給持卡人、網路商店與付款閘道，付款閘道再與金融網路中的發卡機構、收單機構連線！',
          w: 880, h: 410,
          nodes: [
            { id: 'ca', x: 380, y: 65, w: 146, h: 52, shape: 'rect', label: '認證中心 (CA)', fill: '#fef3c7', stroke: '#b45309', blank: true },
            { id: 'ch', x: 115, y: 265, w: 126, h: 54, shape: 'oval', label: '持卡人', fill: '#dbeafe', stroke: '#1d4ed8', blank: true },
            { id: 'ms', x: 350, y: 265, w: 132, h: 54, shape: 'rect', label: '網路商店', fill: '#dcfce7', stroke: '#15803d', blank: true },
            { id: 'pg', x: 575, y: 265, w: 140, h: 54, shape: 'rect', label: '付款閘道', fill: '#f3e8ff', stroke: '#7e22ce', blank: true },
            { id: 'iss', x: 785, y: 150, w: 132, h: 54, shape: 'rect', label: '發卡機構', fill: '#e0f2fe', stroke: '#0369a1', blank: true },
            { id: 'acq', x: 785, y: 335, w: 132, h: 54, shape: 'rect', label: '收單機構', fill: '#e0f2fe', stroke: '#0369a1', blank: true }
          ],
          edges: [
            { id: 'e1', from: 'ca', to: 'ch', label: '1 憑證', lx: 225, ly: 148 },
            { id: 'e2', from: 'ca', to: 'ms', label: '2 憑證', lx: 345, ly: 168 },
            { id: 'e3', from: 'ca', to: 'pg', label: '3 憑證', lx: 505, ly: 148 },
            { id: 'e4', from: 'ch', to: 'ms', bidir: true, label: '4~6, 8 訂購/確認', lx: 232, ly: 242 },
            { id: 'e5', from: 'ms', to: 'pg', bidir: true, label: '7, 9 授權請求/回覆', lx: 462, ly: 242 },
            { id: 'e6', from: 'pg', to: 'iss', bidir: true, label: '10 金融網路', lx: 690, ly: 186 },
            { id: 'e7', from: 'pg', to: 'acq', bidir: true, label: '' },
            { id: 'e8', from: 'iss', to: 'acq', bidir: true, label: '' }
          ],
          distractors: ['物流業者', '代理人伺服器']
        }
      ]
    }
  };

  // 優先讓原模式尚未涵蓋的「全新課本流程圖」先出現在無限闖關混池中
  const PRIORITY_ORDER = {
    ch10: ['ch10_attacks', 'ch10_firewall', 'ch10_firewall_proxy', 'ch10_symmetric', 'ch10_asymmetric', 'ch10_digital_sig'],
    ch11: ['ch11_ecash', 'ch11_credit', 'ch11_third_party', 'ch11_set', 'ch11_b2c', 'ch11_models']
  };
  Object.entries(PRIORITY_ORDER).forEach(([cid, order]) => {
    const pack = CHAPTER_PACKS[cid];
    if (!pack) return;
    pack.diagrams.sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
  });

  // =========================================================
  // 2. 無限闖關難度設定與通用工具
  // =========================================================
  function getCampaignProfile(level) {
    if (level <= 2) {
      return { name: '完整引導', cls: 'tier-beginner', blankRatio: 0.65, addDistractors: false, maxHints: 99, solutionMode: 'always', markWrong: true };
    }
    if (level <= 4) {
      return { name: '有限提示', cls: 'tier-intermediate', blankRatio: 0.85, addDistractors: false, maxHints: 2, solutionMode: 'always', markWrong: true };
    }
    if (level <= 6) {
      return { name: '模糊提示', cls: 'tier-advanced', blankRatio: 1.0, addDistractors: true, maxHints: 1, solutionMode: 'after2Fails', markWrong: true };
    }
    if (level <= 9) {
      return { name: '嚴格考驗', cls: 'tier-expert', blankRatio: 1.0, addDistractors: true, maxHints: 0, solutionMode: 'none', markWrong: true };
    }
    return { name: '無提示大師', cls: 'tier-master', blankRatio: 1.0, addDistractors: true, maxHints: 0, solutionMode: 'none', markWrong: false };
  }

  function shouldRunAtLevel(chapterId, level) {
    return Boolean(CHAPTER_PACKS[chapterId]) && Number(level) >= 2 && Number(level) % 3 === 2;
  }

  function hideStage(subjectElId) {
    const el = document.getElementById(subjectElId);
    if (el) el.classList.remove('in-diagram-stage');
  }

  function svgEl(tag, attrs = {}, text = null) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (text !== null) el.textContent = text;
    return el;
  }

  function shuffleArr(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function safeSetCapture(el, pid) { try { el.setPointerCapture(pid); } catch (_) {} }
  function safeReleaseCapture(el, pid) { try { if (el.hasPointerCapture && el.hasPointerCapture(pid)) el.releasePointerCapture(pid); } catch (_) {} }

  function ensureGhostEl() {
    let g = document.getElementById('diag-floating-ghost');
    if (!g) {
      g = document.createElement('div');
      g.id = 'diag-floating-ghost';
      g.className = 'floating-ghost';
      document.body.appendChild(g);
    }
    return g;
  }

  // =========================================================
  // 3. 無限闖關混池關卡引擎（每個章節共用同一組 DOM 控制器）
  // =========================================================
  const stageControllers = {};

  function getOrCreateController(chapterId, containerId) {
    const pack = CHAPTER_PACKS[chapterId];
    const root = document.getElementById(containerId);
    if (!pack || !root) return null;
    if (stageControllers[chapterId]) return stageControllers[chapterId];

    const st = {
      opts: null,
      level: 2,
      diagramIdx: 0,
      activeSlotKeys: new Set(),
      placements: {},
      armedLabel: null,
      gradeResult: null,
      wrongAttempts: 0,
      hintsUsed: 0,
      showSolution: false,
      viewedSolution: false,
      passedThisStage: false,
      cardOrder: []
    };

    function currentDiagram() { return pack.diagrams[st.diagramIdx]; }

    function getAllBlankableSlots(diag) {
      const slots = [];
      diag.nodes.forEach(n => { if (n.blank) slots.push({ key: `n:${n.id}`, kind: 'node', answer: n.label, x: n.x, y: n.y, w: n.w, h: n.h }); });
      diag.edges.forEach(e => { if (e.blank && e.label) slots.push({ key: `e:${e.id}`, kind: 'edge', answer: e.label, x: e.lx, y: e.ly, w: 146, h: 30 }); });
      return slots;
    }

    function getActiveSlots(diag) {
      return getAllBlankableSlots(diag).filter(s => st.activeSlotKeys.has(s.key));
    }

    function setupDiagram(idx) {
      st.diagramIdx = ((idx % pack.diagrams.length) + pack.diagrams.length) % pack.diagrams.length;
      st.placements = {};
      st.armedLabel = null;
      st.gradeResult = null;
      st.wrongAttempts = 0;
      st.hintsUsed = 0;
      st.showSolution = false;
      st.viewedSolution = false;
      st.passedThisStage = false;

      const diag = currentDiagram();
      const profile = getCampaignProfile(st.level);
      const allSlots = getAllBlankableSlots(diag);
      const targetCount = Math.max(2, Math.min(allSlots.length, Math.round(allSlots.length * profile.blankRatio)));
      const chosen = profile.blankRatio >= 1 ? allSlots : shuffleArr(allSlots).slice(0, targetCount);
      st.activeSlotKeys = new Set(chosen.map(s => s.key));

      const answers = chosen.map(s => s.answer);
      const extras = profile.addDistractors ? (diag.distractors || []) : [];
      st.cardOrder = shuffleArr([...new Set([...answers, ...extras])]);
    }

    root.innerHTML = `
      <div class="card challenge-card">
        <div class="challenge-top">
          <div class="level-badges">
            <button type="button" class="btn" data-role="btn-back-map">☰ 選關地圖</button>
            <span class="level-pill" data-role="level-pill">第 2 關</span>
            <span class="tier-pill" data-role="tier-pill">完整引導</span>
            <span class="level-pill" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;" data-role="sec-badge">課本流程圖</span>
          </div>
          <div class="challenge-metrics">
            <span data-role="metric-streak">連勝：0</span>
            <span data-role="metric-unlocked">已解鎖：第 1 關</span>
            <span data-role="metric-stars">本關最佳：☆☆☆</span>
          </div>
        </div>
        <div class="flow-mission-note" style="padding:10px 12px;">
          <div class="flow-mission-title" data-role="diag-title"></div>
          <div class="flow-mission-desc" data-role="diag-desc"></div>
        </div>
        <div class="feedback-banner" data-role="feedback-banner">
          <div data-role="feedback-text"></div>
        </div>
      </div>

      <div class="card flow-dock-bar" data-role="dock-card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:12.5px;font-weight:700;color:var(--text-muted);" data-role="dock-hint">
            拖曳卡片放入虛線槽位（手機可直接「輕點卡片 → 再點槽位」；點已填槽位可退回）
          </span>
          <div class="controls-group">
            <button type="button" class="btn primary" data-role="btn-check">✓ 送出答案檢查</button>
            <button type="button" class="btn" data-role="btn-hint">提示一格</button>
            <button type="button" class="btn" data-role="btn-solution">檢視解答</button>
            <button type="button" class="btn" data-role="btn-reroll">換一張流程圖</button>
            <button type="button" class="btn danger" data-role="btn-clear">清空重填</button>
            <button type="button" class="btn primary hidden" data-role="btn-next">下一關 →</button>
          </div>
        </div>
        <div class="flow-dock-row" data-role="card-dock"></div>
      </div>

      <div class="card diagram-card">
        <div class="svg-stage" style="cursor:default;">
          <svg data-role="diag-svg" xmlns="http://www.w3.org/2000/svg"></svg>
        </div>
      </div>
    `;

    const q = (role) => root.querySelector(`[data-role="${role}"]`);
    const btnBackMap = q('btn-back-map');
    const levelPill = q('level-pill');
    const tierPill = q('tier-pill');
    const secBadge = q('sec-badge');
    const metricStreak = q('metric-streak');
    const metricUnlocked = q('metric-unlocked');
    const metricStars = q('metric-stars');
    const titleEl = q('diag-title');
    const descEl = q('diag-desc');
    const fbBanner = q('feedback-banner');
    const fbText = q('feedback-text');
    const dockHint = q('dock-hint');
    const cardDock = q('card-dock');
    const btnCheck = q('btn-check');
    const btnHint = q('btn-hint');
    const btnSolution = q('btn-solution');
    const btnReroll = q('btn-reroll');
    const btnClear = q('btn-clear');
    const btnNext = q('btn-next');
    const svg = q('diag-svg');

    let dragState = null;

    function placeCardInSlot(slotKey, label) {
      if (st.showSolution) return;
      const diag = currentDiagram();
      const slots = getActiveSlots(diag);
      const neededCount = slots.filter(s => s.answer === label).length;
      const placedKeys = Object.entries(st.placements).filter(([, v]) => v === label).map(([k]) => k);
      if (placedKeys.length >= neededCount && !placedKeys.includes(slotKey)) {
        delete st.placements[placedKeys[0]];
      }
      st.placements[slotKey] = label;
      st.armedLabel = null;
      st.gradeResult = null;
      render();
    }

    function clientToSvg(clientX, clientY) {
      const rect = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      return {
        x: ((clientX - rect.left) / rect.width) * vb.width,
        y: ((clientY - rect.top) / rect.height) * vb.height,
        inside: clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
      };
    }

    function findHitSlot(svgX, svgY) {
      const slots = getActiveSlots(currentDiagram());
      let best = null, bestD = Infinity;
      slots.forEach(s => {
        const hw = Math.max(s.w / 2 + 14, 70);
        const hh = Math.max(s.h / 2 + 12, 28);
        if (Math.abs(svgX - s.x) <= hw && Math.abs(svgY - s.y) <= hh) {
          const d = Math.hypot(svgX - s.x, svgY - s.y);
          if (d < bestD) { bestD = d; best = s; }
        }
      });
      return best;
    }

    function bindCardChip(el, label) {
      const ghost = ensureGhostEl();
      el.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0 || st.showSolution) return;
        e.preventDefault();
        dragState = { label, pid: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, isTouch: e.pointerType === 'touch' };
        safeSetCapture(el, e.pointerId);
        const yOff = dragState.isTouch ? 56 : 16;
        ghost.style.display = 'inline-flex';
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY - yOff}px`;
        ghost.textContent = `放入：${label}`;
      });
      el.addEventListener('pointermove', (e) => {
        if (!dragState || dragState.pid !== e.pointerId) return;
        if (!dragState.moved && Math.hypot(e.clientX - dragState.sx, e.clientY - dragState.sy) > 6) dragState.moved = true;
        const yOff = dragState.isTouch ? 56 : 16;
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY - yOff}px`;
      });
      const cancel = (e) => {
        if (!dragState || dragState.pid !== e.pointerId) return;
        ghost.style.display = 'none';
        safeReleaseCapture(el, e.pointerId);
        dragState = null;
      };
      const finish = (e) => {
        if (!dragState || dragState.pid !== e.pointerId) return;
        const wasMoved = dragState.moved;
        ghost.style.display = 'none';
        safeReleaseCapture(el, e.pointerId);
        dragState = null;

        if (!wasMoved) {
          st.armedLabel = st.armedLabel === label ? null : label;
          render();
          if (st.armedLabel && window.innerWidth <= 760) {
            svg.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }
        const pt = clientToSvg(e.clientX, e.clientY);
        if (pt.inside) {
          const hit = findHitSlot(pt.x, pt.y);
          if (hit) placeCardInSlot(hit.key, label);
        }
      };
      el.addEventListener('pointerup', finish);
      el.addEventListener('pointercancel', cancel);
    }

    function computeAnchor(n1, n2) {
      const dx = n2.x - n1.x, dy = n2.y - n1.y;
      const hw = n1.w / 2, hh = n1.h / 2;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return { x: n1.x, y: n1.y };
      const sx = Math.abs(dx) > 0.01 ? hw / Math.abs(dx) : Infinity;
      const sy = Math.abs(dy) > 0.01 ? hh / Math.abs(dy) : Infinity;
      const t = Math.min(sx, sy);
      return { x: n1.x + dx * t, y: n1.y + dy * t };
    }

    function drawNodeShape(g, n, stroke, strokeW, fill) {
      const x = n.x - n.w / 2, y = n.y - n.h / 2;
      if (n.shape === 'oval') {
        g.appendChild(svgEl('rect', { x, y, width: n.w, height: n.h, rx: n.h / 2, ry: n.h / 2, fill, stroke, 'stroke-width': strokeW }));
      } else if (n.shape === 'diamond') {
        const pts = `${n.x},${y} ${n.x + n.w / 2},${n.y} ${n.x},${y + n.h} ${n.x - n.w / 2},${n.y}`;
        g.appendChild(svgEl('polygon', { points: pts, fill, stroke, 'stroke-width': strokeW }));
      } else if (n.shape === 'cloud') {
        g.appendChild(svgEl('rect', { x, y, width: n.w, height: n.h, rx: 24, ry: 24, fill, stroke, 'stroke-width': strokeW, 'stroke-dasharray': '5,2' }));
      } else if (n.shape === 'cylinder') {
        g.appendChild(svgEl('rect', { x, y: y + 10, width: n.w, height: n.h - 20, rx: 8, fill, stroke, 'stroke-width': strokeW }));
        g.appendChild(svgEl('ellipse', { cx: n.x, cy: y + 12, rx: n.w / 2, ry: 11, fill, stroke, 'stroke-width': strokeW }));
      } else {
        g.appendChild(svgEl('rect', { x, y, width: n.w, height: n.h, rx: 8, fill, stroke, 'stroke-width': strokeW }));
      }
    }

    function renderSvg() {
      const diag = currentDiagram();
      svg.setAttribute('viewBox', `0 0 ${diag.w} ${diag.h}`);
      svg.innerHTML = '';

      const defs = svgEl('defs');
      const mkArr = (id, color, rev = false) => {
        const m = svgEl('marker', {
          id, viewBox: '0 0 10 10', refX: rev ? '2' : '8', refY: '5',
          markerWidth: '7', markerHeight: '7', orient: 'auto'
        });
        m.appendChild(svgEl('path', { d: rev ? 'M 9 1 L 1 5 L 9 9 z' : 'M 1 1 L 9 5 L 1 9 z', fill: color }));
        return m;
      };
      const pfx = `dg_${chapterId}`;
      defs.appendChild(mkArr(`${pfx}_arr`, '#334155', false));
      defs.appendChild(mkArr(`${pfx}_arr_s`, '#334155', true));
      svg.appendChild(defs);

      const nodeMap = new Map(diag.nodes.map(n => [n.id, n]));
      const gr = st.gradeResult;

      // 1. 畫箭頭連線
      diag.edges.forEach(e => {
        const fn = nodeMap.get(e.from), tn = nodeMap.get(e.to);
        if (!fn || !tn) return;
        const p1 = computeAnchor(fn, tn);
        const p2 = computeAnchor(tn, fn);
        let dPath;
        if (e.curve) {
          const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
          const dx = p2.x - p1.x, dy = p2.y - p1.y;
          const len = Math.hypot(dx, dy) || 1;
          const cx = mx - (dy / len) * e.curve;
          const cy = my + (dx / len) * e.curve;
          dPath = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
        } else {
          dPath = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
        }

        const pathAttrs = {
          d: dPath, fill: 'none', stroke: '#334155', 'stroke-width': '2',
          'marker-end': `url(#${pfx}_arr)`
        };
        if (e.bidir) pathAttrs['marker-start'] = `url(#${pfx}_arr_s)`;
        if (e.dashed) pathAttrs['stroke-dasharray'] = '5,4';
        svg.appendChild(svgEl('path', pathAttrs));

        if (e.label && typeof e.lx === 'number' && typeof e.ly === 'number') {
          const key = `e:${e.id}`;
          const isInteractiveBlank = st.activeSlotKeys.has(key) && !st.showSolution;
          if (!isInteractiveBlank) {
            const isSolHighlight = st.showSolution && st.activeSlotKeys.has(key);
            const tw = Math.min(186, Math.max(58, e.label.length * 11 + 14));
            svg.appendChild(svgEl('rect', {
              x: e.lx - tw / 2, y: e.ly - 12, width: tw, height: 22, rx: 6,
              fill: isSolHighlight ? '#dcfce7' : 'rgba(255,255,255,0.92)',
              stroke: isSolHighlight ? '#15803d' : '#e2e8f0', 'stroke-width': isSolHighlight ? '1.6' : '1'
            }));
            svg.appendChild(svgEl('text', {
              x: e.lx, y: e.ly + 3.5, 'text-anchor': 'middle',
              'font-size': e.label.length > 10 ? '10.5' : '11.5', 'font-weight': '700',
              fill: isSolHighlight ? '#15803d' : '#1e293b', 'pointer-events': 'none'
            }, e.label));
          } else {
            const val = st.placements[key];
            const isWrong = gr && gr.wrongKeys?.has(key);
            const isOk = gr && gr.passed;
            const isArmed = Boolean(st.armedLabel);
            const bw = Math.max(118, val ? Math.min(180, val.length * 11 + 18) : 118);
            const g = svgEl('g', { style: 'cursor: pointer;' });
            g.appendChild(svgEl('rect', {
              x: e.lx - bw / 2, y: e.ly - 14, width: bw, height: 28, rx: 8,
              fill: isOk ? '#dcfce7' : (isWrong ? '#fee2e2' : (val ? '#eff6ff' : (isArmed ? '#dbeafe' : '#ffffff'))),
              stroke: isOk ? '#15803d' : (isWrong ? '#dc2626' : (isArmed ? '#2563eb' : (val ? '#2563eb' : '#64748b'))),
              'stroke-width': (isArmed || isWrong || isOk) ? '2.2' : '1.6',
              'stroke-dasharray': val ? '' : '5,3'
            }));
            g.appendChild(svgEl('text', {
              x: e.lx, y: e.ly + 4, 'text-anchor': 'middle',
              'font-size': val && val.length > 10 ? '10.5' : '11.5', 'font-weight': '700',
              fill: isWrong ? '#dc2626' : (val ? '#0f172a' : (isArmed ? '#1d4ed8' : '#64748b')),
              'pointer-events': 'none'
            }, val || (isArmed ? '點此放入' : '？步驟/條件')));
            g.addEventListener('pointerdown', (ev) => {
              if (!ev.isPrimary || ev.button !== 0) return;
              ev.stopPropagation();
              if (st.armedLabel) {
                placeCardInSlot(key, st.armedLabel);
              } else if (val) {
                delete st.placements[key];
                st.gradeResult = null;
                render();
              }
            });
            svg.appendChild(g);
          }
        }
      });

      // 2. 畫節點方塊／空槽
      diag.nodes.forEach(n => {
        const key = `n:${n.id}`;
        const isBlankQuiz = st.activeSlotKeys.has(key) && !st.showSolution;
        const isSolHighlight = st.showSolution && st.activeSlotKeys.has(key);
        const val = isBlankQuiz ? st.placements[key] : n.label;
        const isWrong = isBlankQuiz && gr && gr.wrongKeys?.has(key);
        const isOk = isBlankQuiz && gr && gr.passed;
        const isArmed = isBlankQuiz && Boolean(st.armedLabel);

        let fill = isSolHighlight ? '#dcfce7' : (n.fill || '#f8fafc');
        let stroke = isSolHighlight ? '#15803d' : (n.stroke || '#334155');
        let strokeW = isSolHighlight ? '2.2' : '1.8';

        if (isBlankQuiz) {
          fill = isOk ? '#dcfce7' : (isWrong ? '#fee2e2' : (val ? n.fill : (isArmed ? '#dbeafe' : '#ffffff')));
          stroke = isOk ? '#15803d' : (isWrong ? '#dc2626' : (isArmed ? '#2563eb' : (val ? '#2563eb' : '#64748b')));
          strokeW = (isArmed || isWrong || isOk) ? '2.5' : '1.8';
        }

        const g = svgEl('g', { style: isBlankQuiz ? 'cursor: pointer;' : '' });
        drawNodeShape(g, n, stroke, strokeW, fill);
        if (isBlankQuiz && !val) {
          const rect = g.firstChild;
          if (rect) rect.setAttribute('stroke-dasharray', '5,3');
        }

        const display = val || (isArmed ? '點此放入' : '？點擊或拖曳填入');
        const fontSize = display.length > 12 ? '11.5' : (display.length > 8 ? '12.5' : '13.5');
        g.appendChild(svgEl('text', {
          x: n.x, y: n.y + 4.5, 'text-anchor': 'middle',
          'font-size': fontSize, 'font-weight': val ? '700' : '600',
          fill: isWrong ? '#dc2626' : (isSolHighlight ? '#15803d' : (val ? '#0f172a' : (isArmed ? '#1d4ed8' : '#64748b'))),
          'pointer-events': 'none'
        }, display));

        if (isBlankQuiz) {
          g.addEventListener('pointerdown', (ev) => {
            if (!ev.isPrimary || ev.button !== 0) return;
            ev.stopPropagation();
            if (st.armedLabel) {
              placeCardInSlot(key, st.armedLabel);
            } else if (val) {
              delete st.placements[key];
              st.gradeResult = null;
              render();
            }
          });
        }
        svg.appendChild(g);
      });
    }

    function gradeCurrent() {
      const diag = currentDiagram();
      const slots = getActiveSlots(diag);
      const profile = getCampaignProfile(st.level);
      const wrongKeys = new Set();
      let emptyCount = 0;

      slots.forEach(s => {
        const got = st.placements[s.key];
        if (!got) { emptyCount++; wrongKeys.add(s.key); }
        else if (got !== s.answer) wrongKeys.add(s.key);
      });

      if (wrongKeys.size === 0) {
        const earned = (st.viewedSolution || st.wrongAttempts >= 3) ? 1 : (st.wrongAttempts === 0 && st.hintsUsed === 0 ? 3 : 2);
        st.passedThisStage = true;
        if (st.opts && typeof st.opts.onPass === 'function') {
          st.opts.onPass(earned);
        }
        const meta = st.opts && typeof st.opts.getMeta === 'function' ? st.opts.getMeta() : { unlockedLevel: st.level + 1 };
        st.gradeResult = {
          passed: true, type: 'success', wrongKeys: new Set(),
          msg: `恭喜通過第 ${st.level} 關（${'★'.repeat(earned)}${'☆'.repeat(3 - earned)}）！「${diag.title}」完全正確，已解鎖第 ${meta.unlockedLevel} 關！`
        };
      } else {
        st.wrongAttempts += 1;
        if (st.opts && typeof st.opts.onFail === 'function') {
          st.opts.onFail();
        }
        const visibleWrong = profile.markWrong ? wrongKeys : new Set();
        let msg;
        if (!profile.markWrong) {
          msg = '答案尚未完全正確（無提示大師模式不揭露錯誤位置，請獨立排查！）。';
        } else if (emptyCount > 0) {
          msg = `還有 ${emptyCount} 格未填入，或有放錯的卡片（已標紅，點紅格可退回重放）。`;
        } else {
          msg = `有 ${wrongKeys.size} 格位置不正確（已標紅），點擊紅格即可退回重新配對！`;
        }
        st.gradeResult = { passed: false, type: 'error', wrongKeys: visibleWrong, msg };
      }
      render();
    }

    function giveHint() {
      const profile = getCampaignProfile(st.level);
      if (profile.maxHints <= 0 || st.hintsUsed >= profile.maxHints || st.showSolution) return;
      const diag = currentDiagram();
      const slots = getActiveSlots(diag);
      const target = slots.find(s => st.placements[s.key] !== s.answer);
      if (!target) return;
      st.hintsUsed += 1;
      placeCardInSlot(target.key, target.answer);
      st.gradeResult = { passed: false, type: 'info', wrongKeys: new Set(), msg: `提示 ${st.hintsUsed}：已為你自動填入「${target.answer}」！` };
      render();
    }

    function render() {
      const diag = currentDiagram();
      const slots = getActiveSlots(diag);
      const profile = getCampaignProfile(st.level);
      const meta = st.opts && typeof st.opts.getMeta === 'function'
        ? st.opts.getMeta()
        : { streak: 0, unlockedLevel: st.level, bestStars: 0 };

      levelPill.textContent = `第 ${st.level} 關`;
      tierPill.textContent = profile.name;
      tierPill.className = `tier-pill ${profile.cls}`;
      secBadge.textContent = `課本流程圖 · ${diag.section}`;

      metricStreak.textContent = `連勝：${meta.streak || 0}`;
      metricUnlocked.textContent = `已解鎖：第 ${meta.unlockedLevel || 1} 關`;
      const bs = Number(meta.bestStars || 0);
      metricStars.textContent = `本關最佳：${'★'.repeat(bs)}${'☆'.repeat(3 - bs)}`;

      titleEl.textContent = diag.title;
      descEl.textContent = diag.desc;

      const filledCount = slots.filter(s => Boolean(st.placements[s.key])).length;
      dockHint.textContent = st.showSolution
        ? '目前為標準解答檢視模式（再點一次「隱藏解答」即可繼續作答）'
        : (st.armedLabel
          ? `已選取卡片「${st.armedLabel}」— 請點擊下方虛線槽位放入（已填 ${filledCount}/${slots.length}）`
          : `拖曳卡片放入虛線槽位（手機輕點卡片 → 再點槽位；已填 ${filledCount}/${slots.length}）`);

      btnCheck.disabled = filledCount === 0 || st.showSolution;
      btnClear.disabled = filledCount === 0 || st.showSolution;

      if (profile.maxHints <= 0) {
        btnHint.disabled = true;
        btnHint.textContent = '無提示';
      } else {
        const left = profile.maxHints - st.hintsUsed;
        btnHint.disabled = left <= 0 || st.showSolution;
        btnHint.textContent = profile.maxHints >= 99 ? '提示一格' : `提示一格 (剩 ${Math.max(0, left)})`;
      }

      if (profile.solutionMode === 'none') {
        btnSolution.disabled = true;
        btnSolution.textContent = '禁看解答';
      } else if (profile.solutionMode === 'after2Fails' && st.wrongAttempts < 2 && !st.showSolution) {
        btnSolution.disabled = true;
        btnSolution.textContent = `錯 2 次可看解答 (${st.wrongAttempts}/2)`;
      } else {
        btnSolution.disabled = false;
        btnSolution.textContent = st.showSolution ? '隱藏解答' : '檢視解答';
      }

      btnNext.classList.toggle('hidden', !st.passedThisStage);

      cardDock.innerHTML = '';
      const placedValues = Object.values(st.placements);
      st.cardOrder.forEach(label => {
        const used = placedValues.includes(label);
        const chip = document.createElement('div');
        chip.className = `flow-dock-item${used ? ' placed' : ''}${st.armedLabel === label ? ' armed' : ''}`;
        chip.textContent = label;
        bindCardChip(chip, label);
        cardDock.appendChild(chip);
      });

      if (st.gradeResult) {
        fbBanner.className = `feedback-banner visible ${st.gradeResult.type}`;
        fbText.textContent = st.gradeResult.msg;
      } else {
        fbBanner.className = 'feedback-banner';
        fbText.textContent = '';
      }

      renderSvg();
    }

    btnBackMap.addEventListener('click', () => {
      if (st.opts && typeof st.opts.onBackMap === 'function') st.opts.onBackMap();
    });
    btnCheck.addEventListener('click', gradeCurrent);
    btnHint.addEventListener('click', giveHint);
    btnSolution.addEventListener('click', () => {
      const profile = getCampaignProfile(st.level);
      if (profile.solutionMode === 'none') return;
      if (profile.solutionMode === 'after2Fails' && st.wrongAttempts < 2 && !st.showSolution) return;
      st.showSolution = !st.showSolution;
      if (st.showSolution) st.viewedSolution = true;
      st.armedLabel = null;
      render();
    });
    btnReroll.addEventListener('click', () => {
      setupDiagram(st.diagramIdx + 1);
      render();
    });
    btnClear.addEventListener('click', () => {
      st.placements = {};
      st.armedLabel = null;
      st.gradeResult = null;
      render();
    });
    btnNext.addEventListener('click', () => {
      if (st.opts && typeof st.opts.onNextLevel === 'function') st.opts.onNextLevel();
    });

    const controller = {
      start(opts) {
        st.opts = opts;
        st.level = Number(opts.level) || 2;
        const idx = Math.floor(Math.max(0, st.level - 2) / 3) % pack.diagrams.length;
        setupDiagram(idx);
        const subjectEl = document.getElementById(opts.subjectElId);
        if (subjectEl) subjectEl.classList.add('in-diagram-stage');
        render();
      },
      render
    };
    stageControllers[chapterId] = controller;
    return controller;
  }

  function startCampaignStage(opts) {
    if (!opts || !opts.chapterId || !opts.containerId) return false;
    const ctrl = getOrCreateController(opts.chapterId, opts.containerId);
    if (!ctrl) return false;
    ctrl.start(opts);
    return true;
  }

  window.TextbookDiagrams = {
    shouldRunAtLevel,
    startCampaignStage,
    hideStage,
    getPackCount: (cid) => (CHAPTER_PACKS[cid] ? CHAPTER_PACKS[cid].diagrams.length : 0)
  };
})();
