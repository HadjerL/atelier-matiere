function selectRegion(pixels, w, h, start, threshold) {
  const mask = new Uint8Array(w * h);
  const queue = new Uint32Array(mask.length);
  const seed = 4 * start,
    limit = threshold ** 2;
  let head = 0,
    tail = 0;
  mask[start] = 1;
  queue[tail++] = start;

  function visit(i) {
    if (mask[i]) return;
    // La couleur de départ reste fixe pour éviter la dérive sur un dégradé.
    const k = 4 * i;
    const d2 =
      (pixels[k] - pixels[seed]) ** 2 +
      (pixels[k + 1] - pixels[seed + 1]) ** 2 +
      (pixels[k + 2] - pixels[seed + 2]) ** 2;
    if (d2 <= limit) {
      mask[i] = 1; // Marquer dès l'insertion garantit une seule entrée par pixel.
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const i = queue[head++],
      x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i + w < mask.length) visit(i + w);
  }
  return mask;
}

function composite(source, candidate, mask) {
  // La copie conserve tous les alphas et les pixels protégés.
  const out = new Uint8ClampedArray(source);
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 1) continue;
    const k = 4 * i;
    for (let c = 0; c < 3; c++) out[k + c] = candidate[k + c];
  }
  return out;
}

function overlap(predicted, expected) {
  let intersection = 0,
    union = 0;
  for (let i = 0; i < predicted.length; i++) {
    if (predicted[i] && expected[i]) intersection++;
    if (predicted[i] || expected[i]) union++;
  }
  // Deux sélections vides sont identiques.
  return union ? intersection / union : 1;
}

if (typeof module !== "undefined")
  module.exports = { selectRegion, composite, overlap };
