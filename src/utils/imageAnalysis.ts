import type {
  ImageAnalysis,
} from "../types/imageAnalysis";


export function getNeighborhood(
  analysis: ImageAnalysis,
  x: number,
  y: number
): number[][] {
  const values: number[][] = [];

  for (let py = y - 1; py <= y + 1; py++) {
    const row: number[] = [];

    for (let px = x - 1; px <= x + 1; px++) {
      row.push(
        Math.round(
          analysis.pixels[py]?.[px]?.gray ?? 0
        )
      );
    }

    values.push(row);
  }

  return values;
}
