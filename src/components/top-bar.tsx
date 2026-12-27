const ICONS = {
  truck: "M1.5 5h12v11h-12zM13.5 9h4l4 4v3h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M19.5 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  shield: "M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6zM8.5 12l2.5 2.5 4.5-5",
  mail: "M3 5.5h18v13H3zM3 6.5l9 7 9-7",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-3.5 w-3.5 shrink-0 text-accent-400 sm:h-4 sm:w-4">
      <path d={d} />
    </svg>
  );
}

/** Sayfanın en üstündeki siyah bilgi çubuğu. Boş bırakılan bilgi gösterilmez (admin › Ayarlar). */
export function TopBar({ shipping, guarantee, email }: { shipping?: string; guarantee?: string; email?: string }) {
  if (!shipping && !guarantee && !email) return null;
  const item = "flex items-center gap-1 whitespace-nowrap sm:gap-2";
  return (
    <div className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-2 py-1.5 text-[11px] font-medium sm:px-4 sm:py-2 sm:text-xs lg:justify-between lg:text-sm">
        {shipping && <span className={item}><Icon d={ICONS.truck} />{shipping}</span>}
        {guarantee && <span className={item}><Icon d={ICONS.shield} />{guarantee}</span>}
        {email && (
          <a href={`mailto:${email}`} className={`${item} hover:underline`}>
            <Icon d={ICONS.mail} />
            <span><span className="hidden lg:inline">Questions? </span>{email}</span>
          </a>
        )}
      </div>
    </div>
  );
}
