const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_DATA_URL = 350000;

function draw(img, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return trimCanvas(canvas);
}

function trimCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] <= 12) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (right < left || bottom < top) return canvas;
  const w = right - left + 1;
  const h = bottom - top + 1;
  if (w === width && h === height) return canvas;
  const cropped = document.createElement("canvas");
  cropped.width = w;
  cropped.height = h;
  cropped.getContext("2d").drawImage(canvas, left, top, w, h, 0, 0, w, h);
  return cropped;
}

export function readLogoFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    return Promise.reject(new Error("Escolha uma imagem PNG, JPG ou WebP."));
  }
  if (file.size > MAX_FILE_BYTES) {
    return Promise.reject(new Error("A imagem passou de 8 MB."));
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let scale = Math.min(1, 720 / img.width, 320 / img.height);
      let dataUrl = draw(img, scale).toDataURL("image/png");
      while (dataUrl.length > MAX_DATA_URL && scale > 0.2) {
        scale *= 0.75;
        dataUrl = draw(img, scale).toDataURL("image/png");
      }
      if (dataUrl.length > MAX_DATA_URL) {
        reject(new Error("A imagem ainda ficou grande demais. Tente uma logo menor."));
        return;
      }
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não consegui ler essa imagem."));
    };
    img.src = url;
  });
}
