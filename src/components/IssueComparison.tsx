import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ISSUE_DEFINITIONS } from '../data/senatorsData';
import { buildIssueComparison } from '../lib/senateDivide';
import type {
  IssueKey,
  SenatorProfile,
  SenatorStatement,
} from '../lib/senateDivideTypes';
import { SenatorPortrait } from './SenatorPortrait';

interface IssueComparisonProps {
  senators: SenatorProfile[];
  statements: SenatorStatement[];
  onSelectSenator: (senatorId: string) => void;
}

export function IssueComparison({
  senators,
  statements,
  onSelectSenator,
}: IssueComparisonProps) {
  const [activeIssue, setActiveIssue] = useState<IssueKey>(
    'constitutional_threshold',
  );

  const currentIssueMeta =
    ISSUE_DEFINITIONS.find((i) => i.key === activeIssue) ??
    ISSUE_DEFINITIONS[0];

  const comparison = buildIssueComparison(senators, activeIssue);
  const statementMap = new Map(statements.map((s) => [s.id, s]));

  return (
    <section
      aria-labelledby="issue-comparison-heading"
      className="space-y-6"
      data-testid="issue-comparison-section"
    >
      <div>
        <h2
          id="issue-comparison-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F6F8]"
        >
          Issue-by-Issue Comparison
        </h2>
        <p className="mt-1 text-sm text-[#A1A8B8] max-w-3xl leading-relaxed">
          Compare what each senator-judge actually said or filed on five core
          impeachment subjects. Senators without a documented public remark on
          an issue are listed separately rather than inferred.
        </p>
      </div>

      {/* 5-subject underlined tabs */}
      <div
        role="tablist"
        aria-label="Impeachment trial issues"
        className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[#222631]"
      >
        {ISSUE_DEFINITIONS.map((issue) => {
          const isActive = issue.key === activeIssue;
          return (
            <button
              key={issue.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`issue-tab-${issue.key}`}
              onClick={() => setActiveIssue(issue.key)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors text-left cursor-pointer ${
                isActive
                  ? 'border-[#FACC15] text-white'
                  : 'border-transparent text-[#8E96A8] hover:text-white'
              }`}
            >
              {issue.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Active issue description + counts */}
      <div className="bg-[#111318] border border-[#222631] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#F5F6F8]">
            {currentIssueMeta.label}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#A1A8B8] leading-relaxed">
            {currentIssueMeta.description}
          </p>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#CBD2DF] shrink-0 sm:text-right">
          <span className="block text-[#FACC15]">
            {comparison.documented.length} documented
          </span>
          <span className="block text-[#7C8496]">
            {comparison.undocumented.length} no public statement
          </span>
        </div>
      </div>

      {/* Documented positions ledger */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-[#8E96A8]">
          Senators With Documented Public Statements or Filings (
          {comparison.documented.length})
        </h4>

        <div className="border border-[#222631] divide-y divide-[#222631]">
          {comparison.documented.map((entry) => {
            const firstStmt =
              entry.statementIds.length > 0
                ? statementMap.get(entry.statementIds[0])
                : undefined;

            return (
              <div
                key={entry.senator.id}
                className="p-4 sm:p-5 bg-[#0D0F14] grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-start"
              >
                <div className="md:col-span-4">
                  <button
                    type="button"
                    onClick={() => onSelectSenator(entry.senator.id)}
                    className="text-left group cursor-pointer inline-flex items-center gap-3"
                  >
                    <SenatorPortrait senator={entry.senator} size="sm" />
                    <div>
                      <span className="block text-sm font-bold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors">
                        {entry.senator.fullName}
                      </span>
                      <span className="block text-xs text-[#8E96A8] mt-0.5">
                        {entry.senator.senateRole}
                      </span>
                    </div>
                  </button>
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <span
                    className={`block text-[11px] font-semibold ${
                      entry.evidenceType === 'direct_quote'
                        ? 'text-[#FACC15]'
                        : 'text-[#9AA2B4]'
                    }`}
                  >
                    {entry.evidenceType === 'direct_quote'
                      ? 'Direct quotation in record'
                      : 'Paraphrase from verified coverage'}
                  </span>
                  <p className="text-sm text-[#E2E6EE] leading-relaxed">
                    {entry.summary}
                  </p>
                </div>

                <div className="md:col-span-2 md:text-right text-xs">
                  {firstStmt && (
                    <a
                      href={firstStmt.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#CBD2DF] hover:text-[#FACC15] underline underline-offset-4"
                    >
                      <span>{firstStmt.source.publisher}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectSenator(entry.senator.id)}
                    className="mt-1.5 block md:ml-auto text-[#8E96A8] hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Full dossier
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explicitly undocumented senators */}
      <div className="space-y-2.5 pt-2">
        <h4 className="text-xs font-semibold text-[#8E96A8]">
          No Documented Public Statement on This Issue (
          {comparison.undocumented.length})
        </h4>
        <div className="p-4 bg-[#111318] border border-[#222631]">
          <p className="text-xs text-[#8E96A8] mb-3">
            No verified public floor statement or legal filing on{' '}
            <span className="text-[#CBD2DF]">
              {currentIssueMeta.label.toLowerCase()}
            </span>{' '}
            appears in official records for these senator-judges.
          </p>
          <div className="flex flex-wrap gap-2">
            {comparison.undocumented.map((senator) => (
              <button
                key={senator.id}
                type="button"
                onClick={() => onSelectSenator(senator.id)}
                className="pr-3 pl-1.5 py-1 text-xs text-[#CBD2DF] hover:text-white bg-[#0A0B0E] border border-[#222631] hover:border-[#3E4659] rounded-sm cursor-pointer transition-colors inline-flex items-center gap-2"
              >
                <SenatorPortrait senator={senator} size="xs" />
                <span>{senator.fullName}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
