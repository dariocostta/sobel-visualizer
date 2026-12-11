import { type ChangeEvent, useState } from "react";
import type { ProcessedImage } from "../types/image";
import type { ImageAnalysis } from "../types/imageAnalysis";
import { loadImage, getImageData, putImageData, canvasToObjectURL, } from "../utils/canvas";
import { grayScale, computeSobel, } from "../algorithms/sobel";
import { gxToImageData, gyToImageData, directionToImageData, magnitudeToImageData } from "../utils/dataToImage";
import { PipelineCard } from "../components/PipelineCard";
import { Panel } from "../components/Panel";
import { ImageSelector } from "../components/ImageSelector";
import { PixelInspector } from "../components/PixelInspector";
import {  NeighborhoodGrid } from "../components/NeighborhoodGrid";
import {  SobelCalculation } from "../components/SobelCalculation";
import {  GradientDirection } from "../components/GradientDirection";
import { RangeSlider } from "../components/RangeSlider";


export function HomePage() {

  const [imageInfo, setImageInfo] = useState({ name: "", width: 0, height: 0 });
  const [images, setImages] = useState<ProcessedImage | null>(null);
  const [ImageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(null);
  const [selectedPixel, setSelectedPixel] = useState({ x: 0, y: 0, });

  const [cropBottom, setCropBottom] = useState(5);
  const [topMax, setTopMax] = useState(255);
  const [isBinary, setIsBinary] = useState(false);


  async function handleImageUpload(event: ChangeEvent) {
    const file = event.target.files?.[0];

    if (!file) {
      return
    }

    const image = await loadImage(file);

    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not create canvas context.");
    }

    context.drawImage(image, 0, 0);

    const imageData = getImageData(canvas);


    const grayData = grayScale(imageData);
    const result = computeSobel(grayData);
    const gxData = gxToImageData(result, 0, 255, false);
    const gyData = gyToImageData(result, 0, 255, false);
    const sobelData = magnitudeToImageData(result, cropBottom, topMax, isBinary);
    const directionData = directionToImageData(result);

    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = image.width;
    outputCanvas.height = image.height;

    putImageData(outputCanvas, grayData);
    const grayUrl = await canvasToObjectURL(outputCanvas);

    putImageData(outputCanvas, gxData);
    const sobelXUrl = await canvasToObjectURL(outputCanvas);

    putImageData(outputCanvas, gyData);
    const sobelYUrl = await canvasToObjectURL(outputCanvas);

    putImageData(outputCanvas, sobelData);
    const sobelUrl = await canvasToObjectURL(outputCanvas);

    putImageData(outputCanvas, directionData);
    const directionUrl = await canvasToObjectURL(outputCanvas);

    if (images) {
      URL.revokeObjectURL(images.grayUrl);
      URL.revokeObjectURL(images.sobelXUrl);
      URL.revokeObjectURL(images.sobelYUrl);
      URL.revokeObjectURL(images.sobelUrl);
      URL.revokeObjectURL(images.directionUrl);
    }

    setImageAnalysis(result);

    setImages({
      originalUrl: image.src,
      grayUrl,
      sobelXUrl,
      sobelYUrl,
      sobelUrl,
      directionUrl,
    });

    setImageInfo({
      name: file.name,
      width: image.width,
      height: image.height,
    });

    setSelectedPixel({
      x: Math.round(image.width / 2),
      y: Math.round(image.height / 2),
    })

    setCropBottom(5);
    setTopMax(255);
  }

  const currentPixel = ImageAnalysis ? ImageAnalysis.pixels[selectedPixel.y][selectedPixel.x] : null;

  function getNeighborhood(
    x: number,
    y: number
  ) {
    if (!ImageAnalysis) {
      return [];
    }

    const values: number[][] = [];

    for (let py = y - 1; py <= y + 1; py++) {
      const row: number[] = [];

      for (let px = x - 1; px <= x + 1; px++) {
        const value =
          ImageAnalysis.pixels[py]?.[px]?.gray ?? 0;

        row.push(
          Math.round(value)
        );
      }

      values.push(row);
    }

    return values;
  }

  const neighborhood =
    getNeighborhood(
      selectedPixel.x,
      selectedPixel.y
    );

  return (
    <main className="mx-auto p-2">
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-bold">
          Sobel Edge Detector
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Interactive visualization of the Sobel
          edge detection pipeline.
        </p>

        <div className="flex justify-center mb-2">
          <label
            htmlFor="image-upload"
            className="cursor-pointer rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white transition hover:bg-blue-700"
          >
            Upload Image
          </label>

          <input
            id="image-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>
      </header>


      {images && (<>
        <div className="grid gap-3 xl:grid-cols-12">
          {/* Left */}
          <div className="xl:col-span-4 flex">
            <Panel title="Original Image">
              <ImageSelector
                imageUrl={images.originalUrl}
                imageWidth={imageInfo.width}
                imageHeight={imageInfo.height}
                selectedX={selectedPixel.x}
                selectedY={selectedPixel.y}
                onSelect={(x: number, y: number) => setSelectedPixel({ x, y,})}
              />
            </Panel>
          </div>

          {/* Center */}
          <div className="xl:col-span-4 flex">
            <Panel title="Pixel Inspector">

              <div className="space-y-4">

              <div className="flex items-center justify-center gap-6">

                <NeighborhoodGrid
                  values={neighborhood}
                />
                
                {currentPixel && (
                  <GradientDirection
                    direction={currentPixel.direction}
                    magnitude={currentPixel.magnitude}
                  />
                )}


              </div>

                {currentPixel && (
                  <SobelCalculation
                    neighborhood={neighborhood}
                    gx={currentPixel.gx}
                    gy={currentPixel.gy}
                  />
                )}

              </div>

            </Panel>
          </div>

          {/* Right */}
          <div className="xl:col-span-4 flex">
            <Panel title="Outputs">

              <div className="grid grid-cols-2 gap-4">

                <PipelineCard
                  title="Sobel X"
                  imageUrl={images.sobelXUrl}
                />

                <PipelineCard
                  title="Sobel Y"
                  imageUrl={images.sobelYUrl}
                />

                <PipelineCard
                  title="Direction"
                  imageUrl={images.directionUrl}
                />

                <PipelineCard
                  title="Magnitude"
                  imageUrl={images.sobelUrl}
                />

              </div>

            </Panel>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-6 grid gap-3 xl:grid-cols-12">
          <div className="xl:col-span-6 flex">
            <Panel title="Pixel Information">
              {currentPixel && (
                <PixelInspector
                  x={selectedPixel.x}
                  y={selectedPixel.y}
                  gray={currentPixel.gray}
                  gx={currentPixel.gx}
                  gy={currentPixel.gy}
                  magnitude={currentPixel.magnitude}
                  direction={currentPixel.direction}
                />
              )}
            </Panel>
          </div>

          <div className="xl:col-span-6 flex">
            <Panel title="Controls">

              <div className="space-y-4">

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isBinary}
                    onChange={(e) =>
                      setIsBinary(e.target.checked)
                    }
                  />
                  Binarization
                </label>

                {ImageAnalysis && (
                  <RangeSlider
                    min={0}
                    max={Math.ceil(ImageAnalysis.maxMagnitude)}
                    lowerValue={cropBottom}
                    upperValue={topMax}
                    isBinary={isBinary}
                    onLowerChange={setCropBottom}
                    onUpperChange={setTopMax}
                  />
                )}

              </div>

            </Panel>
          </div>
        </div>
      </>
      )}
    </main>
  );
}