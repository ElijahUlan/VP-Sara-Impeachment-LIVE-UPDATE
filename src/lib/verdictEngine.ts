import {
  CONFIRMED_BASELINE_TIMELINE,
  createBaselineSnapshot,
} from './verdictData';
import type {
  ConflictAlert,
  LiveFeedItem,
  SenatorVote,
  SourceCheckStatus,
  SourceId,
  SourceTier,
  TimelineEntry,
  VerdictSnapshot,
  VerdictState,
  VotingPhase,
} from './types';
import { formatPhilippineDateTime } from './time';

export interface RawSourceReport {
  id: string;
  title: string;
  summary: string;
  link: string;
  publishedAt: string;
  sourceId: SourceId;
  sourceName: string;
  sourceTier: SourceTier;
}

/**
 * Headlines must relate specifically to Sara Duterte and her impeachment/Senate trial.
 */
export function isRelevantToSaraImpeachment(
  title: string,
  summary: string,
): boolean {
  const titleLower = title.toLowerCase();
  const text = `${title} ${summary}`.toLowerCase();

  const titleOnTopic =
    /\bsara\b/.test(titleLower) ||
    /\bduterte\b/.test(titleLower) ||
    /\bimpeach\w*\b/.test(titleLower) ||
    /\bsenate\s+(trial|verdict|impeachment)\b/.test(titleLower);

  if (!titleOnTopic) {
    return false;
  }

  const mentionsSara =
    /\bsara\s+duterte\b/.test(text) ||
    /\bvp\s+sara\b/.test(text) ||
    /\bvice\s+president\s+(sara\s+)?duterte\b/.test(text) ||
    (/\bduterte\b/.test(text) && /\bvice\s+president\b/.test(text));

  const mentionsProceeding =
    /\bimpeach\w*\b/.test(text) ||
    /\bsenate\b.*\b(trial|verdict|convict\w*|acquit\w*|vote|voting|court)\b/.test(
      text,
    ) ||
    /\b(verdict|convict\w*|acquit\w*)\b.*\bsenate\b/.test(text);

  return mentionsSara && mentionsProceeding;
}

/**
 * Speculative, forward-looking, hypothetical, or commentary headlines MUST NEVER trigger a verdict.
 */
const SPECULATIVE_EXCLUSION_PATTERNS: RegExp[] = [
  /\b(if|whether|could|would|may|might|will|set to|poised to|expected to|likely to|unlikely to|ahead of|before|prepares? for|braces? for|gears? up|eyes?|pushes? for|calls? to|urges?|asks? senate|wants? senate|vows? to|plans? to|seeks? to|hopes? to|fears?)\b/i,
  /\b(poll|survey|opinion|editorial|commentary|analysis|explainer|primer|what happens if|faq|scenario|watch live|livestream|live updates)\b/i,
  /\b(possible|potential|projected|predicted|rumor|unconfirmed|allegedly)\b/i,
  /\?/,
];

const CONVICTED_DEFINITIVE_PATTERNS: RegExp[] = [
  /\bsenate\s+(officially\s+)?(votes?\s+to\s+convict|convicts|finds\s+.*guilty)\b/i,
  /\bsara\s+duterte\s+(is\s+|has\s+been\s+)?(convicted|found\s+guilty|removed\s+from\s+office|ousted)\b/i,
  /\bsenate\s+impeachment\s+court\s+(convicts|finds\s+guilty|renders\s+guilty\s+verdict)/i,
  /\bverdict\s*:\s*(vp\s+)?sara\s+duterte\s+(convicted|guilty)\b/i,
];

const ACQUITTED_DEFINITIVE_PATTERNS: RegExp[] = [
  /\bsenate\s+(officially\s+)?(votes?\s+to\s+acquit|acquits|clears|finds\s+.*not\s+guilty)\b/i,
  /\bsara\s+duterte\s+(is\s+|has\s+been\s+)?(acquitted|cleared|found\s+not\s+guilty)\s+(by\s+(the\s+)?senate|in\s+impeachment)/i,
  /\bsenate\s+impeachment\s+court\s+(acquits|finds\s+not\s+guilty|renders\s+not\s+guilty\s+verdict)/i,
  /\bverdict\s*:\s*(vp\s+)?sara\s+duterte\s+(acquitted|not\s+guilty)\b/i,
];

