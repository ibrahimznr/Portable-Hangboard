/** Admin panelinden yüklenen logo; yüklenmemişse mağaza adı yazı olarak gösterilir. */
export function Logo({
  name, src, className = "", imgClassName = "h-10",
}: {
  name: string;
  src?: string;
  className?: string;
  imgClassName?: string;
}) {
  if (src) {
    // <img> içindeki SVG'de script çalışmaz ve dış kaynak yüklenmez; satır içi <svg> olarak basmayın.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={`w-auto max-w-[180px] object-contain object-left sm:max-w-[240px] ${imgClassName}`} />;
  }
  return <span className={`font-logo font-bold tracking-[-0.045em] ${className}`}>{name}</span>;
}
