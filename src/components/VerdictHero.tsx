import { AlertTriangle, RefreshCw } from 'lucide-react';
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
        markerColor: 'bg-[#EF4444]',
        ruleColor: 'border-[#EF4444]/40',
        statusLabel: 'Final Senate Verdict · Convicted',
      };
    case 'ACQUITTED':
      return {
        accentText: 'text-[#22C55E]',
        markerColor: 'bg-[#22C55E]',
        ruleColor: 'border-[#22C55E]/40',
        statusLabel: 'Final Senate Verdict · Acquitted',
      };
    case 'VERDICT_DELAYED':
      return {
        accentText: 'text-[#E2E6EE]',
        markerColor: 'bg-[#CBD5E1]',
        ruleColor: 'border-[#475569]',
        statusLabel: 'Proceedings Suspended · Verdict Delayed',
      };
    case 'AWAITING_VERDICT':
    default:
      return {
        accentText: 'text-[#FACC15]',
        markerColor: 'bg-[#FACC15]',
        ruleColor: 'border-[#222631]',
        statusLabel: 'No final Senate verdict announced',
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

  const showCountdown =
    shouldShowCountdown(snapshot) && snapshot.scheduledVoteIso !== null;
  const countdown = snapshot.scheduledVoteIso
    ? computeCountdown(snapshot.scheduledVoteIso, now)
    : null;

  const activeLivePolling = snapshot.verificationHealthy && !networkError;
  const activeSourceCount = snapshot.sources.filter(
    (s) => s.status === 'ok',
  ).length;

  return (
    <section
      id="verdict"
      aria-labelledby="main-verdict-heading"
      className="min-h-[calc(100vh-3.75rem)] flex flex-col justify-between py-5 sm:py-8"
    >
      {/* Dateline strip — clean unboxed editorial metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#222631] text-xs sm:text-sm text-[#A1A8B8]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-1">
          <span
            className="inline-flex items-center gap-2 font-semibold text-[#F5F6F8] whitespace-nowrap"
            data-testid="live-indicator"
          >
            <span
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                activeLivePolling ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
              }`}
              aria-hidden="true"
            />
            <span>
              {isPolling
                ? 'Live · Checking sources'
                : activeLivePolling
                  ? `Live · Checks every ${snapshot.pollingIntervalSeconds}s`
                  : 'Cached · Retrying connection'}
            </span>
          </span>
          <span className="hidden sm:inline text-[#383F52]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs sm:text-sm text-[#CBD2DF]">
            {clock.dateLabel}{' '}
            <span className="text-[#4B5366]" aria-hidden="true">
              ·
            </span>{' '}
            <span className="font-mono tabular-nums text-[#F5F6F8]">
              {clock.timeLabel}
            </span>{' '}
            <span className="whitespace-nowrap text-[#8E96A8]">PHT (UTC+8)</span>
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 text-xs">
          <span className="tabular-nums text-[#8E96A8]">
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
            className="inline-flex items-center gap-1.5 font-medium text-[#E2E6EE] hover:text-white underline underline-offset-4 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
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
          className="mt-6 p-4 bg-[#2A0B0E] border border-[#EF4444]/60 text-red-100 max-w-3xl mx-auto w-full"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-white">
                Conflicting Reports Detected — Verdict Remains Unverified
              </p>
              <p className="text-red-100/90 leading-relaxed">
                {snapshot.conflictAlert.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Offline / Fallback warning (only shown when unreachable) */}
      {(networkError || !snapshot.verificationHealthy) && (
        <div
          role="status"
          className="mt-4 px-4 py-3 bg-[#151821] border border-amber-500/40 text-xs sm:text-sm text-amber-200 max-w-3xl mx-auto w-full flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            {networkError ??
              snapshot.verificationNotice ??
              'Automatic verification unavailable. Retaining last confirmed status.'}
          </span>
          <span className="tabular-nums text-amber-300">
            Last verified:{' '}
            {formatPhilippineDateTime(snapshot.lastVerifiedUpdateIso, {
              shortDate: true,
            })}
          </span>
        </div>
      )}

      {/* Unboxed Broadsheet Verdict Centerpiece — owns the viewport directly */}
      <div
        className="my-auto py-8 sm:py-12 max-w-4xl mx-auto w-full text-center"
        data-testid="verdict-status-box"
        data-verdict-state={snapshot.verdictState}
      >
        <p className="text-sm sm:text-lg font-medium text-[#A1A8B8]">
          Has Vice President Sara Duterte been impeached?
        </p>

        <div
          className={`mt-6 py-8 sm:py-10 border-y ${visual.ruleColor}`}
        >
          <div className="inline-flex items-center justify-center gap-2.5 text-xs sm:text-sm font-medium text-[#CBD2DF]">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${visual.markerColor}`}
              aria-hidden="true"
            />
            <span>{visual.statusLabel}</span>
          </div>

          <h1
            id="main-verdict-heading"
            className={`mt-4 font-display font-extrabold tracking-tight leading-[0.88] text-[3.75rem] sm:text-[6.5rem] lg:text-[8.25rem] ${visual.accentText}`}
          >
            {snapshot.verdictTitle}
          </h1>

          <p className="mt-6 text-base sm:text-[1.25rem] text-[#E2E6EE] leading-relaxed max-w-2xl mx-auto">
            {snapshot.verdictExplanation}
          </p>
        </div>

        {/* Unboxed Auto-Hiding Countdown Strip */}
        {showCountdown && countdown && !countdown.isExpired && (
          <div
            className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-y-2 gap-x-6 text-sm"
            data-testid="vote-countdown"
          >
            <div className="text-[#A1A8B8]">
              Scheduled Senate vote:{' '}
              <span className="text-[#F5F6F8] font-medium tabular-nums">
                {snapshot.scheduledVoteDisplayPht}
              </span>
            </div>
            <div
              className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-white tracking-tight"
              aria-label={`Time remaining: ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds`}
            >
              <span>{padTwo(countdown.days)}</span>
              <span className="text-xs font-sans font-normal text-[#7C8496] ml-0.5 mr-2.5">
                d
              </span>
              <span>{padTwo(countdown.hours)}</span>
              <span className="text-xs font-sans font-normal text-[#7C8496] ml-0.5 mr-2.5">
                h
              </span>
              <span>{padTwo(countdown.minutes)}</span>
              <span className="text-xs font-sans font-normal text-[#7C8496] ml-0.5 mr-2.5">
                m
              </span>
              <span>{padTwo(countdown.seconds)}</span>
              <span className="text-xs font-sans font-normal text-[#7C8496] ml-0.5">
                s
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Broadsheet Index Bar — structured live entry points into separate views */}
      <div className="pt-4 border-t border-[#222631] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#222631]">
        <button
          type="button"
          onClick={() => onSelectView('divide')}
          className="py-3 lg:py-2 lg:pr-5 text-left group cursor-pointer"
        >
          <span className="block text-xs font-semibold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors">
            The Senate Divide
          </span>
          <span className="mt-1 block text-xs text-[#8E96A8] tabular-nums">
            20 senator-judges · Documented statements &amp; positions
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('tally')}
          className="py-3 lg:py-2 lg:px-5 text-left group cursor-pointer"
        >
          <span className="block text-xs font-semibold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors">
            Senate Tally &amp; Rules
          </span>
          <span className="mt-1 block text-xs text-[#8E96A8] tabular-nums">
            <strong className="font-mono text-[#EF4444]">
              {snapshot.votes.guilty}
            </strong>{' '}
            Guilty ·{' '}
            <strong className="font-mono text-[#22C55E]">
              {snapshot.votes.notGuilty}
            </strong>{' '}
            Not Guilty ·{' '}
            <strong className="font-mono text-[#FACC15]">
              {snapshot.votes.requiredForConviction}
            </strong>{' '}
            to convict
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('timeline')}
          className="py-3 lg:py-2 lg:px-5 text-left group cursor-pointer"
        >
          <span className="block text-xs font-semibold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors">
            Timeline &amp; Live Wire
          </span>
          <span className="mt-1 block text-xs text-[#8E96A8] tabular-nums">
            {snapshot.timeline.length} confirmed milestones ·{' '}
            {snapshot.liveReports.length} developing reports
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('sources')}
          className="py-3 lg:py-2 lg:pl-5 text-left group cursor-pointer"
        >
          <span className="block text-xs font-semibold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors">
            Monitored Sources
          </span>
          <span className="mt-1 block text-xs text-[#8E96A8] tabular-nums">
            {isPolling && activeSourceCount === 0
              ? `Checking ${snapshot.sources.length} official & newsroom feeds...`
              : `${activeSourceCount} of ${snapshot.sources.length} official & newsroom feeds active`}
          </span>
        </button>
      </div>
    </section>
  );
}
