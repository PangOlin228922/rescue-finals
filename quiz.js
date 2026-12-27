// =========================================================================
// 搶救期末考｜過關考點隨機抽考引擎（每關結束隨機提問 1~3 題）
// 範圍嚴格對應講義考點：
//   模式 1（disk）：Ch6 作業系統
//   模式 2（flow）：Ch7 程式語言
//   模式 3（net） ：Ch8 網路通訊 ＋ Ch9 網際網路
// =========================================================================
(function () {
  'use strict';

  const SUBJECT_META = {
    disk: { name: '模式 1・Ch6 作業系統', tag: 'Ch6 考點抽考' },
    flow: { name: '模式 2・Ch7 程式語言', tag: 'Ch7 考點抽考' },
    net:  { name: '模式 3・Ch8 & Ch9 網路與網際網路', tag: 'Ch8–Ch9 考點抽考' },
    sec:  { name: '模式 4・Ch10 資訊安全', tag: 'Ch10 考點抽考' }
  };

  // 每題結構：{ id, sec, q, options: [4], answer: 0..3, explain }
  const QUESTION_BANK = {
    // =====================================================
    // Ch6 作業系統（對應模式 1：磁碟排程演算法）
    // =====================================================
    disk: [
      {
        id: 'c6_01', sec: '6-1 電腦軟體的類型',
        q: '下列哪一項「不屬於」系統軟體（system software）的三大類型？',
        options: ['作業系統 (OS)', '公用程式 (utility)', '程式開發工具', '橫向應用軟體'],
        answer: 3,
        explain: '系統軟體分為作業系統、公用程式與程式開發工具；橫向與縱向則屬於應用軟體的分類。'
      },
      {
        id: 'c6_02', sec: '6-2 智慧財產權與軟體授權',
        q: '在智慧財產權的各項權利中，與電腦軟體關係最密切的是哪一項？',
        options: ['著作權', '商標權', '產地標示', '工業設計'],
        answer: 0,
        explain: '與電腦軟體關係最密切的是著作權，內容涵蓋著作人格權與著作財產權兩部分。'
      },
      {
        id: 'c6_03', sec: '6-4 認識作業系統',
        q: '作業系統中負責協調與控制各項資源管理程式，以維持整個作業系統正常運作的核心程式稱為什麼？',
        options: ['核心 (kernel) 或監督程式', '公用程式 (utility)', '編譯程式 (compiler)', '驅動程式 (driver)'],
        answer: 0,
        explain: '負責協調控制各處理程式、維持整個作業系統運作的稱為核心 (kernel) 或監督程式 (supervisor program)。'
      },
      {
        id: 'c6_04', sec: '6-4 認識作業系統',
        q: '作業系統（OS）在電腦系統層級中位於哪兩者之間？',
        options: ['電腦硬體與應用軟體之間', 'CPU 與主記憶體之間', '使用者與網路設備之間', '公用程式與編譯器之間'],
        answer: 0,
        explain: '作業系統介於電腦硬體與應用軟體之間，負責提供執行環境並分配系統資源。'
      },
      {
        id: 'c6_05', sec: '6-5 作業系統的功能',
        q: '下列何者「不是」講義所列作業系統的三項主要功能之一？',
        options: ['分配系統資源', '提供執行應用軟體的環境', '提供使用者介面 (user interface)', '自動撰寫應用程式原始碼'],
        answer: 3,
        explain: '作業系統三大主要功能為：分配系統資源、提供執行應用軟體的環境、提供使用者介面（過去為命令列介面，現在為 GUI）。'
      },
      {
        id: 'c6_06', sec: '6-6-1 批次系統',
        q: '早期單工系統中，操作員將相同或類似的工作集中成一組交給電腦分批執行，這種方式稱為什麼？',
        options: ['批次處理 (batch processing)', '分時處理 (time-sharing)', '即時系統 (real time system)', '分散式處理'],
        answer: 0,
        explain: '把相同或類似工作集中成一個批次（batch）再分批執行，稱為批次處理。'
      },
      {
        id: 'c6_07', sec: '6-6-2 多元程式處理',
        q: '多元程式處理（multiprogramming）最主要的目的是什麼？',
        options: ['同時服務多位使用者或多個程式，以提升 CPU 使用率', '將單一工作拆成多塊透過網路交給多台電腦', '限制系統一次只能執行一個程式以節省記憶體', '取代所有圖形化使用者介面'],
        answer: 0,
        explain: '多元程式處理讓多個工作同時載入主記憶體，由作業系統調度，目的是提升 CPU 使用率。'
      },
      {
        id: 'c6_08', sec: '6-6-3 分時系統',
        q: '分時處理（time-sharing）會讓每個工作輪流分配一個時間配額執行，主要應用於哪類系統？',
        options: ['互動式系統 (interactive system)', '單工批次系統', '純硬體嵌入式家電', '離線打卡系統'],
        answer: 0,
        explain: '分時處理是一種特殊形式的多元程式處理，透過時間配額輪流執行，主要應用於互動式系統。'
      },
      {
        id: 'c6_09', sec: '6-6-4/5 多處理器與叢集式系統',
        q: '關於「多處理器系統」與「叢集式系統」的比較，下列敘述何者正確？',
        options: ['叢集式系統是由兩個或更多個別的系統集合而成', '多處理器系統只能有一顆 CPU', '叢集式系統不需要任何 CPU 即可運作', '兩者皆屬於單工系統'],
        answer: 0,
        explain: '多處理器系統（平行系統）在單一系統內擁有多個 CPU；叢集式系統則是由兩個或更多個別的系統集合而成。'
      },
      {
        id: 'c6_10', sec: '6-6-6 分散式系統',
        q: '將「同一個工作拆成幾個部分，透過快速網路連結指派給多部電腦分別執行」，這是哪一種系統的特徵？',
        options: ['分散式系統', '單一程式處理系統', '手持式系統', '批次系統'],
        answer: 0,
        explain: '分散式系統可將單一工作拆分並經由高速網路指派給多部電腦分別執行。'
      },
      {
        id: 'c6_11', sec: '6-6-7 即時系統',
        q: '工業用自動控制系統與飛機導航系統非常重視回應時間，通常採用哪一種作業系統？',
        options: ['即時系統 (real time system)', '批次系統', '手持式系統', '單工系統'],
        answer: 0,
        explain: '即時系統能隨時對輸入訊號做出立刻回應，常見於工業自動控制與飛機導航。'
      },
      {
        id: 'c6_12', sec: '6-6-9 嵌入式系統',
        q: '沒有或只有少許介面、功能有限且原始，傾向於監督並控制硬體裝置（如智慧電視）的是哪種系統？',
        options: ['嵌入式系統 (embedded system)', '分散式系統', '叢集式系統', '多處理器系統'],
        answer: 0,
        explain: '嵌入式系統介面極簡、專注監督與控制特定硬體裝置，例如智慧家電與智慧電視。'
      },
      {
        id: 'c6_13', sec: '6-7 知名的作業系統',
        q: 'Linux 是由芬蘭大學學生林納斯‧托華斯（Linus Torvalds）於 1991 年以哪一個作業系統為基礎開發的？',
        options: ['UNIX', 'MS-DOS', 'Mac OS', 'Windows NT'],
        answer: 0,
        explain: 'Linux 是 Linus Torvalds 於 1991 年以 UNIX 為基礎開發的個人電腦作業系統，為開放原始碼典範。'
      },
      {
        id: 'c6_14', sec: '6-7 知名的作業系統',
        q: '1971 年由 AT&T 貝爾實驗室的 Ken Thompson 與 Dennis Ritchie 開發的多使用者分時作業系統是？',
        options: ['UNIX', 'Linux', 'MS-DOS', 'Mac OS'],
        answer: 0,
        explain: 'UNIX 於 1971 年由 AT&T 貝爾實驗室的 Ken Thompson 與 Dennis Ritchie 開發，商業版本包括 Solaris、AIX、HP-UX。'
      },
      {
        id: 'c6_15', sec: '6-8-1 單一程式處理',
        q: '在單一程式處理記憶體配置中，若程式載入起始位址為 X、邏輯位址為 L，則對應的「實體位址」為何？',
        options: ['X + L', 'X - L', 'X × L', 'L / X'],
        answer: 0,
        explain: '單一程式處理將記憶體分為作業系統區與單一程式區，實體位址 = 載入起始位址 X + 邏輯位址 L。'
      },
      {
        id: 'c6_16', sec: '6-8-2/3 固定與動態分割法',
        q: '記憶體管理中，「固定分割法」與「動態分割法」分別容易產生哪一種記憶體碎片問題？',
        options: ['固定分割法產生內部碎片；動態分割法產生外部碎片', '固定分割法產生外部碎片；動態分割法產生內部碎片', '兩者皆只會產生內部碎片', '兩者皆不會產生任何碎片'],
        answer: 0,
        explain: '固定分割法因分割區大小固定，程式放不滿會留下「內部碎片」；動態分割法在程式釋放與重新配置後會留下零散可用空間，即「外部碎片」。'
      },
      {
        id: 'c6_17', sec: '6-8-4 分頁法',
        q: '在分頁法（paging）中，主記憶體劃分成的等大小區塊稱為什麼？程式劃分成的等大小區塊又稱為什麼？',
        options: ['記憶體為頁框 (frame)；程式為分頁 (page)', '記憶體為分頁 (page)；程式為頁框 (frame)', '記憶體為分段 (segment)；程式為磁柱', '兩者皆稱為外部碎片'],
        answer: 0,
        explain: '分頁法將主記憶體劃分為等大小的「頁框 (frame)」，程式劃分為等大小的「分頁 (page)」，每個分頁對應一個頁框。'
      },
      {
        id: 'c6_18', sec: '6-8-6 虛擬記憶體',
        q: '虛擬記憶體（virtual memory）實際上是規劃哪一種硬體的一部分空間來達成？',
        options: ['輔助儲存裝置（通常是磁碟）', 'CPU 內部暫存器', '印表機緩衝區', '網路卡 ROM'],
        answer: 0,
        explain: '虛擬記憶體實際上是規劃一部分輔助儲存裝置（通常為磁碟）作為延伸空間，並與主記憶體進行交換。'
      },
      {
        id: 'c6_19', sec: '6-8-7 需求分頁法',
        q: '需求分頁法讓程式不必整個載入主記憶體即可執行，分頁表中用來標記分頁是否已載入記憶體的位元為何？',
        options: ['有效 / 無效位元（V：valid / i：invalid）', '奇偶同位檢查位元', '讀寫權限位元', '終端電阻位元'],
        answer: 0,
        explain: '需求分頁法在分頁表記錄「有效 / 無效位元」，V 代表該分頁已載入主記憶體，i 代表仍留在磁碟虛擬記憶體中。'
      },
      {
        id: 'c6_20', sec: '6-9-1 行程管理',
        q: '關於「程式 (program)」與「行程 (process)」的差異，下列何者正確？',
        options: ['程式是一組靜態指令；行程是正在執行中的動態實體', '行程是靜態檔案；程式是動態實體', '兩者完全相同，沒有任何差別', '行程只存在於磁碟中，不會載入記憶體'],
        answer: 0,
        explain: '程式是一組靜態指令，而行程則是程式載入記憶體中、正在使用或等待 CPU 的動態實體。'
      },
      {
        id: 'c6_21', sec: '6-9-1 行程狀態圖',
        q: '在行程五種狀態圖（建立、就緒、執行中、等待中、結束）中，當行程「時間配額終止」時會如何轉換？',
        options: ['由「執行中」回到「就緒」', '由「執行中」進入「等待中」', '由「等待中」進入「執行中」', '直接由「就緒」進入「結束」'],
        answer: 0,
        explain: '時間配額終止會從「執行中」退回「就緒」排隊；若因等待 I/O 動作才會進入「等待中」，I/O 完成後再回到「就緒」。'
      },
      {
        id: 'c6_22', sec: '6-9-2 CPU 排程演算法',
        q: '哪一種 CPU 排程演算法會「每個行程輪流分配一個時間配額，用完就立刻交出 CPU 讓下一個行程使用」？',
        options: ['循環分配 (Round Robin)', '先來先做 (FCFS)', '最短的工作先做 (SJF)', '優先權 (Priority)'],
        answer: 0,
        explain: '循環分配（Round Robin）給予每個行程固定時間配額，時間到即交出 CPU 輪換下一個行程。'
      },
      {
        id: 'c6_23', sec: '6-9-2 CPU 排程演算法',
        q: '將就緒狀態下的所有行程依「所需執行時間由小到大排序」，從時間最短的開始執行，這是哪種排程法？',
        options: ['最短的工作先做 (SJF)', '先來先做 (FCFS)', '循環分配 (Round Robin)', '掃描法 (SCAN)'],
        answer: 0,
        explain: 'SJF（Shortest Job First）會優先執行所需執行時間最短的就緒行程。'
      },
      {
        id: 'c6_24', sec: '6-10 磁碟管理',
        q: '在磁碟排程演算法中，LOOK / C-LOOK 相較於 SCAN / C-SCAN 主要的改變是什麼？',
        options: ['讀寫頭只需移動到目前工作編號最大和最小的位置即可，不必走到磁碟最端點', '完全依照工作抵達順序服務，不考慮磁柱位置', '每次只挑距離目前讀寫頭最近的工作', '讀寫頭永遠固定在磁柱 0 不移動'],
        answer: 0,
        explain: 'LOOK 與 C-LOOK 是從 SCAN 與 C-SCAN 變化而來，主要差異是只需移動到目前請求的最大與最小位置即可折返。'
      }
    ],

    // =====================================================
    // Ch7 程式語言（對應模式 2：程式流程控制）
    // =====================================================
    flow: [
      {
        id: 'c7_01', sec: '7-1-1 第一代語言',
        q: '第一代語言「機器語言」的每個指令都是由 0 與 1 組成，包含哪兩個部分？',
        options: ['運算碼 (op-code) 與運算元 (operand)', '標題列與內容區', '網路位址與主機位址', '編譯器與直譯器'],
        answer: 0,
        explain: '機器語言指令由 0 與 1 組成，包含運算碼 (op-code) 與運算元 (operand)，屬於機器相關語言、不具可攜性。'
      },
      {
        id: 'c7_02', sec: '7-1-2 第二代語言',
        q: '第二代語言「組合語言」所撰寫的程式必須經過哪一種程式轉換成目的碼，再透過載入程式載入記憶體執行？',
        options: ['組譯程式 (assembler)', '直譯程式 (interpreter)', '網頁瀏覽器', '作業系統核心'],
        answer: 0,
        explain: '組合語言需經過組譯程式 (assembler) 轉換成目的碼 (object code)，且同樣屬於機器相關語言、不具可攜性。'
      },
      {
        id: 'c7_03', sec: '7-1-3 第三代語言',
        q: '關於第三代語言「高階語言」的敘述，下列何者正確？',
        options: ['語法近似英文，屬於機器無關語言，需經編譯程式或直譯程式轉換', '完全由 0 與 1 構成，不具可攜性', '不需任何翻譯就能直接由硬體執行', '只能用於人工智慧自然語言處理'],
        answer: 0,
        explain: '高階語言（如 C、Java）語法近似英文且為機器無關語言，必須透過直譯程式或編譯程式轉換才能執行。'
      },
      {
        id: 'c7_04', sec: '7-1-4/5 第四與第五代語言',
        q: '允許使用者以多種方式敘述同一件事情、主要應用於人工智慧方面的是第幾代程式語言？',
        options: ['第五代語言－自然語言', '第四代語言－超高階語言', '第三代語言－高階語言', '第二代語言－組合語言'],
        answer: 0,
        explain: '第五代語言為自然語言，主要應用在人工智慧；第四代超高階語言則是在套裝軟體內選取工具、介面或控制項快速開發。'
      },
      {
        id: 'c7_05', sec: '7-1 編譯與直譯程式',
        q: '編譯程式（compiler）主要由哪三個部分組成？',
        options: ['分析程式 (scanner)、剖析程式 (parser)、目的碼產生程式 (code generator)', '編輯器、載入程式、排程器', '輸入單元、控制單元、輸出單元', '核心、公用程式、驅動程式'],
        answer: 0,
        explain: '編譯程式由分析程式 (scanner)、剖析程式 (parser) 與目的碼產生程式 (code generator) 三者組成。'
      },
      {
        id: 'c7_06', sec: '7-1 編譯與直譯程式',
        q: '直譯程式（interpreter）與編譯程式（compiler）最主要的差異是什麼？',
        options: ['直譯程式不會產生目的碼，而是每翻譯一行敘述就立刻執行該敘述', '直譯程式只能翻譯組合語言', '編譯程式不需要進行語法分析與語意剖析', '直譯程式一定會先產生獨立的目的碼檔案'],
        answer: 0,
        explain: '直譯程式與編譯程式都會做語法分析與語意剖析，但直譯程式不會產生目的碼，而是逐行翻譯並立即執行。'
      },
      {
        id: 'c7_07', sec: '7-1 程式執行過程',
        q: '目的碼（object code）通常無法直接在記憶體執行，必須透過哪一種程式與其他目的碼或函數庫整合並載入記憶體？',
        options: ['連結程式 / 載入程式 (loader)', '巨集處理程式', '文字編輯器', '分析程式 (scanner)'],
        answer: 0,
        explain: '程式執行流程：文字編輯器 → 巨集處理程式 → 組譯/編譯程式（配偵錯程式）→ 目的碼 → 連結程式/載入程式載入記憶體執行。'
      },
      {
        id: 'c7_08', sec: '7-2-1 命令式語言',
        q: '1954 年由 IBM 發展、最初用於科學計算與工程數學的高階命令式語言是？',
        options: ['FORTRAN', 'COBOL', 'PROLOG', 'LISP'],
        answer: 0,
        explain: 'FORTRAN 是 IBM 於 1954 年發展的高階語言，廣泛應用於科學計算、工程數學與經濟分析。'
      },
      {
        id: 'c7_09', sec: '7-2-1 命令式語言',
        q: '1959 年由美國國防部成立的協會所發展，主要用途是大量檔案處理與商業計算的程式語言是？',
        options: ['COBOL', 'FORTRAN', 'Pascal', 'Ada'],
        answer: 0,
        explain: 'COBOL（1959）主要用於大量檔案處理、資料輸入/輸出與商業計算；Pascal 用於校園教學；Ada 適合即時與同步運算。'
      },
      {
        id: 'c7_10', sec: '7-2-1 命令式語言',
        q: '1972 年由 AT&T 貝爾實驗室 Dennis Ritchie 發展、兼具可攜性與高速執行特性的語言是？',
        options: ['C 語言', 'ALGOL', 'BASIC', 'COBOL'],
        answer: 0,
        explain: 'C 語言由 AT&T 貝爾實驗室的 Dennis Ritchie 於 1972 年發展，具高度可攜性且執行速度快。'
      },
      {
        id: 'c7_11', sec: '7-2-2 函數式語言',
        q: '下列哪一組程式語言屬於「函數式（functional）」程式語言，將整個程式視為數個基本函數組合而成？',
        options: ['LISP、ML、Scheme', 'C、COBOL、FORTRAN', 'Java、C++、C#', 'PROLOG'],
        answer: 0,
        explain: '函數式程式語言包括 LISP、ML、Miranda、Gofer、Scheme、CLOS 等。'
      },
      {
        id: 'c7_12', sec: '7-2-3 邏輯式語言',
        q: '具有邏輯推理性、主要用於開發專家系統與搜尋資料庫的「邏輯式」程式語言代表首推哪一個？',
        options: ['PROLOG', 'Pascal', 'Simula', 'BASIC'],
        answer: 0,
        explain: '邏輯式 (logic paradigm) 程式語言的代表首推 PROLOG，常用於專家系統、資料庫搜尋與編譯器撰寫。'
      },
      {
        id: 'c7_13', sec: '7-2-4 物件導向式語言',
        q: '下列哪一個程式語言「不屬於」講義所列的物件導向式語言（Simula、SmallTalk、C++、Java、C#）？',
        options: ['FORTRAN', 'Simula', 'SmallTalk', 'Java'],
        answer: 0,
        explain: 'FORTRAN 屬於命令式語言；物件導向式語言包含 Simula、SmallTalk、C++、Java（Sun 承襲 C++）與 C#。'
      },
      {
        id: 'c7_14', sec: '7-3-1 資料型別',
        q: '依據講義圖 7.19，整數資料型別佔用記憶體空間由小到大依序加倍排列為何？',
        options: ['byte → short → int → long', 'short → byte → int → long', 'int → short → byte → long', 'byte → int → short → long'],
        answer: 0,
        explain: '整數型別大小依序兩倍成長：byte → short → int → long；浮點數型別則是 float → double（兩倍）。'
      },
      {
        id: 'c7_15', sec: '7-3-1 變數與結構',
        q: '若想將不同資料型別的欄位（如 int pips 與 char suit）組合成自訂資料格式，應使用哪一種語法？',
        options: ['結構 (struct)', '列舉 (enum)', '常數 (final)', '布林 (boolean)'],
        answer: 0,
        explain: 'struct 可封裝多個不同型別欄位；enum 為列舉；final 用來宣告不可更改的常數。'
      },
      {
        id: 'c7_16', sec: '7-3-1 陣列',
        q: '二維陣列宣告 `int[][] a = new int[2][3];` 一共配置了幾個整數元素？',
        options: ['6 個（y 方向 2 個、x 方向 3 個）', '5 個（2 + 3）', '9 個（3 × 3）', '4 個（2 × 2）'],
        answer: 0,
        explain: '`new int[2][3]` 代表 2 列（y 方向）× 3 行（x 方向），索引從 a[0][0] 到 a[1][2] 共 6 個元素。'
      },
      {
        id: 'c7_17', sec: '7-3-2 流程控制',
        q: '比較 `while` 與 `do ... while` 兩種迴圈結構，下列敘述何者正確？',
        options: ['do-while 會先執行敘述 A 至少一次，再檢查條件運算式', 'while 會先執行敘述 A 一次才檢查條件', 'do-while 條件為 False(0) 時會繼續重複執行', '兩者完全沒有執行順序差別'],
        answer: 0,
        explain: 'while 為前測式迴圈，先檢查條件再決定是否執行；do-while 為後測式，無論條件真假都會先執行一次敘述 A。'
      },
      {
        id: 'c7_18', sec: '7-3-2 流程控制',
        q: '在 `for(expression1; expression2; expression3) statementA` 的流程圖中，當 `expression2` 判斷為 True(非0) 後，執行順序為何？',
        options: ['執行 statementA → 執行 expression3 → 回到檢查 expression2', '執行 expression3 → 執行 expression1 → 結束', '直接離開迴圈結束', '先執行 expression1 再執行 statementA'],
        answer: 0,
        explain: 'for 迴圈先做一次 expression1，接著檢查 expression2；若為 True 則執行 statementA，再執行 expression3 後回到檢查 expression2。'
      },
      {
        id: 'c7_19', sec: '7-3-3 傳值呼叫',
        q: '在「傳值呼叫 (call by value)」範例中，`main` 宣告 `x = 1, y = 100` 並呼叫 `swap(x, y)`，結束後印出 `x, y` 的結果為何？',
        options: ['1  100（原變數值不變）', '100  1（兩者值互換）', '0  0', '編譯錯誤'],
        answer: 0,
        explain: '傳值呼叫只複製數值給副程式的區域參數 i、j，交換 i、j 不會改變 main 中原本的 x 與 y，故印出 1 100。'
      },
      {
        id: 'c7_20', sec: '7-3-3 傳址呼叫',
        q: '在「傳址呼叫 (call by reference)」範例中，`main` 呼叫 `swap(&x, &y)` 並由指標 `*i, *j` 交換內容後，印出 `x, y` 的結果為何？',
        options: ['100  1（原變數值已成功互換）', '1  100（原變數值不變）', '1  1', '100  100'],
        answer: 0,
        explain: '傳址呼叫傳遞變數的記憶體位址（&x, &y），副程式透過指標（*i, *j）直接修改原位址的值，故印出 100 1。'
      },
      {
        id: 'c7_21', sec: '7-4 程式設計的過程',
        q: '依據講義 7-4「程式設計的過程」，五個步驟的正確順序為何？',
        options: [
          '定義與分析問題 → 設計演算法 → 撰寫程式 → 偵錯與測試 → 維護與更新',
          '撰寫程式 → 定義與分析問題 → 設計演算法 → 維護與更新 → 偵錯與測試',
          '設計演算法 → 撰寫程式 → 定義與分析問題 → 偵錯與測試 → 維護與更新',
          '定義與分析問題 → 撰寫程式 → 設計演算法 → 維護與更新 → 偵錯與測試'
        ],
        answer: 0,
        explain: '程式設計標準五步驟：1.定義與分析問題 → 2.設計演算法 → 3.撰寫程式 → 4.偵錯與測試 → 5.維護與更新。'
      },
      {
        id: 'c7_22', sec: '7-2 網頁設計相關語言',
        q: '講義中提到的 Java 是由哪一家公司承襲 C++ 的理念所發展出來的物件導向程式語言？',
        options: ['Sun 公司', 'IBM 公司', 'Microsoft 公司', 'Apple 公司'],
        answer: 0,
        explain: 'C++ 由 AT&T 貝爾實驗室承襲 C 發展；Java 則是 Sun 公司承襲 C++ 理念所發展的物件導向語言。'
      }
    ],

    // =====================================================
    // Ch8 網路通訊 ＋ Ch9 網際網路（對應模式 3：網路通訊）
    // =====================================================
    net: [
      {
        id: 'c8_01', sec: '8-2-4 互聯網',
        q: '關於小寫開頭的 `internet` 與大寫開頭的 `Internet`，下列區別何者正確？',
        options: ['internet 指相互連接的網路（互聯網）；Internet 專指網際網路', '兩者意義完全相同，僅拼字習慣不同', 'internet 專指網際網路；Internet 指單一區域網路', 'Internet 只能連接同一棟大樓內的電腦'],
        answer: 0,
        explain: '小寫 internet（internetwork 簡稱）指多個網路相連而成的互聯網；大寫 Internet 專指全球網際網路。'
      },
      {
        id: 'c8_02', sec: '8-2 電腦網路的類型',
        q: '涵蓋範圍介於區域網路（LAN）與廣域網路（WAN）之間，用來連接不同辦公室或城鎮電腦的是？',
        options: ['都會網路 (MAN)', '無線個人網路 (WPAN)', '單機系統', '對等式網路'],
        answer: 0,
        explain: '依地理範圍由小到大為：LAN（區域網路）→ MAN（都會網路）→ WAN（廣域網路）。'
      },
      {
        id: 'c8_03', sec: '8-3 網路的運作方式',
        q: '哪一種網路運作方式中「每部電腦的地位均相同，沒有伺服器與用戶端之分」，可自行決定開放哪些資源分享？',
        options: ['對等式網路 (peer-to-peer network)', '主從式網路 (client-server network)', '集中式網路', '廣播式網路'],
        answer: 0,
        explain: '對等式網路每部電腦地位相同，沒有專用伺服器；主從式則有專責管理資源的伺服器；實際應用多為混合式。'
      },
      {
        id: 'c8_04', sec: '8-6-4 網狀拓樸',
        q: '在四大網路拓樸中，哪一種拓樸「不會因為任何一部電腦故障或任一段線路故障而導致整個網路癱瘓」？',
        options: ['網狀拓樸 (mesh)', '匯流排拓樸 (bus)', '星狀拓樸 (star)', '環狀拓樸 (ring)'],
        answer: 0,
        explain: '網狀拓樸中所有電腦彼此皆有網路線互連，容錯能力最強，單點或單線故障不會造成網路癱瘓。'
      },
      {
        id: 'c8_05', sec: '8-7 網路傳輸媒介',
        q: '下列哪一組全部屬於「導向媒介（directed media，有實體路徑限制）」？',
        options: ['雙絞線、同軸纜線、光纖', '無線電、微波、紅外線', '光纖、雷射、衛星微波', '雙絞線、藍牙、Wi-Fi'],
        answer: 0,
        explain: '導向媒介包括雙絞線（UTP/STP）、同軸纜線與光纖；無導向媒介包括無線電、微波、紅外線與雷射。'
      },
      {
        id: 'c8_06', sec: '8-7-1 雙絞線',
        q: '雙絞線將多對銅蕊線彼此扭絞的主要目的是什麼？且 UTP 與 STP 的差別為何？',
        options: ['減少電磁干擾；STP 比 UTP 多了一層遮蔽層', '增加電線重量；UTP 比 STP 多了遮蔽層', '提高電壓；兩者皆使用玻璃光波傳輸', '取代終端電阻；UTP 僅用於衛星通訊'],
        answer: 0,
        explain: '雙絞線扭絞目的是減少電磁干擾；UTP 為無遮蔽雙絞線，STP 為有遮蔽雙絞線（多一層抗干擾遮蔽層）。'
      },
      {
        id: 'c8_07', sec: '8-7-3/4/6 傳輸媒介特性',
        q: '關於「光纖」、「無線電」與「紅外線」的特性比較，下列敘述何者「錯誤」？',
        options: ['紅外線容易受到電磁干擾，但能穿透不透明牆壁', '光纖以光波傳送，速率最快可達 50Gbps、距離可達 100 公里', '無線電能穿透不透明物體且無須對準，但易洩密與受干擾', '紅外線頻率低於可見光，會受障礙物阻隔但不會受電磁干擾'],
        answer: 0,
        explain: '紅外線「不會」受到電磁干擾，但「會」受到障礙物阻隔、天氣或光源干擾，且需要對準方向。'
      },
      {
        id: 'c8_08', sec: '8-8 常見的網路設備',
        q: '哪一種網路設備能連接多個區域網路或廣域網路，而且「能夠轉換不同的通訊協定」？',
        options: ['閘道器 (gateway)', '中繼器 (repeater)', '集線器 (hub)', '橋接器 (bridge)'],
        answer: 0,
        explain: '閘道器（gateway）除了連接多個 LAN/WAN，最大特色是能轉換不同的通訊協定；中繼器負責增強訊號；橋接器連接區段；路由器連接子網成互聯網。'
      },
      {
        id: 'c8_09', sec: '8-8 常見的網路設備',
        q: '數據機（modem）在網路通訊中的主要工作是什麼？',
        options: ['進行調變與解調變（數位訊號與類比訊號互轉）', '轉換不同通訊協定', '決定 IP 封包的最佳路由', '增強同軸纜線上的光波訊號'],
        answer: 0,
        explain: '數據機負責調變（數位轉類比）與解調變（類比轉數位），讓電腦能透過電話線傳送資料。'
      },
      {
        id: 'c8_10', sec: '8-9 區域網路標準',
        q: '在 IEEE 802.3 區域網路標準中，Gigabit Ethernet（1Gbps）對應的標準編號為何？',
        options: ['IEEE 802.3z', 'IEEE 802.3ae', 'IEEE 802.3ba', 'IEEE 802.11g'],
        answer: 0,
        explain: 'Gigabit Ethernet (1Gbps) 為 IEEE 802.3z；10Gbps 為 802.3ae；100Gbps 為 802.3ba。'
      },
      {
        id: 'c8_11', sec: '8-10 無線網路標準',
        q: 'IEEE 802.15.1、802.11 與 802.16 分別對應哪三種無線網路標準？',
        options: [
          '802.15.1 為 WPAN (藍牙)、802.11 為 WLAN (Wi-Fi)、802.16 為 WMAN (WiMAX)',
          '802.15.1 為 WLAN、802.11 為 WMAN、802.16 為 WPAN',
          '三者皆為有線光纖標準',
          '802.15.1 為 4G LTE、802.11 為藍牙、802.16 為紅外線'
        ],
        answer: 0,
        explain: 'WPAN 藍牙 = IEEE 802.15.1（另有 ZigBee、UWB）；WLAN Wi-Fi = IEEE 802.11；WMAN WiMAX = IEEE 802.16。'
      },
      {
        id: 'c8_12', sec: '8-10-4 行動通訊世代',
        q: '關於行動通訊世代技術配對，下列哪一項「完全正確」？',
        options: ['1G 類比聲音 (AMPS)；2G 數位聲音 (GSM/CDMA)；3G 數位聲音與資料 (WCDMA/CDMA2000)', '1G 數位聲音 (GSM)；2G 類比聲音 (AMPS)；3G 僅傳文字', '3.5G 為 HSUPA；3.75G 為 HSDPA', '4G 主要系統為 AMPS 與 D-AMPS'],
        answer: 0,
        explain: '1G=類比 AMPS、2G=數位聲音 GSM/CDMA/D-AMPS、3G=WCDMA/CDMA2000、3.5G=HSDPA(下行)、3.75G=HSUPA(上行)、4G=WiMAX 2 與 LTE-Advanced。'
      },
      {
        id: 'c8_13', sec: '8-10 RFID',
        q: '悠遊卡與高速公路 eTag 採用的 RFID（無線射頻識別系統）包含哪三個主要部分？',
        options: ['電子標籤、讀卡機、應用系統', '發射塔、衛星、數據機', '瀏覽器、伺服器、防火牆', '分波器、機上盒、同軸纜線'],
        answer: 0,
        explain: 'RFID 透過無線電波非接觸式辨識，組成包含「電子標籤、讀卡機、應用系統」三個部分。'
      },
      {
        id: 'c9_01', sec: '9-1 網際網路的起源',
        q: '網際網路（Internet）發展過程最早的起源網路為何？且其採用哪種網路架構以提高容錯性？',
        options: ['ARPANET；採用封包交換網路', 'USENET；採用集中式網路', 'BITNET；採用單工批次網路', 'Internet 2；採用集中式網路'],
        answer: 0,
        explain: 'Internet 起源自 ARPANET，捨棄單點易癱瘓的集中式網路，改採封包交換網路。'
      },
      {
        id: 'c9_02', sec: '9-2 連上網際網路的方式',
        q: '依據講義表 9.1，在市話撥接、ADSL、FTTx 與 Cable Modem 四種有線上網方式中，哪一種屬於「共享頻寬」？',
        options: ['Cable Modem（同軸纜線）', 'ADSL（電話線）', 'FTTx（光纖）', '市話撥接（電話線）'],
        answer: 0,
        explain: '市話撥接、ADSL 與 FTTx 皆為「獨自使用」頻寬；只有 Cable Modem（透過有線電視同軸纜線）屬於「共享頻寬」。'
      },
      {
        id: 'c9_03', sec: '9-3 實用的網際網路資源',
        q: '電子郵件（E-mail）程式中，用來「傳送（寄出）」與「接收（收進）」郵件的通訊協定分別為何？',
        options: ['傳送用 SMTP；接收用 POP', '傳送用 POP；接收用 SMTP', '傳送用 HTTP；接收用 FTP', '傳送用 NNTP；接收用 Telnet'],
        answer: 0,
        explain: 'SMTP（Simple Mail Transfer Protocol）負責寄信；POP（Post Office Protocol）負責收信。'
      },
      {
        id: 'c9_04', sec: '9-3 實用的網際網路資源',
        q: '「新聞群組（News Group，網路論壇）」與「檔案傳輸」分別採用哪兩種應用層通訊協定？',
        options: ['新聞群組用 NNTP；檔案傳輸用 FTP', '新聞群組用 SMTP；檔案傳輸用 Telnet', '新聞群組用 HTTP；檔案傳輸用 POP', '新聞群組用 VoIP；檔案傳輸用 DNS'],
        answer: 0,
        explain: '新聞群組採用 NNTP（Network News Transfer Protocol）；檔案傳輸採用 FTP；全球資訊網採用 HTTP。'
      },
      {
        id: 'c9_05', sec: '9-3 多媒體串流與 VoIP',
        q: '多媒體串流技術將影音資料由一點傳送到「單點」、「多點群組」或「全部節點」，對應的三種方式稱為什麼？',
        options: ['單播 (unicast)、群播 (multicast)、廣播 (broadcast)', '調變、解調變、橋接', '傳值呼叫、傳址呼叫、遞迴', '分頁、分段、虛擬記憶體'],
        answer: 0,
        explain: '多媒體串流三種傳送方式為：單播 (unicast)、群播 (multicast) 與廣播 (broadcast)。'
      },
      {
        id: 'c9_06', sec: '9-5-1 IP 位址',
        q: 'IPv4 的 IP 位址總共由幾個位元（bit）組成？為了方便記憶通常寫成什麼形式？',
        options: ['32 位元；分成四個 8 位元的十進位數字，以小數點連接', '16 位元；分成兩個 8 位元的十六進位數字', '64 位元；分成八組英文單字', '128 位元；分成四個 32 位元的十進位數字'],
        answer: 0,
        explain: 'IPv4 為 32 位元二進位數字，分成四組 8 位元十進位數並以小數點隔開（如 140.112.30.22）。'
      },
      {
        id: 'c9_07', sec: '9-5-1 IP 網路等級',
        q: '依據 IPv4 網路等級分類，若某台主機 IP 為 `192.168.1.10`，它屬於哪一級（Class）？預設遮罩為何？',
        options: ['Class C；遮罩 255.255.255.0（每網路可連 254 台主機）', 'Class A；遮罩 255.0.0.0', 'Class B；遮罩 255.255.0.0', 'Class D；群播位址'],
        answer: 0,
        explain: 'Class A=1~126 (255.0.0.0)、Class B=128~191 (255.255.0.0)、Class C=192~223 (255.255.255.0，2^8-2=254 台主機)、Class D=224~239 群播、Class E=240~255 實驗性。'
      },
      {
        id: 'c9_08', sec: '9-5-1 IP 網路等級',
        q: '在 IPv4 的五個網路等級中，Class D（224~239）與 Class E（240~255）分別保留作為何種用途？',
        options: ['Class D 為群播位址；Class E 為實驗性網路', 'Class D 為學校專用；Class E 為政府專用', 'Class D 為私密內網；Class E 為無線基地台', '兩者皆為一般家用寬頻位址'],
        answer: 0,
        explain: 'Class D（前導位元 1110）用於群播位址；Class E（前導位元 1111）保留供實驗性網路使用。'
      },
      {
        id: 'c9_09', sec: '9-5-3 URI 與 URL',
        q: '關於超連結定址方式 URI 與 URL 的包含關係，下列敘述何者正確？',
        options: ['URL (Universal Resource Locator) 是 URI (Universal Resource Identifier) 的子集', 'URI 是 URL 的子集', 'URI 只能用來傳送電子郵件', 'URL 不包含通訊協定與伺服器名稱'],
        answer: 0,
        explain: 'URI 指 Web 上各種資源的位址，而 URL 則是 URI 的子集，完整格式含通訊協定://伺服器名稱[:通訊埠]/資料夾/文件名稱。'
      },
      {
        id: 'c9_10', sec: '9-6 Web 1.0 到 Web 2.0',
        q: '依據講義表 8.6 比較 Web 1.0 與 Web 2.0，下列哪一項是「Web 2.0」的特徵？',
        options: ['行為模式為上傳與書寫、每個使用者皆為內容生產者、商業模式以提供服務為主', '架構純為主從式、行為模式僅限下載與閱讀', '由精通電腦的專家單向主導、以販售產品為主', '社群模式僅有傳統 BBS 與新聞群組'],
        answer: 0,
        explain: 'Web 2.0 強調「使用者即生產者、集體智慧、不斷創新、使用簡便」，行為轉為上傳書寫、商業模式以提供服務為主。'
      },
      {
        id: 'c9_11', sec: '9-7 雲端運算',
        q: '雲端運算衍生出 IaaS、PaaS、SaaS 三種服務模式，其中 Google Docs 屬於哪一種？',
        options: ['軟體服務 (SaaS，Software as a Service)', '設備服務 (IaaS，Infrastructure as a Service)', '平台服務 (PaaS，Platform as a Service)', '實體層服務 (Phylex)'],
        answer: 0,
        explain: 'IaaS 為設備服務、PaaS 為平台服務、SaaS 為軟體服務（如直接透過瀏覽器使用的 Google Docs）。'
      },
      {
        id: 'c9_12', sec: '9-8 網頁設計程式語言',
        q: '下列哪一組全部屬於「伺服器端 Scripts（Server-side Scripts）」？',
        options: ['CGI、JSP、PHP、ASP', 'JavaScript、VBScript', 'HTML、CSS、VRML', 'XML、XSL、XHTML'],
        answer: 0,
        explain: '瀏覽器端 Scripts 為 JavaScript、VBScript；伺服器端 Scripts 為 CGI、JSP、PHP、ASP。'
      },
      {
        id: 'c9_13', sec: '9-8 網頁設計程式語言',
        q: '常用來製作「虛擬實境（3D 虛擬旅遊）」網頁的標記語言簡稱是哪一個？',
        options: ['VRML (Virtual Reality Modeling Language)', 'CSS (Cascading Style Sheets)', 'XHTML (eXtensible HTML)', 'DHTML (Dynamic HTML)'],
        answer: 0,
        explain: 'VRML 為 Virtual Reality Modeling Language，講義範例即用 VRML 製作 3D 虛擬旅遊網頁。'
      },
      {
        id: 'c9_14', sec: '9-8-1 網頁設計流程',
        q: '網頁設計的四個階段依序為何？',
        options: [
          '蒐集資料與規劃網站架構 → 網頁製作與測試 → 上傳至 Web 伺服器並推廣 → 網站更新與維護',
          '網頁製作與測試 → 蒐集資料 → 上傳伺服器 → 規劃架構',
          '上傳至伺服器 → 網頁製作 → 網站更新 → 蒐集資料',
          '規劃架構 → 推廣網站 → 網頁測試 → 刪除舊站'
        ],
        answer: 0,
        explain: '網頁設計四階段：1.蒐集資料與規劃架構 → 2.網頁製作與測試 → 3.上傳至 Web 伺服器並加以推廣 → 4.網站的更新與維護。'
      }
    ],

    // =====================================================
    // Ch10 資訊安全（對應模式 4：資訊安全）
    // =====================================================
    sec: [
      {
        id: 'c10_01', sec: '10-1 OSI 安全架構',
        q: 'ITU-T 定義了 X.800 OSI 安全架構建議書，其核心重點包含哪三個部分？',
        options: ['安全攻擊、安全服務、安全機制', '硬體、軟體、韌體', '編譯、直譯、載入', '網路層、傳輸層、應用層'],
        answer: 0,
        explain: 'ITU-T X.800 OSI 安全架構的三大重點為：安全攻擊、安全服務與安全機制。'
      },
      {
        id: 'c10_02', sec: '10-1-1 安全攻擊',
        q: '在 OSI 安全架構中，「攔截並竄改訊息」與「僅偷窺訊息不修改」分別屬於哪種攻擊？',
        options: ['前者為主動式攻擊；後者為被動式攻擊', '前者為被動式攻擊；後者為主動式攻擊', '兩者皆為主動式攻擊', '兩者皆為被動式攻擊'],
        answer: 0,
        explain: '主動式攻擊（active attacks）會攔截並竄改訊息；被動式攻擊（passive attacks）則是偷窺訊息內容。'
      },
      {
        id: 'c10_03', sec: '10-1-2 安全服務',
        q: '下列哪一項「不屬於」X.800 定義的五大安全服務？',
        options: ['壓縮加速性 (compression)', '認證 (authentication) 與存取控制 (access control)', '保密性 (confidentiality) 與完整性 (integrity)', '不可否認性 (nonrepudiation)'],
        answer: 0,
        explain: '五大安全服務為：認證、存取控制、保密性、完整性、不可否認性。'
      },
      {
        id: 'c10_04', sec: '10-3 惡意程式比較',
        q: '依據講義比較表，比較「電腦病毒」、「特洛伊木馬」與「蠕蟲」，下列敘述何者正確？',
        options: ['只有電腦病毒會傳染其他檔案；只有蠕蟲會主動透過網路散播自己', '特洛伊木馬會自我複製並主動透過網路散播', '蠕蟲屬於被動散播，且會感染本機其他執行檔', '三者皆不會造成系統威脅'],
        answer: 0,
        explain: '電腦病毒會傳染其他檔案（被動散播）；木馬偽裝成無害程式取得控制權（不會傳染其他檔案、被動）；蠕蟲不會傳染其他檔案，但會主動透過網路散播、影響力高。'
      },
      {
        id: 'c10_05', sec: '10-3-1 電腦病毒生命週期',
        q: '電腦病毒的生命週期依序包含哪五個階段？',
        options: ['創造期 → 孕育期 → 潛伏期 → 發病期 → 死亡期', '建立期 → 就緒期 → 執行期 → 等待期 → 結束期', '編譯期 → 連結期 → 載入期 → 執行期 → 維護期', '潛伏期 → 創造期 → 發病期 → 死亡期 → 孕育期'],
        answer: 0,
        explain: '電腦病毒生命週期為：創造期、孕育期、潛伏期、發病期、死亡期。'
      },
      {
        id: 'c10_06', sec: '10-3 惡意程式類型',
        q: '某離職員工撰寫程式，設定「一搜尋到擁有者為其主管的檔案就予以刪除」，這屬於哪一種軟體炸彈？',
        options: ['邏輯炸彈 (logic bomb)', '時間炸彈 (time bomb)', '殭屍程式 (zombie)', '間諜軟體 (spyware)'],
        answer: 0,
        explain: '軟體炸彈分兩種：符合特定時間觸發稱為「時間炸彈」；符合特定條件／邏輯觸發稱為「邏輯炸彈」。'
      },
      {
        id: 'c10_07', sec: '10-3 惡意程式類型',
        q: '會命令被感染的電腦對其他電腦發動攻擊（常見於分散式阻斷服務攻擊）的惡意程式稱為什麼？',
        options: ['殭屍程式 (zombie)', '後門 (back door)', '垃圾郵件 (spam)', '數位憑證'],
        answer: 0,
        explain: '殭屍程式（zombie）會控制受感染的電腦對其他目標主機發動攻擊。'
      },
      {
        id: 'c10_08', sec: '10-3-2 間諜軟體',
        q: '間諜軟體（spyware）通常由下列哪三種程式所組成，藉以在不知不覺中監看並回報使用者資訊？',
        options: ['鍵盤側錄程式、螢幕擷取程式、事件記錄程式', '組譯程式、編譯程式、載入程式', '防毒軟體、防火牆、代理人伺服器', '中繼器、橋接器、路由器'],
        answer: 0,
        explain: '間諜軟體通常由鍵盤側錄程式、螢幕擷取程式與事件記錄程式所組成。'
      },
      {
        id: 'c10_09', sec: '10-3-3 網路釣魚',
        q: '網路釣魚（phishing）詐騙使用者透過電子郵件或假網站提供個資，講義提到它發展出另一種更高明的手法稱為什麼？',
        options: ['網址嫁接', '封包交換', '需求分頁', '差異備份'],
        answer: 0,
        explain: '網路釣魚進一步發展出更難察覺的「網址嫁接」，使用者在網頁輸入重要資訊前務必確認網址正確性。'
      },
      {
        id: 'c10_10', sec: '10-4 常見的安全攻擊手法',
        q: '大量發送請求塞爆目標伺服器資源，導致合法使用者無法存取服務的攻擊方式稱為什麼？',
        options: ['阻斷服務攻擊 (DoS) / 分散式阻斷服務攻擊 (DDoS)', '竊聽攻擊 (sniffing attack)', '暴力攻擊 (brute force attack)', '偽裝攻擊 (spoofing attack)'],
        answer: 0,
        explain: 'DoS（Denial of Service）與 DDoS（Distributed DoS）旨在癱瘓目標服務使其無法正常提供服務。'
      },
      {
        id: 'c10_11', sec: '10-4 常見的安全攻擊手法',
        q: '利用人性的弱點（如假冒客服或同事套話）騙取帳號密碼或機密資訊，這屬於哪一種攻擊手法？',
        options: ['社交工程 (social engineering)', '暴力攻擊 (brute force attack)', '後門攻擊 (backdoor attack)', '無線網路盜連'],
        answer: 0,
        explain: '社交工程（social engineering）不是靠技術破解，而是利用心理與人際互動誘騙目標洩露機密。'
      },
      {
        id: 'c10_12', sec: '10-5-1 對稱式加密',
        q: '關於「對稱式加密（symmetric encryption）」，下列敘述何者正確？',
        options: ['又稱秘密金鑰加密，發訊端與收訊端使用同一把不公開的秘密金鑰進行加密與解密', '發訊端與收訊端各有一對公鑰與私鑰', '加密用公鑰、解密用私鑰', '不須事先協商金鑰即可直接加解密'],
        answer: 0,
        explain: '對稱式加密（秘密金鑰）需由甲方與乙方事先協商同一把秘密金鑰，甲方用它加密、乙方也用同一把金鑰解密。'
      },
      {
        id: 'c10_13', sec: '10-5-2 非對稱式加密',
        q: '在非對稱式加密中，若甲方要傳送「機密資料」給乙方（確保只有乙方能解開閱讀），應如何加解密？',
        options: ['甲方用「乙方的公鑰」加密，乙方收到後用「乙方的私鑰」解密', '甲方用「甲方的私鑰」加密，乙方用「甲方的公鑰」解密', '甲方用「甲方的公鑰」加密，乙方用「乙方的私鑰」解密', '甲方用「乙方的私鑰」加密，乙方用「乙方的公鑰」解密'],
        answer: 0,
        explain: '資訊保密（圖 10-5-2 (a)）：以收訊端（乙方）的公鑰加密，因為只有乙方擁有對應的私鑰，確保別人無法解密。'
      },
      {
        id: 'c10_14', sec: '10-5-3 數位簽章',
        q: '當非對稱式加密應用於「來源證明」時，發訊端以「自己的私鑰」將資訊（或摘要）加密所得的密文稱為什麼？',
        options: ['數位簽章 (digital signature)', '秘密金鑰 (secret key)', '數位憑證 (digital certificate)', '防火牆規則'],
        answer: 0,
        explain: '數位簽章是發訊端以自己的私鑰加密（實務上先經雜湊函數得摘要再以發訊端私鑰加密），收訊端以發訊端公鑰解密並比對摘要即可驗證來源與完整性。'
      },
      {
        id: 'c10_15', sec: '10-5-3 數位簽章',
        q: '在數位簽章驗證流程中，收訊端（乙方）收到「資訊加上簽署摘要」後，如何確認檔案確實來自甲方且未被竄改？',
        options: [
          '用「甲方的公鑰」解密簽署摘要得到摘要，並與自己對資訊做「雜湊函數運算」的摘要進行比對',
          '用「乙方的私鑰」解密簽署摘要，直接取代原始資訊',
          '用「甲方的私鑰」重新加密一次看是否相同',
          '不需雜湊運算，直接肉眼檢查檔名'
        ],
        answer: 0,
        explain: '收訊端將收到的簽署摘要用發訊端（甲方）公鑰解密得到原摘要，同時對收到資訊做雜湊函數運算得到新摘要，兩者比對一致即驗證通過！'
      },
      {
        id: 'c10_16', sec: '10-5-4 數位憑證',
        q: '用來驗證使用者身份、確認使用者所公布之公鑰是真的「數位憑證 (DC)」，其格式與內容遵循 ITU 所建議的哪一項標準？',
        options: ['X.509 標準', 'X.800 標準', 'IEEE 802.11 標準', 'BS 7799 標準'],
        answer: 0,
        explain: '數位憑證（Digital Certificate）遵循 ITU 的 X.509 標準；X.800 為 OSI 安全架構；BS 7799 為 ISMS 定義。'
      },
      {
        id: 'c10_17', sec: '10-6-1 存取控制',
        q: '存取控制中最重要的環節是「身份認證 (authentication)」，講義列出哪三種常見的鑑定方式？',
        options: ['帳戶與密碼、持有的物件（如門禁卡）、生物特徵（如指紋/人臉）', '完整備份、差異備份、漸增備份', '安全攻擊、安全服務、安全機制', '硬體防火牆、軟體防火牆、蜜罐'],
        answer: 0,
        explain: '身份認證三大鑑定方式為：「帳戶與密碼」、「持有的物件」、「生物特徵」。'
      },
      {
        id: 'c10_18', sec: '10-6-2 備份與復原',
        q: '講義 10-6-2 提到的三種常見資料備份類型為何？',
        options: ['完整備份 (full)、差異備份 (differential)、漸增備份 (incremental)', '主動備份、被動備份、混合備份', '對稱備份、非對稱備份、雜湊備份', '單播備份、群播備份、廣播備份'],
        answer: 0,
        explain: '備份三大類型為：完整備份、差異備份與漸增備份；災害復原四方案為緊急、備份、復原與測試方案。'
      },
      {
        id: 'c10_19', sec: '10-6-4 防火牆',
        q: '防火牆（firewall）連接私人網路與公眾網路時，其核心運作原理為何？',
        options: ['根據預先定義的規則過濾進出網路的封包，符合規則者通過、不符合者丟棄', '將所有資料轉換成類比訊號再送往電話線', '主動放置蜜罐誘捕外部駭客', '替所有員工自動產生數位憑證'],
        answer: 0,
        explain: '防火牆分為硬體防火牆與軟體防火牆，依據預先定義規則過濾進出封包。'
      },
      {
        id: 'c10_20', sec: '10-6-5 代理人伺服器',
        q: '在私人網路與公眾網路之間擔任「中介角色」，兩端的存取動作都必須透過它轉送要求與回應的設備稱為什麼？',
        options: ['代理人伺服器 (proxy server)', '中繼器 (repeater)', '數據機 (modem)', '時間炸彈'],
        answer: 0,
        explain: '代理人伺服器（proxy server）居於私網與網際網路之間擔任中介（要求服務 → 轉送要求 → 回應 → 轉送回應）。'
      },
      {
        id: 'c10_21', sec: '10-6-6 入侵偵測系統',
        q: '相較於防毒軟體、防火牆與代理人伺服器屬於「被動阻擋」，哪一種系統屬於「主動偵測」網路攻擊？',
        options: ['入侵偵測系統 (IDS，Intrusion Detection System)', '完整備份系統', '鍵盤側錄程式', '集線器 (Hub)'],
        answer: 0,
        explain: '入侵偵測系統（IDS）屬於主動偵測網路攻擊，常用方法包括異常統計偵測法、規則偵測法與蜜罐（honeypots）。'
      },
      {
        id: 'c10_22', sec: '10-6-6 入侵偵測系統',
        q: '下列哪三項是入侵偵測系統（IDS）常用的偵測方法？',
        options: ['異常統計偵測法、規則偵測法、蜜罐 (honeypots)', '對稱式加密、非對稱式加密、數位簽章', '批次處理、分時處理、即時處理', '匯流排、星狀、網狀'],
        answer: 0,
        explain: 'IDS 三大常用偵測方法為：異常統計偵測法 (statistical anomaly detection)、規則偵測法 (rule-based detection) 與蜜罐 (honeypots)。'
      }
    ]
  };

  // 記錄本場次已答對的題目 ID，優先抽還沒練過的題目！
  const masteredIds = { disk: new Set(), flow: new Set(), net: new Set(), sec: new Set() };

  let session = null; // { subject, level, questions, idx, correctCount, answered, onNextLevel, onBackMap }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickQuestions(subject) {
    const bank = QUESTION_BANK[subject] || [];
    if (!bank.length) return [];
    // 每關隨機抽出 1 ~ 3 題
    const count = Math.min(bank.length, 1 + Math.floor(Math.random() * 3));
    const seen = masteredIds[subject] || new Set();
    let unseen = bank.filter(q => !seen.has(q.id));
    if (unseen.length < count) {
      seen.clear();
      unseen = [...bank];
    }
    const chosen = shuffle(unseen).slice(0, count);
    // 每題選項順序隨機洗牌，避免答案固定在 A
    return chosen.map(item => {
      const indexed = item.options.map((text, idx) => ({ text, isAns: idx === item.answer }));
      const mixed = shuffle(indexed);
      return {
        id: item.id,
        sec: item.sec,
        q: item.q,
        options: mixed.map(x => x.text),
        answer: mixed.findIndex(x => x.isAns),
        explain: item.explain
      };
    });
  }

  function closeModal() {
    const modal = document.getElementById('stage-quiz-modal');
    if (modal) modal.classList.add('hidden');
    session = null;
  }

  function renderQuizModal() {
    const modal = document.getElementById('stage-quiz-modal');
    if (!modal || !session) return;
    const meta = SUBJECT_META[session.subject] || SUBJECT_META.disk;
    const total = session.questions.length;
    const isFinished = session.idx >= total;

    const titleEl = document.getElementById('quiz-modal-title');
    const subEl = document.getElementById('quiz-modal-sub');
    const progressEl = document.getElementById('quiz-progress-pill');
    const bodyEl = document.getElementById('quiz-body');
    const footEl = document.getElementById('quiz-footer');

    if (titleEl) titleEl.textContent = `第 ${session.level} 關過關抽考`;
    if (subEl) subEl.textContent = meta.name;
    if (progressEl) {
      progressEl.textContent = isFinished
        ? `抽考完成（答對 ${session.correctCount} / ${total} 題）`
        : `第 ${session.idx + 1} / ${total} 題`;
    }

    if (isFinished) {
      const allCorrect = session.correctCount === total;
      bodyEl.innerHTML = `
        <div class="quiz-summary-box ${allCorrect ? 'perfect' : ''}">
          <div class="quiz-summary-score">${session.correctCount} / ${total}</div>
          <div class="quiz-summary-title">${allCorrect ? '期末考點全部答對！' : '抽考複習完成！'}</div>
          <p class="quiz-summary-desc">${allCorrect
            ? '實作與講義觀念雙重達標，繼續往下一關推進吧！'
            : '答錯的考點已在剛剛解析中整理完畢，下一關會持續幫您加強複習。'}</p>
        </div>
      `;
      footEl.innerHTML = `
        <button type="button" id="btn-quiz-back-map" class="btn">返回選關地圖</button>
        <button type="button" id="btn-quiz-next-level" class="btn success">挑戰第 ${session.level + 1} 關 →</button>
      `;
      document.getElementById('btn-quiz-back-map')?.addEventListener('click', () => {
        const fn = session?.onBackMap;
        closeModal();
        if (typeof fn === 'function') fn();
      });
      document.getElementById('btn-quiz-next-level')?.addEventListener('click', () => {
        const fn = session?.onNextLevel;
        closeModal();
        if (typeof fn === 'function') fn();
      });
      return;
    }

    const q = session.questions[session.idx];
    const letters = ['A', 'B', 'C', 'D'];
    bodyEl.innerHTML = `
      <div class="quiz-sec-tag">${escapeHtml(q.sec)}</div>
      <div class="quiz-question-text">${escapeHtml(q.q)}</div>
      <div id="quiz-options-list" class="quiz-options-list">
        ${q.options.map((opt, idx) => {
          let cls = 'quiz-opt-btn';
          if (session.answered !== null) {
            if (idx === q.answer) cls += ' is-correct';
            else if (idx === session.answered) cls += ' is-wrong';
            else cls += ' is-dim';
          }
          return `<button type="button" class="${cls}" data-opt-idx="${idx}" ${session.answered !== null ? 'disabled' : ''}>
            <span class="quiz-opt-key">${letters[idx]}</span>
            <span class="quiz-opt-label">${escapeHtml(opt)}</span>
          </button>`;
        }).join('')}
      </div>
      ${session.answered !== null ? `
        <div class="quiz-explain-box ${session.answered === q.answer ? 'ok' : 'err'}">
          <strong>${session.answered === q.answer ? '答對了！' : `答錯了，正確答案為 (${letters[q.answer]})`}</strong>
          <div>${escapeHtml(q.explain)}</div>
        </div>
      ` : ''}
    `;

    if (session.answered === null) {
      bodyEl.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!session || session.answered !== null) return;
          const picked = Number(btn.dataset.optIdx);
          session.answered = picked;
          if (picked === q.answer) {
            session.correctCount += 1;
            masteredIds[session.subject]?.add(q.id);
          }
          renderQuizModal();
        });
      });
      footEl.innerHTML = `
        <span style="font-size:12px;color:var(--text-muted);">點選一個選項作答（共隨機抽出 ${total} 題）</span>
        <button type="button" id="btn-quiz-skip" class="btn">略過本次抽考</button>
      `;
      document.getElementById('btn-quiz-skip')?.addEventListener('click', closeModal);
    } else {
      const isLast = session.idx + 1 >= total;
      footEl.innerHTML = `
        <button type="button" id="btn-quiz-skip" class="btn">關閉</button>
        <button type="button" id="btn-quiz-continue" class="btn primary">${isLast ? '查看抽考結果' : '下一題 →'}</button>
      `;
      document.getElementById('btn-quiz-skip')?.addEventListener('click', closeModal);
      document.getElementById('btn-quiz-continue')?.addEventListener('click', () => {
        if (!session) return;
        session.idx += 1;
        session.answered = null;
        renderQuizModal();
      });
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function triggerStageQuiz(opts) {
    const modal = document.getElementById('stage-quiz-modal');
    if (!modal) return;
    const subject = opts?.subject || 'disk';
    const questions = pickQuestions(subject);
    if (!questions.length) return;
    session = {
      subject,
      level: opts?.level || 1,
      questions,
      idx: 0,
      correctCount: 0,
      answered: null,
      onNextLevel: opts?.onNextLevel || null,
      onBackMap: opts?.onBackMap || null
    };
    renderQuizModal();
    modal.classList.remove('hidden');
  }

  function initStageQuiz() {
    document.getElementById('btn-quiz-close')?.addEventListener('click', closeModal);
    document.getElementById('stage-quiz-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'stage-quiz-modal') closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && session) closeModal();
    });
  }

  window.StageQuiz = {
    init: initStageQuiz,
    trigger: triggerStageQuiz,
    getBankStats: () => ({
      disk: QUESTION_BANK.disk.length,
      flow: QUESTION_BANK.flow.length,
      net: QUESTION_BANK.net.length,
      sec: QUESTION_BANK.sec.length
    })
  };
})();
