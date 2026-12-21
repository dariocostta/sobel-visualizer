export type PreparedCanvas = {
  canvas: HTMLCanvasElement;
  cropAvailable: boolean;
  cropAxis: "x" | "y" | null;
};

export function loadImageFile(
  file: File
): Promise<{ image: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    const sourceUrl =
      URL.createObjectURL(file);

    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(sourceUrl);

      resolve({
        image,
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl);

      reject(
        new Error(
          "Could not decode the uploaded image."
        )
      );
    };

    image.src = sourceUrl;
  });
}

export function loadImageFromUrl(
  url: string
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () =>
      resolve(image);

    image.onerror = () =>
      reject(
        new Error(
          "Could not load the image."
        )
      );

    image.src = url;
  });
}

export function getImageData(
  canvas: HTMLCanvasElement
): ImageData {
  const context =
    canvas.getContext("2d", {
      willReadFrequently: true,
    });

  if (!context) {
    throw new Error(
      "Could not create a 2D canvas context."
    );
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
  const context =
    canvas.getContext("2d");

  if (!context) {
    throw new Error(
      "Could not create a 2D canvas context."
    );
  }

  context.putImageData(
    imageData,
    0,
    0
  );
}

export function canvasToObjectURL(
  canvas: HTMLCanvasElement
): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              "Could not create an image blob."
            )
          );

          return;
        }

        resolve(
          URL.createObjectURL(blob)
        );
      },
      "image/png"
    );
  });
}

export function getPixelIndex(
  x: number,
  y: number,
  width: number
) {
  return (
    (y * width + x) * 4
  );
}

export function prepareCroppedCanvas(
  image: HTMLImageElement,
  position: number
): PreparedCanvas {
  const sourceWidth =
    image.naturalWidth;

  const sourceHeight =
    image.naturalHeight;

  const targetRatio = 1.50;
  const sourceRatio =
    sourceWidth / sourceHeight;
  const ratioTolerance = 0.10;
  const isCloseToTargetRatio =
    Math.abs(
      sourceRatio - targetRatio
    ) <= targetRatio * ratioTolerance;

  let cropX = 0;
  let cropY = 0;
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  let cropAxis: "x" | "y" | null = null;
  const safePosition =
    Math.max(0, Math.min(1, position));

  if (
    !isCloseToTargetRatio &&
    sourceRatio > targetRatio
  ) {
    cropWidth =
      Math.round(
        sourceHeight * targetRatio
      );

    cropX =
      Math.round(
        (sourceWidth - cropWidth) *
        safePosition
      );

    cropAxis = "x";
  } else if (
    !isCloseToTargetRatio &&
    sourceRatio < targetRatio
  ) {
    cropHeight =
      Math.round(
        sourceWidth / targetRatio
      );

    cropY =
      Math.round(
        (sourceHeight - cropHeight) *
        safePosition
      );

    cropAxis = "y";
  }

  const maxPixels =
    1920 * 1080;

  const currentPixels =
    cropWidth * cropHeight;

  const scale =
    currentPixels > maxPixels
      ? Math.sqrt(
          maxPixels /
          currentPixels
        )
      : 1;

  const canvas =
    document.createElement("canvas");

  canvas.width =
    Math.max(
      1,
      Math.round(
        cropWidth * scale
      )
    );

  canvas.height =
    Math.max(
      1,
      Math.round(
        cropHeight * scale
      )
    );

  const context =
    canvas.getContext("2d", {
      alpha: false,
      willReadFrequently: true,
    });

  if (!context) {
    throw new Error(
      "Could not create a 2D canvas context."
    );
  }

  context.fillStyle =
    "#000000";

  context.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  context.drawImage(
    image,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return {
    canvas,
    cropAvailable:
      cropAxis !== null,
    cropAxis,
  };
}