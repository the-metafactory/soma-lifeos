import { expect, test } from "bun:test";
import { squareCrop } from "../skills/art/Tools/FillFrame";

test.each([
  { label: "landscape 2K", full: { w: 2048, h: 1152 }, bbox: { width: 1800, height: 900, offsetX: 124, offsetY: 126 } },
  { label: "portrait 2K", full: { w: 1152, h: 2048 }, bbox: { width: 900, height: 1800, offsetX: 126, offsetY: 124 } },
  { label: "square", full: { w: 1024, h: 1024 }, bbox: { width: 800, height: 600, offsetX: 112, offsetY: 212 } },
  { label: "bottom right edge", full: { w: 2048, h: 1152 }, bbox: { width: 800, height: 700, offsetX: 1248, offsetY: 452 } },
])("FillFrame bounds a square crop inside $label input", ({ full, bbox }) => {
  const crop = squareCrop(bbox, full, 2);
  expect(crop.width).toBe(crop.height);
  expect(crop.width).toBeGreaterThan(0);
  expect(crop.offsetX).toBeGreaterThanOrEqual(0);
  expect(crop.offsetY).toBeGreaterThanOrEqual(0);
  expect(crop.offsetX + crop.width).toBeLessThanOrEqual(full.w);
  expect(crop.offsetY + crop.height).toBeLessThanOrEqual(full.h);
});
