// =========================================================================
// 主主題 F：演算法互動實戰與動畫沙盒（Ch12 演算法）
// 涵蓋四大互動題型：
//   1. 循序搜尋（Sequential Search）逐步點擊追蹤
//   2. 二元搜尋（Binary Search）精準點選 middle 與區間折半
//   3. 氣泡排序 / 插入排序 指定回合陣列還原
//   4. 時間複雜度 Big-O 由小到大排序挑戰
// 並附自由練習模式：逐步動畫演示四大演算法執行過程
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY = 'cs_algorithm_campaign_v1';
  const WORLD_SIZE = 15;

  const WORLD_THEMES = [
    { name: '世界 1：搜尋與排序啟蒙' },
    { name: '世界 2：折半查找與複雜度' },
    { name: '世界 3：高階回合追蹤挑戰' },
    { name: '世界 4：演算法無盡殿堂' }
  ];

  // 課本 Page 15 八大時間複雜度（由小到大標準順序）
  const BIGO_CATALOG = [
    { key: 'o1',      label: 'O(1)',        sub: '常數 Constant',      rank: 1 },
    { key: 'ologn',   label: 'O(log₂n)',    sub: '對數 Logarithmic',   rank: 2 },
    { key: 'on',      label: 'O(n)',        sub: '線性 Linear',        rank: 3 },
    { key: 'onlogn',  label: 'O(n log₂n)',  sub: '對數線性 Log linear', rank: 4 },
    { key: 'on2',     label: 'O(n²)',       sub: '平方 Quadratic',     rank: 5 },
    { key: 'on3',     label: 'O(n³)',       sub: '立方 Cubic',         rank: 6 },
    { key: 'o2n',     label: 'O(2ⁿ)',       sub: '指數 Exponential',   rank: 7 },
    { key: 'onfact',  label: 'O(n!)',       sub: '階層 Factorial',     rank: 8 }
  ];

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
    return { tier: '演算法大師', assistLabel: '無提示大師', assistClass: 'none', showChecklist: false, maxHints: 0, solutionMode: 'none' };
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

  // 計算氣泡排序第 pass 回合（1-based）結束後的陣列
  function computeBubbleAfterPass(arr, passCount) {
    const a = [...arr];
    const n = a.length;
    for (let p = 0; p < Math.min(passCount, n - 1); p++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - p; j++) {
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swapped = true;
        }
      }
      if (!swapped) break;
    }
    return a;
  }

  // 計算插入排序完成 i = 1..passCount 後的陣列
  function computeInsertionAfterPass(arr, passCount) {
    const a = [...arr];
    const n = a.length;
    for (let i = 1; i <= Math.min(passCount, n - 1); i++) {
      const next = a[i];
      let j = i - 1;
      while (j >= 0 && next < a[j]) {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = next;
    }
    return a;
  }

  // 計算標準二元搜尋步驟序列
  function computeBinarySearchTrace(sortedArr, key) {
    let left = 0;
    let right = sortedArr.length - 1;
    const steps = [];
    let foundIndex = -1;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      steps.push({ left, right, mid, val: sortedArr[mid] });
      if (sortedArr[mid] === key) {
        foundIndex = mid;
        break;
      } else if (sortedArr[mid] < key) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    return { steps, foundIndex };
  }

  // 計算標準循序搜尋步驟序列
  function computeSeqSearchTrace(arr, key) {
    const steps = [];
    let foundIndex = -1;
    for (let i = 0; i < arr.length; i++) {
      steps.push(i);
      if (arr[i] === key) {
        foundIndex = i;
        break;
      }
    }
    return { steps, foundIndex };
  }

  // 建立各關題目
  function buildPuzzle(level) {
    if (level === 1) {
      const arr = [54, 2, 40, 22, 17, 22, 60, 35];
      const key = 22;
      const trace = computeSeqSearchTrace(arr, key);
      return {
        level,
        kind: 'seq_search',
        title: '循序搜尋實戰（課本經典陣列）',
        tag: '12-7 循序搜尋（線性搜尋）',
        desc: `請從索引 0 開始，依序點擊循序搜尋尋找 key = ${key} 時「比較過的每一個陣列元素」，找到第一個符合的值就立刻停止並送出答案！`,
        checklist: [
          '循序搜尋會從 list[0] 往後一筆一筆比對',
          '遇到第一個等於 22 的元素（索引 3）就會停止並回傳索引，不會繼續比對後面的 22'
        ],
        arr,
        key,
        expectedSteps: trace.steps,
        expectedFound: trace.foundIndex
      };
    }

    if (level === 2) {
      const arr = [6, 14, 23, 35, 48, 62, 79];
      const key = 62;
      const trace = computeBinarySearchTrace(arr, key);
      return {
        level,
        kind: 'bin_search',
        title: '二元搜尋入門（折半查找追蹤）',
        tag: '12-7 非循序搜尋 — 二元搜尋',
        desc: `已排序陣列中尋找 key = ${key}。每一步請依公式 middle = Math.floor((left + right) / 2) 點選正確的中間索引，直到命中目標！`,
        checklist: [
          '初始 left = 0, right = 6，第一步 middle = (0 + 6) / 2 = 3（list[3] = 35）',
          '因為 35 < 62，左半邊全部排除，改在右半邊繼續找 middle'
        ],
        arr,
        key,
        expectedSteps: trace.steps,
        expectedFound: trace.foundIndex
      };
    }

    if (level === 3) {
      const initArr = [5, 4, 3, 2, 1];
      const pass = 1;
      return {
        level,
        kind: 'bubble_pass',
        title: '氣泡排序實戰（課本實例・第 1 回合）',
        tag: '12-8-2 氣泡排序',
        desc: '請對初始陣列 [5, 4, 3, 2, 1] 執行「由小到大」氣泡排序的「第 1 回合」（相鄰兩兩比較交換），點擊兩個方塊互換，還原第 1 回合結束後的陣列！',
        checklist: [
          '由左到右相鄰兩兩比較，左邊大於右邊就交換',
          '第 1 回合結束時，最大值 5 會浮到最右邊 list[4]'
        ],
        initArr,
        pass,
        expectedArr: computeBubbleAfterPass(initArr, pass)
      };
    }

    if (level === 4) {
      const initArr = [5, 4, 3, 2, 1];
      const pass = 2;
      return {
        level,
        kind: 'insertion_pass',
        title: '插入排序實戰（課本實例・i = 2 回合）',
        tag: '12-8-1 插入排序',
        desc: '如同整理撲克牌！請對 [5, 4, 3, 2, 1] 執行插入排序（由小到大），還原完成 i = 1 與 i = 2（前 3 張牌排好，後面未動）後的陣列狀態！',
        checklist: [
          'i = 1 時將 4 插入 [5] 前方 → [4, 5, 3, 2, 1]',
          'i = 2 時將 3 插入 [4, 5] 前方 → 前三格變為 [3, 4, 5]，後兩格尚未處理'
        ],
        initArr,
        pass,
        expectedArr: computeInsertionAfterPass(initArr, pass)
      };
    }

    if (level === 5) {
      const subsetKeys = ['o1', 'ologn', 'on', 'onlogn', 'on2'];
      const items = shuffle(BIGO_CATALOG.filter((x) => subsetKeys.includes(x.key)));
      return {
        level,
        kind: 'bigo_order',
        title: '時間複雜度排序（五大基礎 Big-O）',
        tag: '12-9 時間複雜度',
        desc: '請點擊任兩張卡片交換順序，將下列 5 種時間複雜度由「最小（最快）」到「最大（最慢）」由左至右排列整齊！',
        checklist: [
          '由快到慢：常數 < 對數 < 線性 < 對數線性 < 平方'
        ],
        initItems: items,
        expectedKeys: subsetKeys
      };
    }

    if (level === 6) {
      const arr = [8, 15, 24, 31, 45, 58, 72, 86];
      const key = 50; // 刻意不存在！
      const trace = computeBinarySearchTrace(arr, key);
      return {
        level,
        kind: 'bin_search',
        title: '二元搜尋進階（目標不存在：回傳 -1）',
        tag: '12-7 二元搜尋 — 搜尋失敗',
        desc: `請在已排序陣列中以二元搜尋尋找 key = ${key}。每次點選正確 middle 直到 left > right，最後點擊「找不到（回傳 -1）」並送出！`,
        checklist: [
          '每次使用整數除法 middle = Math.floor((left + right) / 2)',
          '當區間縮到無剩餘元素時，代表目標不在陣列中，須宣告回傳 -1'
        ],
        arr,
        key,
        expectedSteps: trace.steps,
        expectedFound: trace.foundIndex
      };
    }

    if (level === 7) {
      const initArr = [38, 12, 49, 25, 9, 31];
      const pass = 2;
      return {
        level,
        kind: 'bubble_pass',
        title: '氣泡排序進階（第 2 回合結果）',
        tag: '12-8-2 氣泡排序',
        desc: '請對 6 筆資料 [38, 12, 49, 25, 9, 31] 執行由小到大的氣泡排序，還原「第 2 回合」結束後的陣列（前兩大數字應已就定位在最右側）！',
        checklist: [],
        initArr,
        pass,
        expectedArr: computeBubbleAfterPass(initArr, pass)
      };
    }

    if (level === 8) {
      const initArr = [42, 19, 55, 27, 13, 36];
      const pass = 3;
      return {
        level,
        kind: 'insertion_pass',
        title: '插入排序進階（完成 i = 3 回合）',
        tag: '12-8-1 插入排序',
        desc: '請對 [42, 19, 55, 27, 13, 36] 執行由小到大的插入排序，還原完成 i = 3（前 4 筆資料有序、後 2 筆尚未處理）後的陣列狀態！',
        checklist: [],
        initArr,
        pass,
        expectedArr: computeInsertionAfterPass(initArr, pass)
      };
    }

    if (level === 9) {
      const allKeys = BIGO_CATALOG.map((x) => x.key);
      let items = shuffle(BIGO_CATALOG);
      if (items.every((it, idx) => it.key === allKeys[idx])) {
        items = [...BIGO_CATALOG].reverse();
      }
      return {
        level,
        kind: 'bigo_order',
        title: '終極 Big-O 排序（課本完整八大複雜度）',
        tag: '12-9 完整時間複雜度排序',
        desc: '請將課本 Page 15 的全部 8 種時間複雜度由「最快（最小）」到「最慢（最大）」依序排好！',
        checklist: [],
        initItems: items,
        expectedKeys: allKeys
      };
    }

    // Lv 10+ 無限關：隨機產生四大題型
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0) {
      const len = 7 + Math.floor(Math.random() * 3);
      const arr = randomUniqueInts(len, 5, 95).sort((a, b) => a - b);
      const miss = Math.random() < 0.35;
      const key = miss ? arr[Math.floor(len / 2)] + 1 : arr[Math.floor(Math.random() * len)];
      const finalKey = miss && arr.includes(key) ? 99 : key;
      const trace = computeBinarySearchTrace(arr, finalKey);
      return {
        level,
        kind: 'bin_search',
        title: `無限二元搜尋挑戰（${len} 筆資料）`,
        tag: '12-7 二元搜尋大師',
        desc: `請以二元搜尋尋找 key = ${finalKey}（整數除法 middle = Math.floor((left + right) / 2)），找到即停或找不到則宣告回傳 -1！`,
        checklist: [],
        arr,
        key: finalKey,
        expectedSteps: trace.steps,
        expectedFound: trace.foundIndex
      };
    }
    if (roll === 1) {
      const arr = randomUniqueInts(6, 5, 89);
      const pass = 1 + Math.floor(Math.random() * 3);
      return {
        level,
        kind: 'bubble_pass',
        title: `無限氣泡排序挑戰（第 ${pass} 回合）`,
        tag: '12-8-2 氣泡排序大師',
        desc: `請對初始陣列 [${arr.join(', ')}] 執行由小到大氣泡排序，還原「第 ${pass} 回合」結束後的陣列！`,
        checklist: [],
        initArr: arr,
        pass,
        expectedArr: computeBubbleAfterPass(arr, pass)
      };
    }
    if (roll === 2) {
      const arr = randomUniqueInts(6, 5, 89);
      const pass = 2 + Math.floor(Math.random() * 3);
      return {
        level,
        kind: 'insertion_pass',
        title: `無限插入排序挑戰（i = ${pass} 回合）`,
        tag: '12-8-1 插入排序大師',
        desc: `請對初始陣列 [${arr.join(', ')}] 執行由小到大插入排序，還原完成 i = ${pass}（前 ${pass + 1} 筆有序）後的陣列！`,
        checklist: [],
        initArr: arr,
        pass,
        expectedArr: computeInsertionAfterPass(arr, pass)
      };
    }
    const allKeys = BIGO_CATALOG.map((x) => x.key);
    const items = shuffle(BIGO_CATALOG);
    return {
      level,
      kind: 'bigo_order',
      title: '無限 Big-O 全複雜度排序挑戰',
      tag: '12-9 複雜度大師',
      desc: '請將全部 8 種時間複雜度由最快（最小）到最慢（最大）依序排好！',
      checklist: [],
      initItems: items,
      expectedKeys: allKeys
    };
  }

  // =========================================================
  // 自由沙盒：逐步演算法視覺化播放器
  // =========================================================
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
      // insertion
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
  let curPuzzle = null;
  let wrongAttempts = 0;
  let hintsUsed = 0;
  let showSolution = false;
  let viewedSolution = false;
  let levelCleared = false;
  let gradeResult = null;

  // 闖關操作狀態
  let userSearchSteps = []; // 點過的索引清單
  let userDeclaredNotFound = false;
  let userWorkArr = [];     // 排序關的目前陣列
  let userBigoItems = [];   // Big-O 關的目前卡片陣列
  let swapSelectedIdx = null;
  let undoStack = [];

  // 自由沙盒狀態
  let freeAlgo = 'bin'; // 'bin' | 'seq' | 'bubble' | 'insertion'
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

  function pushUndo() {
    undoStack.push({
      userSearchSteps: [...userSearchSteps],
      userDeclaredNotFound,
      userWorkArr: [...userWorkArr],
      userBigoItems: [...userBigoItems]
    });
    if (undoStack.length > 40) undoStack.shift();
  }

  function restoreUndo() {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    userSearchSteps = prev.userSearchSteps;
    userDeclaredNotFound = prev.userDeclaredNotFound;
    userWorkArr = prev.userWorkArr;
    userBigoItems = prev.userBigoItems;
    swapSelectedIdx = null;
    gradeResult = null;
    render();
  }

  function resetCurrentAttempt() {
    if (!curPuzzle) return;
    pushUndo();
    userSearchSteps = [];
    userDeclaredNotFound = false;
    userWorkArr = curPuzzle.initArr ? [...curPuzzle.initArr] : [];
    userBigoItems = curPuzzle.initItems ? [...curPuzzle.initItems] : [];
    swapSelectedIdx = null;
    gradeResult = null;
    render();
  }

  function openMap() {
    stopSandboxAuto();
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
    stopSandboxAuto();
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

    userSearchSteps = [];
    userDeclaredNotFound = false;
    userWorkArr = curPuzzle.initArr ? [...curPuzzle.initArr] : [];
    userBigoItems = curPuzzle.initItems ? [...curPuzzle.initItems] : [];
    swapSelectedIdx = null;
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

  function computeCurrentBinRange() {
    if (!curPuzzle || curPuzzle.kind !== 'bin_search') return { left: 0, right: 0, done: false };
    let left = 0;
    let right = curPuzzle.arr.length - 1;
    for (let s = 0; s < userSearchSteps.length; s++) {
      const idx = userSearchSteps[s];
      const mid = Math.floor((left + right) / 2);
      if (idx !== mid) {
        // 使用者走偏後維持原區間，等批改或復原
        break;
      }
      if (curPuzzle.arr[mid] === curPuzzle.key) {
        return { left, right, done: true, found: true };
      } else if (curPuzzle.arr[mid] < curPuzzle.key) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    return { left, right, done: left > right, found: false };
  }

  function giveHint() {
    if (!curPuzzle) return;
    const profile = getHintProfile(curLevel);
    if (profile.maxHints <= 0 || hintsUsed >= profile.maxHints) return;
    hintsUsed++;

    let msg = '';
    if (curPuzzle.kind === 'seq_search') {
      const nextIdx = userSearchSteps.length;
      if (nextIdx < curPuzzle.expectedSteps.length) {
        msg = `下一步應點擊索引 ${curPuzzle.expectedSteps[nextIdx]}（數值 ${curPuzzle.arr[curPuzzle.expectedSteps[nextIdx]]}）。`;
      } else if (curPuzzle.expectedFound === -1 && !userDeclaredNotFound) {
        msg = '全部元素都已比較完且找不到目標，請點擊「找不到（回傳 -1）」再送出！';
      } else {
        msg = '已找到目標，可以直接點擊「送出答案檢查」！';
      }
    } else if (curPuzzle.kind === 'bin_search') {
      const nextStep = curPuzzle.expectedSteps[userSearchSteps.length];
      if (nextStep) {
        msg = `第 ${userSearchSteps.length + 1} 步區間為 [${nextStep.left}, ${nextStep.right}]，middle = Math.floor((${nextStep.left} + ${nextStep.right}) / 2) = ${nextStep.mid}。`;
      } else if (curPuzzle.expectedFound === -1) {
        msg = '區間已為空（left > right），請點擊「找不到（回傳 -1）」並送出！';
      } else {
        msg = '已命中目標，請直接送出答案！';
      }
    } else if (curPuzzle.kind === 'bubble_pass' || curPuzzle.kind === 'insertion_pass') {
      const diffIdx = curPuzzle.expectedArr.findIndex((v, i) => userWorkArr[i] !== v);
      if (diffIdx >= 0) {
        msg = `索引 list[${diffIdx}] 在目標回合結束後應為「${curPuzzle.expectedArr[diffIdx]}」（目前為 ${userWorkArr[diffIdx]}）。`;
      } else {
        msg = '陣列順序已經完全正確，請點擊「送出答案檢查」！';
      }
    } else if (curPuzzle.kind === 'bigo_order') {
      const diffIdx = curPuzzle.expectedKeys.findIndex((k, i) => userBigoItems[i]?.key !== k);
      if (diffIdx >= 0) {
        const want = BIGO_CATALOG.find((x) => x.key === curPuzzle.expectedKeys[diffIdx]);
        msg = `由左數來第 ${diffIdx + 1} 個位置應放置「${want?.label}（${want?.sub}）」。`;
      } else {
        msg = '全部時間複雜度已由小到大排好，請點擊「送出答案檢查」！';
      }
    }

    gradeResult = { type: 'info', text: `提示 ${hintsUsed}：${msg}` };
    render();
    el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function checkAnswer() {
    if (!curPuzzle) return;
    let ok = false;
    let errText = '';

    if (curPuzzle.kind === 'seq_search') {
      const exp = curPuzzle.expectedSteps;
      const sameSteps = userSearchSteps.length === exp.length && userSearchSteps.every((v, i) => v === exp[i]);
      const needNotFound = curPuzzle.expectedFound === -1;
      if (sameSteps && userDeclaredNotFound === needNotFound) {
        ok = true;
      } else if (!sameSteps) {
        errText = `比較順序不正確：循序搜尋應從索引 0 開始依序比對，遇到第一個 key = ${curPuzzle.key} 即停止（目前你點了 [${userSearchSteps.join(', ')}]）。`;
      } else {
        errText = needNotFound ? '此目標不存在陣列中，請記得點擊「找不到（回傳 -1）」。' : '目標已存在於陣列中，不應標記「找不到（回傳 -1）」。';
      }
    } else if (curPuzzle.kind === 'bin_search') {
      const expMids = curPuzzle.expectedSteps.map((s) => s.mid);
      const sameSteps = userSearchSteps.length === expMids.length && userSearchSteps.every((v, i) => v === expMids[i]);
      const needNotFound = curPuzzle.expectedFound === -1;
      if (sameSteps && userDeclaredNotFound === needNotFound) {
        ok = true;
      } else if (!sameSteps) {
        const badIdx = userSearchSteps.findIndex((v, i) => v !== expMids[i]);
        if (badIdx >= 0) {
          errText = `第 ${badIdx + 1} 步選錯了 middle（你點了索引 ${userSearchSteps[badIdx]}），請依 Math.floor((left + right) / 2) 重新確認。`;
        } else {
          errText = `二元搜尋步驟尚未完成（目前完成 ${userSearchSteps.length} 步，應繼續折半查找）。`;
        }
      } else {
        errText = needNotFound ? '搜尋結束仍找不到目標，請點擊「找不到（回傳 -1）」再送出。' : '已找到目標，不應宣告「找不到（回傳 -1）」。';
      }
    } else if (curPuzzle.kind === 'bubble_pass' || curPuzzle.kind === 'insertion_pass') {
      ok = curPuzzle.expectedArr.every((v, i) => userWorkArr[i] === v);
      if (!ok) {
        const wrongCount = curPuzzle.expectedArr.filter((v, i) => userWorkArr[i] !== v).length;
        errText = `陣列結果與第 ${curPuzzle.pass} 回合標準狀態尚有 ${wrongCount} 個位置不同，請再檢查一次！`;
      }
    } else if (curPuzzle.kind === 'bigo_order') {
      ok = curPuzzle.expectedKeys.every((k, i) => userBigoItems[i]?.key === k);
      if (!ok) {
        const wrongCount = curPuzzle.expectedKeys.filter((k, i) => userBigoItems[i]?.key !== k).length;
        errText = `複雜度排序尚未完全正確，有 ${wrongCount} 張卡片位置有誤（由左到右須由最快到最慢）。`;
      }
    }

    if (ok) {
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
          subject: 'algo',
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
        text: `回答錯誤（第 ${wrongAttempts} 次嘗試）：${errText}`
      };
      render();
      el.feedbackBanner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // =========================================================
  // 畫面渲染
  // =========================================================
  function renderChallengeStage() {
    if (!curPuzzle || !el.stage) return;
    el.stage.innerHTML = '';

    if (curPuzzle.kind === 'seq_search' || curPuzzle.kind === 'bin_search') {
      const isBin = curPuzzle.kind === 'bin_search';
      const binState = isBin ? computeCurrentBinRange() : null;
      const profile = getHintProfile(curLevel);

      // 目標與狀態列
      const infoRow = document.createElement('div');
      infoRow.className = 'algo-info-strip';
      let extraHtml = `<span>已點擊步驟：<strong>${userSearchSteps.length ? userSearchSteps.map((i) => `list[${i}]`).join(' → ') : '尚未點擊'}</strong></span>`;
      if (isBin && profile.showChecklist && binState) {
        extraHtml += `<span>目前有效區間：<strong>${binState.done ? (binState.found ? '已命中' : '區間為空 (left > right)') : `[${binState.left}, ${binState.right}]`}</strong></span>`;
      }
      infoRow.innerHTML = `<span class="algo-key-pill">搜尋目標 key = ${curPuzzle.key}</span>${extraHtml}`;
      el.stage.appendChild(infoRow);

      // 陣列格子列
      const row = document.createElement('div');
      row.className = 'algo-array-row';
      curPuzzle.arr.forEach((val, idx) => {
        const stepOrder = userSearchSteps.indexOf(idx);
        const outOfRange = isBin && binState && !binState.found && (idx < binState.left || idx > binState.right) && stepOrder === -1;
        const isHit = stepOrder !== -1 && val === curPuzzle.key;

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'algo-cell' +
          (isHit ? ' is-hit' : (stepOrder !== -1 ? ' is-visited' : '')) +
          (outOfRange ? ' is-dim' : '');

        cell.innerHTML = `
          <span class="algo-cell-idx">[${idx}]</span>
          <span class="algo-cell-val">${val}</span>
          <span class="algo-cell-tag">${stepOrder !== -1 ? `第 ${stepOrder + 1} 步` : (outOfRange ? '已排除' : '點擊比對')}</span>
        `;
        cell.addEventListener('click', () => {
          pushUndo();
          userSearchSteps.push(idx);
          userDeclaredNotFound = false;
          gradeResult = null;
          render();
        });
        row.appendChild(cell);
      });
      el.stage.appendChild(row);

      // 找不到（回傳 -1）切換鈕
      const nfWrap = document.createElement('div');
      nfWrap.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;';
      const btnNF = document.createElement('button');
      btnNF.type = 'button';
      btnNF.id = 'btn-algo-not-found';
      btnNF.className = 'btn' + (userDeclaredNotFound ? ' primary' : '');
      btnNF.textContent = userDeclaredNotFound ? '✓ 已宣告：找不到（回傳 -1）' : '宣告：找不到（回傳 -1）';
      btnNF.addEventListener('click', () => {
        pushUndo();
        userDeclaredNotFound = !userDeclaredNotFound;
        gradeResult = null;
        render();
      });
      nfWrap.appendChild(btnNF);
      el.stage.appendChild(nfWrap);

      if (showSolution) {
        const sol = document.createElement('div');
        sol.className = 'algo-solution-box';
        const seqTxt = isBin
          ? curPuzzle.expectedSteps.map((s, i) => `第 ${i + 1} 步：list[${s.mid}]=${s.val}（區間 [${s.left},${s.right}]）`).join(' → ')
          : curPuzzle.expectedSteps.map((idx, i) => `第 ${i + 1} 步：list[${idx}]=${curPuzzle.arr[idx]}`).join(' → ');
        sol.textContent = `標準解答：${seqTxt}${curPuzzle.expectedFound === -1 ? ' → 找不到（回傳 -1）' : ` → 找到於索引 ${curPuzzle.expectedFound}`}`;
        el.stage.appendChild(sol);
      }
      return;
    }

    if (curPuzzle.kind === 'bubble_pass' || curPuzzle.kind === 'insertion_pass') {
      const initStrip = document.createElement('div');
      initStrip.className = 'algo-info-strip';
      initStrip.innerHTML = `<span>初始陣列：<strong>[${curPuzzle.initArr.join(', ')}]</strong></span><span>目標：<strong>${curPuzzle.kind === 'bubble_pass' ? `氣泡排序第 ${curPuzzle.pass} 回合結束` : `插入排序完成 i = ${curPuzzle.pass} 回合`}</strong></span>`;
      el.stage.appendChild(initStrip);

      const row = document.createElement('div');
      row.className = 'algo-array-row';
      userWorkArr.forEach((val, idx) => {
        const isSel = swapSelectedIdx === idx;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'algo-cell' + (isSel ? ' is-selected' : '');
        cell.innerHTML = `
          <span class="algo-cell-idx">list[${idx}]</span>
          <span class="algo-cell-val">${val}</span>
          <span class="algo-cell-tag">${isSel ? '點另一格交換' : '點擊選取'}</span>
        `;
        cell.addEventListener('click', () => {
          if (swapSelectedIdx === null) {
            swapSelectedIdx = idx;
            render();
          } else if (swapSelectedIdx === idx) {
            swapSelectedIdx = null;
            render();
          } else {
            pushUndo();
            [userWorkArr[swapSelectedIdx], userWorkArr[idx]] = [userWorkArr[idx], userWorkArr[swapSelectedIdx]];
            swapSelectedIdx = null;
            gradeResult = null;
            render();
          }
        });
        row.appendChild(cell);
      });
      el.stage.appendChild(row);

      if (showSolution) {
        const sol = document.createElement('div');
        sol.className = 'algo-solution-box';
        sol.textContent = `標準解答陣列：[${curPuzzle.expectedArr.join(', ')}]`;
        el.stage.appendChild(sol);
      }
      return;
    }

    if (curPuzzle.kind === 'bigo_order') {
      const dirHint = document.createElement('div');
      dirHint.className = 'algo-info-strip';
      dirHint.innerHTML = '<span>排列方向：<strong>最左側＝最快（複雜度最小）</strong>  →  <strong>最右側＝最慢（複雜度最大）</strong></span>';
      el.stage.appendChild(dirHint);

      const row = document.createElement('div');
      row.className = 'algo-bigo-row';
      userBigoItems.forEach((item, idx) => {
        const isSel = swapSelectedIdx === idx;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'algo-bigo-card' + (isSel ? ' is-selected' : '');
        card.innerHTML = `
          <span class="algo-cell-idx">#${idx + 1}</span>
          <span class="algo-bigo-expr">${item.label}</span>
          <span class="algo-bigo-sub">${item.sub}</span>
        `;
        card.addEventListener('click', () => {
          if (swapSelectedIdx === null) {
            swapSelectedIdx = idx;
            render();
          } else if (swapSelectedIdx === idx) {
            swapSelectedIdx = null;
            render();
          } else {
            pushUndo();
            [userBigoItems[swapSelectedIdx], userBigoItems[idx]] = [userBigoItems[idx], userBigoItems[swapSelectedIdx]];
            swapSelectedIdx = null;
            gradeResult = null;
            render();
          }
        });
        row.appendChild(card);
      });
      el.stage.appendChild(row);

      if (showSolution) {
        const sol = document.createElement('div');
        sol.className = 'algo-solution-box';
        sol.textContent = '標準順序：' + curPuzzle.expectedKeys.map((k) => BIGO_CATALOG.find((x) => x.key === k)?.label).join(' < ');
        el.stage.appendChild(sol);
      }
    }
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

    el.btnCheck.disabled = false;
    el.btnUndo.disabled = undoStack.length === 0;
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
      renderChallengeStage();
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
      if (view !== 'play' || !curPuzzle) view = 'map';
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
    el.btnReset.addEventListener('click', resetCurrentAttempt);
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

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const root = document.getElementById('subject-algo');
      if (!root || root.classList.contains('hidden')) return;
      if (subMode === 'challenge' && view === 'map') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        restoreUndo();
      }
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
    el.btnCheck = document.getElementById('btn-algo-check');
    el.btnHint = document.getElementById('btn-algo-hint');
    el.btnSolution = document.getElementById('btn-algo-solution');
    el.btnReroll = document.getElementById('btn-algo-reroll');
    el.btnUndo = document.getElementById('btn-algo-undo');
    el.btnReset = document.getElementById('btn-algo-reset');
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
    getState: () => ({ subMode, view, curLevel, curPuzzle, campaign })
  };
})();
