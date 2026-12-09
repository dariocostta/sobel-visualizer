import { type ChangeEvent, useState } from "react";
import type { ProcessedImage } from "../types/image";
import type { ImageAnalysis } from "../types/imageAnalysis";
import { loadImage, imageToCanvas, getImageData, putImageData, canvasToDataURL, } from "../utils/canvas";
import { grayScale, computeSobel, } from "../algorithms/sobel";
import { gxToImageData, gyToImageData, directionToImageData, magnitudeToImageData} from "../utils/dataToImage";
import { PipelineCard } from "../components/PipelineCard";


export function HomePage() {
  const [images, setImages] = useState<ProcessedImage | null>(null);

  const [ImageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(null);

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
  }

  function getPixelData( x: number, y: number) {
    if (!ImageAnalysis) {
      return null;
    }

    return ImageAnalysis.pixels[y][x];
  }

  return (
  <main className="mx-auto max-w-7xl p-6">
    <header className="mb-10 text-center">
      <h1 className="text-5xl font-bold">
        Sobel Edge Detector
      </h1>

      <p className="mt-3 text-slate-400">
        Interactive visualization of the Sobel
        edge detection pipeline.
      </p>
    </header>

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
    {images && (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <PipelineCard
          title="Original"
          imageUrl={images.originalUrl}
        />

        <PipelineCard
          title="Grayscale"
          imageUrl={images.grayUrl}
        />

        <PipelineCard
          title="Sobel X"
          imageUrl={images.sobelXUrl}
        />

        <PipelineCard
          title="Sobel Y"
          imageUrl={images.sobelYUrl}
        />

        <PipelineCard 
          title="Directional Map"
          imageUrl={images.directionUrl}
        />

        <PipelineCard 
          title="Final Sobel"
          imageUrl={images.sobelUrl}
        />
    </div>
   )}
  </main>
  ); 
}