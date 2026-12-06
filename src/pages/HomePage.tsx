import { type ChangeEvent, useState } from "react";
import type { ProcessedImage } from "../types/image";
import { loadImage, imageToCanvas, getImageData, putImageData, canvasToDataURL, } from "../utils/canvas";
import { grayScale, sobelX, sobelY, sobel } from "../algorithms/sobel";

export function HomePage() {
  const [images, setImages] = useState<ProcessedImage | null>(null);

  async function handleImageUpload( event: ChangeEvent ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const image = await loadImage(file);

    const canvas = imageToCanvas(image);

    const imageData = getImageData(canvas);


    const grayData = grayScale(imageData);
    const gxData = sobelX(grayData);
    const gyData = sobelY(grayData);
    const sobelData = sobel(grayData);

    const grayCanvas = imageToCanvas(image);
    putImageData(grayCanvas, grayData);

    const gxCanvas = imageToCanvas(image);
    putImageData(gxCanvas, gxData);

    const gyCanvas = imageToCanvas(image);
    putImageData(gyCanvas, gyData);

    const sobelCanvas = imageToCanvas(image);
    putImageData(sobelCanvas, sobelData);

    setImages({
      originalUrl: image.src,
      grayUrl: canvasToDataURL(grayCanvas),
      sobelXUrl: canvasToDataURL(gxCanvas),
      sobelYUrl: canvasToDataURL(gyCanvas),
      sobelUrl: canvasToDataURL(sobelCanvas),
    });
  }

  return (
  <main>
  Sobel Visualizer
    <p>
      Explore how edge detection transforms digital images
      using the Sobel operator.
    </p>

    <input
      type="file"
      accept="image/png,image/jpeg,image/webp"
      onChange={handleImageUpload}
    />

    {images && (<>
        <section>
          <h2>Original</h2>
          <img src={images.originalUrl} style={{ maxWidth: "500px", width: "100%", }}/>
        </section>

        <section>
          <h2>Grayscale</h2>
          <img src={images.grayUrl} style={{ maxWidth: "500px", width: "100%", }}/>
        </section>

        <section>
          <h2>Sobel X</h2>
          <img src={images.sobelXUrl} style={{ maxWidth: "500px", width: "100%", }}/>
        </section>

        <section>
          <h2>Sobel Y</h2>
          <img src={images.sobelYUrl} style={{ maxWidth: "500px", width: "100%", }}/>
        </section>

        <section>
          <h2>Final Sobel</h2>
          <img src={images.sobelUrl} style={{ maxWidth: "500px", width: "100%", }}/>
        </section>
    </>)}
  </main>
  ); 
}