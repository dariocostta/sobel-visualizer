import { type ChangeEvent, useState } from "react";

import type { ProcessedImage } from "../types/image"; import { loadImage, imageToCanvas, getImageData, putImageData, canvasToDataURL, } from "../utils/canvas";

export function HomePage() { const [images, setImages] = useState<ProcessedImage | null>(null);

async function handleImageUpload( event: ChangeEvent ) { const file = event.target.files?.[0];

if (!file) {
  return;
}

const image = await loadImage(file);

const canvas = imageToCanvas(image);

const imageData = getImageData(canvas);

const pixels = imageData.data;

for (let i = 0; i < pixels.length; i += 4) {
  const red = pixels[i];
  const green = pixels[i + 1];
  const blue = pixels[i + 2];

  const gray = (red + green + blue) / 3;

  pixels[i] = gray;
  pixels[i + 1] = gray;
  pixels[i + 2] = gray;
}

putImageData(canvas, imageData);

const processedUrl = canvasToDataURL(canvas);

setImages({
  originalUrl: image.src,
  processedUrl,
});


}

return (<>
 <main>Sobel Visualizer
  <p>
    Explore how edge detection transforms digital images
    using the Sobel operator.
  </p>

  <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={handleImageUpload}
  />

  {images && (
    <section>
      <div>
        <h2>Original</h2>

       <img src={images.originalUrl} alt="Original image" style={{ maxWidth: "500px", width: "100%", }} />
      </div>

      <div>
        <h2>Processed</h2>

        <img src={images.processedUrl} alt="Processed image" style={{ maxWidth: "500px", width: "100%", }} />
      </div>
    </section>
  )}
</main></>


); }