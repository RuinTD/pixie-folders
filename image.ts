import { mapAsync } from "es-toolkit/array";
import { Buffer } from "node:buffer";
import pMemoize from "p-memoize";
import sharp from "sharp";
import { encode as encodeIco } from "sharp-ico";

async function _svgToPng(svg: string, size = 256): Promise<Buffer> {
  // $.log("svgToPng", svg);
  return await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
}
export const svgToPng: typeof _svgToPng = pMemoize(_svgToPng, {
  cacheKey: (args_) => JSON.stringify(args_),
});

const IcoSizes = [256, 128, 64, 48, 32, 24, 16] as const;
export async function generateIco(
  fn: (size: number) => Buffer | Promise<Buffer>,
): Promise<Buffer> {
  return encodeIco(await mapAsync(IcoSizes, async (size) => await fn(size)));
}
