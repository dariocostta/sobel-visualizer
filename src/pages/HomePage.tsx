import { type ChangeEvent, useState } from "react";
import type { ProcessedImage } from "../types/image";
import type { ImageAnalysis } from "../types/imageAnalysis";
import { loadImage, imageToCanvas, getImageData, putImageData, canvasToDataURL, } from "../utils/canvas";
import { grayScale, computeSobel, } from "../algorithms/sobel";
import { gxToImageData, gyToImageData, directionToImageData, magnitudeToImageData} from "../utils/dataToImage";
import { PipelineCard } from "../components/PipelineCard";
import { Panel } from "../components/Panel";
import { ImageSelector } from "../components/ImageSelector";


export function HomePage() {

  const [imageInfo, setImageInfo] = useState({  name: "", width: 0,  height: 0});

  const [images, setImages] = useState<ProcessedImage | null>(null);

  const [ImageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(null);

  const [selectedPixel, setSelectedPixel] =
  useState({
    x: 0,
    y: 0,
  });


  async function handleImageUpload( event: ChangeEvent ) {
    const file = event.target.files?.[0];

    if (!file) {
      return
    }

    const image = await loadImage(file);

    const canvas = imageToCanvas(image);

    const imageData = getImageData(canvas);


    const grayData = grayScale(imageData);
    const result = computeSobel(grayData);
    const gxData = gxToImageData(result);
    const gyData = gyToImageData(result);
    const sobelData = magnitudeToImageData(result);
    const directionData = directionToImageData(result);

    const grayCanvas = imageToCanvas(image);
    putImageData(grayCanvas, grayData);

    const gxCanvas = imageToCanvas(image);
    putImageData(gxCanvas, gxData);

    const gyCanvas = imageToCanvas(image);
    putImageData(gyCanvas, gyData);

    const sobelCanvas = imageToCanvas(image);
    putImageData(sobelCanvas, sobelData);

    const directionCanvas = imageToCanvas(image);
    putImageData(directionCanvas, directionData); 

    setImageAnalysis(result);
    setImages({
      originalUrl: image.src,
      grayUrl: canvasToDataURL(grayCanvas),
      sobelXUrl: canvasToDataURL(gxCanvas),
      sobelYUrl: canvasToDataURL(gyCanvas),
      sobelUrl: canvasToDataURL(sobelCanvas),
      directionUrl: canvasToDataURL(directionCanvas)
    });
    setImageInfo({
      name: file.name,
      width: image.width,
      height: image.height,
    });
    setSelectedPixel({
      x: Math.round(image.width/2),
      y: Math.round(image.height/2),
    })
  }

  function handlePixelSelection(
    x: number,
    y: number
  ) {
    setSelectedPixel({
      x,
      y,
    });
  }

  function getPixelData( x: number, y: number) {
    if (!ImageAnalysis) {
      return null;
    }

    return ImageAnalysis.pixels[y][x];
  }

  const currentPixel =
    getPixelData(
      selectedPixel.x,
      selectedPixel.y
    );

  return (
  <main className="mx-auto p-6">
    <header className="mb-10 text-center">
      <h1 className="text-5xl font-bold">
        Sobel Edge Detector
      </h1>

      <p className="mt-3 text-slate-400">
        Interactive visualization of the Sobel
        edge detection pipeline.
      </p>

          <div className="flex justify-center mb-2">
      <label
        htmlFor="image-upload"
        className="cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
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
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left */}
        <div className="xl:col-span-4">
        <Panel title="Original Image">
          <ImageSelector
            imageUrl={images.originalUrl}
            imageWidth={imageInfo.width}
            imageHeight={imageInfo.height}
            selectedX={selectedPixel.x}
            selectedY={selectedPixel.y}
            onSelect={handlePixelSelection}
          />
        </Panel>
        </div>

        {/* Center */}
        <div className="xl:col-span-4">
          <Panel title="Analysis Pipeline">
            <div className="space-y-3 text-sm">

              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span>
                <span>RGB Image</span>
              </div>

              <div className="text-center text-slate-500">
                ↓
              </div>

              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span>
                <span>Grayscale Conversion</span>
              </div>

              <div className="text-center text-slate-500">
                ↓
              </div>

              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span>
                <span>Gx Convolution</span>
              </div>

              <div className="text-center text-slate-500">
                ↓
              </div>

              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span>
                <span>Gy Convolution</span>
              </div>

              <div className="text-center text-slate-500">
                ↓
              </div>

              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span>
                <span>Direction Analysis</span>
              </div>

              <div className="text-center text-slate-500">
                ↓
              </div>

              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span>
                <span>Magnitude Computation</span>
              </div>

              <hr className="border-slate-700 my-4" />

              <h3 className="font-semibold text-slate-300">
                Coming Next
              </h3>

              <div className="space-y-2 text-slate-500">

                <div>□ Pixel Inspector</div>

                <div>□ 3×3 Neighborhood</div>

                <div>□ Live Sobel Calculation</div>

                <div>□ Direction Compass</div>

                <div>□ Threshold Explorer</div>

              </div>
            </div>
          </Panel>
        </div>

        {/* Right */}
        <div className="xl:col-span-4">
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
      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <Panel title="Pixel Information">
            <div className="grid grid-cols-2 gap-4 text-sm">

              <div>
                X: {selectedPixel.x}
              </div>

              <div>
                Y: {selectedPixel.y}
              </div>

              <div>
                Gray: {currentPixel?.gray.toFixed(0)}
              </div>

              <div>
                Magnitude:
                {currentPixel?.magnitude.toFixed(2)}
              </div>

              <div>
                Gx:
                {currentPixel?.gx.toFixed(2)}
              </div>

              <div>
                Gy:
                {currentPixel?.gy.toFixed(2)}
              </div>

              <div className="col-span-2">
                Direction:
                {" "}
                {(
                  (currentPixel?.direction ?? 0)
                  * 180
                  /
                  Math.PI
                ).toFixed(1)}
                °
              </div>

            </div>

          </Panel>
        </div>

        <div className="xl:col-span-6">
          <Panel title="Controls">
            <div className="h-32 flex items-center justify-center text-slate-500">
              Threshold controls will appear here.
            </div>
          </Panel>
        </div>
      </div>
    </>
   )}
  </main>
  ); 
}