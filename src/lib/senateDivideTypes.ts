export type PositionCategory =
  | 'scrutiny'
  | 'mixed'
  | 'defense_concerns'
  | 'procedural'
  | 'insufficient';

export type IssueKey =
  | 'financial_allegations'
  | 'confidential_funds'
  | 'prosecution_evidence'
  | 'defense_witness_treatment'
  | 'constitutional_threshold';

export type EvidenceType =
  | 'direct_quote'
  | 'paraphrase'
  | 'editorial_interpretation';

export type OfficialVoteCategory =
  | 'GUILTY'
  | 'NOT_GUILTY'
  | 'ABSTAINED'
  | 'MISTRIAL'
  | 'ABSENT'
  | 'NOT_YET_RECORDED';

export interface PositionCategoryMeta {
  id: PositionCategory;
  label: string;
  shortLabel: string;
  description: string;
  accentColor: string;
}

export interface IssueMeta {
  key: IssueKey;
  label: string;
  shortLabel: string;
  description: string;
}

export interface StatementSource {
  publisher: string;
  title: string;
  publishedDate: string;
  url: string;
  quoteOrTimestamp?: string;
}

export interface SourceDisagreement {
  summary: string;
  sources: Array<{
    publisher: string;
    position: string;
    url: string;
  }>;
}

export interface SenatorStatement {
  id: string;
  senatorId: string;
  dateIso: string;
  displayDatePht: string;
  issueKeys: IssueKey[];
  evidenceType: EvidenceType;
  text: string;
  originalFilipino?: string;
  englishTranslation?: string;
  context: string;
  source: StatementSource;
  sourceDisagreement?: SourceDisagreement;
  unverifiedNote?: string;
}

export interface IssueAssessment {
  issueKey: IssueKey;
  documented: boolean;
  summary: string;
  evidenceType: EvidenceType | 'undocumented';
  statementIds: string[];
}

export interface SenatorProfile {
  id: string;
  rollCallOrder: number;
  fullName: string;
  shortName: string;
  surname: string;
  initials: string;
  portraitUrl: string;
  portraitCredit: string;
  senateRole: string;
  background: string;
  shortDescription: string;
  primaryCategory: PositionCategory;
  secondaryCategories: PositionCategory[];
  placementRationale: string;
  documentedTrialPositions: string[];
  topicTags: string[];
  latestStatementDate: string | null;
  officialSenateBioUrl: string;
  issueAssessments: Record<IssueKey, IssueAssessment>;
}

export interface ExcludedSenatorNote {
  fullName: string;
  reason: string;
  sourcePublisher: string;
  sourceUrl: string;
}

export interface OfficialVerdictLedgerRow {
  senatorId: string;
  rollCallOrder: number;
  fullName: string;
  senateRole: string;
  officialVoteLabel: string;
  voteCategory: OfficialVoteCategory;
  recordedAtPht: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
}