const DELAYED_DEFINITIVE_PATTERNS: RegExp[] = [
  /\bsenate\s+(officially\s+)?(delays?|postpones?|defers?|suspends?|reschedules?)\s+.*(impeachment\s+)?(verdict|voting|vote)\b/i,
  /\b(impeachment\s+)?(verdict|voting|vote)\s+(on\s+sara\s+duterte\s+)?(is\s+|has\s+been\s+)?(delayed|postponed|deferred|suspended|rescheduled)\b/i,
  /\bsupreme\s+court\s+(issues?\s+tro|halts?|stops?|suspends?)\s+.*(senate\s+)?(impeachment\s+)?(verdict|voting|vote)\b/i,
];

const VOTING_STARTED_PATTERNS: RegExp[] = [
  /\bsenate\s+(begins?|starts?|opens?)\s+.*(roll[- ]call\s+)?(voting|vote)\s+.*(sara\s+duterte|impeachment|verdict)/i,
  /\bsenators?\s+(begin|start)\s+(casting|explaining)\s+(their\s+)?votes?\b/i,
  /\broll[- ]call\s+voting\s+(now\s+)?(underway|begins|starts|in\s+progress)\b/i,
];

/**
 * Inspects a single headline for an unambiguous, non-speculative verdict signal.
 * Returns null unless the phrasing is explicit and free of hypothetical/future qualifiers.
 */
export function detectVerdictSignal(title: string): VerdictState | null {
  const normalized = title.trim();
  if (!normalized) return null;

  for (const exclusion of SPECULATIVE_EXCLUSION_PATTERNS) {
    if (exclusion.test(normalized)) {
      return null;
    }
  }

  // Never misread "not guilty" as "guilty"
  const matchesAcquitted = ACQUITTED_DEFINITIVE_PATTERNS.some((p) =>
    p.test(normalized),
  );
  const matchesConvicted =
    !matchesAcquitted &&
    CONVICTED_DEFINITIVE_PATTERNS.some((p) => p.test(normalized));
  const matchesDelayed = DELAYED_DEFINITIVE_PATTERNS.some((p) =>
    p.test(normalized),
  );

  if (matchesConvicted) return 'CONVICTED';
  if (matchesAcquitted) return 'ACQUITTED';
  if (matchesDelayed) return 'VERDICT_DELAYED';
  return null;
}

export function detectVotingStarted(title: string): boolean {
  const normalized = title.trim();
  if (!normalized) return false;
  if (
    /\b(will|set to|to begin|to start|ahead of|scheduled to|tomorrow|may|could)\b/i.test(
      normalized,
    )
  ) {
    return false;
  }
  return VOTING_STARTED_PATTERNS.some((p) => p.test(normalized));
}

/**
 * Verdict countdown MUST be hidden once voting begins or a final verdict is announced.
 */
export function shouldShowCountdown(snapshot: {
  verdictState: VerdictState;
  votingPhase: VotingPhase;
  scheduledVoteIso: string | null;
}): boolean {
  if (!snapshot.scheduledVoteIso) return false;
  if (
    snapshot.verdictState === 'CONVICTED' ||
    snapshot.verdictState === 'ACQUITTED'
  ) {
    return false;
  }
  if (
    snapshot.votingPhase === 'IN_PROGRESS' ||
    snapshot.votingPhase === 'COMPLETED'
  ) {
    return false;
  }
  return true;
}

function getVerdictCopy(state: VerdictState): {
  title: string;
  explanation: string;
} {
  switch (state) {
    case 'CONVICTED':
      return {
        title: 'CONVICTED',
        explanation:
          'The Senate has voted to convict Sara Duterte in the impeachment trial.',
      };
    case 'ACQUITTED':
      return {
        title: 'ACQUITTED',
        explanation:
          'The Senate has voted against conviction. Sara Duterte remains Vice President.',
      };
    case 'VERDICT_DELAYED':
      return {
        title: 'VERDICT DELAYED',
        explanation:
          'The Senate impeachment verdict has been officially postponed or suspended pending further proceedings.',
      };
    case 'AWAITING_VERDICT':
    default:
      return {
        title: 'AWAITING VERDICT',
        explanation:
          'The Senate has not yet announced its final decision. The House of Representatives impeached Vice President Sara Duterte on May 11, 2026, sending the case to the Senate for trial and final judgment.',
      };
  }
}

