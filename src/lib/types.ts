export type VerdictState =
  | 'AWAITING_VERDICT'
  | 'CONVICTED'
  | 'ACQUITTED'
  | 'VERDICT_DELAYED';

export type VotingPhase =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'SUSPENDED';

export type SourceTier = 1 | 2 | 3;

export type SourceId =
  | 'senate'
  | 'supreme_court'
  | 'pna'
  | 'abs_cbn'
  | 'gma'
  | 'rappler'
  | 'philstar';

export interface SourceDefinition {
  id: SourceId;
  priority: number;
  name: string;
  shortName: string;
  tier: SourceTier;
  tierLabel: 'Official Institution' | 'State News Agency' | 'Major Newsroom';
  homepageUrl: string;
  domain: string;
  feedUrls: string[];
  googleNewsQuery: string;
  description: string;
}

export interface SourceCheckStatus {
  id: SourceId;
  priority: number;
  name: string;
  shortName: string;
  tier: SourceTier;
  tierLabel: SourceDefinition['tierLabel'];
  homepageUrl: string;
  description: string;
  status: 'ok' | 'degraded' | 'unavailable';
  itemsFound: number;
  lastCheckedAt: string;
  via: 'direct' | 'google_news_rss' | 'none';
}

export type ReportClassification =
  | 'confirmed'
  | 'developing'
  | 'unverified_conflict';

export interface LiveFeedItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  publishedAt: string;
  sourceId: SourceId;
  sourceName: string;
  sourceTier: SourceTier;
  classification: ReportClassification;
  detectedSignal: VerdictState | null;
}

export type TimelineCategory =
  | 'milestone'
  | 'trial'
  | 'arguments'
  | 'voting'
  | 'verdict';

export interface TimelineEntry {
  id: string;
  dateIso: string;
  displayDatePht: string;
  title: string;
  description: string;
  category: TimelineCategory;
  confirmed: boolean;
  sourceName: string;
  sourceUrl: string;
}

export interface SenatorVote {
  senatorName: string;
  vote: 'GUILTY' | 'NOT_GUILTY' | 'ABSTAIN' | 'MISTRIAL';
  recordedAtPht: string;
  sourceName: string;
  sourceUrl: string;
}

export interface ConflictAlert {
  active: boolean;
  message: string;
  conflictingSources: Array<{
    sourceName: string;
    reportedState: VerdictState;
    title: string;
    link: string;
    publishedAt: string;
  }>;
}

export interface ConstitutionalStage {
  id: 'house' | 'trial' | 'verdict';
  stepNumber: string;
  label: string;
  statusLabel: string;
  detail: string;
  state: 'completed' | 'active' | 'pending';
}

export interface VerdictSnapshot {
  verdictState: VerdictState;
  verdictTitle: string;
  verdictExplanation: string;
  houseImpeachmentSummary: string;
  trialStatus: string;
  votingStatusLabel: string;
  votingPhase: VotingPhase;
  scheduledVoteIso: string | null;
  scheduledVoteDisplayPht: string | null;
  votes: {
    guilty: number;
    notGuilty: number;
    abstain: number;
    mistrial: number;
    requiredForConviction: number;
    participatingSenators: number;
    fullSenateSize: number;
    thresholdNote: string;
    votesRecorded: boolean;
  };
  senatorVotes: SenatorVote[];
  constitutionalStages: ConstitutionalStage[];
  timeline: TimelineEntry[];
  liveReports: LiveFeedItem[];
  sources: SourceCheckStatus[];
  conflictAlert: ConflictAlert;
  lastVerifiedUpdateIso: string;
  lastCheckedAtIso: string;
  verificationHealthy: boolean;
  verificationNotice: string | null;
  pollingIntervalSeconds: number;
}
