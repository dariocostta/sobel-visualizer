# Sobel Visualizer

A responsive, interactive app for exploring Sobel edge detection. Upload an
image, select pixels with the mouse or arrow keys, and inspect their local
neighborhood and Sobel calculations.

## Features

- Five-step guided walkthrough of the Sobel pipeline
- Grayscale, Gx, Gy, magnitude, and gradient-direction visualizations
- Adjustable thresholds and optional removal of values above the upper limit
- Expand and download generated outputs
- PNG, JPEG, and WebP uploads

## How it works

The app converts pixels to grayscale, applies horizontal and vertical 3 × 3
Sobel kernels, then calculates edge strength and direction:

```text
magnitude = √(Gx² + Gy²)
direction = atan2(Gy, Gx)
```

Threshold settings control how calculated values are mapped to the displayed
0–255 range. The selected pixel’s panel shows raw calculations.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Run a production build or lint the project:

```bash
npm run build
npm run lint
```

## Stack

React, TypeScript, Vite, Tailwind CSS, and the Canvas API.
