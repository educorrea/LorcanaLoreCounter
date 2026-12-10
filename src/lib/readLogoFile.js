const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_DATA_URL = 350000;

function draw(img, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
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
      let dataUrl = draw(img, scale);
      while (dataUrl.length > MAX_DATA_URL && scale > 0.2) {
        scale *= 0.75;
        dataUrl = draw(img, scale);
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
