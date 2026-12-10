// /resized/…: smaller WebP copies of the home page's pictures, made at build from the originals in public/images,
// so a picture uploaded through Pages CMS gets its copies without anyone doing anything.
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { CARD_WIDTHS, PORTRAIT_WIDTHS, copyUrl, copyWidths, inkOf, pictureSize, publicFile } from '../../data/pictures';
import { getProjects, settings } from '../../data/site';

export const getStaticPaths: GetStaticPaths = async () => {
  const wanted = [
    ...(await getProjects()).filter((project) => project.era === 'now' && project.thumb).flatMap((project) => [project.thumb!, inkOf(project.thumb!)].filter((src) => src !== undefined)).map((src) => ({ src, asked: CARD_WIDTHS })),
    ...(settings.portrait ? [{ src: settings.portrait, asked: PORTRAIT_WIDTHS }] : []),
  ];
  const paths = new Map<string, { params: { file: string }; props: { src: string; width: number } }>();
  for (const { src, asked } of wanted) {
    const size = await pictureSize(src);
    if (!size) continue;
    for (const width of copyWidths(size.width, asked)) {
      const file = copyUrl(src, width).replace('/resized/', '');
      paths.set(file, { params: { file }, props: { src, width } });
    }
  }
  return [...paths.values()];
};

export const GET: APIRoute = async ({ props }) => {
  const src = props.src as string;
  const quality = /-ink\.[a-z0-9]+$/i.test(src) ? 50 : 80; // an ink copy shows for a few seconds, so a lighter file does
  const copy = await sharp(publicFile(src)).rotate().resize({ width: props.width as number }).webp({ quality }).toBuffer();
  return new Response(new Uint8Array(copy), { headers: { 'content-type': 'image/webp' } });
};
