# Sobel Visualizer

A responsive, interactive app for exploring Sobel edge detection. Upload an
image, select pixels with the mouse or arrow keys, and inspect their local
neighborhood and Sobel calculations.

**[Try the live demo](https://dariocostta.github.io/sobel-visualizer/)**

https://github.com/user-attachments/assets/1696bc86-5d32-42a2-9569-b62fae6fa8d5

## Features

- Click a pixel (or use the arrow keys) and follow the math from RGB to edge
- Five-step guided walkthrough
- Gx, Gy, magnitude and gradient-direction outputs
- Adjustable thresholds, with enlarge and download
- PNG, JPEG and WebP uploads. Images stay in your browser

## How it works

1. **Grayscale:** the average of R, G and B
2. **Sobel kernels:** two 3 × 3 kernels give Gx and Gy
3. **Edge strength:** `√(Gx² + Gy²)`
4. **Direction:** `atan2(Gy, Gx)`, pointing from dark to bright
5. **Threshold:** controls which values are drawn, and how brightly

## Run locally

Requires Node.js 20 or newer.

    pnpm install
    pnpm run dev

Use `pnpm run build`, `pnpm run lint` and `pnpm run test` to check the project.

## Stack

React, TypeScript, Vite, Tailwind CSS, KaTeX and the Canvas API.
