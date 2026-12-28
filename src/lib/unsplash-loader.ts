export default function unsplashLoader({ src, width, quality = 70 }: { src: string; width: number; quality?: number }) {
  // Fotos propias de /public/images: se sirven tal cual.
  if (src.startsWith("/")) return `${src}?w=${width}`;
  return `${src}?auto=format&fit=crop&w=${width}&h=${Math.round(width * 0.75)}&q=${quality}`;
}
