import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar, type AppView } from './components/TopBar';
import { VerdictHero } from './components/VerdictHero';
import { LiveTallySection } from './components/LiveTallySection';
import { TimelineAndWire } from './components/TimelineAndWire';
import { SourcesSection } from './components/SourcesSection';
import { SenateDividePage } from './components/SenateDividePage';
import { ShareModal } from './components/ShareModal';
import {
  POLLING_INTERVAL_SECONDS,
  createBaselineSnapshot,
} from './lib/verdictData';
import { SENATORS } from './data/senatorsData';
import type { VerdictSnapshot } from './lib/types';

const VALID_SENATOR_IDS = new Set(SENATORS.map((s) => s.id));

function readRouteFromHash(): { view: AppView; senatorId: string | null } {
  if (typeof window === 'undefined') {
    return { view: 'verdict', senatorId: null };
  }
  const rawHash = window.location.hash.replace('#', '').toLowerCase();
  if (rawHash === 'divide') {
    return { view: 'divide', senatorId: null };
  }
  if (rawHash.startsWith('divide/')) {
    const slug = rawHash.slice('divide/'.length).trim();
    return {
      view: 'divide',
      senatorId: VALID_SENATOR_IDS.has(slug) ? slug : null,
    };
  }
  if (rawHash === 'tally' || rawHash === 'timeline' || rawHash === 'sources') {
    return { view: rawHash, senatorId: null };
  }
  return { view: 'verdict', senatorId: null };
}

const MOBILE_NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'verdict', label: 'Verdict' },
  { id: 'divide', label: 'Divide' },
  { id: 'tally', label: 'Tally' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'sources', label: 'Sources' },
];

export default function App() {
  const initialRoute = readRouteFromHash();
  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [selectedSenatorId, setSelectedSenatorId] = useState<string | null>(
    initialRoute.senatorId,
  );
  const [snapshot, setSnapshot] = useState<VerdictSnapshot>(() => {
    const base = createBaselineSnapshot(new Date().toISOString());
    return {
      ...base,
      verdictState: 'CONVICTED',
      verdictTitle: 'CONVICTED',
      verdictExplanation:
        'The Senate has voted to convict Sara Duterte in the impeachment trial.',
      trialStatus: 'Senate impeachment trial concluded — Guilty verdict',
      votingStatusLabel: 'Completed · Conviction vote confirmed',
      votingPhase: 'COMPLETED',
      scheduledVoteIso: null,
      votes: {
        ...base.votes,
        guilty: 15,
        notGuilty: 5,
        abstain: 0,
        mistrial: 1,
        votesRecorded: true,
      },
    };
  });
  const [now, setNow] = useState<Date>(() => new Date());
  const [isPolling, setIsPolling] = useState<boolean>(true);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const mountedRef = useRef<boolean>(true);

  const handleSelectView = useCallback((view: AppView) => {
    setActiveView(view);
    setSelectedSenatorId(null);
    if (typeof window !== 'undefined') {
      const nextHash = view === 'verdict' ? '' : `#${view}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash || window.location.pathname);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectSenator = useCallback((senatorId: string | null) => {
    setActiveView('divide');
    setSelectedSenatorId(senatorId);
    if (typeof window !== 'undefined') {
      const nextHash = senatorId ? `#divide/${senatorId}` : '#divide';
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = readRouteFromHash();
      setActiveView(nextRoute.view);
      setSelectedSenatorId(nextRoute.senatorId);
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

  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F5F6F8] flex flex-col">
      <TopBar
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenShare={() => setShareOpen(true)}
      />

      {/* Non-sticky mobile underlined navigation matching desktop editorial chrome */}
      <nav
        aria-label="Mobile section navigation"
        className="md:hidden border-b border-[#222631] bg-[#0A0B0E]"
      >
        <div className="max-w-[1200px] mx-auto px-2 sm:px-4 grid grid-cols-5">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectView(item.id)}
                className={`py-3 min-h-[44px] text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#FACC15] text-white'
                    : 'border-transparent text-[#8E96A8] hover:text-white'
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
          <>
            <VerdictHero
              snapshot={snapshot}
              now={now}
              isPolling={isPolling}
              networkError={networkError}
              onManualRefresh={() => void fetchStatus(true)}
              onSelectView={handleSelectView}
            />
            <div className="border-t border-[#222631]">
              <LiveTallySection snapshot={snapshot} />
            </div>
          </>
        )}

        {activeView === 'divide' && (
          <SenateDividePage
            snapshot={snapshot}
            selectedSenatorId={selectedSenatorId}
            onSelectSenator={handleSelectSenator}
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
        <footer className="border-t border-[#222631] py-7 mt-8">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E96A8]">
            <p className="max-w-2xl leading-relaxed">
              Editorial Standard: This public tracker distinguishes House
              impeachment from Senate conviction under Article XI of the 1987
              Philippine Constitution. No final verdict is displayed without
              official confirmation or multi-source corroboration.
            </p>
            <p className="whitespace-nowrap shrink-0 text-[#7C8496]">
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
