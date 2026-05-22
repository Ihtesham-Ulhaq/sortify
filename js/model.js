/**
 * model.js — Sortify
 */

const SortifyModel = (() => {

  let _model   = null;
  let _loading = false;

  async function load() {
    if (_model)   return _model;
    if (_loading) return null;
    _loading = true;

    try {
      SortifySecurity.assertModelPath();
      console.info('[SortifyModel] Loading model from', CONFIG.MODEL_PATH);
      _model = await tf.loadLayersModel(CONFIG.MODEL_PATH);

      const dummy = tf.zeros([1, CONFIG.IMG_SIZE, CONFIG.IMG_SIZE, 3]);
      const warmup = _model.predict(dummy);
      warmup.dispose();
      dummy.dispose();

      console.info('[SortifyModel] Model ready');
      _loading = false;
      return _model;
    } catch (err) {
      _loading = false;
      console.error('[SortifyModel] Failed to load model:', err);
      throw new Error('Could not load AI model. Check model_tfjs/ folder.');
    }
  }

  function validateFile(file) {
    return SortifySecurity.validateUploadFile(file);
  }

  function preprocessImage(imgElement) {
    return tf.tidy(() => {
      const tensor = tf.browser.fromPixels(imgElement);
      const resized = tf.image.resizeBilinear(tensor, [
        CONFIG.IMG_SIZE,
        CONFIG.IMG_SIZE,
      ]);
      const normalized = resized.div(255.0);
      return normalized.expandDims(0);
    });
  }

  async function predict(imgElement) {
    try {
      if (!_model) {
        throw new Error('Model not loaded. Call SortifyModel.load() first.');
      }

      const inputTensor = preprocessImage(imgElement);
      const predictionTensor = _model.predict(inputTensor);
      const probabilities = await predictionTensor.data();

      inputTensor.dispose();
      predictionTensor.dispose();

      const probs = SortifySecurity.validateProbabilities(Array.from(probabilities));
      if (!probs) {
        throw new Error('Prediction failed. Please try a different image.');
      }
      return formatPredictions(probs);

    } catch (err) {
      console.error('[SortifyModel] Prediction error:', err);
      throw new Error('Prediction failed. Please try a different image.');
    }
  }

  function formatPredictions(probabilities) {
    const results = probabilities.map((prob, idx) => ({
      category  : CONFIG.CATEGORIES[idx],
      confidence: Math.round(prob * 10000) / 100,
      index     : idx,
    }));

    results.sort((a, b) => b.confidence - a.confidence);

    const top = results[0];

    return {
      name       : top.category.name,
      icon       : top.category.icon,
      confidence : top.confidence,
      precision  : top.category.precision,
      support    : top.category.support,
      recyclable : top.category.recyclable,
      badge      : top.category.badge,
      tip        : top.category.tip,
      binColor   : top.category.binColor,
      others     : results.slice(1, 4),
    };
  }

  function isLoaded() {
    return _model !== null;
  }

  return { load, predict, validateFile, isLoaded };

})();
