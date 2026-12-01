/**
 * Client-side background removal using Canvas corner-sampling & soft alpha feathering.
 * Also resizes output so it safely fits Firestore document limits.
 */
export async function removeImageBackground(
  dataUrl: string,
  tolerance = 38
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const maxDim = 440;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      const samplePoints: Array<[number, number]> = [
        [2, 2],
        [w - 3, 2],
        [2, h - 3],
        [w - 3, h - 3],
        [Math.floor(w / 2), 2],
      ];

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      for (const [sx, sy] of samplePoints) {
        const cx = Math.max(0, Math.min(w - 1, sx));
        const cy = Math.max(0, Math.min(h - 1, sy));
        const idx = (cy * w + cx) * 4;
        rSum += data[idx];
        gSum += data[idx + 1];
        bSum += data[idx + 2];
        count += 1;
      }

      const bgR = rSum / count;
      const bgG = gSum / count;
      const bgB = bSum / count;
      const softEdge = Math.max(12, tolerance * 0.45);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const dist = Math.sqrt(
          (r - bgR) * (r - bgR) +
            (g - bgG) * (g - bgG) +
            (b - bgB) * (b - bgB)
        );

        if (dist < tolerance) {
          data[i + 3] = 0;
        } else if (dist < tolerance + softEdge) {
          const factor = (dist - tolerance) / softEdge;
          data[i + 3] = Math.round(data[i + 3] * factor);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Could not load image for cutout."));
    img.src = dataUrl;
  });
}

export async function compressImage(
  dataUrl: string,
  maxDim = 360,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Could not compress image."));
    img.src = dataUrl;
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Crops the image tightly to the scanned face bounding box ([ymin, xmin, ymax, xmax] in 0..1000)
 * with balanced forehead/jawline margin so it blends naturally onto the human character head.
 */
export async function cropFaceFromBox(
  dataUrl: string,
  box2d?: number[]
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.width;
      const h = img.height;

      let sx = 0;
      let sy = 0;
      let sw = w;
      let sh = h;

      if (Array.isArray(box2d) && box2d.length === 4) {
        const [ymin, xmin, ymax, xmax] = box2d.map((v) =>
          Math.max(0, Math.min(1000, Number(v) || 0))
        );
        const bw = Math.max(40, xmax - xmin);
        const bh = Math.max(40, ymax - ymin);

        // Add subtle headroom for forehead/hairline and slight margin for cheeks/chin
        const padX = bw * 0.16;
        const padTop = bh * 0.24;
        const padBottom = bh * 0.12;

        const x1 = Math.max(0, ((xmin - padX) / 1000) * w);
        const y1 = Math.max(0, ((ymin - padTop) / 1000) * h);
        const x2 = Math.min(w, ((xmax + padX) / 1000) * w);
        const y2 = Math.min(h, ((ymax + padBottom) / 1000) * h);

        sx = Math.round(x1);
        sy = Math.round(y1);
        sw = Math.max(40, Math.round(x2 - x1));
        sh = Math.max(40, Math.round(y2 - y1));
      } else {
        // Fallback center portrait crop
        const side = Math.min(w, h);
        sx = Math.round((w - side) / 2);
        sy = Math.round((h - side) / 3);
        sw = side;
        sh = side;
      }

      // Output crisp portrait canvas (260x300 aspect matching human head/jaw oval)
      const outW = 260;
      const outH = 300;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      // Cover-fit the cropped face box cleanly into outW x outH
      const targetRatio = outW / outH;
      const srcRatio = sw / sh;
      if (srcRatio > targetRatio) {
        const adjW = sh * targetRatio;
        sx += Math.round((sw - adjW) / 2);
        sw = Math.round(adjW);
      } else {
        const adjH = sw / targetRatio;
        sy += Math.round((sh - adjH) / 2);
        sh = Math.round(adjH);
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = () => reject(new Error("Failed to crop face image."));
    img.src = dataUrl;
  });
}

/**
 * Crops & compresses a full-body photo cleanly around the detected person bounding box
 * ([ymin, xmin, ymax, xmax] in 0..1000) into a lightweight portrait reference (320x480).
 */
export async function cropBodyReferenceFromBox(
  dataUrl: string,
  box2d?: number[]
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.width;
      const h = img.height;

      let sx = 0;
      let sy = 0;
      let sw = w;
      let sh = h;

      if (Array.isArray(box2d) && box2d.length === 4) {
        const [ymin, xmin, ymax, xmax] = box2d.map((v) =>
          Math.max(0, Math.min(1000, Number(v) || 0))
        );
        const bw = Math.max(80, xmax - xmin);
        const bh = Math.max(120, ymax - ymin);

        if (bw > 40 && bh > 40 && xmax > xmin && ymax > ymin) {
          const padX = bw * 0.1;
          const padY = bh * 0.05;

          const x1 = Math.max(0, ((xmin - padX) / 1000) * w);
          const y1 = Math.max(0, ((ymin - padY) / 1000) * h);
          const x2 = Math.min(w, ((xmax + padX) / 1000) * w);
          const y2 = Math.min(h, ((ymax + padY) / 1000) * h);

          sx = Math.round(x1);
          sy = Math.round(y1);
          sw = Math.max(60, Math.round(x2 - x1));
          sh = Math.max(80, Math.round(y2 - y1));
        }
      }

      const outW = 300;
      const outH = 440;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.fillStyle = "#F7F6F3";
      ctx.fillRect(0, 0, outW, outH);

      const scale = Math.min(outW / sw, outH / sh);
      const dw = Math.round(sw * scale);
      const dh = Math.round(sh * scale);
      const dx = Math.round((outW - dw) / 2);
      const dy = Math.round((outH - dh) / 2);

      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      resolve(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => reject(new Error("Failed to process full-body reference photo."));
    img.src = dataUrl;
  });
}

