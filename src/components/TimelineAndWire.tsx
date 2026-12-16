import { useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { formatPhilippineDateTime, formatRelativeAge } from '../lib/time';
import type {
  LiveFeedItem,
  TimelineCategory,
  VerdictSnapshot,
} from '../lib/types';

interface TimelineAndWireProps {
  snapshot: VerdictSnapshot;
  now: Date;
  isPolling: boolean;
  onManualRefresh: () => void;
}

type TimelineFilter = 'all' | 'milestone' | 'trial' | 'voting_verdict';

const FILTER_OPTIONS: Array<{ id: TimelineFilter; label: string }> = [
  { id: 'all', label: 'All Events' },
  { id: 'milestone', label: 'Milestones' },
  { id: 'trial', label: 'Trial & Arguments' },
  { id: 'voting_verdict', label: 'Voting & Verdict' },
];

function categoryLabel(category: TimelineCategory): string {
  switch (category) {
    case 'milestone':
      return 'Constitutional Milestone';
    case 'trial':
      return 'Senate Trial';
    case 'arguments':
      return 'Closing Arguments';
    case 'voting':
      return 'Senate Voting';
    case 'verdict':
      return 'Final Verdict';
  }
}

function reportClassificationMeta(
  classification: LiveFeedItem['classification'],
): { label: string; className: string } {
  switch (classification) {
    case 'confirmed':
      return {
        label: 'Confirmed Record',
        className: 'text-[#22C55E]',
      };
    case 'unverified_conflict':
      return {
        label: 'Unverified — Conflicting',
        className: 'text-[#EF4444]',
      };
    case 'developing':
    default:
      return {
        label: 'Developing Report',
        className: 'text-[#FACC15]',
      };
  }
}

export function TimelineAndWire({
  snapshot,
  now,
  isPolling,
  onManualRefresh,
}: TimelineAndWireProps) {
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [showAllReports, setShowAllReports] = useState<boolean>(false);

  const visibleReports = showAllReports
    ? snapshot.liveReports
    : snapshot.liveReports.slice(0, 8);

  const filteredTimeline = snapshot.timeline.filter((entry) => {
    if (filter === 'all') return true;
    if (filter === 'milestone') return entry.category === 'milestone';
    if (filter === 'trial') {
      return entry.category === 'trial' || entry.category === 'arguments';
    }
    return entry.category === 'voting' || entry.category === 'verdict';
  });

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 7 cols: Confirmed Chronological Timeline */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                id="timeline-heading"
                className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white"
              >
                Confirmed Proceedings Timeline
              </h1>
              <p className="mt-1.5 text-sm text-slate-400">
                Verified dates, rulings, and constitutional milestones in
                reverse chronological order.
              </p>
            </div>
          </div>

          {/* Interactive Segmented Filter Control */}
          <div
            role="group"
            aria-label="Filter timeline entries"
            className="mt-5 inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#12161E] border border-[#232A38]"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.id)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:text-white hover:bg-[#1B2230]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Timeline List */}
          <ol
            className="mt-6 divide-y divide-[#232A38] border-t border-b border-[#232A38]"
            data-testid="confirmed-timeline-list"
          >
            {filteredTimeline.map((entry) => (
              <li key={entry.id} className="py-5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                  <time
                    dateTime={entry.dateIso}
                    className="font-mono tabular-nums text-slate-300"
                  >
                    {entry.displayDatePht}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{categoryLabel(entry.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#22C55E] font-medium">
                    Confirmed Fact
                  </span>
                </div>

                <h2 className="mt-2 text-base sm:text-lg font-semibold text-slate-50 leading-snug">
                  {entry.title}
                </h2>

                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed max-w-prose">
                  {entry.description}
                </p>

                <div className="mt-2.5">
                  <a
                    href={entry.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD] hover:underline underline-offset-4"
                  >
                    <span>Source: {entry.sourceName}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Right 5 cols: Developing Reports Live Newsroom Wire */}
        <aside
          aria-labelledby="live-wire-heading"
          className="lg:col-span-5 rounded-lg bg-[#12161E] border border-[#232A38] p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="live-wire-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
              >
                Developing Reports Wire
              </h2>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Live headlines fetched server-side from prioritized Philippine
                newsrooms. Developing reports do not alter the official verdict
                until corroborated.
              </p>
            </div>
            <button
              type="button"
              onClick={onManualRefresh}
              disabled={isPolling}
              aria-label="Refresh live reports"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold text-slate-100 bg-[#1B2230] hover:bg-[#252E42] border border-[#2D3648] rounded-md transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isPolling ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-[#232A38] flex items-center justify-between text-xs text-slate-400">
            <span>
              Distinction: <strong className="text-[#22C55E]">Confirmed</strong>{' '}
              vs. <strong className="text-[#FACC15]">Developing</strong>
            </span>
            <span className="font-mono tabular-nums">
              {snapshot.liveReports.length} tracked
            </span>
          </div>

          {snapshot.liveReports.length === 0 ? (
            <div className="mt-6 py-8 text-center border border-dashed border-[#232A38] rounded-md px-4">
              <p className="text-sm font-medium text-slate-200">
                No new live wire dispatches on the latest check
              </p>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                The server checks official portals and Philippine news feeds
                every {snapshot.pollingIntervalSeconds} seconds. Confirmed
                baseline records remain active in the timeline.
              </p>
            </div>
          ) : (
            <>
              <ul
                className="mt-4 divide-y divide-[#232A38]"
                data-testid="live-wire-list"
              >
                {visibleReports.map((item) => {
                  const badge = reportClassificationMeta(item.classification);
                  return (
                    <li key={item.id} className="py-4 first:pt-2 last:pb-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                        <span className="font-semibold text-slate-200">
                          {item.sourceName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${badge.className}`}>
                          {badge.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time
                          dateTime={item.publishedAt}
                          title={formatPhilippineDateTime(item.publishedAt)}
                          className="font-mono tabular-nums"
                        >
                          {formatRelativeAge(item.publishedAt, now)}
                        </time>
                      </div>

                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 group inline-flex items-start gap-1 text-sm font-semibold text-slate-100 hover:text-[#93C5FD] leading-snug"
                      >
                        <span>{item.title}</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-500 group-hover:text-[#93C5FD]"
                          aria-hidden="true"
                        />
                      </a>

                      <p className="mt-1 text-[11px] font-mono tabular-nums text-slate-500">
                        Published:{' '}
                        {formatPhilippineDateTime(item.publishedAt, {
                          shortDate: true,
                        })}
                      </p>
                    </li>
                  );
                })}
              </ul>

              {snapshot.liveReports.length > 8 && (
                <div className="mt-4 pt-4 border-t border-[#232A38]">
                  <button
                    type="button"
                    onClick={() => setShowAllReports((prev) => !prev)}
                    className="w-full py-2 px-4 min-h-[40px] text-xs font-semibold text-slate-200 hover:text-white bg-[#1B2230] hover:bg-[#252E42] border border-[#2D3648] rounded-md transition-colors cursor-pointer"
                  >
                    {showAllReports
                      ? 'Show fewer reports'
                      : `Show all ${snapshot.liveReports.length} developing reports`}
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
