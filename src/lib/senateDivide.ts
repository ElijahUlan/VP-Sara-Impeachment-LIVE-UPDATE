import type { SenatorVote } from './types';
import type {
  IssueKey,
  OfficialVerdictLedgerRow,
  OfficialVoteCategory,
  PositionCategory,
  SenatorProfile,
  SenatorStatement,
} from './senateDivideTypes';

export interface SenatorFilterOptions {
  query?: string;
  category?: PositionCategory | 'all';
  issueKey?: IssueKey | 'all';
}

export interface StatementFilterOptions {
  senatorId?: string | 'all';
  issueKey?: IssueKey | 'all';
}

export function filterSenators(
  senators: SenatorProfile[],
  options: SenatorFilterOptions,
): SenatorProfile[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'all';
  const issueKey = options.issueKey ?? 'all';

  return senators.filter((senator) => {
    if (
      category !== 'all' &&
      senator.primaryCategory !== category &&
      !senator.secondaryCategories.includes(category)
    ) {
      return false;
    }

    if (issueKey !== 'all') {
      const assessment = senator.issueAssessments[issueKey];
      if (!assessment || !assessment.documented) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        senator.fullName,
        senator.shortName,
        senator.senateRole,
        senator.shortDescription,
        ...senator.topicTags,
        ...senator.documentedTrialPositions,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function groupSenatorsByCategory(
  senators: SenatorProfile[],
): Record<PositionCategory, SenatorProfile[]> {
  const groups: Record<PositionCategory, SenatorProfile[]> = {
    scrutiny: [],
    mixed: [],
    defense_concerns: [],
    procedural: [],
    insufficient: [],
  };

  for (const senator of senators) {
    groups[senator.primaryCategory].push(senator);
  }

  for (const key of Object.keys(groups) as PositionCategory[]) {
    groups[key].sort((a, b) => a.rollCallOrder - b.rollCallOrder);
  }

  return groups;
}

export function getSenatorStatements(
  senatorId: string,
  statements: SenatorStatement[],
): SenatorStatement[] {
  return statements
    .filter((stmt) => stmt.senatorId === senatorId)
    .sort((a, b) => Date.parse(b.dateIso) - Date.parse(a.dateIso));
}

export function filterStatements(
  statements: SenatorStatement[],
  options: StatementFilterOptions,
): SenatorStatement[] {
  const senatorId = options.senatorId ?? 'all';
  const issueKey = options.issueKey ?? 'all';

  return statements
    .filter((stmt) => {
      if (senatorId !== 'all' && stmt.senatorId !== senatorId) {
        return false;
      }
      if (issueKey !== 'all' && !stmt.issueKeys.includes(issueKey)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Date.parse(b.dateIso) - Date.parse(a.dateIso));
}

export interface IssueComparisonPartition {
  documented: Array<{
    senator: SenatorProfile;
    summary: string;
    evidenceType: SenatorProfile['issueAssessments'][IssueKey]['evidenceType'];
    statementIds: string[];
  }>;
  undocumented: SenatorProfile[];
}

export function buildIssueComparison(
  senators: SenatorProfile[],
  issueKey: IssueKey,
): IssueComparisonPartition {
  const sorted = [...senators].sort(
    (a, b) => a.rollCallOrder - b.rollCallOrder,
  );
  const documented: IssueComparisonPartition['documented'] = [];
  const undocumented: SenatorProfile[] = [];

  for (const senator of sorted) {
    const assessment = senator.issueAssessments[issueKey];
    if (assessment && assessment.documented) {
      documented.push({
        senator,
        summary: assessment.summary,
        evidenceType: assessment.evidenceType,
        statementIds: assessment.statementIds,
      });
    } else {
      undocumented.push(senator);
    }
  }

  return { documented, undocumented };
}

function normalizeNameForMatch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapLiveVoteCategory(
  vote: SenatorVote['vote'],
): { category: OfficialVoteCategory; label: string } {
  switch (vote) {
    case 'GUILTY':
      return { category: 'GUILTY', label: 'Guilty' };
    case 'NOT_GUILTY':
      return { category: 'NOT_GUILTY', label: 'Not guilty' };
    case 'ABSTAIN':
      return { category: 'ABSTAINED', label: 'Abstained' };
    case 'MISTRIAL':
      return { category: 'MISTRIAL', label: 'Mistrial' };
  }
}

/**
 * Builds the 20-senator Official Verdict Ledger strictly from confirmed official votes.
 * Never infers or predicts votes from statements, positions, or affiliations.
 */
export function buildOfficialVerdictLedger(
  senators: SenatorProfile[],
  officialVotes: SenatorVote[],
): OfficialVerdictLedgerRow[] {
  const sorted = [...senators].sort(
    (a, b) => a.rollCallOrder - b.rollCallOrder,
  );

  return sorted.map((senator) => {
    const fullNorm = normalizeNameForMatch(senator.fullName);
    const shortNorm = normalizeNameForMatch(senator.shortName);
    const surnameNorm = normalizeNameForMatch(senator.surname);

    const matched = officialVotes.find((v) => {
      const voteName = normalizeNameForMatch(v.senatorName);
      if (voteName === fullNorm || voteName === shortNorm) return true;
      // Avoid surname-only ambiguity for Tulfo, Cayetano, and Villar siblings
      const isSharedSurname =
        surnameNorm === 'tulfo' ||
        surnameNorm === 'cayetano' ||
        surnameNorm === 'villar';
      if (isSharedSurname) {
        const firstToken = fullNorm.split(' ')[0];
        return (
          voteName.includes(surnameNorm) && voteName.includes(firstToken)
        );
      }
      return voteName.includes(surnameNorm);
    });

    if (!matched) {
      return {
        senatorId: senator.id,
        rollCallOrder: senator.rollCallOrder,
        fullName: senator.fullName,
        senateRole: senator.senateRole,
        officialVoteLabel: 'Not yet recorded',
        voteCategory: 'NOT_YET_RECORDED',
        recordedAtPht: null,
        sourceName: null,
        sourceUrl: null,
      };
    }

    const mapped = mapLiveVoteCategory(matched.vote);
    return {
      senatorId: senator.id,
      rollCallOrder: senator.rollCallOrder,
      fullName: senator.fullName,
      senateRole: senator.senateRole,
      officialVoteLabel: mapped.label,
      voteCategory: mapped.category,
      recordedAtPht: matched.recordedAtPht,
      sourceName: matched.sourceName,
      sourceUrl: matched.sourceUrl,
    };
  });
}

export function validateSenatorDataset(
  senators: SenatorProfile[],
  statements: SenatorStatement[],
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const idSet = new Set<string>();
  const rollCallSet = new Set<number>();

  if (senators.length !== 20) {
    errors.push(`Expected 20 senator profiles, found ${senators.length}.`);
  }

  for (const senator of senators) {
    if (idSet.has(senator.id)) {
      errors.push(`Duplicate senator id: ${senator.id}`);
    }
    idSet.add(senator.id);
    if (rollCallSet.has(senator.rollCallOrder)) {
      errors.push(`Duplicate rollCallOrder ${senator.rollCallOrder} for ${senator.fullName}`);
    }
    rollCallSet.add(senator.rollCallOrder);
    if (!senator.officialSenateBioUrl.startsWith('https://')) {
      errors.push(`Invalid Senate bio URL for ${senator.fullName}`);
    }
    if (!senator.portraitUrl || !senator.portraitUrl.startsWith('/senators/')) {
      errors.push(`Missing or invalid local portraitUrl for ${senator.fullName}`);
    }
    if (!senator.portraitCredit || senator.portraitCredit.trim().length < 5) {
      errors.push(`Missing portraitCredit for ${senator.fullName}`);
    }
  }

  const statementIdSet = new Set<string>();
  for (const stmt of statements) {
    if (statementIdSet.has(stmt.id)) {
      errors.push(`Duplicate statement id: ${stmt.id}`);
    }
    statementIdSet.add(stmt.id);

    if (!idSet.has(stmt.senatorId)) {
      errors.push(
        `Statement ${stmt.id} references unknown senatorId ${stmt.senatorId}`,
      );
    }

    if (!stmt.source.url.startsWith('https://')) {
      errors.push(`Statement ${stmt.id} has non-HTTPS source URL`);
    }

    if (stmt.source.url.includes('vertexaisearch.cloud.google.com')) {
      errors.push(
        `Statement ${stmt.id} uses temporary grounding redirect URL instead of publisher URL`,
      );
    }

    if (stmt.originalFilipino && !stmt.englishTranslation) {
      errors.push(
        `Statement ${stmt.id} includes Filipino wording without an English translation`,
      );
    }
  }

  return { valid: errors.length === 0, errors };
}
