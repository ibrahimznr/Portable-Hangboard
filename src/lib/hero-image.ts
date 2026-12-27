export type HeroImage = { src: string; width: number; height: number };

/** Ayarlardaki giriş görseli. Ölçüler dosya adındadır: /uploads/hero-<kod>-<en>x<boy>.webp */
export function parseHeroImage(v: string | undefined): HeroImage | null {
  const m = /^\/uploads\/hero-[a-f0-9]+-(\d+)x(\d+)\.webp$/.exec(v ?? "");
  return m ? { src: m[0], width: Number(m[1]), height: Number(m[2]) } : null;
}
