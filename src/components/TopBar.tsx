import { Share2 } from 'lucide-react';

export type AppView = 'verdict' | 'divide' | 'tally' | 'timeline' | 'sources';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenShare: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'verdict', label: 'Verdict' },
  { id: 'divide', label: 'Senate Divide' },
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
    <header className="sticky top-0 z-30 bg-[#0A0B0E] border-b border-[#222631]">
      {/* Restrained 2px Philippine tricolor top hairline */}
      <div className="h-[2px] w-full flex" aria-hidden="true">
        <div className="w-[46%] bg-[#0038A8]" />
        <div className="w-[8%] bg-[#FCD116]" />
        <div className="w-[46%] bg-[#CE1126]" />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line broadsheet masthead */}
        <a
          href="#verdict"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('verdict');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F5F6F8] whitespace-nowrap shrink-0 hover:text-white transition-colors"
        >
          Has Sara Been Impeached?
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium h-full"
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
                className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#FACC15] text-white'
                    : 'border-transparent text-[#A1A8B8] hover:text-white hover:border-[#383F52]'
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
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-sm font-semibold text-[#0A0B0E] bg-[#F5F6F8] hover:bg-white rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </header>
  );
}
