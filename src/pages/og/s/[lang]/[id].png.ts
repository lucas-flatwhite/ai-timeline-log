import type { APIRoute, GetStaticPaths } from 'astro';
import { loadContent } from '../../../../lib/content.ts';
import type { Locale } from '../../../../lib/dates.ts';
import { renderSceneOgPng } from '../../../../lib/og-scene.ts';
import type { Scene } from '../../../../lib/schema.ts';

export const getStaticPaths: GetStaticPaths = () => {
  const c = loadContent();
  const langs: Locale[] = ['en', 'ko'];
  return langs.flatMap(lang =>
    c.scenes.map(scene => ({
      params: { lang, id: scene.id },
      props: { scene, lang },
    })),
  );
};

export const GET: APIRoute = async ({ props }) => {
  const c = loadContent();
  const { scene, lang } = props as { scene: Scene; lang: Locale };
  const png = await renderSceneOgPng(c, scene, lang);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
