import type { ColorTypes } from "colorjs.io";
import type { Buffer } from "node:buffer";
import pMemoize from "p-memoize";
import { colorToHex, darkenColor } from "./helpers.ts";
import { svgToPng } from "./image.ts";

export const allPixieStyles = ["N1", "N2", "R1", "R2", "S1", "S2"] as const;
export type PixieStyle = (typeof allPixieStyles)[number];
export const PixieColor = {
  Yellow: "#FABA52",
  Aqua: "#0FC5D0",
  Blue: "#7690F8",
  Purple: "#A07CDE",
  Pink: "#F6639B",
  Salmon: "#FB7880",
  Black: "#2A2A2A",
} as const;

async function _getBasePixieFolder(style: PixieStyle): Promise<string> {
  const filename = `Pixie Folders ${style}.svg`;
  const url = `https://github.com/genesistoxical/pixie-folders/raw/refs/heads/main/folders/svg/${filename}`;
  return await fetch(url).then((data) => data.text());
}
const getBasePixieFolder: typeof _getBasePixieFolder =
  pMemoize(_getBasePixieFolder);

async function _getPixieFolder(
  fgColor: ColorTypes = PixieColor.Salmon,
  bgColor: ColorTypes = fgColor,
  style: PixieStyle = "N1",
  size = 256,
): Promise<Buffer> {
  fgColor = colorToHex(fgColor);
  bgColor = colorToHex(bgColor);

  return await getBasePixieFolder(style)
    .then((data) => {
      data = data.replace(/^\s*<rect .* style="fill:white;"\/>$/m, "");

      // We can't do a simple replaceAll because of backColor
      const parts = data.split("rgb(246,99,155)");
      const firstPart = parts.slice(0, -1).join(bgColor);
      return firstPart + fgColor + parts.pop();
    })
    .then((v) => svgToPng(v, size));
}
export const getPixieFolder: typeof _getPixieFolder = pMemoize(
  _getPixieFolder,
  { cacheKey: (args) => JSON.stringify(args) },
);

export async function getFolderDarkBG(
  color: ColorTypes = PixieColor.Salmon,
  style: PixieStyle = "N1",
  size = 256,
): Promise<Buffer> {
  return await getPixieFolder(color, darkenColor(color), style, size);
}
