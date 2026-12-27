// =========================================================================
// 搶救期末考｜Supabase 帳號驗證、受保護帳號面板與六大主題雲端進度同步模組
// 僅使用公開 Publishable Key；所有資料讀寫皆受 PostgreSQL RLS 嚴格保護
// =========================================================================
(function () {
  'use strict';

  const SUPABASE_URL = 'https://orpnobqwzbdncrqsjdrl.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T1Moc4B8me4uQVZ02Bcp1A_lSL78geK';

  const STORAGE_KEYS = {
    disk: 'disk_sched_campaign_v2',
    flow: 'cs_flowchart_campaign_v1',
    net: 'cs_network_campaign_v1',
    sec: 'cs_security_campaign_v1',
    ecom: 'cs_ecommerce_campaign_v1',
    algo: 'cs_algorithm_campaign_v1',
    lastUid: 'rescue_finals_last_uid'
  };

  let sb = null;
  let currentUser = null;
  let currentDisplayName = '';
  let lastSyncedAt = null;
  let syncStatus = 'guest'; // 'guest' | 'syncing' | 'synced' | 'error'
  let syncTimer = null;
  let isApplyingRemote = false;
  let activePullPromise = null;
  let lastPulledUserId = null;
  let isAuthSubmitting = false;
  let isOpeningAccountPanel = false;
  let initialized = false;
  let authTab = 'login'; // 'login' | 'signup'
  let pendingResendEmail = '';

  const defaultProgress = () => ({ unlockedLevel: 1, stars: {}, streak: 0 });

  function sanitizeProgress(raw) {
    if (!raw || typeof raw !== 'object') return defaultProgress();
    const stars = {};
    if (raw.stars && typeof raw.stars === 'object') {
      Object.entries(raw.stars).forEach(([k, v]) => {
        const lv = Number(k);
        const st = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
        if (lv >= 1 && st > 0) stars[String(lv)] = st;
      });
    }
    return {
      unlockedLevel: Math.max(1, Math.floor(Number(raw.unlockedLevel) || 1)),
      stars,
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0))
    };
  }

  function readLocalProgress(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return sanitizeProgress(JSON.parse(raw));
    } catch (_) {}
    return defaultProgress();
  }

  function writeLocalProgress(key, prog) {
    try {
      localStorage.setItem(key, JSON.stringify(sanitizeProgress(prog)));
    } catch (_) {}
  }

  function mergeProgress(a, b) {
    const pa = sanitizeProgress(a);
    const pb = sanitizeProgress(b);
    const stars = { ...pa.stars };
    Object.entries(pb.stars).forEach(([k, v]) => {
      stars[k] = Math.max(Number(stars[k]) || 0, Number(v) || 0);
    });
    return {
      unlockedLevel: Math.max(pa.unlockedLevel, pb.unlockedLevel),
      stars,
      streak: Math.max(pa.streak, pb.streak)
    };
  }

  function totalStarsOf(prog) {
    return Object.values(prog.stars || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);
  }

  function reloadAllModules() {
    isApplyingRemote = true;
    try {
      if (window.DiskModule && typeof window.DiskModule.reloadFromStorage === 'function') {
        window.DiskModule.reloadFromStorage();
      }
      if (window.FlowchartModule && typeof window.FlowchartModule.reloadFromStorage === 'function') {
        window.FlowchartModule.reloadFromStorage();
      }
      if (window.NetworkModule && typeof window.NetworkModule.reloadFromStorage === 'function') {
        window.NetworkModule.reloadFromStorage();
      }
      if (window.SecurityModule && typeof window.SecurityModule.reloadFromStorage === 'function') {
        window.SecurityModule.reloadFromStorage();
      }
      if (window.EcommerceModule && typeof window.EcommerceModule.reloadFromStorage === 'function') {
        window.EcommerceModule.reloadFromStorage();
      }
      if (window.AlgorithmModule && typeof window.AlgorithmModule.reloadFromStorage === 'function') {
        window.AlgorithmModule.reloadFromStorage();
      }
    } finally {
      isApplyingRemote = false;
    }
  }

  function translateAuthError(err) {
    const msg = String(err?.message || err || '');
    const low = msg.toLowerCase();
    if (low.includes('invalid login credentials')) return '信箱或密碼錯誤，請再檢查一次。';
    if (low.includes('email not confirmed')) return '此信箱尚未完成驗證，請先至信箱點擊驗證連結，或按下方重寄驗證信。';
    if (low.includes('user already registered')) return '此信箱已經註冊過了，請直接切換至「登入」分頁使用。';
    if (low.includes('password should be at least')) return '密碼長度至少需要 6 個字元。';
    if (low.includes('unable to validate email') || low.includes('invalid email') || (low.includes('email address') && low.includes('is invalid'))) return '此電子信箱格式不符或不受系統接受，請改用有效的常用信箱（例如 Gmail 或學校信箱）。';
    if (low.includes('rate limit') || low.includes('over_email_send_rate_limit')) return '請求過於頻繁，請稍候約 1 分鐘再試。';
    if (low.includes('network') || low.includes('fetch')) return '網路連線失敗，請確認網路狀態後重試。';
    return msg || '驗證過程發生錯誤，請稍後再試。';
  }

  function formatSyncTime(d) {
    if (!d) return '尚未同步';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function getUserLabel() {
    if (!currentUser) return '訪客模式';
    if (currentDisplayName && currentDisplayName.trim()) return currentDisplayName.trim();
    const metaName = currentUser.user_metadata?.display_name;
    if (metaName && String(metaName).trim()) return String(metaName).trim();
    return (currentUser.email || '已登入').split('@')[0];
  }

  // =========================================================
  // 雲端資料讀寫（透過 RLS 嚴格限定僅存取本人紀錄）
  // =========================================================
  async function pullAndMergeFromCloud(user) {
    if (!sb || !user) return;
    if (activePullPromise) return activePullPromise;
    activePullPromise = (async () => {
    syncStatus = 'syncing';
    renderAuthBar();

    try {
      const { data, error } = await sb
        .from('user_progress')
        .select('display_name, disk_progress, flow_progress, net_progress, sec_progress, ecom_progress, algo_progress, updated_at')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      const lastUid = localStorage.getItem(STORAGE_KEYS.lastUid) || '';
      const canMergeLocal = !lastUid || lastUid === user.id;

      const localDisk = readLocalProgress(STORAGE_KEYS.disk);
      const localFlow = readLocalProgress(STORAGE_KEYS.flow);
      const localNet = readLocalProgress(STORAGE_KEYS.net);
      const localSec = readLocalProgress(STORAGE_KEYS.sec);
      const localEcom = readLocalProgress(STORAGE_KEYS.ecom);
      const localAlgo = readLocalProgress(STORAGE_KEYS.algo);

      let finalDisk, finalFlow, finalNet, finalSec, finalEcom, finalAlgo, finalName;
      if (data) {
        const cloudDisk = sanitizeProgress(data.disk_progress);
        const cloudFlow = sanitizeProgress(data.flow_progress);
        const cloudNet = sanitizeProgress(data.net_progress);
        const cloudSec = sanitizeProgress(data.sec_progress);
        const cloudEcom = sanitizeProgress(data.ecom_progress);
        const cloudAlgo = sanitizeProgress(data.algo_progress);
        finalDisk = canMergeLocal ? mergeProgress(localDisk, cloudDisk) : cloudDisk;
        finalFlow = canMergeLocal ? mergeProgress(localFlow, cloudFlow) : cloudFlow;
        finalNet = canMergeLocal ? mergeProgress(localNet, cloudNet) : cloudNet;
        finalSec = canMergeLocal ? mergeProgress(localSec, cloudSec) : cloudSec;
        finalEcom = canMergeLocal ? mergeProgress(localEcom, cloudEcom) : cloudEcom;
        finalAlgo = canMergeLocal ? mergeProgress(localAlgo, cloudAlgo) : cloudAlgo;
        finalName = (data.display_name || user.user_metadata?.display_name || '').trim();
      } else {
        finalDisk = canMergeLocal ? localDisk : defaultProgress();
        finalFlow = canMergeLocal ? localFlow : defaultProgress();
        finalNet = canMergeLocal ? localNet : defaultProgress();
        finalSec = canMergeLocal ? localSec : defaultProgress();
        finalEcom = canMergeLocal ? localEcom : defaultProgress();
        finalAlgo = canMergeLocal ? localAlgo : defaultProgress();
        finalName = (user.user_metadata?.display_name || '').trim();
      }

      currentDisplayName = finalName;
      lastPulledUserId = user.id;
      writeLocalProgress(STORAGE_KEYS.disk, finalDisk);
      writeLocalProgress(STORAGE_KEYS.flow, finalFlow);
      writeLocalProgress(STORAGE_KEYS.net, finalNet);
      writeLocalProgress(STORAGE_KEYS.sec, finalSec);
      writeLocalProgress(STORAGE_KEYS.ecom, finalEcom);
      writeLocalProgress(STORAGE_KEYS.algo, finalAlgo);
      localStorage.setItem(STORAGE_KEYS.lastUid, user.id);

      reloadAllModules();

      // 將合併後（或初次建立）的完整進度寫回雲端
      await pushToCloudNow();
    } catch (err) {
      console.error('[CloudAuth] 讀取雲端進度失敗:', err);
      syncStatus = 'error';
      renderAuthBar();
      renderAccountPanel();
    } finally {
      activePullPromise = null;
    }
    })();
    return activePullPromise;
  }

  async function pushToCloudNow() {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    if (!sb || !currentUser) return false;
    syncStatus = 'syncing';
    renderAuthBar();

    try {
      const payload = {
        user_id: currentUser.id,
        display_name: (currentDisplayName || '').slice(0, 40),
        disk_progress: readLocalProgress(STORAGE_KEYS.disk),
        flow_progress: readLocalProgress(STORAGE_KEYS.flow),
        net_progress: readLocalProgress(STORAGE_KEYS.net),
        sec_progress: readLocalProgress(STORAGE_KEYS.sec),
        ecom_progress: readLocalProgress(STORAGE_KEYS.ecom),
        algo_progress: readLocalProgress(STORAGE_KEYS.algo)
      };

      const { error } = await sb
        .from('user_progress')
        .upsert(payload, { onConflict: 'user_id' });

      if (error) throw error;
      lastSyncedAt = new Date();
      syncStatus = 'synced';
      renderAuthBar();
      renderAccountPanel();
      return true;
    } catch (err) {
      console.error('[CloudAuth] 同步至雲端失敗:', err);
      syncStatus = 'error';
      renderAuthBar();
      renderAccountPanel();
      return false;
    }
  }

  function scheduleSync() {
    if (isApplyingRemote || !currentUser || !sb) return;
    syncStatus = 'syncing';
    renderAuthBar();
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      pushToCloudNow();
    }, 350);
  }

  // =========================================================
  // 介面渲染（導覽列狀態、登入／註冊彈窗、受保護帳號總覽面板）
  // =========================================================
  function renderAuthBar() {
    const bar = document.getElementById('auth-nav-area');
    if (!bar) return;

    if (!currentUser) {
      bar.innerHTML = `
        <span class="auth-status-chip guest">訪客模式</span>
        <button type="button" id="btn-open-auth" class="auth-action-btn">登入 / 註冊</button>
      `;
      document.getElementById('btn-open-auth')?.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const statusLabel = syncStatus === 'syncing'
      ? '同步中...'
      : (syncStatus === 'error' ? '同步異常' : '已同步雲端');
    const statusCls = syncStatus === 'syncing' ? 'syncing' : (syncStatus === 'error' ? 'error' : 'synced');

    bar.innerHTML = `
      <span class="auth-status-chip ${statusCls}" title="關卡紀錄將自動同步至您的雲端帳號">${statusLabel}</span>
      <button type="button" id="btn-open-account" class="auth-user-btn" title="開啟受保護的帳號與雲端存檔總覽">${escapeHtml(getUserLabel())}</button>
    `;
    document.getElementById('btn-open-account')?.addEventListener('click', openProtectedAccountPanel);
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function setAuthMessage(text, type = 'info', showResend = false) {
    const box = document.getElementById('auth-form-msg');
    const resendWrap = document.getElementById('auth-resend-wrap');
    if (!box) return;
    if (!text) {
      box.className = 'auth-msg hidden';
      box.textContent = '';
      if (resendWrap) resendWrap.classList.add('hidden');
      return;
    }
    box.className = `auth-msg ${type}`;
    box.textContent = text;
    if (resendWrap) resendWrap.classList.toggle('hidden', !showResend);
  }

  function switchAuthTab(tab) {
    authTab = tab === 'signup' ? 'signup' : 'login';
    const tabLogin = document.getElementById('auth-tab-login');
    const tabSignup = document.getElementById('auth-tab-signup');
    const nameField = document.getElementById('auth-name-field');
    const passInput = document.getElementById('auth-pass-input');
    const submitBtn = document.getElementById('btn-auth-submit');
    const subNote = document.getElementById('auth-sub-note');

    if (tabLogin) {
      tabLogin.classList.toggle('active', authTab === 'login');
      tabLogin.setAttribute('aria-selected', String(authTab === 'login'));
    }
    if (tabSignup) {
      tabSignup.classList.toggle('active', authTab === 'signup');
      tabSignup.setAttribute('aria-selected', String(authTab === 'signup'));
    }
    if (nameField) nameField.classList.toggle('hidden', authTab !== 'signup');
    if (passInput) passInput.autocomplete = authTab === 'signup' ? 'new-password' : 'current-password';
    if (submitBtn) submitBtn.textContent = authTab === 'signup' ? '建立帳號並開始同步' : '登入並載入雲端紀錄';
    if (subNote) {
      subNote.textContent = authTab === 'signup'
        ? '註冊後可跨電腦、跨手機自動保存「磁碟排程、程式流程控制、網路通訊、資訊安全、電子商務、演算法」六大主題關卡進度。'
        : '登入後將自動同步您於各裝置保存的解鎖關卡與星數紀錄。';
    }
    setAuthMessage('');
  }

  function openAuthModal(tab = 'login', notice = '') {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    switchAuthTab(tab);
    if (notice) setAuthMessage(notice, 'info', false);
    modal.classList.remove('hidden');
    requestAnimationFrame(() => document.getElementById('auth-email-input')?.focus());
  }

  function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('hidden');
    if (window.location.hash === '#account' && !currentUser) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  // 受保護頁面／面板閘道：未登入時拒絕存取並導向登入視窗
  async function openProtectedAccountPanel() {
    if (!sb) {
      openAuthModal('login', '雲端連線尚未就緒，請稍候再試。');
      return;
    }
    if (isOpeningAccountPanel) return;
    isOpeningAccountPanel = true;
    try {
      const { data, error } = await sb.auth.getUser();
      if (error || !data?.user) {
        currentUser = null;
        lastPulledUserId = null;
        syncStatus = 'guest';
        renderAuthBar();
        openAuthModal('login', '此區域為受保護的帳號雲端存檔頁面，請先登入帳號。');
        return;
      }
      currentUser = data.user;
      if (window.location.hash !== '#account') {
        history.replaceState(null, '', '#account');
      }
      const panelMsg = document.getElementById('acct-panel-msg');
      if (panelMsg) {
        panelMsg.className = 'auth-msg hidden';
        panelMsg.textContent = '';
      }
      renderAccountPanel();
      document.getElementById('account-modal')?.classList.remove('hidden');
    } catch (err) {
      console.error('[CloudAuth] 驗證登入狀態失敗:', err);
      openAuthModal('login', '無法驗證登入狀態，請檢查網路連線後重試。');
    } finally {
      isOpeningAccountPanel = false;
    }
  }

  function closeAccountPanel() {
    document.getElementById('account-modal')?.classList.add('hidden');
    if (window.location.hash === '#account') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function renderAccountPanel() {
    const modal = document.getElementById('account-modal');
    if (!modal || !currentUser) return;

    const emailEl = document.getElementById('acct-email');
    const nameInput = document.getElementById('acct-display-name');
    const syncTimeEl = document.getElementById('acct-sync-time');
    const statsEl = document.getElementById('acct-progress-summary');

    if (emailEl) emailEl.textContent = currentUser.email || '';
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = currentDisplayName || '';
    }
    if (syncTimeEl) {
      const label = syncStatus === 'syncing' ? '同步中...' : (syncStatus === 'error' ? '上次同步失敗（請點擊立即同步）' : formatSyncTime(lastSyncedAt));
      syncTimeEl.textContent = label;
    }

    if (statsEl) {
      const dp = readLocalProgress(STORAGE_KEYS.disk);
      const fp = readLocalProgress(STORAGE_KEYS.flow);
      const np = readLocalProgress(STORAGE_KEYS.net);
      const sp = readLocalProgress(STORAGE_KEYS.sec);
      const ep = readLocalProgress(STORAGE_KEYS.ecom);
      const ap = readLocalProgress(STORAGE_KEYS.algo);
      const rows = [
        { name: '磁碟排程演算法', prog: dp },
        { name: '程式流程控制', prog: fp },
        { name: '網路通訊', prog: np },
        { name: '資訊安全', prog: sp },
        { name: '電子商務', prog: ep },
        { name: '演算法', prog: ap }
      ];
      statsEl.innerHTML = rows.map(r => `
        <div class="acct-stat-row">
          <div class="acct-stat-title">${r.name}</div>
          <div class="acct-stat-vals">
            <span>已解鎖第 <strong>${r.prog.unlockedLevel}</strong> 關</span>
            <span>★ <strong>${totalStarsOf(r.prog)}</strong></span>
            <span>連勝 <strong>${r.prog.streak}</strong></span>
          </div>
        </div>
      `).join('');
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!sb) {
      setAuthMessage('Supabase SDK 尚未載入完成，請檢查網路後重新整理。', 'error');
      return;
    }

    const emailInput = document.getElementById('auth-email-input');
    const passInput = document.getElementById('auth-pass-input');
    const nameInput = document.getElementById('auth-name-input');
    const submitBtn = document.getElementById('btn-auth-submit');

    const email = (emailInput?.value || '').trim();
    const password = passInput?.value || '';
    const displayName = (nameInput?.value || '').trim().slice(0, 40);

    if (!email || !password) {
      setAuthMessage('請輸入電子信箱與密碼。', 'error');
      return;
    }
    if (password.length < 6) {
      setAuthMessage('密碼長度至少需要 6 個字元。', 'error');
      return;
    }

    submitBtn.disabled = true;
    isAuthSubmitting = true;
    setAuthMessage(authTab === 'signup' ? '正在建立帳號...' : '正在登入...', 'info');

    try {
      if (authTab === 'signup') {
        const redirectUrl = window.location.origin + window.location.pathname;
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: displayName ? { display_name: displayName } : {}
          }
        });
        if (error) throw error;

        if (passInput) passInput.value = '';
        if (data?.session && data?.user) {
          currentUser = data.user;
          currentDisplayName = displayName;
          closeAuthModal();
          await pullAndMergeFromCloud(data.user);
        } else {
          pendingResendEmail = email;
          setAuthMessage(
            '註冊成功！系統已寄送驗證信至您的信箱，請點擊信中連結完成驗證後即可登入同步紀錄。',
            'success',
            true
          );
        }
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          const isUnconfirmed = String(error.message || '').toLowerCase().includes('email not confirmed');
          if (isUnconfirmed) pendingResendEmail = email;
          setAuthMessage(translateAuthError(error), 'error', isUnconfirmed);
          return;
        }
        if (passInput) passInput.value = '';
        if (data?.user) {
          currentUser = data.user;
          closeAuthModal();
          await pullAndMergeFromCloud(data.user);
        }
      }
    } catch (err) {
      setAuthMessage(translateAuthError(err), 'error', false);
    } finally {
      isAuthSubmitting = false;
      submitBtn.disabled = false;
    }
  }

  async function handleResendEmail() {
    if (!sb || !pendingResendEmail) return;
    const btn = document.getElementById('btn-auth-resend');
    if (btn) btn.disabled = true;
    try {
      const { error } = await sb.auth.resend({
        type: 'signup',
        email: pendingResendEmail,
        options: { emailRedirectTo: window.location.origin + window.location.pathname }
      });
      if (error) throw error;
      setAuthMessage(`已重新寄送驗證信至 ${pendingResendEmail}，請留意收件匣或垃圾信件匣。`, 'success', true);
    } catch (err) {
      setAuthMessage(translateAuthError(err), 'error', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function clearLocalAuthSessionState() {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    currentUser = null;
    currentDisplayName = '';
    lastSyncedAt = null;
    lastPulledUserId = null;
    pendingResendEmail = '';
    syncStatus = 'guest';

    // 登出時清空共用瀏覽器上的本機存檔與表單內容，避免下一位登入者誤合併或看到前一位資料
    localStorage.removeItem(STORAGE_KEYS.disk);
    localStorage.removeItem(STORAGE_KEYS.flow);
    localStorage.removeItem(STORAGE_KEYS.net);
    localStorage.removeItem(STORAGE_KEYS.sec);
    localStorage.removeItem(STORAGE_KEYS.ecom);
    localStorage.removeItem(STORAGE_KEYS.algo);
    localStorage.removeItem(STORAGE_KEYS.lastUid);
    const form = document.getElementById('auth-form');
    if (form) form.reset();

    closeAccountPanel();
    reloadAllModules();
    renderAuthBar();
  }

  async function handleSignOut() {
    if (!sb) return;
    const btn = document.getElementById('btn-acct-signout');
    if (btn) btn.disabled = true;
    try {
      if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
        await pushToCloudNow();
      }
      await sb.auth.signOut();
    } catch (err) {
      console.warn('[CloudAuth] 遠端登出失敗，改為清除本機登入狀態:', err);
    } finally {
      clearLocalAuthSessionState();
      if (btn) btn.disabled = false;
    }
  }

  function handleHashRouteGuard() {
    if (window.location.hash === '#account') {
      openProtectedAccountPanel();
    }
  }

  // =========================================================
  // 初始化
  // =========================================================
  async function initCloudAuth() {
    if (initialized) return;
    initialized = true;
    renderAuthBar();

    // 綁定彈窗事件
    document.getElementById('auth-tab-login')?.addEventListener('click', () => switchAuthTab('login'));
    document.getElementById('auth-tab-signup')?.addEventListener('click', () => switchAuthTab('signup'));
    document.getElementById('btn-auth-close')?.addEventListener('click', closeAuthModal);
    document.getElementById('auth-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'auth-modal') closeAuthModal();
    });
    document.getElementById('auth-form')?.addEventListener('submit', handleAuthSubmit);
    document.getElementById('btn-auth-resend')?.addEventListener('click', handleResendEmail);

    document.getElementById('btn-acct-close')?.addEventListener('click', closeAccountPanel);
    document.getElementById('account-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'account-modal') closeAccountPanel();
    });
    document.getElementById('btn-acct-save-name')?.addEventListener('click', async () => {
      const btn = document.getElementById('btn-acct-save-name');
      const inp = document.getElementById('acct-display-name');
      const msgEl = document.getElementById('acct-panel-msg');
      if (btn) btn.disabled = true;
      try {
        currentDisplayName = (inp?.value || '').trim().slice(0, 40);
        const ok = await pushToCloudNow();
        if (msgEl) {
          msgEl.className = `auth-msg ${ok ? 'success' : 'error'}`;
          msgEl.textContent = ok ? '暱稱與三大主題進度已儲存至雲端。' : '同步失敗，請稍後再試。';
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
    document.getElementById('btn-acct-sync-now')?.addEventListener('click', async () => {
      const btn = document.getElementById('btn-acct-sync-now');
      const msgEl = document.getElementById('acct-panel-msg');
      if (btn) btn.disabled = true;
      try {
        const ok = await pushToCloudNow();
        if (msgEl) {
          msgEl.className = `auth-msg ${ok ? 'success' : 'error'}`;
          msgEl.textContent = ok ? '雲端進度同步完成。' : '同步失敗，請確認網路連線。';
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
    document.getElementById('btn-acct-signout')?.addEventListener('click', handleSignOut);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('auth-modal')?.classList.contains('hidden')) closeAuthModal();
        if (!document.getElementById('account-modal')?.classList.contains('hidden')) closeAccountPanel();
      }
    });
    window.addEventListener('hashchange', handleHashRouteGuard);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && syncTimer && currentUser && sb) {
        pushToCloudNow();
      }
    });
    window.addEventListener('pagehide', () => {
      if (syncTimer && currentUser && sb) {
        pushToCloudNow();
      }
    });

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.warn('[CloudAuth] 未偵測到 Supabase JS SDK，暫以本機訪客模式運作。');
      return;
    }

    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session?.user) {
        currentUser = session.user;
        await pullAndMergeFromCloud(session.user);
      } else {
        renderAuthBar();
      }
    } catch (err) {
      console.error('[CloudAuth] 讀取登入階段失敗:', err);
      renderAuthBar();
    }

    sb.auth.onAuthStateChange((event, sess) => {
      if (event === 'SIGNED_IN' && sess?.user) {
        currentUser = sess.user;
        renderAuthBar();
        if (!isAuthSubmitting && lastPulledUserId !== sess.user.id) {
          setTimeout(() => pullAndMergeFromCloud(sess.user), 0);
        }
      } else if (event === 'SIGNED_OUT') {
        if (currentUser || localStorage.getItem(STORAGE_KEYS.lastUid)) {
          clearLocalAuthSessionState();
        } else {
          renderAuthBar();
        }
      }
    });

    handleHashRouteGuard();
  }

  window.CloudAuth = {
    init: initCloudAuth,
    scheduleSync,
    pushNow: pushToCloudNow,
    openLogin: () => openAuthModal('login'),
    openAccount: openProtectedAccountPanel,
    getUser: () => currentUser
  };
})();
