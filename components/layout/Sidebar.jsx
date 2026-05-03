import SportFilter from './SportFilter';

export default function Sidebar() {
  return (
    <aside className="hidden w-52 flex-col md:flex flex-shrink-0
                      bg-white/60 dark:bg-[#0d1520]/60
                      backdrop-blur-xl
                      border-r border-black/5 dark:border-white/5">
      <div className="flex-1 overflow-y-auto pt-8 pb-6">

        {/* Header */}
        <div className="px-5 mb-5">
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-foreground/30">
            Sports
          </p>
          <p className="text-[9px] uppercase tracking-[0.15em] text-foreground/20 mt-0.5">
            Live Coverage
          </p>
        </div>

        <SportFilter />

        {/* Info card */}
        <div className="mx-4 mt-8 rounded-2xl p-4
                        bg-gradient-to-br from-brand-accent/8 to-brand-accent/3
                        border border-brand-accent/10">
          <div className="mb-2 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-accent" />
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-brand-accent">
              Personalised
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-foreground/45">
            Your feed updates live based on the sports you select above.
          </p>
        </div>

      </div>
    </aside>
  );
}
