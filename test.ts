// deno-lint-ignore-file no-import-prefix no-unversioned-import
import { $ } from "jsr:@david/dax";
import { getPixieFolder, PixieColor } from "./pixie.ts";
// import sharp from "sharp";
import pMap from "npm:p-map";
import { stackImages } from "./helpers.ts";
import chroma, { type Color } from "chroma-js";

async function row(fn: (color: Color) => Color) {
  return await stackImages(
    await pMap(colors, async (color) => {
      const bg = fn(chroma(color)).hex();
      return await getPixieFolder(color, bg);
    }),
  );
}

const colors = Object.values(PixieColor);
// const colors = ["ffda72"];

$.path("test.png").write(
  await stackImages(
    [
      // await row((color) => color.darken(20)),
      // await row((color) => color.shade()),
      // await row((color) => color.darken(10).desaturate(10)),
      // await row((color) => color.darken(20).desaturate(20)),
      // await row((color) => color.desaturate().shade()),
      // await row((color) => color.shade(20).desaturate(20)),
      // await row((color) => color.darken(20)),
      // await row((color) => color.shade(20)),
      await row((color) => color.shade()),
      // await row((color) => color.desaturate(20).shade(20)),
      // await row((color) => color.desaturate(10).shade(20)),
      // await row((color) => color.lighten(20).desaturate(20)),
      // await row((color) => color.shade(20)),
    ],
    true,
  ),
);
