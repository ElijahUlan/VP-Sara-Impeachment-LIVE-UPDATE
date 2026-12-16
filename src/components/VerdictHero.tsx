import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  PauseCircle,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  computeCountdown,
  formatPhilippineDateTime,
  getPhilippineClockParts,
} from '../lib/time';
import { shouldShowCountdown } from '../lib/verdictEngine';
import type { VerdictSnapshot, VerdictState } from '../lib/types';
import type { AppView } from './TopBar';

interface VerdictHeroProps {
  snapshot: VerdictSnapshot;
  now: Date;
  isPolling: boolean;
  networkError: string | null;
  onManualRefresh: () => void;
  onSelectView: (view: AppView) => void;
}

function getVerdictVisualConfig(state: VerdictState) {
  switch (state) {
    case 'CONVICTED':
      return {
        accentText: 'text-[#EF4444]',
        accentBg: 'bg-[#EF4444]/8',
        accentBorder: 'border-[#EF4444]/35',
        markerColor: 'bg-[#EF4444]',
        statusCode: 'Final Senate Verdict · Convicted',
        Icon: ShieldAlert,
      };
    case 'ACQUITTED':
      return {
        accentText: 'text-[#22C55E]',
        accentBg: 'bg-[#22C55E]/8',
        accentBorder: 'border-[#22C55E]/35',
        markerColor: 'bg-[#22C55E]',
        statusCode: 'Final Senate Verdict · Acquitted',
        Icon: CheckCircle2,
      };
    case 'VERDICT_DELAYED':
      return {
        accentText: 'text-slate-200',
        accentBg: 'bg-slate-400/8',
        accentBorder: 'border-slate-400/35',
        markerColor: 'bg-slate-300',
        statusCode: 'Proceedings Suspended · Verdict Delayed',
        Icon: PauseCircle,
      };
    case 'AWAITING_VERDICT':
    default:
      return {
        accentText: 'text-[#FACC15]',
        accentBg: 'bg-[#FACC15]/6',
        accentBorder: 'border-[#FACC15]/25',
        markerColor: 'bg-[#FACC15]',
        statusCode: 'No Final Senate Verdict Announced',
        Icon: Clock,
      };
  }
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function VerdictHero({
  snapshot,
  now,
  isPolling,
  networkError,
  onManualRefresh,
  onSelectView,
}: VerdictHeroProps) {
  const clock = getPhilippineClockParts(now);
  const visual = getVerdictVisualConfig(snapshot.verdictState);
  const StatusIcon = visual.Icon;

  const showCountdown =
    shouldShowCountdown(snapshot) && snapshot.scheduledVoteIso !== null;
  const countdown = snapshot.scheduledVoteIso
    ? computeCountdown(snapshot.scheduledVoteIso, now)
    : null;

  const activeLivePolling = snapshot.verificationHealthy && !networkError;

  return (
    <section
      id="verdict"
      aria-labelledby="main-verdict-heading"
      className="min-h-[calc(100vh-9.5rem)] flex flex-col justify-between py-6 sm:py-10"
    >
      {/* Top quiet live line */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#232A38]/80 text-xs sm:text-sm text-slate-400">
        <div className="flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-1">
          <span
            className="inline-flex items-center gap-2 font-semibold text-slate-100 whitespace-nowrap"
            data-testid="live-indicator"
          >
            <span
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                activeLivePolling ? 'bg-[#EF4444]' : 'bg-amber-400'
              }`}
              aria-hidden="true"
            />
            <span>
              {isPolling
                ? 'LIVE · Checking sources'
                : activeLivePolling
                  ? `LIVE · Checks every ${snapshot.pollingIntervalSeconds}s`
                  : 'CACHED · Retrying connection'}
            </span>
          </span>
          <span className="hidden sm:inline text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono tabular-nums text-slate-300 text-xs sm:text-sm">
            {clock.dateLabel} · {clock.timeLabel}{' '}
            <span className="whitespace-nowrap">PHT (UTC+8)</span>
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
          <span className="font-mono tabular-nums text-slate-500">
            Checked{' '}
            {formatPhilippineDateTime(snapshot.lastCheckedAtIso, {
              shortDate: true,
            })}
          </span>
          <button
            type="button"
            onClick={onManualRefresh}
            disabled={isPolling}
            aria-label="Check sources now"
            className="inline-flex items-center gap-1.5 font-medium text-slate-200 hover:text-white underline underline-offset-4 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isPolling ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Check now</span>
          </button>
        </div>
      </div>

      {/* Conflicting sources warning (only shown if conflict exists) */}
      {snapshot.conflictAlert.active && (
        <div
          role="alert"
          className="mt-6 p-4 rounded-lg bg-[#450A0A]/80 border border-[#EF4444]/60 text-red-100 max-w-3xl mx-auto w-full"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold text-white">
                Conflicting Reports Detected — Verdict Remains Unverified
              </p>
              <p className="text-red-100/90">{snapshot.conflictAlert.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Offline / Fallback warning (only shown when unreachable) */}
      {(networkError || !snapshot.verificationHealthy) && (
        <div
          role="status"
          className="mt-4 px-4 py-3 rounded-lg bg-[#171C26] border border-amber-500/35 text-xs sm:text-sm text-amber-200 max-w-3xl mx-auto w-full flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            {networkError ??
              snapshot.verificationNotice ??
              'Automatic verification unavailable. Retaining last confirmed status.'}
          </span>
          <span className="font-mono text-xs tabular-nums text-amber-300">
            Last verified:{' '}
            {formatPhilippineDateTime(snapshot.lastVerifiedUpdateIso, {
              shortDate: true,
            })}
          </span>
        </div>
      )}

      {/* PURE CENTERPIECE VERDICT — dominates the entire screen */}
      <div className="my-auto py-8 sm:py-12 max-w-4xl mx-auto w-full text-center">
        <p className="text-sm sm:text-lg font-medium text-slate-400">
          Has Vice President Sara Duterte been impeached?
        </p>

        <div
          className={`mt-5 px-6 py-10 sm:px-12 sm:py-14 rounded-xl border ${visual.accentBorder} ${visual.accentBg}`}
          data-testid="verdict-status-box"
          data-verdict-state={snapshot.verdictState}
        >
          <div className="inline-flex items-center justify-center gap-2.5 text-xs sm:text-sm font-medium text-slate-300">
            <span
              className={`inline-block w-3 h-3 rounded-full shrink-0 ${visual.markerColor}`}
              aria-hidden="true"
            />
            <StatusIcon
              className={`w-4 h-4 shrink-0 ${visual.accentText}`}
              aria-hidden="true"
            />
            <span>{visual.statusCode}</span>
          </div>

          <h1
            id="main-verdict-heading"
            className={`mt-4 font-display font-extrabold tracking-tight leading-[0.92] text-6xl sm:text-8xl lg:text-[7.5rem] ${visual.accentText}`}
          >
            {snapshot.verdictTitle}
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-100 leading-relaxed max-w-2xl mx-auto">
            {snapshot.verdictExplanation}
          </p>

          {/* Compact single-line tally & trial glance */}
          <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-300 font-mono tabular-nums">
            <span>
              Guilty:{' '}
              <strong className="text-[#EF4444]">{snapshot.votes.guilty}</strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>
              Not Guilty:{' '}
              <strong className="text-[#22C55E]">
                {snapshot.votes.notGuilty}
              </strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>
              Required to Convict:{' '}
              <strong className="text-[#FACC15]">
                {snapshot.votes.requiredForConviction}
              </strong>
            </span>
          </div>
        </div>

        {/* Auto-hiding Countdown — clean, compact, directly beneath verdict */}
        {showCountdown && countdown && !countdown.isExpired && (
          <div
            className="mt-7 inline-flex flex-col sm:flex-row items-center gap-4 sm:gap-6 px-6 py-4 rounded-lg bg-[#12161E] border border-[#232A38]"
            data-testid="vote-countdown"
          >
            <div className="text-center sm:text-left">
              <p className="text-xs text-slate-400">Scheduled Senate Vote</p>
              <p className="text-sm font-semibold text-slate-100 font-mono tabular-nums">
                {snapshot.scheduledVoteDisplayPht}
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              {[
                { label: 'D', value: padTwo(countdown.days) },
                { label: 'H', value: padTwo(countdown.hours) },
                { label: 'M', value: padTwo(countdown.minutes) },
                { label: 'S', value: padTwo(countdown.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="px-2.5 py-1.5 rounded bg-[#0B0D11] border border-[#232A38] text-center min-w-[52px]"
                >
                  <span className="text-lg sm:text-xl font-semibold text-white">
                    {unit.value}
                  </span>
                  <span className="ml-0.5 text-[11px] text-slate-400">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Subtle footer navigation links to the separate detail pages */}
      <div className="pt-5 border-t border-[#232A38]/80 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm">
        <button
          type="button"
          onClick={() => onSelectView('tally')}
          className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <span>Senate Tally &amp; Rules</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onSelectView('timeline')}
          className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <span>Timeline &amp; Live Wire</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onSelectView('sources')}
          className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <span>Monitored Sources ({snapshot.sources.length})</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
