import { Share2 } from 'lucide-react';

export type AppView = 'verdict' | 'tally' | 'timeline' | 'sources';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenShare: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'verdict', label: 'Verdict' },
  { id: 'tally', label: 'Senate Tally' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'sources', label: 'Sources' },
];

export function TopBar({
  activeView,
  onSelectView,
  onOpenShare,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#0B0D11]/95 backdrop-blur-sm border-b border-[#232A38]">
      {/* Subtle 2px Philippine tricolor top editorial rule */}
      <div className="h-[2px] w-full flex" aria-hidden="true">
        <div className="w-1/2 bg-[#0038A8]" />
        <div className="w-[10%] bg-[#FCD116]" />
        <div className="w-[40%] bg-[#CE1126]" />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#verdict"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('verdict');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 hover:text-white transition-colors"
        >
          Has Sara Been Impeached?
        </a>

        {/* Zone 2: 4 concise single-line view navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectView(item.id);
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-white underline underline-offset-8 decoration-[#FACC15] decoration-2'
                    : 'text-slate-400 hover:text-white hover:underline underline-offset-8'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-slate-950 bg-[#FACC15] hover:bg-[#FDE047] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Share Status</span>
          </button>
        </div>
      </div>
    </header>
  );
}
