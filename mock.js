// =========================================================================
// 第七模式：模擬訓練（Mock Training）
// 從模式 1~6 隨機抽 1 題最高規格考題：無提示、無多餘教學內容、可含中性混淆資訊
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY = 'cs_mock_training_v1';

  const MODE_POOL = [
    { id: 'disk', name: '模式 1' },
    { id: 'flow', name: '模式 2' },
    { id: 'net',  name: '模式 3' },
    { id: 'sec',  name: '模式 4' },
    { id: 'ecom', name: '模式 5' },
    { id: 'algo', name: '模式 6' }
  ];

  // 中性混淆背景資訊（與考題解答完全無關，且絕不洩露任何解題提示）
  const DECOY_NOTES = {
    disk: [
      '環境紀錄：磁碟轉速 7200 RPM、磁區大小 4 KB、背景快取命中率 84%、I/O 逾時上限 3000 ms。',
      '環境紀錄：控制器預讀緩衝區 64 KB、電源模式為效能優先、主機排程時間片 20 ms。',
      '環境紀錄：磁碟陣列溫度 38°C、傳輸介面 SATA III (6 Gbps)、背景備份排程於 03:00 執行。'
    ],
    flow: [
      '編譯環境：GCC -O2、目標架構 x86_64、除錯記錄檔大小上限 16 MB、系統編碼 UTF-8。',
      '編譯環境：測試機記憶體 16 GB、標準輸入逾時 2.0 s、忽略未使用的註解欄位。',
      '編譯環境：專案建置編號 #4092、警告等級 -Wall、執行緒池上限 4。'
    ],
    net: [
      '機房紀錄：雙備援電源 (UPS)、空調恆溫 22°C、預設 MTU 1500 Bytes、日誌保留 90 天。',
      '機房紀錄：線路標號 Rack-B04、網管監控輪詢週期 60 s、系統校時伺服器 NTP-01。',
      '機房紀錄：配線架埠號 01~24、背景流量監測正常、機櫃濕度 45%。'
    ],
    sec: [
      '傳輸紀錄：連線逾時設定 30 s、封包序號 #88142、系統時區 UTC+8、日誌等級 INFO。',
      '傳輸紀錄：網路延遲 14 ms、重試上限 3 次、作業系統版本 Build 22631、編碼 UTF-8。',
      '傳輸紀錄：會話識別碼 SID-9A4F、連線埠 443、背景稽核排程每小時執行一次。'
    ],
    ecom: [
      '營運紀錄：支援多幣別顯示、24 小時客服信箱已啟用、報表匯出格式 CSV、伺服器地區 TW-East。',
      '營運紀錄：商品目錄快取週期 10 分鐘、行動版介面已啟用、系統維護時段週日 04:00。',
      '營運紀錄：網站同時在線人數 1,240 人、促銷活動檔期 Q4、備援資料庫同步正常。'
    ],
    algo: [
      '測試環境：單執行緒基準測試、CPU 時脈 3.2 GHz、系統記憶體 16 GB、時間單位以漸近趨勢為準。',
      '測試環境：評測系統版本 v4.2、輸入資料皆為合法整數、忽略硬體快取常數差異。',
      '測試環境：編譯最佳化關閉、標準評測集 #19、請依演算法理論特性作答。'
    ]
  };

  let stats = {
    attempted: 0,
    passed: 0,
    firstTryPass: 0,
    streak: 0,
    bestStreak: 0
  };

  let active = false;
  let currentMode = null;
  let lastMode = null;
  let roundNo = 0;
  let roundAttempts = 0;
  let roundFinished = false;
  let startTimeMs = 0;
  let timerHandle = null;

  const el = {};

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        stats = {
          attempted: Math.max(0, Number(p.attempted) || 0),
          passed: Math.max(0, Number(p.passed) || 0),
          firstTryPass: Math.max(0, Number(p.firstTryPass) || 0),
          streak: Math.max(0, Number(p.streak) || 0),
          bestStreak: Math.max(0, Number(p.bestStreak) || 0)
        };
      }
    } catch (_) {}
  }

  function saveStats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch (_) {}
  }

  function formatDuration(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function startTimer() {
    stopTimer();
    startTimeMs = Date.now();
    if (el.bannerTimer) el.bannerTimer.textContent = '00:00';
    timerHandle = setInterval(() => {
      if (el.bannerTimer) el.bannerTimer.textContent = formatDuration(Date.now() - startTimeMs);
    }, 500);
  }

  function pickRandomMode() {
    const candidates = MODE_POOL.filter(m => m.id !== lastMode);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || MODE_POOL[0];
    return chosen.id;
  }

  function getDecoyNote(modeId) {
    const arr = DECOY_NOTES[modeId] || [];
    if (!arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function endActiveModuleMock() {
    if (!currentMode) return;
    const modMap = {
      disk: window.DiskModule,
      flow: window.FlowchartModule,
      net: window.NetworkModule,
      sec: window.SecurityModule,
      ecom: window.EcommerceModule,
      algo: window.AlgorithmModule
    };
    const mod = modMap[currentMode];
    if (mod && typeof mod.endMockChallenge === 'function') {
      mod.endMockChallenge();
    }
    currentMode = null;
  }

  function renderDashboard() {
    if (!el.statAttempted) return;
    el.statAttempted.textContent = String(stats.attempted);
    el.statPassed.textContent = String(stats.passed);
    const rate = stats.attempted > 0 ? Math.round((stats.firstTryPass / stats.attempted) * 100) : 0;
    el.statFirstRate.textContent = `${rate}%`;
    el.statStreak.textContent = String(stats.streak);
    el.statBestStreak.textContent = String(stats.bestStreak);
  }

  function setBannerResult(type, msg, showNext) {
    if (!el.resultBar) return;
    if (!msg) {
      el.resultBar.className = 'mock-result-bar hidden';
      el.resultText.textContent = '';
      return;
    }
    el.resultBar.className = `mock-result-bar ${type}`;
    el.resultText.textContent = msg;
    if (el.btnNextMock) el.btnNextMock.classList.toggle('hidden', !showNext);
  }

  function handleMockResult(res) {
    if (!active || roundFinished) return;
    roundAttempts += 1;

    if (res && res.passed) {
      roundFinished = true;
      stopTimer();
      stats.attempted += 1;
      stats.passed += 1;
      if (roundAttempts === 1) stats.firstTryPass += 1;
      stats.streak += 1;
      if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak;
      saveStats();
      renderDashboard();
      const elapsed = formatDuration(Date.now() - startTimeMs);
      setBannerResult('success', `✓ 模擬訓練通過！耗時 ${elapsed}（嘗試 ${roundAttempts} 次）`, true);
      el.banner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (res && res.final) {
      // 單選題（模式 6）作答一次即定勝負
      roundFinished = true;
      stopTimer();
      stats.attempted += 1;
      stats.streak = 0;
      saveStats();
      renderDashboard();
      const elapsed = formatDuration(Date.now() - startTimeMs);
      setBannerResult('error', `✕ 模擬訓練未通過（耗時 ${elapsed}）。請直接抽下一題繼續訓練。`, true);
      el.banner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      // 繪圖／配對題（模式 1~5）：答錯不揭露錯誤位置，允許繼續自行排查重送
      setBannerResult('error', `✕ 第 ${roundAttempts} 次送出未通過（無提示模式不揭露錯誤位置，請自行排查或換抽一題）。`, false);
    }
  }

  function startRandomQuestion(forceMode = null) {
    endActiveModuleMock();

    const modeId = forceMode || pickRandomMode();
    const modMap = {
      disk: window.DiskModule,
      flow: window.FlowchartModule,
      net: window.NetworkModule,
      sec: window.SecurityModule,
      ecom: window.EcommerceModule,
      algo: window.AlgorithmModule
    };
    const mod = modMap[modeId];
    if (!mod || typeof mod.startMockChallenge !== 'function') return;

    active = true;
    currentMode = modeId;
    lastMode = modeId;
    roundNo += 1;
    roundAttempts = 0;
    roundFinished = false;

    const appEl = document.querySelector('.app');
    if (appEl) appEl.classList.add('mock-exam-active');
    if (el.banner) el.banner.classList.remove('hidden');
    if (el.bannerRound) el.bannerRound.textContent = `第 ${roundNo} 題`;
    if (el.decoyNote) el.decoyNote.textContent = getDecoyNote(modeId);
    setBannerResult('', '', false);
    startTimer();

    if (typeof window.switchSubject === 'function') {
      window.switchSubject(modeId, { keepMockTab: true });
    }

    mod.startMockChallenge({
      onResult: handleMockResult,
      decoyNote: el.decoyNote ? el.decoyNote.textContent : ''
    });
  }

  function exitMock(switchToMockDashboard = true) {
    stopTimer();
    endActiveModuleMock();
    active = false;
    roundFinished = false;
    const appEl = document.querySelector('.app');
    if (appEl) appEl.classList.remove('mock-exam-active');
    if (el.banner) el.banner.classList.add('hidden');
    setBannerResult('', '', false);
    renderDashboard();
    if (switchToMockDashboard && typeof window.switchSubject === 'function') {
      window.switchSubject('mock');
    }
  }

  function init() {
    el.banner = document.getElementById('mock-exam-banner');
    el.bannerRound = document.getElementById('mock-round-badge');
    el.bannerTimer = document.getElementById('mock-timer-text');
    el.decoyNote = document.getElementById('mock-decoy-note');
    el.resultBar = document.getElementById('mock-result-bar');
    el.resultText = document.getElementById('mock-result-text');
    el.btnNextMock = document.getElementById('btn-mock-next-q');
    el.btnRerollMock = document.getElementById('btn-mock-reroll');
    el.btnExitMock = document.getElementById('btn-mock-exit');

    el.btnStart = document.getElementById('btn-mock-start');
    el.btnResetStats = document.getElementById('btn-mock-reset-stats');
    el.statAttempted = document.getElementById('mock-stat-attempted');
    el.statPassed = document.getElementById('mock-stat-passed');
    el.statFirstRate = document.getElementById('mock-stat-first-rate');
    el.statStreak = document.getElementById('mock-stat-streak');
    el.statBestStreak = document.getElementById('mock-stat-best-streak');

    loadStats();
    renderDashboard();

    el.btnStart?.addEventListener('click', () => startRandomQuestion());
    el.btnNextMock?.addEventListener('click', () => startRandomQuestion());
    el.btnRerollMock?.addEventListener('click', () => startRandomQuestion());
    el.btnExitMock?.addEventListener('click', () => exitMock(true));
    el.btnResetStats?.addEventListener('click', () => {
      if (!confirm('確定要重置模擬訓練戰績統計嗎？')) return;
      stats = { attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0 };
      saveStats();
      renderDashboard();
    });
  }

  window.MockTraining = {
    init,
    startRandomQuestion,
    exitMock,
    isActive: () => active,
    render: renderDashboard
  };
})();
