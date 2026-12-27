/**
 * @file src/hooks/useImageAssetRegistry.ts
 * Owns original and processed object URLs and revokes stale assets.
 *
 * @returns originalUrl/processed Current assets.
 * @returns replaceAll/replaceProcessed Replaces asset sets.
 * @returns revokeStaleUrls Revokes assets rejected by an asynchronous update.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProcessedImage } from "../types/image";
import type { PreparedVisualImage } from "../utils/imageProcessing";

export function useImageAssetRegistry() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [processed, setProcessed] = useState<ProcessedImage | null>(null);

  const activeUrlsRef = useRef(new Set<string>());
  const originalUrlRef = useRef("");
  const processedRef = useRef<ProcessedImage | null>(null);

  const rememberUrl = useCallback((url: string) => {
    activeUrlsRef.current.add(url);
  }, []);

  const revokeUrl = useCallback((url: string) => {
    if (!activeUrlsRef.current.has(url)) {
      return;
    }
    URL.revokeObjectURL(url);
    activeUrlsRef.current.delete(url);
  }, []);

  const revokeProcessed = useCallback(
    (assets: ProcessedImage) => {
      revokeUrl(assets.grayUrl);
      revokeUrl(assets.sobelXUrl);
      revokeUrl(assets.sobelYUrl);
      revokeUrl(assets.sobelUrl);
      revokeUrl(assets.directionUrl);
    },
    [revokeUrl],
  );

  const replaceAll = useCallback(
    (prepared: PreparedVisualImage) => {
      if (originalUrlRef.current) {
        revokeUrl(originalUrlRef.current);
        originalUrlRef.current = "";
      }
      if (processedRef.current) {
        revokeProcessed(processedRef.current);
      }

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

      originalUrlRef.current = prepared.nextOriginalUrl;
      processedRef.current = prepared.nextProcessed;
      setOriginalUrl(prepared.nextOriginalUrl);
      setProcessed(prepared.nextProcessed);
    },
    [rememberUrl, revokeProcessed, revokeUrl],
  );

  const replaceProcessed = useCallback(
    (nextProcessed: ProcessedImage) => {
      if (processedRef.current) {
        revokeProcessed(processedRef.current);
      }
      for (const url of Object.values(nextProcessed)) {
        rememberUrl(url);
      }
      processedRef.current = nextProcessed;
      setProcessed(nextProcessed);
    },
    [rememberUrl, revokeProcessed],
  );

  const revokeStaleUrls = useCallback((urls: string[]) => {
    for (const url of urls) {
      URL.revokeObjectURL(url);
    }
  }, []);

  useEffect(() => {
    const activeUrls = activeUrlsRef;
    const originalUrl = originalUrlRef;
    const processed = processedRef;

    return () => {
      for (const url of activeUrls.current) {
        URL.revokeObjectURL(url);
      }
      activeUrls.current.clear();
      originalUrl.current = "";
      processed.current = null;
    };
  }, []);

  return {
    originalUrl,
    processed,
    replaceAll,
    replaceProcessed,
    revokeStaleUrls,
  };
}
