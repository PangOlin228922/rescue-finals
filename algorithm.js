// =========================================================================
// 主主題 F：演算法問答闖關與動畫沙盒（Ch12 演算法）
// 闖關模式：純問答闖關（無限關 ∞），每關出 3~5 題 Ch12 演算法期末考點選擇題
// 自由動畫沙盒：保留二元搜尋／循序搜尋／氣泡排序／插入排序逐步動畫演示
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY = 'cs_algorithm_campaign_v1';
  const WORLD_SIZE = 15;

  const WORLD_THEMES = [
    { name: '世界 1：演算法基礎觀念' },
    { name: '世界 2：搜尋與排序實戰問答' },
    { name: '世界 3：複雜度與追蹤高手' },
    { name: '世界 4：演算法無盡考場' }
  ];

  // Ch12 演算法完整問答題庫（tier: 1 基礎 / 2 進階 / 3 高階追蹤與計算）
  const ALGO_QUESTIONS = [
    // --- Tier 1：基礎觀念 ---
    {
      id: 'a01', tier: 1, sec: '12-1 認識演算法',
      q: '一個合法的演算法必須符合五大條件，下列哪一項「不在」這五大條件之中？',
      options: ['輸入 (input) 與輸出 (output)', '明確性 (definiteness)', '有效性 (effectiveness) 與有限性 (finiteness)', '無限迴圈性 (infiniteness)'],
      answer: 3,
      explain: '演算法五大條件為：輸入、輸出、明確性、有效性與有限性（必須在有限步驟內終止）。'
    },
    {
      id: 'a02', tier: 1, sec: '12-1 歐幾里德演算法',
      q: '經典的「歐幾里德演算法（Euclidean Algorithm）」是用來求兩個正整數的什麼？',
      options: ['最大公因數 (GCD)', '最小公倍數 (LCM)', '質因數個數', '算術平均數'],
      answer: 0,
      explain: '歐幾里德演算法透過反覆以較大數 M 除以較小數 N 求餘數 R，當 R = 0 時 N 即為兩數的最大公因數。'
    },
    {
      id: 'a03', tier: 1, sec: '12-2 構思演算法',
      q: '資訊科學中解決問題的四個基本階段，依正確順序排列為何？',
      options: [
        '分析問題 → 想出演算法 → 擬定步驟並轉換成程式 → 評估精確度與潛力',
        '直接寫程式 → 分析問題 → 評估精確度 → 想出演算法',
        '想出演算法 → 評估精確度 → 分析問題 → 轉換成程式',
        '評估精確度 → 擬定步驟 → 分析問題 → 想出演算法'
      ],
      answer: 0,
      explain: '講義 12-2 四階段依序為：階段一分析問題、階段二想出演算法、階段三擬定步驟並轉成程式、階段四評估精確度及潛力。'
    },
    {
      id: 'a04', tier: 1, sec: '12-2 構思演算法',
      q: '在階段二想出演算法時，「將大問題逐步拆解、一層層細化為具體步驟」的方法稱為什麼？',
      options: ['循序漸進法 (stepwise refinement)', '反推法 (backward)', '嘗試錯誤法 (try and error)', '類推法'],
      answer: 0,
      explain: '12-2 常見構思方法包含：類推法、反推法 (backward)、循序漸進法 (stepwise refinement) 與嘗試錯誤法 (try and error)。'
    },
    {
      id: 'a05', tier: 1, sec: '12-3 演算法的結構',
      q: '任何結構化演算法通常皆由哪三種基本控制結構所組成？',
      options: [
        '序列 (sequence)、決策 (decision)、重覆 (repetition)',
        '輸入、處理、輸出',
        '編譯、連結、執行',
        '搜尋、排序、加密'
      ],
      answer: 0,
      explain: '演算法的三大基本結構為：序列 (sequence)、決策 (decision) 與重覆 (repetition)。'
    },
    {
      id: 'a06', tier: 1, sec: '12-4 演算法的表示方式',
      q: '講義 12-4 介紹的演算法兩大表示方式分別是什麼？',
      options: ['流程圖 (flowchart) 與虛擬碼 (pseudocode)', '機器碼與組合語言', '二進位與十六進位', '條碼與二維碼'],
      answer: 0,
      explain: '演算法常用「流程圖」（圖形符號）與「虛擬碼」（近似英文但語法更精確的描述）來表示。'
    },
    {
      id: 'a07', tier: 1, sec: '12-4-2 虛擬碼',
      q: '關於「虛擬碼 (pseudocode)」的敘述，下列何者正確？',
      options: [
        '以近似於英文但語法更為精確的方式描述問題解法，不拘泥於特定程式語言',
        '必須完全符合 C 語言編譯器語法才能算虛擬碼',
        '只能用來表示序列結構，無法表示決策與重覆結構',
        '必須以幾何圖形符號繪製而成'
      ],
      answer: 0,
      explain: '虛擬碼以類英文精確敘述表示序列、決策 (if-then-else) 與重覆 (while-end while) 結構。'
    },
    {
      id: 'a08', tier: 1, sec: '12-5 反覆與遞迴',
      q: '關於「反覆 (iteration)」與「遞迴 (recursive)」的敘述，下列何者正確？',
      options: [
        '反覆以迴圈重覆執行；遞迴透過個個擊破呼叫自身，且必須有終止條件',
        '遞迴不需要終止條件也能自動停止',
        '反覆無法用來計算 n!（n 階層）',
        '遞迴完全不能改寫成反覆'
      ],
      answer: 0,
      explain: '反覆以迴圈 (loop) 重覆執行指令；遞迴將問題分割為小問題並呼叫自己，且必須有終止條件（如 n == 0 回傳 1）。'
    },
    {
      id: 'a09', tier: 1, sec: '12-6 演算法的技巧',
      q: '下列哪一組「全部」屬於講義 12-6 列舉的五大演算法設計技巧？',
      options: [
        '暴力法、個個擊破法、動態規劃法、貪婪法、回溯法',
        '循序搜尋、二元搜尋、插入排序、氣泡排序、雜湊法',
        '輸入、輸出、明確性、有效性、有限性',
        '序列、決策、重覆、流程圖、虛擬碼'
      ],
      answer: 0,
      explain: '12-6 五大演算法技巧為：暴力法 (brute force)、個個擊破法 (divide and conquer)、動態規劃法 (dynamic programming)、貪婪法 (greedy method)、回溯法 (backtracking)。'
    },
    {
      id: 'a10', tier: 1, sec: '12-6 演算法的技巧',
      q: '講義 12-6 中，經典的「八皇后問題（8-Queens）」是哪一種演算法技巧的代表範例？',
      options: ['回溯法 (backtracking)', '貪婪法 (greedy method)', '暴力法 (brute force)', '動態規劃法 (dynamic programming)'],
      answer: 0,
      explain: '八皇后問題在擺放遇到衝突時會退回上一步另尋可行位置，是「回溯法 (backtracking)」的經典範例。'
    },

    // --- Tier 2：搜尋、排序與複雜度核心 ---
    {
      id: 'a11', tier: 2, sec: '12-7 搜尋演算法',
      q: '關於「循序搜尋 (sequential search)」，下列敘述何者正確？',
      options: [
        '又稱線性搜尋 (linear search)，從頭一筆一筆往下找，資料不需要事先排序',
        '資料必須先由小到大排序才能使用循序搜尋',
        '每次比對都能排除一半的資料',
        '找不到資料時依課本程式會回傳 0'
      ],
      answer: 0,
      explain: '循序搜尋不需事先排序，從索引 0 逐筆比對，找不到時依課本程式回傳 -1。'
    },
    {
      id: 'a12', tier: 2, sec: '12-7 非循序搜尋',
      q: '下列哪一種演算法屬於「非循序搜尋 (nonsequential search)」？',
      options: ['二元搜尋與二元樹搜尋', '線性搜尋', '氣泡排序', '插入排序'],
      answer: 0,
      explain: '講義 12-7 指出非循序搜尋不會一筆一筆依序尋找，常見的有二元搜尋、二元樹搜尋等。'
    },
    {
      id: 'a13', tier: 2, sec: '12-7 二元搜尋前提',
      q: '使用「二元搜尋 (binary search)」之前，資料陣列必須先滿足什麼前提條件？',
      options: ['資料必須事先排序完成', '資料筆數必須是偶數', '陣列中不能包含 0', '資料必須完全隨機排列'],
      answer: 0,
      explain: '二元搜尋仰賴比較 list[middle] 與 key 的大小來捨棄左半或右半，因此資料必須先排序完成。'
    },
    {
      id: 'a14', tier: 2, sec: '12-8 排序演算法',
      q: '講義 12-8 指出，對多筆資料進行「排序 (sort)」通常有哪兩大目的？',
      options: [
        '幫助搜尋、在串列中進行比對',
        '壓縮檔案、加密通訊',
        '節省網路頻寬、防範病毒',
        '擴大記憶體容量、加快 CPU 時脈'
      ],
      answer: 0,
      explain: '排序的兩大目的：其一是幫助搜尋（例如讓二元搜尋可行），其二是在串列中進行比對。'
    },
    {
      id: 'a15', tier: 2, sec: '12-8-1 插入排序',
      q: '哪一種排序演算法的運作原理，最常被比喻為「整理手上撲克牌」——每次拿一張新牌插入前面已排好的牌中？',
      options: ['插入排序 (insertion sort)', '氣泡排序 (bubble sort)', '二元搜尋 (binary search)', '歐幾里德演算法'],
      answer: 0,
      explain: '插入排序從第二張牌 (i = 1) 開始，把新牌 next 與前方已排序資料比較並右移騰出空位插入。'
    },
    {
      id: 'a16', tier: 2, sec: '12-8-2 氣泡排序',
      q: '對 n 筆資料執行由小到大的「氣泡排序 (bubble sort)」，最多需分成幾個回合？第 i 回合結束時會有何結果？',
      options: [
        'n - 1 個回合；第 i 大的資料會浮現在從右邊數回來的第 i 個位置',
        'n 個回合；第 i 小的資料會移到最右邊',
        'log₂n 個回合；所有資料一次排好',
        '固定只需 2 個回合即可完成'
      ],
      answer: 0,
      explain: '氣泡排序將相鄰資料兩兩比較，共分 n - 1 回合，第 i 回合會將第 i 大的資料浮到右側倒數第 i 個位置。'
    },
    {
      id: 'a17', tier: 2, sec: '12-8-2 氣泡排序優化',
      q: '課本的氣泡排序程式中設有變數 flag，若某一回合結束後 flag 仍為 0，代表什麼意義？',
      options: [
        '該回合沒有發生任何交換，表示已排序完畢，可直接 break 提早結束',
        '陣列內所有數字都等於 0',
        '必須重新從頭多跑 n 次回合',
        '發生索引溢位錯誤'
      ],
      answer: 0,
      explain: 'flag 用來記錄該回合有無交換；若 flag 仍為 0 代表陣列已經有序，可立即 break 離開外層迴圈。'
    },
    {
      id: 'a18', tier: 2, sec: '12-9 分析演算法的複雜度',
      q: '分析演算法效能好壞時，通常會從哪兩個方面來評估複雜度？',
      options: [
        '時間複雜度 (time complexity) 與空間複雜度 (space complexity)',
        '程式碼行數與變數個數',
        'CPU 溫度與硬碟剩餘空間',
        '螢幕解析度與網路延遲'
      ],
      answer: 0,
      explain: '演算法複雜度分析主要針對時間複雜度（執行所需時間）與空間複雜度（所需記憶體空間）。'
    },
    {
      id: 'a19', tier: 2, sec: '12-9 漸進符號',
      q: '在時間複雜度的三種漸進符號中，O()、Ω()、Θ() 分別代表什麼？',
      options: [
        'O() 理論上限、Ω() 理論下限、Θ() 理論上下限',
        'O() 理論下限、Ω() 理論上限、Θ() 平均時間',
        'O() 空間大小、Ω() 時間大小、Θ() 迴圈次數',
        '三者意義完全相同'
      ],
      answer: 0,
      explain: 'O() (big-O) 為理論上限、Ω() (omega) 為理論下限、Θ() (theta) 為理論上下限。'
    },
    {
      id: 'a20', tier: 2, sec: '12-9 常見時間複雜度',
      q: '時間複雜度 O(log₂n)、O(n log₂n) 與 O(2ⁿ) 分別稱為什麼？',
      options: [
        '對數 (Logarithmic)、對數線性 (Log linear)、指數 (Exponential)',
        '線性 (Linear)、平方 (Quadratic)、立方 (Cubic)',
        '常數 (Constant)、線性 (Linear)、階層 (Factorial)',
        '指數 (Exponential)、對數 (Logarithmic)、常數 (Constant)'
      ],
      answer: 0,
      explain: 'O(log₂n) 為對數、O(n log₂n) 為對數線性、O(2ⁿ) 為指數、O(n!) 為階層。'
    },

    // --- Tier 3：高階追蹤、手算與比較 ---
    {
      id: 'a21', tier: 3, sec: '12-1 歐幾里德演算法追蹤',
      q: '以歐幾里德演算法求 M = 48, N = 18 的最大公因數，第一次與第二次求得的餘數 R 分別為何？最後最大公因數為何？',
      options: [
        '餘數依序為 12、6、0，最大公因數為 6',
        '餘數依序為 18、12、0，最大公因數為 12',
        '餘數依序為 10、8、0，最大公因數為 8',
        '餘數依序為 6、3、0，最大公因數為 3'
      ],
      answer: 0,
      explain: '48 ÷ 18 餘 12 → 18 ÷ 12 餘 6 → 12 ÷ 6 餘 0，當 R = 0 時回傳 N = 6。'
    },
    {
      id: 'a22', tier: 3, sec: '12-5 遞迴執行過程',
      q: '執行課本遞迴函式 factorial(3)（終止條件 factorial(0) = 1）時，總共呼叫幾次 factorial 函式（含最初呼叫）？最終傳回值為何？',
      options: ['共呼叫 4 次（3 → 2 → 1 → 0），最終傳回 6', '共呼叫 3 次，最終傳回 6', '共呼叫 4 次，最終傳回 3', '共呼叫 2 次，最終傳回 1'],
      answer: 0,
      explain: '依講義 Page 21：factorial(3) → factorial(2) → factorial(1) → factorial(0)=1，共呼叫 4 次，層層傳回 1×1=1、2×1=2、3×2=6。'
    },
    {
      id: 'a23', tier: 3, sec: '12-7 循序搜尋追蹤',
      q: '對陣列 list = [54, 2, 40, 22, 17, 22, 60, 35] 執行循序搜尋尋找 key = 22，程式會回傳哪一個索引值？共比較了幾次？',
      options: ['回傳索引 3，共比較 4 次', '回傳索引 5，共比較 6 次', '回傳索引 2，共比較 3 次', '回傳 -1，共比較 8 次'],
      answer: 0,
      explain: '從索引 0 依序比較 54、2、40、22，在第 4 次比較（索引 3）即命中第一個 22 並立刻停止回傳 3。'
    },
    {
      id: 'a24', tier: 3, sec: '12-7 二元搜尋追蹤',
      q: '在課本二元搜尋程式中，對已排序陣列 list = [6, 14, 23, 35, 48, 62, 79]（索引 0~6）尋找 key = 62，依 middle = (left + right) / 2 計算，前兩次比較到的索引依序為何？',
      options: ['索引 3（值 35）→ 索引 5（值 62，命中）', '索引 3（值 35）→ 索引 4（值 48）', '索引 4（值 48）→ 索引 5（值 62）', '索引 0（值 6）→ 索引 5（值 62）'],
      answer: 0,
      explain: '第 1 步：(0+6)/2 = 3，list[3]=35 < 62，更新 left = 4；第 2 步：(4+6)/2 = 5，list[5]=62 命中！'
    },
    {
      id: 'a25', tier: 3, sec: '12-7 二元搜尋分支',
      q: '課本二元搜尋程式中，當 COMPARE(list[middle], key) 傳回 1（表示 list[middle] > key，目標值較小）時，下一次遞迴應搜尋哪個區間？',
      options: ['binary_search(list, left, middle - 1, key)', 'binary_search(list, middle + 1, right, key)', 'binary_search(list, left, middle + 1, key)', '直接回傳 middle'],
      answer: 0,
      explain: '當中間值大於搜尋目標 key 時，目標只可能落在左半邊，故呼叫 binary_search(list, left, middle - 1, key)。'
    },
    {
      id: 'a26', tier: 3, sec: '12-8-1 插入排序實例',
      q: '對初始陣列 [5, 4, 3, 2, 1] 執行由小到大的「插入排序」，完成 i = 2（前 3 筆處理完畢）後的陣列狀態為何？',
      options: ['[3, 4, 5, 2, 1]', '[4, 3, 2, 1, 5]', '[1, 2, 3, 4, 5]', '[4, 5, 3, 2, 1]'],
      answer: 0,
      explain: 'i = 1 時 4 插入 5 前得 [4, 5, 3, 2, 1]；i = 2 時 3 插入 [4, 5] 前得 [3, 4, 5, 2, 1]。'
    },
    {
      id: 'a27', tier: 3, sec: '12-8-2 氣泡排序實例',
      q: '對初始陣列 [5, 4, 3, 2, 1] 執行由小到大的「氣泡排序」，完成「第 1 回合」後的陣列狀態為何？',
      options: ['[4, 3, 2, 1, 5]', '[3, 4, 5, 2, 1]', '[1, 5, 4, 3, 2]', '[4, 5, 3, 2, 1]'],
      answer: 0,
      explain: '第 1 回合相鄰兩兩交換，5 依序與 4, 3, 2, 1 交換一路浮到最右側，陣列變為 [4, 3, 2, 1, 5]。'
    },
    {
      id: 'a28', tier: 3, sec: '12-9 步驟計數表',
      q: '在講義 Page 13「分析加總演算法的程式步驟個數」表格中，迴圈標頭 for (i = 0; i < n; i++) 的執行頻率為多少？總步驟數為多少？',
      options: ['頻率為 n + 1，總步驟數為 2n + 3（時間複雜度 O(n)）', '頻率為 n，總步驟數為 n + 1', '頻率為 1，總步驟數為 O(1)', '頻率為 n²，總步驟數為 n² + 2'],
      answer: 0,
      explain: 'for 條件判斷最後會多檢查一次不成立才跳出，故頻率為 n + 1；加上迴圈體 n 次與初始化/回傳，總計 2n + 3 = O(n)。'
    },
    {
      id: 'a29', tier: 3, sec: '12-9 常見時間複雜度排序',
      q: '下列常見時間複雜度由小到大（執行速度由快到慢）的排序，何者完全正確？',
      options: [
        'O(1) < O(log₂n) < O(n) < O(n log₂n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)',
        'O(1) < O(n) < O(log₂n) < O(n²) < O(n log₂n) < O(2ⁿ) < O(n³) < O(n!)',
        'O(log₂n) < O(1) < O(n) < O(n²) < O(n log₂n) < O(n³) < O(n!) < O(2ⁿ)',
        'O(1) < O(log₂n) < O(n) < O(n²) < O(n³) < O(n log₂n) < O(2ⁿ) < O(n!)'
      ],
      answer: 0,
      explain: '課本 Page 15 經典排序：O(1) < O(log₂n) < O(n) < O(n log₂n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)。'
    },
    {
      id: 'a30', tier: 3, sec: '12-9 最佳／最差／平均情況',
      q: '對含有 n 個資料的陣列進行「循序搜尋」，其最佳情況、最差情況與平均情況的比較次數／時間複雜度為何？',
      options: [
        '最佳 O(1)（1 次）、最差 O(n)（n 次）、平均 O(n)（(n + 1) / 2 次）',
        '最佳 O(1)、最差 O(log₂n)、平均 O(log₂n)',
        '最佳 O(n)、最差 O(n²)、平均 O(n)',
        '最佳 O(1)、最差 O(n)、平均 O(1)'
      ],
      answer: 0,
      explain: '循序搜尋第一個就找到只需 1 次為 O(1)；最後一個才找到或找不到需 n 次為 O(n)；平均比較 (n + 1) / 2 次仍為 O(n)。'
    }
  ];

  function getHintProfile(level) {
    if (level <= 2) {
      return { tier: '新手暖身', assistLabel: '完整引導', assistClass: 'full', maxHints: 99, qCount: 3, passNeed: 2 };
    }
    if (level <= 4) {
      return { tier: '基礎實戰', assistLabel: '有限提示', assistClass: 'mid', maxHints: 2, qCount: 4, passNeed: 3 };
    }
    if (level <= 6) {
      return { tier: '進階運用', assistLabel: '模糊提示', assistClass: 'low', maxHints: 1, qCount: 4, passNeed: 3 };
    }
    if (level <= 9) {
      return { tier: '高階挑戰', assistLabel: '嚴格考驗', assistClass: 'strict', maxHints: 1, qCount: 5, passNeed: 4 };
    }
    return { tier: '演算法大師', assistLabel: '無提示大師', assistClass: 'none', maxHints: 0, qCount: 5, passNeed: 4 };
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function randomUniqueInts(count, minV, maxV) {
    const set = new Set();
    while (set.size < count) {
      set.add(minV + Math.floor(Math.random() * (maxV - minV + 1)));
    }
    return [...set];
  }

  // 自由沙盒：逐步演算法視覺化播放器（保留供考前複習使用）
  function buildSandboxFrames(algoType, initArr, key) {
    const frames = [];
    const arr = [...initArr];

    if (algoType === 'seq') {
      frames.push({ arr: [...arr], msg: `初始狀態：準備以循序搜尋尋找 key = ${key}` });
      let found = -1;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] === key) {
          found = i;
          frames.push({ arr: [...arr], active: [i], found: i, msg: `比較 list[${i}] = ${arr[i]} == ${key}，找到目標！回傳索引 ${i}。` });
          break;
        } else {
          frames.push({ arr: [...arr], active: [i], msg: `比較 list[${i}] = ${arr[i]} != ${key}，繼續往下一格搜尋。` });
        }
      }
      if (found === -1) {
        frames.push({ arr: [...arr], msg: `已掃描全部 ${arr.length} 筆資料皆未找到 ${key}，回傳 -1。` });
      }
    } else if (algoType === 'bin') {
      arr.sort((a, b) => a - b);
      let left = 0;
      let right = arr.length - 1;
      frames.push({ arr: [...arr], range: [left, right], msg: `陣列已排序完成，初始搜尋區間 left = ${left}, right = ${right}，目標 key = ${key}` });
      let found = -1;
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (arr[mid] === key) {
          found = mid;
          frames.push({ arr: [...arr], range: [left, right], active: [mid], found: mid, msg: `middle = Math.floor((${left}+${right})/2) = ${mid}，list[${mid}] = ${arr[mid]} == ${key}，命中目標！` });
          break;
        } else if (arr[mid] < key) {
          frames.push({ arr: [...arr], range: [left, right], active: [mid], msg: `middle = ${mid}，list[${mid}] = ${arr[mid]} < ${key}，排除左半邊，更新 left = ${mid + 1}` });
          left = mid + 1;
        } else {
          frames.push({ arr: [...arr], range: [left, right], active: [mid], msg: `middle = ${mid}，list[${mid}] = ${arr[mid]} > ${key}，排除右半邊，更新 right = ${mid - 1}` });
          right = mid - 1;
        }
      }
      if (found === -1) {
        frames.push({ arr: [...arr], range: [left, right], msg: `left (${left}) > right (${right})，搜尋區間為空，回傳 -1。` });
      }
    } else if (algoType === 'bubble') {
      const n = arr.length;
      frames.push({ arr: [...arr], sortedFrom: n, msg: `初始陣列 [${arr.join(', ')}]，準備執行氣泡排序（共最多 ${n - 1} 回合）。` });
      for (let pass = 0; pass < n - 1; pass++) {
        let swapped = false;
        for (let j = 0; j < n - 1 - pass; j++) {
          if (arr[j] > arr[j + 1]) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            swapped = true;
            frames.push({ arr: [...arr], active: [j, j + 1], sortedFrom: n - pass, msg: `第 ${pass + 1} 回合：list[${j}] > list[${j + 1}]，交換為 [${arr[j]}, ${arr[j + 1]}]` });
          } else {
            frames.push({ arr: [...arr], active: [j, j + 1], sortedFrom: n - pass, msg: `第 ${pass + 1} 回合：比較 list[${j}]=${arr[j]} 與 list[${j + 1}]=${arr[j + 1]}，不需交換` });
          }
        }
        frames.push({ arr: [...arr], sortedFrom: n - 1 - pass, msg: `第 ${pass + 1} 回合結束：${arr[n - 1 - pass]} 已浮至最右定位！` });
        if (!swapped) {
          frames.push({ arr: [...arr], sortedFrom: 0, msg: `本回合 flag = 0（無交換），提前判定排序完畢！` });
          break;
        }
      }
      frames.push({ arr: [...arr], sortedFrom: 0, msg: `氣泡排序全部完成：[${arr.join(', ')}]` });
    } else {
      const n = arr.length;
      frames.push({ arr: [...arr], sortedTo: 0, msg: `初始陣列 [${arr.join(', ')}]，將 list[0]=${arr[0]} 視為已排序的第一張牌。` });
      for (let i = 1; i < n; i++) {
        const next = arr[i];
        let j = i - 1;
        frames.push({ arr: [...arr], active: [i], sortedTo: i - 1, msg: `i = ${i}：取出新牌 next = ${next}，準備插入前方已排序區間` });
        while (j >= 0 && next < arr[j]) {
          arr[j + 1] = arr[j];
          j--;
        }
        arr[j + 1] = next;
        frames.push({ arr: [...arr], active: [j + 1], sortedTo: i, msg: `i = ${i} 完成：將 ${next} 插入索引 ${j + 1}，前 ${i + 1} 張牌已排好！` });
      }
      frames.push({ arr: [...arr], sortedTo: n - 1, msg: `插入排序全部完成：[${arr.join(', ')}]` });
    }
    return frames;
  }

  // =========================================================
  // 模組狀態
  // =========================================================
  let subMode = 'challenge'; // 'challenge' | 'free'
  let campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
  let view = 'map'; // 'map' | 'play'
  let worldPage = 0;

  let curLevel = 1;
  let questions = [];
  let qIdx = 0;
  let correctCount = 0;
  let answeredOpt = null;
  let eliminatedOpts = new Set(); // 本題使用 50/50 提示刪除的選項索引
  let hintsUsed = 0;
  let finished = false;
  let passed = false;
  let earnedStars = 0;
  let gradeResult = null;
  const masteredIds = new Set();

  // 自由沙盒狀態
  let freeAlgo = 'bin';
  let freeFrames = [];
  let freeStepIdx = 0;
  let freeTimer = null;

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

  function stopSandboxAuto() {
    if (freeTimer) {
      clearInterval(freeTimer);
      freeTimer = null;
    }
  }

  function initSandbox(algoType, useTextbook = false) {
    stopSandboxAuto();
    freeAlgo = algoType;
    let baseArr;
    let key = 22;
    if (useTextbook) {
      if (algoType === 'seq') {
        baseArr = [54, 2, 40, 22, 17, 22, 60, 35];
        key = 22;
      } else if (algoType === 'bin') {
        baseArr = [6, 14, 23, 35, 48, 62, 79];
        key = 62;
      } else {
        baseArr = [5, 4, 3, 2, 1];
      }
    } else {
      baseArr = randomUniqueInts(algoType === 'bin' || algoType === 'seq' ? 8 : 6, 3, 88);
      if (algoType === 'bin') baseArr.sort((a, b) => a - b);
      key = Math.random() < 0.75 ? baseArr[Math.floor(Math.random() * baseArr.length)] : 50;
    }
    freeFrames = buildSandboxFrames(algoType, baseArr, key);
    freeStepIdx = 0;
    render();
  }

  function pickLevelQuestions(level) {
    const profile = getHintProfile(level);
    let pool;
    if (level <= 2) {
      pool = ALGO_QUESTIONS.filter((q) => q.tier === 1);
    } else if (level <= 4) {
      pool = ALGO_QUESTIONS.filter((q) => q.tier <= 2);
    } else if (level <= 7) {
      pool = ALGO_QUESTIONS.filter((q) => q.tier >= 2);
    } else {
      pool = [...ALGO_QUESTIONS];
    }

    let unseen = pool.filter((q) => !masteredIds.has(q.id));
    if (unseen.length < profile.qCount) {
      pool.forEach((q) => masteredIds.delete(q.id));
      unseen = [...pool];
    }

    return shuffle(unseen).slice(0, profile.qCount).map((item) => {
      const indexed = item.options.map((text, idx) => ({ text, isAns: idx === item.answer }));
      const mixed = shuffle(indexed);
      return {
        id: item.id,
        sec: item.sec,
        q: item.q,
        options: mixed.map((x) => x.text),
        answer: mixed.findIndex((x) => x.isAns),
        explain: item.explain
      };
    });
  }

  function openMap() {
    stopSandboxAuto();
    subMode = 'challenge';
    view = 'map';
    worldPage = Math.floor((campaign.unlockedLevel - 1) / WORLD_SIZE);
    render();
  }

  let mockCallback = null;

  function startMockChallenge(opts) {
    stopSandboxAuto();
    mockCallback = opts && typeof opts.onResult === 'function' ? opts.onResult : null;
    subMode = 'challenge';
    view = 'play';
    curLevel = 15;
    const hardPool = ALGO_QUESTIONS.filter((q) => q.tier === 3);
    const forced = (opts && opts.algoId) ? hardPool.find((q) => q.id === opts.algoId) : null;
    const picked = forced || hardPool[Math.floor(Math.random() * hardPool.length)] || ALGO_QUESTIONS[0];
    const indexed = picked.options.map((text, idx) => ({ text, isAns: idx === picked.answer }));
    const mixed = shuffle(indexed);
    questions = [{
      id: picked.id,
      sec: picked.sec,
      q: picked.q,
      options: mixed.map((x) => x.text),
      answer: mixed.findIndex((x) => x.isAns),
      explain: picked.explain
    }];
    qIdx = 0;
    correctCount = 0;
    answeredOpt = null;
    eliminatedOpts = new Set();
    hintsUsed = 0;
    finished = false;
    passed = false;
    earnedStars = 0;
    gradeResult = null;
    render();
  }

  function endMockChallenge() {
    mockCallback = null;
    view = 'map';
    render();
  }

  function startLevel(level) {
    mockCallback = null;
    if (level > campaign.unlockedLevel) {
      showMapToast(`第 ${level} 關尚未解鎖，請先通過第 ${campaign.unlockedLevel} 關！`);
      return;
    }
    stopSandboxAuto();
    subMode = 'challenge';
    view = 'play';
    curLevel = level;
    questions = pickLevelQuestions(level);
    qIdx = 0;
    correctCount = 0;
    answeredOpt = null;
    eliminatedOpts = new Set();
    hintsUsed = 0;
    finished = false;
    passed = false;
    earnedStars = 0;
    gradeResult = null;
    render();
  }

  function showMapToast(msg) {
    if (!el.mapToast) return;
    el.mapToast.textContent = msg;
    el.mapToast.classList.remove('hidden');
    clearTimeout(showMapToast._t);
    showMapToast._t = setTimeout(() => el.mapToast.classList.add('hidden'), 2600);
  }

  function useHint5050() {
    if (finished || answeredOpt !== null) return;
    const profile = getHintProfile(curLevel);
    if (profile.maxHints <= 0 || hintsUsed >= profile.maxHints) return;
    if (eliminatedOpts.size > 0) return;

    const q = questions[qIdx];
    if (!q) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.answer);
    const toRemove = shuffle(wrongIndices).slice(0, 2);
    toRemove.forEach((i) => eliminatedOpts.add(i));
    hintsUsed++;
    gradeResult = {
      type: 'info',
      text: `提示已生效：已為本題刪去 2 個錯誤選項（50/50 刪去法）！`
    };
    render();
  }

  function answerQuestion(optIdx) {
    if (finished || answeredOpt !== null || eliminatedOpts.has(optIdx)) return;
    const q = questions[qIdx];
    if (!q) return;
    answeredOpt = optIdx;
    if (mockCallback) {
      gradeResult = null;
      render();
      mockCallback({ passed: optIdx === q.answer, final: true });
      return;
    }
    if (optIdx === q.answer) {
      correctCount++;
      masteredIds.add(q.id);
    }
    gradeResult = null;
    render();
  }

  function goNextQuestionOrFinish() {
    if (answeredOpt === null) return;
    if (qIdx + 1 < questions.length) {
      qIdx++;
      answeredOpt = null;
      eliminatedOpts = new Set();
      gradeResult = null;
      render();
      return;
    }

    // 結算本關
    const profile = getHintProfile(curLevel);
    finished = true;
    passed = correctCount >= profile.passNeed;
    if (passed) {
      if (correctCount === questions.length && hintsUsed === 0) earnedStars = 3;
      else if (correctCount === questions.length || correctCount >= profile.passNeed + 1) earnedStars = 2;
      else earnedStars = 2;
      if (correctCount < questions.length && hintsUsed > 0) earnedStars = 1;

      const prev = Number(campaign.stars[String(curLevel)] || 0);
      campaign.stars[String(curLevel)] = Math.max(prev, earnedStars);
      campaign.streak = (campaign.streak || 0) + 1;
      if (curLevel >= campaign.unlockedLevel) {
        campaign.unlockedLevel = curLevel + 1;
      }
      saveProgress();

      gradeResult = {
        type: 'success',
        text: `第 ${curLevel} 關通關成功！答對 ${correctCount} / ${questions.length} 題，獲得 ${'★'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}（已解鎖至第 ${campaign.unlockedLevel} 關）`
      };
    } else {
      earnedStars = 0;
      campaign.streak = 0;
      saveProgress();
      gradeResult = {
        type: 'error',
        text: `尚未過關：本關答對 ${correctCount} / ${questions.length} 題（需至少答對 ${profile.passNeed} 題），請點擊「重新挑戰本關」再試一次！`
      };
    }
    render();
    el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // =========================================================
  // 畫面渲染
  // =========================================================
  function renderQuizStage() {
    if (!el.stage) return;
    el.stage.innerHTML = '';
    const profile = getHintProfile(curLevel);

    if (finished) {
      const box = document.createElement('div');
      box.className = 'algo-quiz-summary';
      box.innerHTML = `
        <div class="algo-quiz-score">${correctCount} / ${questions.length}</div>
        <div class="algo-quiz-verdict">${passed ? `恭喜通過第 ${curLevel} 關！` : '差一點點就能過關了！'}</div>
        <div class="algo-quiz-sub">${passed ? `本關獲得 ${'★'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}，已自動保存進度。` : `本關需至少答對 ${profile.passNeed} 題才能解鎖下一關。`}</div>
      `;

      const acts = document.createElement('div');
      acts.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;';

      if (passed) {
        const btnN = document.createElement('button');
        btnN.type = 'button';
        btnN.className = 'btn success';
        btnN.textContent = `挑戰第 ${curLevel + 1} 關 →`;
        btnN.addEventListener('click', () => startLevel(curLevel + 1));
        acts.appendChild(btnN);
      }

      const btnR = document.createElement('button');
      btnR.type = 'button';
      btnR.className = 'btn primary';
      btnR.textContent = '重新挑戰本關';
      btnR.addEventListener('click', () => startLevel(curLevel));
      acts.appendChild(btnR);

      const btnM = document.createElement('button');
      btnM.type = 'button';
      btnM.className = 'btn';
      btnM.textContent = '回選關地圖';
      btnM.addEventListener('click', openMap);
      acts.appendChild(btnM);

      box.appendChild(acts);
      el.stage.appendChild(box);
      return;
    }

    const q = questions[qIdx];
    if (!q) return;

    // 進度列（模擬訓練隱藏章節考點，避免洩露提示）
    if (!mockCallback) {
      const strip = document.createElement('div');
      strip.className = 'algo-info-strip';
      strip.innerHTML = `
        <span class="algo-key-pill">第 ${qIdx + 1} / ${questions.length} 題</span>
        <span>章節考點：<strong>${q.sec}</strong></span>
        <span>已答對：<strong>${correctCount}</strong> 題（過關門檻：至少 <strong>${profile.passNeed}</strong> 題）</span>
      `;
      el.stage.appendChild(strip);
    }

    // 題目卡片
    const card = document.createElement('div');
    card.className = 'algo-quiz-card';

    const qText = document.createElement('div');
    qText.className = 'algo-quiz-question';
    qText.textContent = q.q;
    card.appendChild(qText);

    const optList = document.createElement('div');
    optList.className = 'algo-quiz-options';
    const letters = ['A', 'B', 'C', 'D'];

    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isElim = eliminatedOpts.has(idx);
      let cls = 'algo-quiz-opt';
      if (isElim) cls += ' is-eliminated';
      if (answeredOpt !== null) {
        if (idx === q.answer) cls += ' is-correct';
        else if (idx === answeredOpt) cls += ' is-wrong';
      }
      btn.className = cls;
      btn.disabled = answeredOpt !== null || isElim;
      btn.innerHTML = `<span class="algo-opt-letter">${letters[idx]}</span><span>${optText}</span>`;
      btn.addEventListener('click', () => answerQuestion(idx));
      optList.appendChild(btn);
    });
    card.appendChild(optList);

    // 作答後即時解析與下一題鈕
    if (answeredOpt !== null) {
      const isRight = answeredOpt === q.answer;
      const exp = document.createElement('div');
      exp.className = 'algo-quiz-explain ' + (isRight ? 'is-right' : 'is-wrong');
      exp.innerHTML = `
        <div class="algo-quiz-explain-head">${isRight ? '答對了！' : `答錯了！正確答案是 ${letters[q.answer]}`}</div>
        <div>${q.explain}</div>
      `;
      card.appendChild(exp);

      if (!mockCallback) {
        const nextRow = document.createElement('div');
        nextRow.style.cssText = 'display:flex;justify-content:flex-end;margin-top:12px;';
        const btnNextQ = document.createElement('button');
        btnNextQ.type = 'button';
        btnNextQ.id = 'btn-algo-next-q';
        btnNextQ.className = 'btn primary';
        btnNextQ.textContent = qIdx + 1 < questions.length ? '下一題 →' : '查看本關結算';
        btnNextQ.addEventListener('click', goNextQuestionOrFinish);
        nextRow.appendChild(btnNextQ);
        card.appendChild(nextRow);
      }
    }

    el.stage.appendChild(card);
  }

  function renderFreeStage() {
    if (!el.stage) return;
    el.stage.innerHTML = '';
    const frame = freeFrames[freeStepIdx] || { arr: [], msg: '' };

    const msgBox = document.createElement('div');
    msgBox.className = 'algo-info-strip';
    msgBox.innerHTML = `<span>步驟 <strong>${freeStepIdx + 1} / ${freeFrames.length}</strong></span><span>${frame.msg}</span>`;
    el.stage.appendChild(msgBox);

    const row = document.createElement('div');
    row.className = 'algo-array-row';
    (frame.arr || []).forEach((val, idx) => {
      const isAct = (frame.active || []).includes(idx);
      const isHit = frame.found === idx;
      const isSorted = (typeof frame.sortedFrom === 'number' && idx >= frame.sortedFrom) ||
                       (typeof frame.sortedTo === 'number' && idx <= frame.sortedTo);
      const outRange = frame.range && (idx < frame.range[0] || idx > frame.range[1]);

      const cell = document.createElement('div');
      cell.className = 'algo-cell' +
        (isHit ? ' is-hit' : (isAct ? ' is-selected' : (isSorted ? ' is-visited' : ''))) +
        (outRange ? ' is-dim' : '');
      cell.style.cursor = 'default';
      cell.innerHTML = `
        <span class="algo-cell-idx">[${idx}]</span>
        <span class="algo-cell-val">${val}</span>
        <span class="algo-cell-tag">${isHit ? '命中' : (isAct ? '比較中' : (isSorted ? '已排序' : (outRange ? '排除' : '')))}</span>
      `;
      row.appendChild(cell);
    });
    el.stage.appendChild(row);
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
    const profile = getHintProfile(curLevel);

    el.levelBadge.textContent = `第 ${curLevel} 關`;
    el.tierBadge.textContent = profile.tier;
    el.assistMeter.textContent = `輔助：${profile.assistLabel}`;
    el.assistMeter.className = 'assist-meter ' + profile.assistClass;

    el.streak.textContent = String(campaign.streak || 0);
    el.unlocked.textContent = String(campaign.unlockedLevel || 1);
    const best = Number(campaign.stars[String(curLevel)] || 0);
    el.bestStars.textContent = '★'.repeat(best) + '☆'.repeat(3 - best);

    el.puzzleTitle.textContent = `第 ${curLevel} 關：Ch12 演算法考點問答挑戰（共 ${questions.length} 題）`;
    el.goalTag.textContent = `過關條件：答對至少 ${profile.passNeed} / ${questions.length} 題`;
    el.puzzleDesc.textContent = '依序回答本關全部 Ch12 演算法選擇題，每題作答後即時顯示詳解，達標即可解鎖下一關！';
    el.checklistWrap.classList.add('hidden');

    if (gradeResult) {
      el.feedbackBanner.className = 'feedback-banner visible ' + gradeResult.type;
      el.feedbackText.textContent = gradeResult.text;
    } else {
      el.feedbackBanner.className = 'feedback-banner';
      el.feedbackText.textContent = '';
    }

    const hintsLeft = Math.max(0, profile.maxHints - hintsUsed);
    if (profile.maxHints === 0) {
      el.btnHint.disabled = true;
      el.btnHint.textContent = '無提示模式';
    } else {
      el.btnHint.disabled = hintsLeft <= 0 || finished || answeredOpt !== null || eliminatedOpts.size > 0;
      el.btnHint.textContent = profile.maxHints > 10 ? '50/50 刪去錯選項' : `刪去錯選項（剩 ${hintsLeft}）`;
    }

    el.btnNext.classList.toggle('hidden', !(finished && passed));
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
      renderQuizStage();
    } else {
      el.btnFreeBin.classList.toggle('primary', freeAlgo === 'bin');
      el.btnFreeSeq.classList.toggle('primary', freeAlgo === 'seq');
      el.btnFreeBubble.classList.toggle('primary', freeAlgo === 'bubble');
      el.btnFreeInsert.classList.toggle('primary', freeAlgo === 'insertion');
      el.btnFreePrev.disabled = freeStepIdx <= 0;
      el.btnFreeNext.disabled = freeStepIdx >= freeFrames.length - 1;
      el.btnFreePlay.textContent = freeTimer ? '暫停播放' : '自動播放';
      renderFreeStage();
    }
  }

  function bindEvents() {
    el.btnSubChallenge.addEventListener('click', () => {
      stopSandboxAuto();
      subMode = 'challenge';
      if (view !== 'play' || !questions.length) view = 'map';
      render();
    });
    el.btnSubFree.addEventListener('click', () => {
      subMode = 'free';
      if (!freeFrames.length) initSandbox(freeAlgo, true);
      else render();
    });

    el.btnMapContinue.addEventListener('click', () => startLevel(campaign.unlockedLevel));
    el.btnMapReset.addEventListener('click', () => {
      if (!confirm('確定要重置「演算法」的所有關卡進度與星數嗎？')) return;
      campaign = { unlockedLevel: 1, stars: {}, streak: 0 };
      saveProgress();
      worldPage = 0;
      render();
    });
    el.btnWorldPrev.addEventListener('click', () => { if (worldPage > 0) { worldPage--; render(); } });
    el.btnWorldNext.addEventListener('click', () => { worldPage++; render(); });

    el.btnBackMap.addEventListener('click', openMap);
    el.btnHint.addEventListener('click', useHint5050);
    el.btnReroll.addEventListener('click', () => startLevel(curLevel));
    el.btnNext.addEventListener('click', () => startLevel(curLevel + 1));

    // 自由動畫沙盒控制鈕
    el.btnFreeBin.addEventListener('click', () => initSandbox('bin', true));
    el.btnFreeSeq.addEventListener('click', () => initSandbox('seq', true));
    el.btnFreeBubble.addEventListener('click', () => initSandbox('bubble', true));
    el.btnFreeInsert.addEventListener('click', () => initSandbox('insertion', true));
    el.btnFreeRand.addEventListener('click', () => initSandbox(freeAlgo, false));
    el.btnFreePrev.addEventListener('click', () => {
      stopSandboxAuto();
      if (freeStepIdx > 0) { freeStepIdx--; render(); }
    });
    el.btnFreeNext.addEventListener('click', () => {
      stopSandboxAuto();
      if (freeStepIdx < freeFrames.length - 1) { freeStepIdx++; render(); }
    });
    el.btnFreePlay.addEventListener('click', () => {
      if (freeTimer) {
        stopSandboxAuto();
        render();
        return;
      }
      if (freeStepIdx >= freeFrames.length - 1) freeStepIdx = 0;
      freeTimer = setInterval(() => {
        if (freeStepIdx < freeFrames.length - 1) {
          freeStepIdx++;
          render();
        } else {
          stopSandboxAuto();
          render();
        }
      }, 950);
      render();
    });
  }

  function init() {
    if (initialized) return;
    el.btnSubChallenge = document.getElementById('algo-submode-challenge');
    el.btnSubFree = document.getElementById('algo-submode-free');
    el.mapPanel = document.getElementById('algo-map-panel');
    el.mapWorldHeading = document.getElementById('algo-map-world-heading');
    el.mapTotalStars = document.getElementById('algo-map-total-stars');
    el.btnMapContinue = document.getElementById('btn-algo-map-continue');
    el.btnMapReset = document.getElementById('btn-algo-map-reset');
    el.mapToast = document.getElementById('algo-map-toast');
    el.mapGrid = document.getElementById('algo-map-grid');
    el.btnWorldPrev = document.getElementById('btn-algo-world-prev');
    el.worldPageLabel = document.getElementById('algo-world-page-label');
    el.btnWorldNext = document.getElementById('btn-algo-world-next');

    el.playPanel = document.getElementById('algo-play-panel');
    el.btnBackMap = document.getElementById('btn-algo-back-map');
    el.levelBadge = document.getElementById('algo-level-badge');
    el.tierBadge = document.getElementById('algo-tier-badge');
    el.assistMeter = document.getElementById('algo-assist-meter');
    el.streak = document.getElementById('algo-streak');
    el.unlocked = document.getElementById('algo-unlocked');
    el.bestStars = document.getElementById('algo-best-stars');
    el.puzzleTitle = document.getElementById('algo-puzzle-title');
    el.goalTag = document.getElementById('algo-goal-tag');
    el.puzzleDesc = document.getElementById('algo-puzzle-desc');
    el.checklistWrap = document.getElementById('algo-checklist');
    el.feedbackBanner = document.getElementById('algo-feedback-banner');
    el.feedbackText = document.getElementById('algo-feedback-text');

    el.workspace = document.getElementById('algo-workspace');
    el.challengeControls = document.getElementById('algo-challenge-controls');
    el.freeControls = document.getElementById('algo-free-controls');
    el.btnHint = document.getElementById('btn-algo-hint');
    el.btnReroll = document.getElementById('btn-algo-reroll');
    el.btnNext = document.getElementById('btn-algo-next');

    el.btnFreeBin = document.getElementById('btn-algo-free-bin');
    el.btnFreeSeq = document.getElementById('btn-algo-free-seq');
    el.btnFreeBubble = document.getElementById('btn-algo-free-bubble');
    el.btnFreeInsert = document.getElementById('btn-algo-free-insert');
    el.btnFreeRand = document.getElementById('btn-algo-free-rand');
    el.btnFreePrev = document.getElementById('btn-algo-free-prev');
    el.btnFreeNext = document.getElementById('btn-algo-free-next');
    el.btnFreePlay = document.getElementById('btn-algo-free-play');

    el.stage = document.getElementById('algo-stage');
    if (!el.stage) return;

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

  window.AlgorithmModule = {
    init,
    render,
    reloadFromStorage,
    startMockChallenge,
    endMockChallenge,
    getState: () => ({ subMode, view, curLevel, questions, qIdx, correctCount, finished, passed, campaign })
  };
})();
