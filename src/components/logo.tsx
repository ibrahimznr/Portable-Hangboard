/**
 * Marka yazısı. Logo tasarımı hazır olunca yalnız bu dosyayı değiştirmek yeterli:
 * görseli public/images/ altına koyup burada <Image> döndürün (alt={name}).
 */
export function Logo({ name, className = "" }: { name: string; className?: string }) {
  return <span className={`font-logo font-bold tracking-[-0.045em] ${className}`}>{name}</span>;
}
