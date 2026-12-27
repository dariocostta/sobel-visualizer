/**
 * @file src/utils/imageProcessing.ts
 * Prepares the scaled source image and builds all generated Sobel output URLs.
 *
 * buildProcessedImages(result, settings) creates gray, Gx, Gy, magnitude,
 * and direction object URLs.
 * prepareVisualImage(image, position, settings) scales/crops the source,
 * runs Sobel analysis, and creates the source plus processed object URLs.
 *
 * @param result Current image analysis used to generate processed images.
 * @param settings Lower/upper thresholds and upper-discard behavior.
 * @param image Source HTMLImageElement.
 * @param position Normalized crop position.
 */
import { computeSobel } from "../algorithms/sobel";
import type { ImageAnalysis } from "../types/imageAnalysis";
import type { ProcessedImage } from "../types/image";
import {
  canvasToObjectURL,
  getImageData,
  prepareScaledCanvas,
  putImageData,
} from "./canvas";
import {
  directionToImageData,
  grayToImageData,
  gxToImageData,
  gyToImageData,
  magnitudeToImageData,
} from "./dataToImage";

export type OutputSettings = {
  lowerThreshold: number;
  upperThreshold: number;
  discardAboveUpper: boolean;
};

export const INITIAL_OUTPUT_SETTINGS: OutputSettings = {
  lowerThreshold: 50,
  upperThreshold: 255,
  discardAboveUpper: false,
};

export type PreparedVisualImage = {
  result: ImageAnalysis;
  nextOriginalUrl: string;
  nextProcessed: ProcessedImage;
  cropAxis: "x" | "y" | null;
  cropAvailable: boolean;
  displayCrop: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
};

export async function buildProcessedImages(
  result: ImageAnalysis,
  settings: OutputSettings,
): Promise<ProcessedImage> {
  const canvas = document.createElement("canvas");
  canvas.width = result.width;
  canvas.height = result.height;

  const createdUrls: string[] = [];

  try {
    putImageData(canvas, grayToImageData(result));
    createdUrls.push(await canvasToObjectURL(canvas));

    putImageData(
      canvas,
      gxToImageData(
        result,
        settings.lowerThreshold,
        settings.upperThreshold,
        settings.discardAboveUpper,
      ),
    );
    createdUrls.push(await canvasToObjectURL(canvas));

    putImageData(
      canvas,
      gyToImageData(
        result,
        settings.lowerThreshold,
        settings.upperThreshold,
        settings.discardAboveUpper,
      ),
    );
    createdUrls.push(await canvasToObjectURL(canvas));

    putImageData(
      canvas,
      magnitudeToImageData(
        result,
        settings.lowerThreshold,
        settings.upperThreshold,
        settings.discardAboveUpper,
      ),
    );
    createdUrls.push(await canvasToObjectURL(canvas));

    putImageData(
      canvas,
      directionToImageData(
        result,
        settings.lowerThreshold,
        settings.upperThreshold,
        settings.discardAboveUpper,
      ),
    );
    createdUrls.push(await canvasToObjectURL(canvas));

    return {
      grayUrl: createdUrls[0],
      sobelXUrl: createdUrls[1],
      sobelYUrl: createdUrls[2],
      sobelUrl: createdUrls[3],
      directionUrl: createdUrls[4],
    };
  } catch (error) {
    for (const url of createdUrls) {
      URL.revokeObjectURL(url);
    }
    throw error;
  }
}

export async function prepareVisualImage(
  image: HTMLImageElement,
  position: number,
  settings: OutputSettings,
): Promise<PreparedVisualImage> {
  const prepared = prepareScaledCanvas(image, position);
  const result = computeSobel(getImageData(prepared.canvas));

  const nextOriginalUrl = await canvasToObjectURL(prepared.canvas);

  try {
    const nextProcessed = await buildProcessedImages(result, settings);

    return {
      result,
      nextOriginalUrl,
      nextProcessed,
      cropAxis: prepared.cropAxis,
      cropAvailable: prepared.cropAvailable,
      displayCrop: prepared.displayCrop,
    };
  } catch (error) {
    URL.revokeObjectURL(nextOriginalUrl);
    throw error;
  }
}
