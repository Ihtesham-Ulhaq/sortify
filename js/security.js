/**
 * security.js — Sortify
 * Client-side hardening: input validation, safe DOM output, config integrity.
 * Note: Browsers always allow DevTools edits; this blocks XSS and unsafe data paths.
 */

const SortifySecurity = (() => {

  const SAFE_ICON_CLASSES = new Set(['icon', 'icon-sm', 'icon-lg', 'icon-feature']);
  const SAFE_BADGE_CLASSES = new Set(['badge-recycle', 'badge-hazard']);
  const MAX_IMAGE_DIM = 4096;
  const GENERIC_ERROR = 'Something went wrong. Please try again.';

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeText(value, maxLen = 200) {
    const s = String(value == null ? '' : value).trim();
    return s.length > maxLen ? s.slice(0, maxLen) : s;
  }

  function safeIconId(id) {
    if (typeof id !== 'string') return null;
    return Object.prototype.hasOwnProperty.call(ICONS, id) ? id : null;
  }

  function safeIconClass(className) {
    if (typeof className !== 'string') return 'icon';
    const parts = className.split(/\s+/).filter((c) => SAFE_ICON_CLASSES.has(c));
    return parts.length ? parts.join(' ') : 'icon';
  }

  function clampNumber(n, min, max) {
    const x = Number(n);
    if (!Number.isFinite(x)) return min;
    return Math.min(max, Math.max(min, x));
  }

  function isAllowedModelPath(path) {
    if (typeof path !== 'string') return false;
    return path === './model_tfjs/model.json' || path.startsWith('./model_tfjs/');
  }

  function hasAllowedExtension(filename) {
    if (typeof filename !== 'string') return false;
    const lower = filename.toLowerCase();
    return CONFIG.ALLOWED_EXT.some((ext) => lower.endsWith(ext));
  }

  function validateUploadFile(file) {
    if (!file || typeof file !== 'object') {
      return { valid: false, error: 'No file selected.' };
    }
    if (!CONFIG.ALLOWED_TYPES.includes(file.type)) {
      return { valid: false, error: `File type not supported. Use ${CONFIG.ALLOWED_EXT.join(', ')}.` };
    }
    if (!hasAllowedExtension(file.name || '')) {
      return { valid: false, error: `File type not supported. Use ${CONFIG.ALLOWED_EXT.join(', ')}.` };
    }
    if (file.size > CONFIG.MAX_FILE_SIZE) {
      const mb = (CONFIG.MAX_FILE_SIZE / 1024 / 1024).toFixed(0);
      return { valid: false, error: `File too large. Maximum size is ${mb} MB.` };
    }
    if (file.size <= 0) {
      return { valid: false, error: 'File is empty.' };
    }
    return { valid: true };
  }

  function validateImageElement(img) {
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      return { valid: false, error: 'Could not read image dimensions.' };
    }
    if (img.naturalWidth > MAX_IMAGE_DIM || img.naturalHeight > MAX_IMAGE_DIM) {
      return { valid: false, error: 'Image dimensions are too large.' };
    }
    return { valid: true };
  }

  function validateProbabilities(probs) {
    if (!Array.isArray(probs) || probs.length !== CONFIG.NUM_CLASSES) {
      return null;
    }
    const sanitized = probs.map((p) => {
      const n = Number(p);
      return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
    });
    const sum = sanitized.reduce((a, b) => a + b, 0);
    if (!Number.isFinite(sum) || sum <= 0) return null;
    return sanitized;
  }

  /** Rebuild prediction using only CONFIG — never trust injected HTML fields */
  function sanitizePrediction(raw) {
    if (!raw || typeof raw !== 'object') return null;

    const name = safeText(raw.name, 40);
    const cat = CONFIG.CATEGORIES.find((c) => c.name === name);
    if (!cat) return null;

    const confidence = clampNumber(raw.confidence, 0, 100);
    const others = Array.isArray(raw.others) ? raw.others.slice(0, 3) : [];

    return {
      name       : cat.name,
      icon       : cat.icon,
      confidence,
      precision  : cat.precision,
      recyclable : Boolean(cat.recyclable),
      badge      : safeText(cat.badge, 40),
      tip        : safeText(cat.tip, 500),
      binColor   : cat.binColor,
      others     : others.map((o) => sanitizeOtherPrediction(o)).filter(Boolean),
    };
  }

  function sanitizeOtherPrediction(o) {
    if (!o || typeof o !== 'object' || !o.category) return null;
    const name = safeText(o.category.name, 40);
    const cat = CONFIG.CATEGORIES.find((c) => c.name === name);
    if (!cat) return null;
    return {
      category   : cat,
      confidence : clampNumber(o.confidence, 0, 100),
      index      : CONFIG.CATEGORIES.indexOf(cat),
    };
  }

  function safeErrorMessage(err) {
    const allowed = new Set([
      'No file selected.',
      'Could not read image file.',
      'Could not read file.',
      'Could not read image dimensions.',
      'Image dimensions are too large.',
      'Prediction failed. Please try a different image.',
      'Could not load AI model. Check model_tfjs/ folder.',
    ]);
    if (err && typeof err.message === 'string') {
      const msg = safeText(err.message, 120);
      if (allowed.has(msg) || msg.startsWith('File type not supported') || msg.startsWith('File too large')) {
        return msg;
      }
    }
    return GENERIC_ERROR;
  }

  function renderIcon(container, iconId, className) {
    if (!container) return;
    const id = safeIconId(iconId);
    const svg = id ? ICONS[id] : '';
    if (!svg) {
      container.textContent = '';
      return;
    }
    container.innerHTML = '';
    const wrap = document.createElement('span');
    wrap.className = safeIconClass(className);
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = svg;
    container.appendChild(wrap);
  }

  function createOtherRow(other) {
    const row = document.createElement('div');
    row.className = 'other-row';

    const label = document.createElement('span');
    label.className = 'other-label';

    const iconSlot = document.createElement('span');
    renderIcon(iconSlot, other.category.icon, 'icon icon-sm');
    label.appendChild(iconSlot);
    label.appendChild(document.createTextNode(safeText(other.category.name, 40)));

    const meta = document.createElement('div');
    meta.className = 'other-meta';

    const pct = document.createElement('span');
    pct.textContent = clampNumber(other.confidence, 0, 100).toFixed(1) + '%';

    const barWrap = document.createElement('div');
    barWrap.className = 'other-bar-wrap';
    const barFill = document.createElement('div');
    barFill.className = 'other-bar-fill';
    barFill.style.width = clampNumber(other.confidence * 4, 0, 100) + '%';

    barWrap.appendChild(barFill);
    meta.appendChild(pct);
    meta.appendChild(barWrap);

    row.appendChild(label);
    row.appendChild(meta);
    return row;
  }

  function sealConfig() {
    if (!CONFIG || !CONFIG.CATEGORIES) return;
    CONFIG.CATEGORIES.forEach((cat) => Object.freeze(cat));
    Object.freeze(CONFIG.CATEGORIES);
    Object.freeze(CONFIG);
  }

  function assertModelPath() {
    if (!isAllowedModelPath(CONFIG.MODEL_PATH)) {
      throw new Error('Invalid model path configuration.');
    }
  }

  function initFeatureIcons() {
    const keys = ['recycle', 'shield', 'leaf'];
    document.querySelectorAll('.feature-list .feature-icon').forEach((el, i) => {
      renderIcon(el, keys[i], 'icon icon-feature');
    });
  }

  return {
    escapeHtml,
    safeText,
    safeIconId,
    clampNumber,
    validateUploadFile,
    validateImageElement,
    validateProbabilities,
    sanitizePrediction,
    safeErrorMessage,
    renderIcon,
    createOtherRow,
    sealConfig,
    assertModelPath,
    initFeatureIcons,
    SAFE_BADGE_CLASSES,
  };

})();