/**
 * Evaluates raw reports from monitored sources against the previous confirmed snapshot.
 *
 * STRICT INTEGRITY RULES:
 * 1. Never invent updates or voting results.
 * 2. Require Tier-1 official source OR >=2 distinct Tier-2/3 sources to confirm CONVICTED / ACQUITTED / VERDICT_DELAYED.
 * 3. If sources report conflicting final outcomes (e.g., CONVICTED vs ACQUITTED), emit a conflict warning,
 *    mark those reports as unverified_conflict, and RETAIN the last confirmed status.
 * 4. If all source checks fail, retain the last confirmed snapshot and record the check timestamp + notice.
 */
export function evaluateVerdictSnapshot(params: {
  rawReports: RawSourceReport[];
  sourceChecks: SourceCheckStatus[];
  previousConfirmed?: VerdictSnapshot | null;
  nowIso: string;
  verdictWindowStartIso?: string;
  senatorVotes?: SenatorVote[];
  reportedTally?: { guilty: number; notGuilty: number; mistrial: number } | null;
}): VerdictSnapshot {
  const {
    rawReports,
    sourceChecks,
    previousConfirmed,
    nowIso,
    verdictWindowStartIso = '2026-12-16T00:00:00+08:00',
    senatorVotes,
    reportedTally,
  } = params;

  const base = previousConfirmed
    ? structuredClone(previousConfirmed)
    : createBaselineSnapshot(nowIso);

  const reachableCount = sourceChecks.filter((s) => s.status === 'ok').length;
  const verdictWindowStartMs = new Date(verdictWindowStartIso).getTime();

  // Filter relevant reports, deduplicate by link, sort newest first
  const seenLinks = new Set<string>();
  const relevantReports = rawReports
    .filter((item) => isRelevantToSaraImpeachment(item.title, item.summary))
    .filter((item) => {
      if (seenLinks.has(item.link)) return false;
      seenLinks.add(item.link);
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  // If automatic verification failed completely across all sources, retain last confirmed status
  if (reachableCount === 0) {
    return {
      ...base,
      sources: sourceChecks,
      lastCheckedAtIso: nowIso,
      verificationHealthy: false,
      verificationNotice:
        'Automatic source verification could not reach external feeds on the latest check. Retaining the last confirmed status.',
    };
  }

  // Analyze recent reports within the verdict window for definitive signals
  const signalBuckets: Record<VerdictState, RawSourceReport[]> = {
    AWAITING_VERDICT: [],
    CONVICTED: [],
    ACQUITTED: [],
    VERDICT_DELAYED: [],
  };

  let votingStartedSources = new Set<SourceId>();

  for (const report of relevantReports) {
    const pubMs = new Date(report.publishedAt).getTime();
    const inVerdictWindow =
      Number.isNaN(pubMs) || pubMs >= verdictWindowStartMs;
    if (!inVerdictWindow) continue;

    const signal = detectVerdictSignal(report.title);
    if (signal) {
      signalBuckets[signal].push(report);
    }
    if (detectVotingStarted(report.title)) {
      votingStartedSources.add(report.sourceId);
    }
  }

  const convictedSources = new Set(
    signalBuckets.CONVICTED.map((r) => r.sourceId),
  );
  const acquittedSources = new Set(
    signalBuckets.ACQUITTED.map((r) => r.sourceId),
  );
  const delayedSources = new Set(
    signalBuckets.VERDICT_DELAYED.map((r) => r.sourceId),
  );

  // Conflict Detection: Any disagreement between CONVICTED and ACQUITTED reports
  const hasFinalOutcomeConflict =
    convictedSources.size > 0 && acquittedSources.size > 0;

  let conflictAlert: ConflictAlert = {
    active: false,
    message: '',
    conflictingSources: [],
  };

  let nextVerdictState: VerdictState = base.verdictState;
  let nextVotingPhase: VotingPhase = base.votingPhase;
  let nextVotingStatusLabel = base.votingStatusLabel;
  let nextTrialStatus = base.trialStatus;
  let lastVerifiedUpdateIso = base.lastVerifiedUpdateIso;
  let confirmedVerdictReport: RawSourceReport | null = null;

  if (hasFinalOutcomeConflict) {
    const conflictingEntries = [
      ...signalBuckets.CONVICTED.map((r) => ({
        sourceName: r.sourceName,
        reportedState: 'CONVICTED' as VerdictState,
        title: r.title,
        link: r.link,
        publishedAt: r.publishedAt,
      })),
      ...signalBuckets.ACQUITTED.map((r) => ({
        sourceName: r.sourceName,
        reportedState: 'ACQUITTED' as VerdictState,
        title: r.title,
        link: r.link,
        publishedAt: r.publishedAt,
      })),
    ];

    conflictAlert = {
      active: true,
      message:
        'Conflicting outcome reports detected across monitored sources. The conflicting reports have been marked unverified, and the last confirmed status is retained until an official Senate announcement resolves the discrepancy.',
      conflictingSources: conflictingEntries,
    };
  } else {
    const hasOfficial = (reports: RawSourceReport[]) =>
      reports.some((r) => r.sourceTier === 1);

    const convictedConfirmed =
      convictedSources.size >= 2 || hasOfficial(signalBuckets.CONVICTED);
    const acquittedConfirmed =
      acquittedSources.size >= 2 || hasOfficial(signalBuckets.ACQUITTED);
    const delayedConfirmed =
      delayedSources.size >= 2 || hasOfficial(signalBuckets.VERDICT_DELAYED);

    if (convictedConfirmed) {
      nextVerdictState = 'CONVICTED';
      nextVotingPhase = 'COMPLETED';
      nextVotingStatusLabel = 'Completed · Conviction vote confirmed';
      nextTrialStatus = 'Senate impeachment trial concluded — Guilty verdict';
      confirmedVerdictReport = signalBuckets.CONVICTED[0];
      lastVerifiedUpdateIso = confirmedVerdictReport.publishedAt;
    } else if (acquittedConfirmed) {
      nextVerdictState = 'ACQUITTED';
      nextVotingPhase = 'COMPLETED';
      nextVotingStatusLabel = 'Completed · Acquittal vote confirmed';
      nextTrialStatus = 'Senate impeachment trial concluded — Acquittal';
      confirmedVerdictReport = signalBuckets.ACQUITTED[0];
      lastVerifiedUpdateIso = confirmedVerdictReport.publishedAt;
    } else if (delayedConfirmed) {
      nextVerdictState = 'VERDICT_DELAYED';
      nextVotingPhase = 'SUSPENDED';
      nextVotingStatusLabel = 'Suspended · Verdict postponed by Senate/Court';
      nextTrialStatus = 'Verdict proceedings delayed pending official schedule';
      confirmedVerdictReport = signalBuckets.VERDICT_DELAYED[0];
      lastVerifiedUpdateIso = confirmedVerdictReport.publishedAt;
    } else if (
      votingStartedSources.size >= 2 ||
      Array.from(votingStartedSources).some(
        (id) => id === 'senate' || id === 'supreme_court',
      )
    ) {
      nextVotingPhase = 'IN_PROGRESS';
      nextVotingStatusLabel = 'Voting in progress on Senate floor';
      nextTrialStatus = 'Roll-call voting underway in the Senate Impeachment Court';
    }
  }

  // Classify every live report cleanly: confirmed vs developing vs unverified_conflict
  const liveReports: LiveFeedItem[] = relevantReports.slice(0, 18).map((r) => {
    const signal = detectVerdictSignal(r.title);
    let classification: LiveFeedItem['classification'] = 'developing';

    if (
      hasFinalOutcomeConflict &&
      (signal === 'CONVICTED' || signal === 'ACQUITTED')
    ) {
      classification = 'unverified_conflict';
    } else if (
      signal !== null &&
      signal === nextVerdictState &&
      !hasFinalOutcomeConflict
    ) {
      classification = 'confirmed';
    }

    return {
      id: r.id,
      title: r.title,
      summary: r.summary,
      link: r.link,
      publishedAt: r.publishedAt,
      sourceId: r.sourceId,
      sourceName: r.sourceName,
      sourceTier: r.sourceTier,
      classification,
      detectedSignal: signal,
    };
  });

  // Update timeline if a confirmed verdict was officially detected
  const timeline: TimelineEntry[] = [...CONFIRMED_BASELINE_TIMELINE];
  if (confirmedVerdictReport) {
    const verdictEntry: TimelineEntry = {
      id: `tl-confirmed-${nextVerdictState.toLowerCase()}`,
      dateIso: confirmedVerdictReport.publishedAt,
      displayDatePht: formatPhilippineDateTime(
        confirmedVerdictReport.publishedAt,
      ),
      title:
        nextVerdictState === 'CONVICTED'
          ? 'Final Verdict: Senate Convicts Vice President Sara Duterte'
          : nextVerdictState === 'ACQUITTED'
            ? 'Final Verdict: Senate Acquits Vice President Sara Duterte'
            : 'Senate Verdict Officially Delayed',
      description: confirmedVerdictReport.title,
      category: nextVerdictState === 'VERDICT_DELAYED' ? 'voting' : 'verdict',
      confirmed: true,
      sourceName: confirmedVerdictReport.sourceName,
      sourceUrl: confirmedVerdictReport.link,
    };
    timeline.unshift(verdictEntry);
  }

  const activeSenatorVotes = senatorVotes ?? base.senatorVotes;
  const computedVotes =
    reportedTally &&
    reportedTally.guilty + reportedTally.notGuilty >= activeSenatorVotes.length
      ? {
          ...base.votes,
          guilty: reportedTally.guilty,
          notGuilty: reportedTally.notGuilty,
          abstain: 0,
          mistrial: reportedTally.mistrial,
          votesRecorded: true,
        }
      : activeSenatorVotes.length > 0
        ? {
            ...base.votes,
            guilty: activeSenatorVotes.filter((v) => v.vote === 'GUILTY').length,
            notGuilty: activeSenatorVotes.filter(
              (v) => v.vote === 'NOT_GUILTY' || v.vote === 'MISTRIAL',
            ).length,
            abstain: activeSenatorVotes.filter((v) => v.vote === 'ABSTAIN')
              .length,
            mistrial: activeSenatorVotes.filter((v) => v.vote === 'MISTRIAL')
              .length,
            votesRecorded: true,
          }
        : base.votes;

  if (
    !conflictAlert.active &&
    computedVotes.votesRecorded &&
    computedVotes.guilty >= computedVotes.requiredForConviction &&
    nextVerdictState !== 'CONVICTED'
  ) {
    nextVerdictState = 'CONVICTED';
    nextVotingPhase = 'COMPLETED';
    nextVotingStatusLabel = 'Completed · Conviction vote confirmed';
    nextTrialStatus = 'Senate impeachment trial concluded — Guilty verdict';
    lastVerifiedUpdateIso = nowIso;
  } else if (
    computedVotes.votesRecorded &&
    nextVerdictState === 'AWAITING_VERDICT' &&
    nextVotingPhase === 'NOT_STARTED'
  ) {
    nextVotingPhase = 'IN_PROGRESS';
    nextVotingStatusLabel = 'Voting in progress on Senate floor';
    nextTrialStatus = 'Roll-call voting underway in the Senate Impeachment Court';
  }

  const copy = getVerdictCopy(nextVerdictState);

  const constitutionalStages = base.constitutionalStages.map((stage) => {
    if (stage.id === 'trial') {
      if (
        nextVerdictState === 'CONVICTED' ||
        nextVerdictState === 'ACQUITTED'
      ) {
        return {
          ...stage,
          statusLabel: 'Concluded',
          state: 'completed' as const,
        };
      }
      return stage;
    }
    if (stage.id === 'verdict') {
      if (nextVerdictState === 'CONVICTED') {
        return {
          ...stage,
          statusLabel: 'Convicted',
          detail: 'Senate voted to convict in the impeachment trial',
          state: 'completed' as const,
        };
      }
      if (nextVerdictState === 'ACQUITTED') {
        return {
          ...stage,
          statusLabel: 'Acquitted',
          detail: 'Senate voted against conviction; remains Vice President',
          state: 'completed' as const,
        };
      }
      if (nextVerdictState === 'VERDICT_DELAYED') {
        return {
          ...stage,
          statusLabel: 'Delayed',
          detail: 'Final verdict postponed pending official court order',
          state: 'active' as const,
        };
      }
      if (nextVotingPhase === 'IN_PROGRESS') {
        return {
          ...stage,
          statusLabel: 'Voting Live',
          detail: 'Roll-call voting underway on the Senate floor',
          state: 'active' as const,
        };
      }
    }
    return stage;
  });

  const degradedSources = sourceChecks.filter((s) => s.status !== 'ok').length;
  const verificationNotice =
    degradedSources > 0
      ? `${reachableCount} of ${sourceChecks.length} monitored sources responded on the latest check. Unreachable feeds are retried automatically.`
      : null;

  return {
    ...base,
    verdictState: nextVerdictState,
    verdictTitle: copy.title,
    verdictExplanation: copy.explanation,
    trialStatus: nextTrialStatus,
    votingStatusLabel: nextVotingStatusLabel,
    votingPhase: nextVotingPhase,
    votes: computedVotes,
    senatorVotes: activeSenatorVotes,
    constitutionalStages,
    timeline,
    liveReports,
    sources: sourceChecks,
    conflictAlert,
    lastVerifiedUpdateIso,
    lastCheckedAtIso: nowIso,
    verificationHealthy: true,
    verificationNotice,
  };
}
