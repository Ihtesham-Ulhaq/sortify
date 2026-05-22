/**
 * ui.js — Sortify (Premium SaaS Interactivity)
 */

const SortifyUI = (() => {

  const DOM = {
    uploadZone  : document.getElementById('upload-zone'),
    uploadInput : document.getElementById('upload-input'),
    loading     : document.getElementById('loading'),
    resultCard  : document.getElementById('result-card'),
    previewImg  : document.getElementById('preview-img'),
    rIcon       : document.getElementById('r-icon'),
    rName       : document.getElementById('r-name'),
    rConf       : document.getElementById('r-conf'),
    rBadge      : document.getElementById('r-badge'),
    rBar        : document.getElementById('r-bar'),
    rTip        : document.getElementById('r-tip'),
    rOthers     : document.getElementById('r-others'),
    errorBox    : document.getElementById('error-box'),
    errorMsg    : document.getElementById('error-msg'),
    navBar      : document.getElementById('nav'),
    // Tab views
    tabClassifier : document.getElementById('tab-classifier'),
    tabDashboard  : document.getElementById('tab-dashboard'),
    viewClassifier: document.getElementById('view-classifier'),
    viewDashboard : document.getElementById('view-dashboard'),
  };



  function showScanAnimation() {
    DOM.uploadZone.classList.add('scanning');
    showToast('Audit Initiated', 'Running edge-inference classification on upload...', 'sparkles');
  }

  function showLoading() {
    DOM.uploadZone.classList.remove('scanning');
    DOM.uploadZone.style.display = 'none';
    DOM.resultCard.classList.remove('show');
    DOM.loading.classList.add('show');
    hideError();
  }

  function showResult(prediction) {
    const safe = SortifySecurity.sanitizePrediction(prediction);
    if (!safe) {
      showError('Prediction failed. Please try a different image.');
      reset();
      return;
    }

    DOM.loading.classList.remove('show');

    SortifySecurity.renderIcon(DOM.rIcon, safe.icon, 'icon icon-lg');
    DOM.rName.textContent = safe.name;
    DOM.rConf.textContent = SortifySecurity.clampNumber(safe.confidence, 0, 100).toFixed(1) + '% confidence';
    DOM.rTip.textContent  = safe.tip;

    DOM.rBadge.textContent = safe.badge;
    DOM.rBadge.className   = 'result-badge ' +
      (safe.recyclable ? 'badge-recycle' : 'badge-hazard');

    if (DOM.previewImg && DOM.previewImg.src) {
      DOM.previewImg.style.display = 'block';
    }

    if (DOM.rOthers) {
      DOM.rOthers.textContent = '';
      safe.others.forEach((o) => {
        DOM.rOthers.appendChild(SortifySecurity.createOtherRow(o));
      });
    }

    DOM.resultCard.classList.add('show');

    const confPct = SortifySecurity.clampNumber(safe.confidence, 0, 100);
    setTimeout(() => {
      DOM.rBar.style.width = confPct + '%';
    }, CONFIG.BAR_DELAY);



    // Dynamic Live SaaS Dashboard updates
    updateLiveDashboard(safe);
  }

  function updateLiveDashboard(prediction) {
    showToast('Inference Logged', `Material classified as ${prediction.name} with ${prediction.precision}% validation precision.`, 'check');
  }

  function reset() {
    DOM.resultCard.classList.remove('show');
    DOM.loading.classList.remove('show');
    DOM.uploadZone.style.display = '';
    DOM.rBar.style.width = '0';
    if (DOM.previewImg) {
      DOM.previewImg.style.display = 'none';
      DOM.previewImg.src = '';
    }
    hideError();
  }

  function showError(message) {
    if (!DOM.errorBox || !DOM.errorMsg) return;
    DOM.errorMsg.textContent = SortifySecurity.safeText(message, 120);
    DOM.errorBox.classList.add('show');
    setTimeout(hideError, 6000);
  }

  function hideError() {
    if (!DOM.errorBox) return;
    DOM.errorBox.classList.remove('show');
  }

  function setDragOver(active) {
    DOM.uploadZone.classList.toggle('drag-over', active);
  }

  function setPreviewImage(src) {
    if (!DOM.previewImg) return;
    DOM.previewImg.src = src;
  }

  function initNavScroll() {
    if (!DOM.navBar) return;
    window.addEventListener('scroll', () => {
      DOM.navBar.classList.toggle('scrolled', window.scrollY > 8);
    }, { passive: true });
  }

  function initReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  // Toast notification trigger
  function showToast(title, message, iconKey = 'check') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';

    const iconSlot = document.createElement('span');
    SortifySecurity.renderIcon(iconSlot, iconKey, 'icon toast-icon');

    const body = document.createElement('div');
    body.className = 'toast-body';

    const tTitle = document.createElement('div');
    tTitle.className = 'toast-title';
    tTitle.textContent = title;

    const tMsg = document.createElement('div');
    tMsg.className = 'toast-msg';
    tMsg.textContent = message;

    body.appendChild(tTitle);
    body.appendChild(tMsg);
    toast.appendChild(iconSlot);
    toast.appendChild(body);

    // Modern Close Button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'toast-close';
    closeBtn.innerHTML = '×';
    closeBtn.setAttribute('aria-label', 'Close notification');
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toast.classList.add('hide');
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
      }, 300);
    });
    toast.appendChild(closeBtn);

    // Modern animated progress bar at the bottom
    const progress = document.createElement('div');
    progress.className = 'toast-progress';
    toast.appendChild(progress);

    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('hide');
        setTimeout(() => {
          if (toast.parentNode) toast.remove();
        }, 300);
      }
    }, 4000);
  }

  // Toggling SaaS views
  function setupViewTabs() {
    const tabs = [DOM.tabClassifier, DOM.tabDashboard];
    const views = [DOM.viewClassifier, DOM.viewDashboard];

    tabs.forEach((tab, index) => {
      if (!tab) return;
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        views.forEach(v => v.classList.remove('active'));

        tab.classList.add('active');
        views[index].classList.add('active');
        
        // Show status toast
        const label = tab.textContent.trim();
        showToast('View Changed', `Loaded ${label} module successfully.`, 'sparkles');
      });
    });
  }





  // Toggling Curves Chart Tabs
  function setupChartTabs() {
    const chartBtns = document.querySelectorAll('.chart-tab-btn');
    const accuracyContainer = document.getElementById('chart-accuracy-container');
    const lossContainer = document.getElementById('chart-loss-container');

    chartBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        chartBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const chartType = btn.getAttribute('data-chart');
        if (chartType === 'accuracy') {
          if (accuracyContainer) accuracyContainer.style.display = 'block';
          if (lossContainer) lossContainer.style.display = 'none';
        } else {
          if (accuracyContainer) accuracyContainer.style.display = 'none';
          if (lossContainer) lossContainer.style.display = 'block';
        }
      });
    });
  }

  // Load all required SVGs into HTML placeholders
  function initIcons() {
    SortifySecurity.initFeatureIcons();

    const iconMappings = {
      'logo-icon-container': 'logo',
      'nav-icon-classifier': 'recycle',
      'nav-icon-dashboard': 'dashboard',
      'badge-icon-spark': 'sparkles',
      'title-icon-scan': 'recycle',
      'tip-icon-slot': 'leaf',
      'dash-icon-accuracy': 'sparkles',
      'dash-icon-architecture': 'settings',
      'dash-icon-epochs': 'history',
      'dash-icon-params': 'weight',
    };

    for (const [id, iconKey] of Object.entries(iconMappings)) {
      const el = document.getElementById(id);
      if (el) {
        SortifySecurity.renderIcon(el, iconKey, id.includes('nav') ? 'icon icon-sm' : 'icon');
      }
    }
  }

  function init() {
    initNavScroll();
    initReveal();
    initIcons();
    setupViewTabs();
    setupChartTabs();
  }

  return {
    init,
    showScanAnimation, showLoading, showResult,
    reset, showError, hideError,
    setDragOver, setPreviewImage,
    showToast,
    DOM,
  };

})();
