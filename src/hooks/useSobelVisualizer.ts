import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ProcessedImage } from "../types/image";
import type { ImageAnalysis } from "../types/imageAnalysis";
import { computeSobel } from "../algorithms/sobel";
import {
  canvasToObjectURL,
  getImageData,
  loadImageFile,
  loadImageFromUrl,
  prepareCroppedCanvas,
  putImageData,
} from "../utils/canvas";
import {
  directionToImageData,
  grayToImageData,
  gxToImageData,
  gyToImageData,
  magnitudeToImageData,
} from "../utils/dataToImage";

export type CropAxis = "x" | "y";

export type OutputSettings = {
  lowerThreshold: number;
  upperThreshold: number;
  discardAboveUpper: boolean;
};

const INITIAL_SETTINGS: OutputSettings = {
  lowerThreshold: 5,
  upperThreshold: 255,
  discardAboveUpper: false,
};

export function useSobelVisualizer(
  defaultImageUrl: string
) {
  const [analysis, setAnalysis] =
    useState<ImageAnalysis | null>(null);

  const [processed, setProcessed] =
    useState<ProcessedImage | null>(null);

  const [originalUrl, setOriginalUrl] =
    useState("");

  const [selectedPixel, setSelectedPixel] =
    useState({ x: 0, y: 0 });

  const [settings, setSettings] =
    useState<OutputSettings>(INITIAL_SETTINGS);

  const [cropPosition, setCropPosition] =
    useState(0.5);

  const [cropAxis, setCropAxis] =
    useState<CropAxis | null>(null);

  const [cropAvailable, setCropAvailable] =
    useState(false);

  const [isLoadingImage, setIsLoadingImage] =
    useState(true);

  const [isBuildingOutputs, setIsBuildingOutputs] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const sourceImageRef =
    useRef<HTMLImageElement | null>(null);

  const activeUrlsRef =
    useRef(new Set<string>());

  const originalUrlRef =
    useRef("");

  const processedRef =
    useRef<ProcessedImage | null>(null);

  const mountedRef =
    useRef(true);

  const outputRequestRef =
    useRef(0);

  const previewRequestRef =
    useRef(0);

  const cropRequestRef =
    useRef(0);

  const cropTimerRef =
    useRef<number | null>(null);

  const rememberUrl =
    useCallback((url: string) => {
    activeUrlsRef.current.add(url);
    }, []);

  const revokeUrl =
    useCallback((url: string) => {
    if (!activeUrlsRef.current.has(url)) {
      return;
    }

    URL.revokeObjectURL(url);
    activeUrlsRef.current.delete(url);
    }, []);

  const revokeCurrentAssets =
    useCallback(() => {
    if (originalUrlRef.current) {
      revokeUrl(originalUrlRef.current);
      originalUrlRef.current = "";
    }

    if (processedRef.current) {
      revokeUrl(processedRef.current.grayUrl);
      revokeUrl(processedRef.current.sobelXUrl);
      revokeUrl(processedRef.current.sobelYUrl);
      revokeUrl(processedRef.current.sobelUrl);
      revokeUrl(processedRef.current.directionUrl);
      processedRef.current = null;
    }
    }, [revokeUrl]);

  const buildProcessedImages =
    useCallback(async function buildProcessedImages(
      result: ImageAnalysis,
      currentSettings: OutputSettings
    ): Promise<ProcessedImage> {
    const canvas =
      document.createElement("canvas");

    canvas.width = result.width;
    canvas.height = result.height;

    const createdUrls: string[] = [];

    try {
      putImageData(
        canvas,
        grayToImageData(result)
      );

      createdUrls.push(
        await canvasToObjectURL(canvas)
      );

      putImageData(
        canvas,
        gxToImageData(
          result,
          currentSettings.lowerThreshold,
          currentSettings.upperThreshold,
          currentSettings.discardAboveUpper
        )
      );

      createdUrls.push(
        await canvasToObjectURL(canvas)
      );

      putImageData(
        canvas,
        gyToImageData(
          result,
          currentSettings.lowerThreshold,
          currentSettings.upperThreshold,
          currentSettings.discardAboveUpper
        )
      );

      createdUrls.push(
        await canvasToObjectURL(canvas)
      );

      putImageData(
        canvas,
        magnitudeToImageData(
          result,
          currentSettings.lowerThreshold,
          currentSettings.upperThreshold,
          currentSettings.discardAboveUpper
        )
      );

      createdUrls.push(
        await canvasToObjectURL(canvas)
      );

      putImageData(
        canvas,
        directionToImageData(
          result,
          currentSettings.lowerThreshold,
          currentSettings.upperThreshold,
          currentSettings.discardAboveUpper
        )
      );

      createdUrls.push(
        await canvasToObjectURL(canvas)
      );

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
    }, []);

  const prepareImage =
    useCallback(async function prepareImage(
      image: HTMLImageElement,
      fileName: string,
      position: number,
      currentSettings: OutputSettings
    ) {
    const prepared =
      prepareCroppedCanvas(
        image,
        position
      );

    const result =
      computeSobel(
        getImageData(
          prepared.canvas
        )
      );

    result.fileName = fileName;

    const nextOriginalUrl =
      await canvasToObjectURL(
        prepared.canvas
      );

    let nextProcessed:
      ProcessedImage;

    try {
      nextProcessed =
        await buildProcessedImages(
          result,
          currentSettings
        );
    } catch (error) {
      URL.revokeObjectURL(
        nextOriginalUrl
      );

      throw error;
    }

    return {
      result,
      nextOriginalUrl,
      nextProcessed,
      cropAxis:
        prepared.cropAxis,
      cropAvailable:
        prepared.cropAvailable,
    };
    }, [buildProcessedImages]);

  const commitPreparedImage =
    useCallback(function commitPreparedImage(
      prepared: Awaited<
        ReturnType<typeof prepareImage>
      >
    ) {
    revokeCurrentAssets();

    const urls = [
      prepared.nextOriginalUrl,
      prepared.nextProcessed.grayUrl,
      prepared.nextProcessed.sobelXUrl,
      prepared.nextProcessed.sobelYUrl,
      prepared.nextProcessed.sobelUrl,
      prepared.nextProcessed.directionUrl,
    ];

    for (const url of urls) {
      rememberUrl(url);
    }

    originalUrlRef.current =
      prepared.nextOriginalUrl;

    setOriginalUrl(
      prepared.nextOriginalUrl
    );

    setProcessed(
      prepared.nextProcessed
    );

    processedRef.current =
      prepared.nextProcessed;

    setAnalysis(
      prepared.result
    );

    setSelectedPixel({
      x: Math.round(
        prepared.result.width / 2
      ),
      y: Math.round(
        prepared.result.height / 2
      ),
    });

    setCropAxis(
      prepared.cropAxis
    );

    setCropAvailable(
      prepared.cropAvailable
    );
    }, [
      revokeCurrentAssets,
      rememberUrl,
    ]);

  const loadSource =
    useCallback(async function loadSource(
      image: HTMLImageElement,
      fileName: string,
      position = 0.5
    ) {
    sourceImageRef.current =
      image;

    setCropPosition(position);
    setSettings(INITIAL_SETTINGS);
    setError(null);

    try {
      const prepared =
        await prepareImage(
          image,
          fileName,
          position,
          INITIAL_SETTINGS
        );

      if (mountedRef.current) {
        commitPreparedImage(
          prepared
        );
      } else {
        URL.revokeObjectURL(
          prepared.nextOriginalUrl
        );

        for (const url of Object.values(
          prepared.nextProcessed
        )) {
          URL.revokeObjectURL(url);
        }
      }
    } catch {
      if (mountedRef.current) {
        setError(
          "Could not process this image."
        );
      }
    } finally {
      if (mountedRef.current) {
        setIsLoadingImage(false);
      }
    }
    }, [
      commitPreparedImage,
      prepareImage,
    ]);

  useEffect(() => {
    mountedRef.current = true;

    let cancelled = false;
    const cropTimer =
      cropTimerRef;
    const previewRequest =
      previewRequestRef;
    const cropRequest =
      cropRequestRef;
    const activeUrls =
      activeUrlsRef;

    async function loadDefaultImage() {
      try {
        const image =
          await loadImageFromUrl(
            defaultImageUrl
          );

        if (!cancelled) {
          await loadSource(
            image,
            "Default Image",
            0.5
          );
        }
      } catch {
        if (!cancelled) {
          setError(
            "Could not load the default image."
          );

          setIsLoadingImage(false);
        }
      }
    }

    void loadDefaultImage();

    return () => {
      cancelled = true;
      mountedRef.current = false;

      if (cropTimer.current !== null) {
        window.clearTimeout(
          cropTimer.current
        );
      }

      previewRequest.current++;
      cropRequest.current++;

      for (const url of activeUrls.current) {
        URL.revokeObjectURL(url);
      }

      activeUrls.current.clear();
      originalUrlRef.current = "";
    };
  }, [defaultImageUrl, loadSource]);

  async function loadUploadedFile(
    file: File
  ) {
    setError(null);
    setIsLoadingImage(true);

    try {
      const result =
        await loadImageFile(file);

      await loadSource(
        result.image,
        file.name,
        0.5
      );
    } catch {
      setError(
        "Could not load the uploaded image."
      );

      setIsLoadingImage(false);
    }
  }

  async function changeCropPosition(
    position: number
  ) {
    const image =
      sourceImageRef.current;

    if (!image) {
      return;
    }

    const safePosition =
      Math.max(0, Math.min(1, position));

    setCropPosition(safePosition);

    const previewRequest =
      ++previewRequestRef.current;

    const preparedPreview =
      prepareCroppedCanvas(image, safePosition);

    const previewUrl =
      await canvasToObjectURL(preparedPreview.canvas);

    if (
      !mountedRef.current ||
      previewRequest !== previewRequestRef.current
    ) {
      URL.revokeObjectURL(previewUrl);
      return;
    }

    if (originalUrlRef.current) {
      revokeUrl(originalUrlRef.current);
    }

    rememberUrl(previewUrl);
    originalUrlRef.current = previewUrl;
    setOriginalUrl(previewUrl);
  }

  async function commitCropPosition(position: number) {
    const image = sourceImageRef.current;

    if (!image) {
      return;
    }

    const safePosition =
      Math.max(0, Math.min(1, position));

    const cropRequest =
      ++cropRequestRef.current;

    setCropPosition(safePosition);
    setIsLoadingImage(true);
    setError(null);

    try {
      const prepared =
        await prepareImage(
          image,
          analysis?.fileName || "Image",
          safePosition,
          settings
        );

      if (
        !mountedRef.current ||
        cropRequest !== cropRequestRef.current
      ) {
        URL.revokeObjectURL(prepared.nextOriginalUrl);

        for (const url of Object.values(prepared.nextProcessed)) {
          URL.revokeObjectURL(url);
        }

        return;
      }

      commitPreparedImage(prepared);
    } catch {
      if (mountedRef.current) {
        setError("Could not update the image crop.");
      }
    } finally {
      if (mountedRef.current) {
        setIsLoadingImage(false);
      }
    }
  }

  async function applySettings(
    nextSettings: OutputSettings
  ) {
    if (!analysis) {
      return;
    }

    const requestId =
      ++outputRequestRef.current;

    setSettings(
      nextSettings
    );

    setIsBuildingOutputs(
      true
    );

    setError(null);

    try {
      const nextProcessed =
        await buildProcessedImages(
          analysis,
          nextSettings
        );

      if (
        !mountedRef.current ||
        requestId !==
          outputRequestRef.current
      ) {
        for (const url of Object.values(
          nextProcessed
        )) {
          URL.revokeObjectURL(url);
        }

        return;
      }

      if (processed) {
        revokeUrl(
          processed.grayUrl
        );

        revokeUrl(
          processed.sobelXUrl
        );

        revokeUrl(
          processed.sobelYUrl
        );

        revokeUrl(
          processed.sobelUrl
        );

        revokeUrl(
          processed.directionUrl
        );
      }

      for (const url of Object.values(
        nextProcessed
      )) {
        rememberUrl(url);
      }

      setProcessed(
        nextProcessed
      );
    } catch {
      if (mountedRef.current) {
        setError(
          "Could not apply the output settings."
        );
      }
    } finally {
      if (
        mountedRef.current &&
        requestId ===
          outputRequestRef.current
      ) {
        setIsBuildingOutputs(
          false
        );
      }
    }
  }

  return {
    analysis,
    processed,
    originalUrl,
    selectedPixel,
    setSelectedPixel,
    settings,
    setSettings,
    cropPosition,
    cropAxis,
    cropAvailable,
    isLoadingImage,
    isBuildingOutputs,
    error,
    loadUploadedFile,
    changeCropPosition,
    commitCropPosition,
    applySettings,
  };
}