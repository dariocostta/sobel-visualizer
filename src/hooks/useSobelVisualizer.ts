import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ImageAnalysis } from "../types/imageAnalysis";
import {
  getDisplayCrop,
  loadImageFile,
  loadImageFromUrl,
} from "../utils/canvas";
import type { DisplayCrop } from "../utils/canvas";
import {
  buildProcessedImages,
  INITIAL_OUTPUT_SETTINGS,
  prepareVisualImage,
  type OutputSettings,
  type PreparedVisualImage,
} from "../utils/imageProcessing";
import { useImageAssetRegistry } from "./useImageAssetRegistry";

export type CropAxis = "x" | "y";
export type { OutputSettings } from "../utils/imageProcessing";

export function useSobelVisualizer(
  defaultImageUrl: string
) {
  const {
    originalUrl,
    processed,
    replaceAll,
    replaceProcessed,
    revokeStaleUrls,
  } =
    useImageAssetRegistry();

  const [analysis, setAnalysis] =
    useState<ImageAnalysis | null>(null);
  const [selectedPixel, setSelectedPixel] =
    useState({ x: 0, y: 0 });
  const [settings, setSettings] =
    useState<OutputSettings>(
      INITIAL_OUTPUT_SETTINGS
    );
  const [cropPosition, setCropPosition] =
    useState(0.5);
  const [cropAxis, setCropAxis] =
    useState<CropAxis | null>(null);
  const [cropAvailable, setCropAvailable] =
    useState(false);
  const [displayCrop, setDisplayCrop] =
    useState<DisplayCrop>({
      left: 0,
      top: 0,
      width: 1,
      height: 1,
    });
  const [isLoadingImage, setIsLoadingImage] =
    useState(true);
  const [isBuildingOutputs, setIsBuildingOutputs] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const sourceImageRef =
    useRef<HTMLImageElement | null>(null);
  const mountedRef =
    useRef(true);
  const sourceRequestRef =
    useRef(0);
  const outputRequestRef =
    useRef(0);

  const commitPreparedImage =
    useCallback((prepared: PreparedVisualImage) => {
      replaceAll(prepared);
      setAnalysis(prepared.result);
      setSelectedPixel({
        x: Math.round(prepared.result.width / 2),
        y: Math.round(prepared.result.height / 2),
      });
      setCropAxis(prepared.cropAxis);
      setCropAvailable(prepared.cropAvailable);
      setDisplayCrop(prepared.displayCrop);
    }, [replaceAll]);

  const loadSource =
    useCallback(async (
      image: HTMLImageElement,
      position: number,
      requestId: number
    ) => {
      if (
        requestId !==
        sourceRequestRef.current
      ) {
        return;
      }

      sourceImageRef.current = image;
      setCropPosition(position);
      setSettings(INITIAL_OUTPUT_SETTINGS);
      setError(null);

      try {
        const prepared =
          await prepareVisualImage(
            image,
            position,
            INITIAL_OUTPUT_SETTINGS
          );

        if (
          mountedRef.current &&
          requestId ===
          sourceRequestRef.current
        ) {
          commitPreparedImage(prepared);
        } else {
          revokeStaleUrls([
            prepared.nextOriginalUrl,
            ...Object.values(
              prepared.nextProcessed
            ),
          ]);
        }
      } catch {
        if (
          mountedRef.current &&
          requestId ===
          sourceRequestRef.current
        ) {
          setError(
            "Could not process this image."
          );
        }
      } finally {
        if (
          mountedRef.current &&
          requestId ===
          sourceRequestRef.current
        ) {
          setIsLoadingImage(false);
        }
      }
    }, [
      commitPreparedImage,
      revokeStaleUrls,
    ]);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;
    const sourceRequests =
      sourceRequestRef;

    async function loadDefaultImage() {
      const requestId =
        ++sourceRequestRef.current;

      try {
        const image =
          await loadImageFromUrl(
            defaultImageUrl
          );

        if (
          !cancelled &&
          requestId ===
          sourceRequestRef.current
        ) {
          await loadSource(
            image,
            0.5,
            requestId
          );
        }
      } catch {
        if (
          !cancelled &&
          requestId ===
          sourceRequestRef.current
        ) {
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
      sourceRequests.current++;
    };
  }, [defaultImageUrl, loadSource]);

  async function loadUploadedFile(
    file: File
  ) {
    const requestId =
      ++sourceRequestRef.current;

    setError(null);
    setIsLoadingImage(true);

    try {
      const result =
        await loadImageFile(file);

      await loadSource(
        result.image,
        0.5,
        requestId
      );
    } catch {
      if (
        mountedRef.current &&
        requestId ===
        sourceRequestRef.current
      ) {
        setError(
          "Could not load the uploaded image."
        );
        setIsLoadingImage(false);
      }
    }
  }

  function changeCropPosition(
    position: number
  ) {
    const image =
      sourceImageRef.current;
    if (!image) {
      return;
    }

    const safePosition =
      Math.max(
        0,
        Math.min(1, position)
      );
    setCropPosition(safePosition);
    setDisplayCrop(
      getDisplayCrop(
        image,
        safePosition
      )
    );
  }

  async function applySettings(
    nextSettings: OutputSettings
  ) {
    if (!analysis) {
      return;
    }

    const requestId =
      ++outputRequestRef.current;
    const sourceId =
      sourceRequestRef.current;

    setSettings(nextSettings);
    setIsBuildingOutputs(true);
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
        outputRequestRef.current ||
        sourceId !==
        sourceRequestRef.current
      ) {
        revokeStaleUrls(
          Object.values(
            nextProcessed
          )
        );
        return;
      }

      replaceProcessed(
        nextProcessed
      );
    } catch {
      if (
        mountedRef.current &&
        requestId ===
        outputRequestRef.current &&
        sourceId ===
        sourceRequestRef.current
      ) {
        setError(
          "Could not apply the output settings."
        );
      }
    } finally {
      if (
        mountedRef.current &&
        requestId ===
        outputRequestRef.current &&
        sourceId ===
        sourceRequestRef.current
      ) {
        setIsBuildingOutputs(false);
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
    displayCrop,
    isLoadingImage,
    isBuildingOutputs,
    error,
    loadUploadedFile,
    changeCropPosition,
    applySettings,
  };
}
