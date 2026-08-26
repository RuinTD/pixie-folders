// import Color, { type ColorTypes } from "colorjs.io";
import { mapAsync } from "es-toolkit/array";
import type { Buffer } from "node:buffer";
import sharp from "sharp";
import { TinyColor, type ColorInput } from "@ctrl/tinycolor";

export interface Metric {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function getMetrics(
  vert: boolean,
  size: number,
  sizes: number[],
): Metric[] {
  // Convert percentages to pixels
  const total = sizes.reduce((a, b) => a + b, 0);
  const sections = sizes.map((v) => Math.round(size * (v / total)));

  // Adjust for rounding errors to ensure the total is size
  const totalSize = sections.reduce((sum, s) => sum + s, 0);
  if (totalSize != size && sections.length > 0)
    sections[sections.length - 1]! += size - totalSize;

  let currOffset = 0;
  return sections.map((sSize) => {
    const rect = {
      left: vert ? 0 : currOffset,
      top: vert ? currOffset : 0,
      width: vert ? size : sSize,
      height: vert ? sSize : size,
    };
    currOffset += sSize;
    return rect;
  });
}

async function addPadding(buffer: Buffer, padding: number): Promise<Buffer> {
  if (padding === 0) return buffer;
  return await sharp(buffer)
    .extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();
}

export async function stackImages(
  images: Buffer[],
  vert = false,
  padding = 0,
): Promise<Buffer> {
  if (padding > 0)
    images = await Promise.all(images.map((i) => addPadding(i, padding)));

  const meta = await Promise.all(images.map((i) => sharp(i).metadata()));
  const width = vert
    ? Math.max(...meta.map((m) => m.width))
    : meta.reduce((a, b) => a + b.width, 0);
  const height = vert
    ? meta.reduce((a, b) => a + b.height, 0)
    : Math.max(...meta.map((m) => m.height));

  let offset = 0;
  const layers = images.map((input, i) => {
    const res = {
      input,
      top: vert ? offset : Math.floor((height - meta[i]!.height!) / 2),
      left: vert ? Math.floor((width - meta[i]!.width!) / 2) : offset,
    };
    offset += vert ? meta[i]!.height : meta[i]!.width;
    return res;
  });

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
}

export async function composeSections(
  layers: { buffer: Buffer; size: number }[],
  vert = false,
): Promise<Buffer> {
  const size = (await sharp(layers[0]!.buffer).metadata()).width!;
  const metrics = getMetrics(
    vert,
    size,
    layers.map((l) => l.size),
  );

  const parts = await mapAsync(layers, async (layer, i) => {
    const rect = metrics[i]!;
    return await sharp(layer.buffer).extract(rect).toBuffer();
  });

  return await stackImages(parts, vert);
}

export function colorToHex(color: ColorInput): string {
  return new TinyColor(color).toHexString();
}

export function darkenColor(color: ColorInput): string {
  return colorToHex(new TinyColor(color).shade(20));
}
