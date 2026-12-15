import defaultImage from "../assets/default.jpg";
import { type ChangeEvent, useEffect, useState } from "react";
import type { ProcessedImage } from "../types/image";
import type { ImageAnalysis } from "../types/imageAnalysis";
import { loadImage, getImageData, putImageData, canvasToObjectURL, } from "../utils/canvas";
import { computeSobel, } from "../algorithms/sobel";
import { grayToImageData, gxToImageData, gyToImageData, directionToImageData, magnitudeToImageData } from "../utils/dataToImage";
import { getNeighborhood, } from "../utils/imageAnalysis";
import { PipelineCard } from "../components/PipelineCard";
import { Panel } from "../components/panels/Panel";
import { CollapsiblePanel } from "../components/panels/CollapsiblePanel";
import { LoadingOverlay } from "../components/panels/LoadingOverlay";
import { ImageSelector } from "../components/ImageSelector";
import { PixelInspector } from "../components/PixelInspector";
import { NeighborhoodGrid } from "../components/NeighborhoodGrid";
import { SobelCalculation } from "../components/SobelCalculation";
import { GradientDirection } from "../components/GradientDirection";
import { RangeSlider } from "../components/RangeSlider";


export function HomePage() {

  const [originalUrl, setOriginalUrl] = useState("");
  const [processedImages, setProcessedImages] = useState<ProcessedImage | null>(null);
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(null);
  
  const [selectedPixel, setSelectedPixel] = useState({ x: 0, y: 0, });
  const [cropBottom, setCropBottom] = useState(20);
  const [topMax, setTopMax] = useState(255);
  const [discardAboveTop, setDiscardAboveTop] = useState(false);

  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [isBuildingOutputs, setIsBuildingOutputs] = useState(false);
  const [isInspectorCollapsed, setIsInspectorCollapsed] = useState(false);

  async function buildOutputs( result: ImageAnalysis) {
    setIsBuildingOutputs(true);

    try {
      const grayData = grayToImageData(result);
      const gxData = gxToImageData(result, cropBottom, topMax, discardAboveTop);
      const gyData = gyToImageData(result, cropBottom, topMax, discardAboveTop);
      const magnitudeData = magnitudeToImageData(result, cropBottom, topMax, discardAboveTop);
      const directionData = directionToImageData(result, cropBottom, topMax, discardAboveTop);

      const canvas = document.createElement("canvas");

      canvas.width = result.width;
      canvas.height = result.height;

      putImageData(canvas, grayData);
      const grayUrl = await canvasToObjectURL(canvas);

      putImageData(canvas, gxData);
      const sobelXUrl = await canvasToObjectURL(canvas);

      putImageData(canvas, gyData);
      const sobelYUrl = await canvasToObjectURL(canvas);

      putImageData(canvas, magnitudeData);
      const sobelUrl = await canvasToObjectURL(canvas);

      putImageData(canvas, directionData);
      const directionUrl = await canvasToObjectURL(canvas);

      setProcessedImages(() => ({
        grayUrl,
        sobelXUrl,
        sobelYUrl,
        sobelUrl,
        directionUrl,
      }));
    } finally {
      setIsBuildingOutputs(false);
    }
  }

  async function processImage(
    image: HTMLImageElement,
    sourceUrl: string,
    fileName: string
  ) {
    const canvas = document.createElement("canvas");

    canvas.width = image.width;
    canvas.height = image.height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Could not create canvas context."
      );
    }

    context.drawImage(
      image,
      0,
      0
    );

    const imageData =
    getImageData(canvas);

    const result =
    computeSobel(imageData);

    result.fileName = fileName;

    setSelectedPixel({
      x: Math.round(image.width / 2),
      y: Math.round(image.height / 2),
    });

    setCropBottom(5);

    setTopMax(255);

    setOriginalUrl(sourceUrl);

    setImageAnalysis(result);

    await buildOutputs(result);
  }

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsLoadingImage(true);

    try {
      const image =
        await loadImage(file);

      await processImage(
        image,
        image.src,
        file.name
      );
    } finally {
      setIsLoadingImage(false);
    }
  }

  useEffect(() => {

    return () => {
      if (!processedImages) {
        return;
      }

      URL.revokeObjectURL(processedImages.grayUrl);
      URL.revokeObjectURL(processedImages.sobelXUrl);
      URL.revokeObjectURL(processedImages.sobelYUrl);
      URL.revokeObjectURL(processedImages.sobelUrl);
      URL.revokeObjectURL(processedImages.directionUrl);
    };
  }, [processedImages]);

  useEffect(() => {
    
    return () => {
      if (originalUrl) {
        URL.revokeObjectURL(originalUrl);
      }
    };
  }, [originalUrl]);

  useEffect(() => {
    async function loadDefaultImage() {
      setIsLoadingImage(true);

      try {
        const image =
          new Image();

        image.src =
          defaultImage;

        await new Promise<void>(
          (resolve, reject) => {
            image.onload = () =>
              resolve();

            image.onerror =
              reject;
          }
        );

        await processImage(
          image,
          defaultImage,
          "Default Image"
        );
      } finally {
        setIsLoadingImage(false);
      }
    }

    loadDefaultImage();
  }, []);

  const neighborhood = imageAnalysis ?
    getNeighborhood(
      imageAnalysis,
      selectedPixel.x,
      selectedPixel.y
    ) : [];

  const currentPixel = imageAnalysis ? imageAnalysis.pixels[selectedPixel.y][selectedPixel.x] : null;

  return (
    <main className="mx-auto p-2">

      {(
        <>
          <div className="grid gap-3 xl:grid-cols-12">
            {/* Left */}
            <div className="grid gap-0.5 xl:grid-cols-4 xl:col-span-4">
            <div className="xl:col-span-4 flex">
              <Panel
                  title="Original Image"
                  action={
                    <>
                      <label
                        htmlFor="image-upload"
                        className="
                        cursor-pointer
                        rounded-lg
                        bg-blue-600
                        px-4
                        py-2
                        text-sm
                        font-semibold
                        "
                      >
                        Upload
                      </label>

                      <input
                        id="image-upload"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </>
                  }
                >
                  {imageAnalysis && (
                  <LoadingOverlay active={isLoadingImage}>
                  <ImageSelector
                    analysis={imageAnalysis}
                    imageUrl={originalUrl}
                    imageWidth={imageAnalysis.width}
                    imageHeight={imageAnalysis.height}
                    selectedX={selectedPixel.x}
                    selectedY={selectedPixel.y}
                    onSelect={(x: number, y: number) =>
                      setSelectedPixel({ x, y })
                    }
                  />
                  </LoadingOverlay>
                )}
              </Panel>
              </div>
            <div className="xl:col-span-4 flex">
              <Panel title="Pixel Information">
                {currentPixel && (
                    <PixelInspector
                      x={selectedPixel.x}
                      y={selectedPixel.y}
                      r={currentPixel.r}
                      g={currentPixel.g}
                      b={currentPixel.b}
                      gray={currentPixel.gray}
                    />
                )}
              </Panel>
            </div>
            </div>

            {/* Center */}
            <div
              className={
                isInspectorCollapsed
                  ? "xl:col-span-1 flex"
                  : "xl:col-span-4 flex"
              }
            >
              <CollapsiblePanel
                title="Sobel Edge Analysis"
                collapsed={isInspectorCollapsed}
                onToggle={() =>
                  setIsInspectorCollapsed(
                    !isInspectorCollapsed
                  )
                }
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-6 w-full">
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-xs text-slate-400">
                        Grayscale Neighborhood
                      </div>

                      <NeighborhoodGrid values={neighborhood} />
                    </div>

                    {currentPixel && imageAnalysis && (
                      <GradientDirection
                        direction={currentPixel.direction}
                        magnitude={currentPixel.magnitude}
                        maxMagnitude={imageAnalysis.maxMagnitude}
                        gx={currentPixel.gx}
                        gy={currentPixel.gy}
                      />
                    )}
                  </div>

                  {currentPixel && (
                    <SobelCalculation
                      neighborhood={neighborhood}
                      gx={currentPixel.gx}
                      gy={currentPixel.gy}
                      magnitude={currentPixel.magnitude}
                      direction={currentPixel.direction}
                    />
                  )}
                </div>
              </CollapsiblePanel>
            </div>

            {/* Right */}
            <div
              className={
                isInspectorCollapsed
                  ? "grid gap-0.5 grid-cols-1 xl:col-span-7"
                  : "grid gap-0.5 grid-cols-1 xl:col-span-4"
              }
            >
              <div>
                <Panel title="Outputs">
                  <LoadingOverlay active={isBuildingOutputs}>
                    {processedImages &&(
                    <div className="grid grid-cols-2 gap-4">

                      <PipelineCard
                        title="Sobel X"
                        imageUrl={processedImages.sobelXUrl}
                      />

                      <PipelineCard
                        title="Sobel Y"
                        imageUrl={processedImages.sobelYUrl}
                      />

                      <PipelineCard
                        title="Direction"
                        imageUrl={processedImages.directionUrl}
                      />

                      <PipelineCard
                        title="Magnitude"
                        imageUrl={processedImages.sobelUrl}
                      />

                    </div>)}
                  </LoadingOverlay>
                </Panel>
              </div>
              <div>
                <Panel title="Controls">
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      {imageAnalysis && (
                        <div className="flex-1">
                          <RangeSlider
                            min={0}
                            max={Math.ceil(imageAnalysis.maxMagnitude)}
                            lowerValue={cropBottom}
                            upperValue={topMax}
                            onLowerChange={setCropBottom}
                            onUpperChange={setTopMax}
                          />
                        </div>
                      )}

                      <div className="flex flex-col items-center">
                        <span className="mb-1 text-xs text-slate-400">
                          Cut Above
                        </span>

                        <input
                          type="checkbox"
                          checked={discardAboveTop}
                          onChange={(e) => setDiscardAboveTop(e.target.checked)}
                          className=" h-5 w-5 accent-blue-500 "
                        />
                        <div className="flex justify-center pt-2">
                          <button
                            onClick={() => {
                              if (!imageAnalysis || !processedImages) {
                                return;
                              }

                              buildOutputs(
                                imageAnalysis
                              );
                            }}
                            className="
                            rounded-lg
                            bg-blue-600
                            px-6
                            py-2
                            font-semibold
                            text-white
                            transition
                            hover:bg-blue-700
                            "
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Panel>
              </div>
            </div>
          </div>

        </>
      )}
    </main>
  );
}
