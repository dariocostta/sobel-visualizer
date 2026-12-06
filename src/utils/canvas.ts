export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = reject;

    image.src = URL.createObjectURL(file);
  });
}

export function imageToCanvas(
  image: HTMLImageElement
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");

  canvas.width = image.width;
  canvas.height = image.height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create canvas context.");
  }

  context.drawImage(image, 0, 0);

  return canvas;
}

export function getImageData(
  canvas: HTMLCanvasElement
): ImageData {
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not get canvas context.");
  }

  return context.getImageData(
    0,
    0,
    canvas.width,
    canvas.height
  );
}

export function putImageData(
  canvas: HTMLCanvasElement,
  imageData: ImageData
) {
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not get canvas context.");
  }

  context.putImageData(imageData, 0, 0);
}

export function canvasToDataURL(
  canvas: HTMLCanvasElement
): string {
  return canvas.toDataURL("image/png");
}

export function getPixelIndex(
  x: number,
  y: number,
  width: number
) {
  return (y * width + x) * 4;
}