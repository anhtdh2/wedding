export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

// The server's largest variant is 1920px wide: sending more would only slow the upload
const MAX_OUTPUT_WIDTH = 1920;
const JPEG_QUALITY = 0.92;

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export async function cropImage(src: string, area: CropArea): Promise<Blob> {
  const image = await loadImage(src);
  const scale = Math.min(1, MAX_OUTPUT_WIDTH / area.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Trình duyệt không hỗ trợ cắt ảnh.");
  // JPEG has no transparency
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
  );
  if (!blob) throw new Error("Không thể cắt ảnh này.");
  return blob;
}
