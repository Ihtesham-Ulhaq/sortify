/**
 * app.js — Sortify
 */

const SortifyApp = (() => {

  let _busy = false;

  async function processFile(file) {
    if (_busy) return;

    const validation = SortifyModel.validateFile(file);
    if (!validation.valid) {
      SortifyUI.showError(validation.error);
      return;
    }

    _busy = true;

    try {
      SortifyUI.showScanAnimation();

      const imgElement = await loadImageFromFile(file);

      const dimCheck = SortifySecurity.validateImageElement(imgElement);
      if (!dimCheck.valid) {
        SortifyUI.reset();
        SortifyUI.showError(dimCheck.error);
        return;
      }

      SortifyUI.setPreviewImage(imgElement.src);

      // Native model inference speeds
      const scanDuration = CONFIG.SCAN_DURATION;
      const loadDuration = CONFIG.LOAD_DURATION;

      await delay(scanDuration);
      SortifyUI.showLoading();

      if (!SortifyModel.isLoaded()) {
        await SortifyModel.load();
      }

      const prediction = await SortifyModel.predict(imgElement);

      await delay(loadDuration - scanDuration);

      SortifyUI.showResult(prediction);

    } catch (err) {
      console.error('[SortifyApp] Error processing file:', err);
      SortifyUI.reset();
      SortifyUI.showError(SortifySecurity.safeErrorMessage(err));
    } finally {
      _busy = false;
    }
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload  = () => resolve(img);
        img.onerror = () => reject(new Error('Could not read image file.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.readAsDataURL(file);
    });
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function onFileInputChange(e) {
    const file = e.target.files[0];
    if (file) processFile(file);
    e.target.value = '';
  }

  function onUploadZoneClick() {
    if (_busy) return;
    SortifyUI.DOM.uploadInput.click();
  }

  function onUploadZoneKey(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onUploadZoneClick();
    }
  }

  function onDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    SortifyUI.setDragOver(true);
  }

  function onDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    SortifyUI.setDragOver(false);
  }

  function onDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    SortifyUI.setDragOver(false);
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file || e.dataTransfer.files.length > 1) {
      SortifyUI.showError('Please drop one image file at a time.');
      return;
    }
    processFile(file);
  }

  function attachEvents() {
    const { uploadZone, uploadInput } = SortifyUI.DOM;

    if (uploadZone) {
      uploadZone.addEventListener('click',     onUploadZoneClick);
      uploadZone.addEventListener('keydown',   onUploadZoneKey);
      uploadZone.addEventListener('dragover',  onDragOver);
      uploadZone.addEventListener('dragleave', onDragLeave);
      uploadZone.addEventListener('drop',      onDrop);
    }

    if (uploadInput) {
      uploadInput.addEventListener('change', onFileInputChange);
    }

    document.getElementById('reset-btn')?.addEventListener('click', () => {
      SortifyUI.reset();
    });
  }

  async function preloadModel() {
    try {
      await SortifyModel.load();
    } catch (err) {
      console.warn('[Sortify] Model preload failed — will retry on upload.', err);
    }
  }

  function waitForTensorFlow() {
    return new Promise((resolve, reject) => {
      const deadline = Date.now() + 15000;
      (function poll() {
        if (typeof tf !== 'undefined' && typeof tf.loadLayersModel === 'function') {
          resolve();
          return;
        }
        if (Date.now() > deadline) {
          reject(new Error('TensorFlow.js did not load. Check your internet connection or CSP settings.'));
          return;
        }
        setTimeout(poll, 50);
      })();
    });
  }

  async function init() {
    console.info('[Sortify] Initialising…');
    SortifySecurity.sealConfig();
    SortifyUI.init();
    SortifySecurity.initFeatureIcons();
    attachEvents();

    try {
      await waitForTensorFlow();
    } catch (err) {
      console.error('[Sortify]', err.message);
      SortifyUI.showError('TensorFlow.js failed to load. Refresh the page and try again.');
      return;
    }

    await preloadModel();
    console.info('[Sortify] Ready');
  }

  return { init };

})();

document.addEventListener('DOMContentLoaded', SortifyApp.init);
