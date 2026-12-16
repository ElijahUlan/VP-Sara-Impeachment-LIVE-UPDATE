import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar, type AppView } from './components/TopBar';
import { VerdictHero } from './components/VerdictHero';
import { LiveTallySection } from './components/LiveTallySection';
import { TimelineAndWire } from './components/TimelineAndWire';
import { SourcesSection } from './components/SourcesSection';
import { ShareModal } from './components/ShareModal';
import {
  POLLING_INTERVAL_SECONDS,
  createBaselineSnapshot,
} from './lib/verdictData';
import type { VerdictSnapshot } from './lib/types';

function readViewFromHash(): AppView {
  if (typeof window === 'undefined') return 'verdict';
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'tally' || hash === 'timeline' || hash === 'sources') {
    return hash;
  }
  return 'verdict';
}

const MOBILE_NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'verdict', label: 'Verdict' },
  { id: 'tally', label: 'Tally' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'sources', label: 'Sources' },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() =>
    readViewFromHash(),
  );
  const [snapshot, setSnapshot] = useState<VerdictSnapshot>(() =>
    createBaselineSnapshot(new Date().toISOString()),
  );
  const [now, setNow] = useState<Date>(() => new Date());
  const [isPolling, setIsPolling] = useState<boolean>(true);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const mountedRef = useRef<boolean>(true);

  const handleSelectView = useCallback((view: AppView) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const nextHash = view === 'verdict' ? '' : `#${view}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash || window.location.pathname);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  // Sync with browser back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveView(readViewFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  const fetchStatus = useCallback(async (forceRefresh = false) => {
    setIsPolling(true);
    try {
      const endpoint = forceRefresh ? '/api/status?refresh=1' : '/api/status';
      const response = await fetch(endpoint, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Status check returned HTTP ${response.status}`);
      }
      const data = (await response.json()) as VerdictSnapshot;
      if (!mountedRef.current) return;
      setSnapshot(data);
      setNetworkError(null);
    } catch {
      if (!mountedRef.current) return;
      setNetworkError(
        'Live update check encountered a network error. Retaining the last confirmed status.',
      );
      setSnapshot((prev) => ({
        ...prev,
        lastCheckedAtIso: new Date().toISOString(),
      }));
    } finally {
      if (mountedRef.current) {
        setIsPolling(false);
      }
    }
  }, []);

  // Initial fetch + automatic 45-second server verification polling
  useEffect(() => {
    mountedRef.current = true;
    void fetchStatus(false);

    const pollIntervalMs = POLLING_INTERVAL_SECONDS * 1000;
    const pollTimer = window.setInterval(() => {
      void fetchStatus(false);
    }, pollIntervalMs);

    return () => {
      mountedRef.current = false;
      window.clearInterval(pollTimer);
    };
  }, [fetchStatus]);

  // 1-second Philippine Time clock & countdown ticker
  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#F1F5F9] flex flex-col">
      <TopBar
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenShare={() => setShareOpen(true)}
      />

      {/* Non-sticky mobile-only view switcher (keeps sticky header <= 7% viewport height) */}
      <nav
        aria-label="Mobile section navigation"
        className="md:hidden border-b border-[#232A38] bg-[#0F131A]"
      >
        <div className="max-w-[1200px] mx-auto px-4 py-2 grid grid-cols-4 gap-1">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectView(item.id)}
                className={`py-2 px-2 min-h-[40px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-[#1B2230]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        {activeView === 'verdict' && (
          <VerdictHero
            snapshot={snapshot}
            now={now}
            isPolling={isPolling}
            networkError={networkError}
            onManualRefresh={() => void fetchStatus(true)}
            onSelectView={handleSelectView}
          />
        )}

        {activeView === 'tally' && <LiveTallySection snapshot={snapshot} />}

        {activeView === 'timeline' && (
          <TimelineAndWire
            snapshot={snapshot}
            now={now}
            isPolling={isPolling}
            onManualRefresh={() => void fetchStatus(true)}
          />
        )}

        {activeView === 'sources' && (
          <SourcesSection sources={snapshot.sources} />
        )}
      </main>

      {activeView !== 'verdict' && (
        <footer className="border-t border-[#232A38] py-8 mt-6">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p className="max-w-2xl leading-relaxed">
              Editorial Standard: This public tracker distinguishes House
              impeachment from Senate conviction under Article XI of the 1987
              Philippine Constitution. No final verdict is displayed without
              official confirmation or multi-source corroboration.
            </p>
            <p className="font-mono whitespace-nowrap shrink-0 text-slate-500">
              All times in Asia/Manila (UTC+8)
            </p>
          </div>
        </footer>
      )}

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        snapshot={snapshot}
      />
    </div>
  );
}
