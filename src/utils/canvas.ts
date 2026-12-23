type PreparedCanvas = {
  canvas: HTMLCanvasElement;
  cropAvailable: boolean;
  cropAxis: "x" | "y" | null;
  displayCrop: DisplayCrop;
};

export type DisplayCrop = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export function getDisplayObjectPosition(
  displayCrop: DisplayCrop
) {
  const horizontalExtra =
    1 - displayCrop.width;
  const verticalExtra =
    1 - displayCrop.height;

  return {
    x:
      horizontalExtra <= 0
        ? 0.5
        : Math.max(
            0,
            Math.min(
              1,
              displayCrop.left /
                horizontalExtra
            )
          ),
    y:
      verticalExtra <= 0
        ? 0.5
        : Math.max(
            0,
            Math.min(
              1,
              displayCrop.top /
                verticalExtra
            )
          ),
  };
}

export function getDisplayCrop(
  image: HTMLImageElement,
  position: number
): DisplayCrop {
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
  const safePosition =
    Math.max(0, Math.min(1, position));

  if (
    !isCloseToTargetRatio &&
    sourceRatio > targetRatio
  ) {
    const cropWidth =
      sourceHeight * targetRatio;
    const left =
      (sourceWidth - cropWidth) *
      safePosition;

    return {
      left: left / sourceWidth,
      top: 0,
      width: cropWidth / sourceWidth,
      height: 1,
    };
  }

  if (
    !isCloseToTargetRatio &&
    sourceRatio < targetRatio
  ) {
    const cropHeight =
      sourceWidth / targetRatio;
    const top =
      (sourceHeight - cropHeight) *
      safePosition;

    return {
      left: 0,
      top: top / sourceHeight,
      width: 1,
      height: cropHeight / sourceHeight,
    };
  }

  return {
    left: 0,
    top: 0,
    width: 1,
    height: 1,
  };
}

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

export function prepareScaledCanvas(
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

  let cropAxis: "x" | "y" | null = null;
  const safePosition =
    Math.max(0, Math.min(1, position));

  if (
    !isCloseToTargetRatio &&
    sourceRatio > targetRatio
  ) {
    cropAxis = "x";
  } else if (
    !isCloseToTargetRatio &&
    sourceRatio < targetRatio
  ) {
    cropAxis = "y";
  }

  const maxPixels =
    1920 * 1080;

  const currentPixels =
    sourceWidth * sourceHeight;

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
        sourceWidth * scale
      )
    );

  canvas.height =
    Math.max(
      1,
      Math.round(
        sourceHeight * scale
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
    0,
    0,
    sourceWidth,
    sourceHeight,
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
    displayCrop:
      getDisplayCrop(
        image,
        safePosition
      ),
  };
}