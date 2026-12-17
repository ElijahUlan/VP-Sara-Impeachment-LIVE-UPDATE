import { useState } from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { ISSUE_DEFINITIONS } from '../data/senatorsData';
import { filterStatements } from '../lib/senateDivide';
import type {
  EvidenceType,
  IssueKey,
  SenatorProfile,
  SenatorStatement,
} from '../lib/senateDivideTypes';
import { SenatorPortrait } from './SenatorPortrait';

interface StatementTimelineProps {
  senators: SenatorProfile[];
  statements: SenatorStatement[];
  onSelectSenator: (senatorId: string) => void;
}

function formatEvidenceBadge(type: EvidenceType): string {
  switch (type) {
    case 'direct_quote':
      return 'Direct quotation';
    case 'paraphrase':
      return 'Paraphrase';
    case 'editorial_interpretation':
      return 'Editorial interpretation';
  }
}

export function StatementTimeline({
  senators,
  statements,
  onSelectSenator,
}: StatementTimelineProps) {
  const [selectedSenatorId, setSelectedSenatorId] = useState<string>('all');
  const [selectedIssue, setSelectedIssue] = useState<IssueKey | 'all'>('all');

  const senatorMap = new Map(senators.map((s) => [s.id, s]));
  const sortedSenators = [...senators].sort(
    (a, b) => a.rollCallOrder - b.rollCallOrder,
  );

  const filtered = filterStatements(statements, {
    senatorId: selectedSenatorId,
    issueKey: selectedIssue,
  });

  return (
    <section
      aria-labelledby="statement-timeline-heading"
      className="space-y-5"
      data-testid="statement-timeline-section"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            id="statement-timeline-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F6F8]"
          >
            Trial Statement &amp; Event Timeline
          </h2>
          <p className="mt-1 text-sm text-[#A1A8B8]">
            Chronological log of documented senator-judge statements, motions,
            and legal filings—filterable by senator and issue.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-[#8E96A8]">
          {filtered.length} of {statements.length} documented entries
        </p>
      </div>

      {/* Filters by Senator and Issue */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#111318] border border-[#222631] p-3.5">
        <div>
          <label
            htmlFor="timeline-senator-select"
            className="block text-xs font-medium text-[#8E96A8] mb-1.5"
          >
            Filter by Senator-Judge
          </label>
          <select
            id="timeline-senator-select"
            value={selectedSenatorId}
            onChange={(e) => setSelectedSenatorId(e.target.value)}
            className="w-full bg-[#0A0B0E] border border-[#272D3B] focus:border-[#FACC15] rounded-sm px-3 py-2 text-sm text-[#F5F6F8] outline-none cursor-pointer"
          >
            <option value="all">All 20 senator-judges</option>
            {sortedSenators.map((senator) => (
              <option key={senator.id} value={senator.id}>
                {senator.fullName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="timeline-issue-select"
            className="block text-xs font-medium text-[#8E96A8] mb-1.5"
          >
            Filter by Trial Issue
          </label>
          <select
            id="timeline-issue-select"
            value={selectedIssue}
            onChange={(e) =>
              setSelectedIssue(e.target.value as IssueKey | 'all')
            }
            className="w-full bg-[#0A0B0E] border border-[#272D3B] focus:border-[#FACC15] rounded-sm px-3 py-2 text-sm text-[#F5F6F8] outline-none cursor-pointer"
          >
            <option value="all">All 5 trial issues</option>
            {ISSUE_DEFINITIONS.map((issue) => (
              <option key={issue.key} value={issue.key}>
                {issue.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 bg-[#111318] border border-[#222631] text-sm text-[#A1A8B8]">
          No documented statements match this senator and issue combination.
          Senators without verified public remarks on an issue are not inferred.
        </div>
      ) : (
        <ol className="border-l border-[#272D3B] ml-2 space-y-6">
          {filtered.map((stmt) => {
            const senator = senatorMap.get(stmt.senatorId);
            const issueLabels = stmt.issueKeys.map(
              (k) =>
                ISSUE_DEFINITIONS.find((i) => i.key === k)?.shortLabel ?? k,
            );

            return (
              <li
                key={stmt.id}
                className="relative pl-6"
                data-testid={`timeline-statement-${stmt.id}`}
              >
                <span
                  className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border border-[#0A0B0E] ${
                    stmt.evidenceType === 'direct_quote'
                      ? 'bg-[#FACC15]'
                      : 'bg-[#64748B]'
                  }`}
                  aria-hidden="true"
                />

                <div className="bg-[#111318] border border-[#222631] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {senator && (
                        <button
                          type="button"
                          onClick={() => onSelectSenator(senator.id)}
                          className="inline-flex items-center gap-2.5 text-sm sm:text-base font-bold text-[#F5F6F8] hover:text-[#FACC15] transition-colors cursor-pointer"
                        >
                          <SenatorPortrait senator={senator} size="xs" />
                          <span>{senator.fullName}</span>
                        </button>
                      )}
                      <span className="font-mono text-xs tabular-nums text-[#8E96A8]">
                        {stmt.displayDatePht}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        stmt.evidenceType === 'direct_quote'
                          ? 'text-[#FACC15]'
                          : 'text-[#9AA2B4]'
                      }`}
                    >
                      {formatEvidenceBadge(stmt.evidenceType)}
                    </span>
                  </div>

                  {stmt.originalFilipino && stmt.englishTranslation ? (
                    <div className="space-y-2.5">
                      <blockquote className="pl-3.5 border-l-2 border-[#FACC15] text-sm sm:text-base text-[#F5F6F8] leading-relaxed">
                        <span className="block text-[11px] text-[#8E96A8] mb-0.5">
                          Original Filipino / Taglish wording
                        </span>
                        “{stmt.originalFilipino}”
                      </blockquote>
                      <div className="pl-3.5 border-l-2 border-[#383F52] text-sm text-[#CBD2DF] leading-relaxed">
                        <span className="block text-[11px] text-[#8E96A8] mb-0.5">
                          English translation
                        </span>
                        “{stmt.englishTranslation}”
                      </div>
                    </div>
                  ) : stmt.evidenceType === 'direct_quote' ? (
                    <blockquote className="pl-3.5 border-l-2 border-[#FACC15] text-sm sm:text-base text-[#F5F6F8] leading-relaxed">
                      “{stmt.text}”
                    </blockquote>
                  ) : (
                    <p className="text-sm text-[#E2E6EE] leading-relaxed">
                      {stmt.text}
                    </p>
                  )}

                  <p className="text-xs text-[#9AA2B4] leading-relaxed">
                    <strong className="text-[#CBD2DF] font-medium">
                      Context:
                    </strong>{' '}
                    {stmt.context}
                  </p>

                  <div className="pt-2.5 border-t border-[#1D212C] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8E96A8]">
                    <span>Issues: {issueLabels.join(' · ')}</span>
                    <a
                      href={stmt.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#CBD2DF] hover:text-[#FACC15] underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      <span>
                        {stmt.source.publisher} ({stmt.source.publishedDate})
                      </span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>

                  {stmt.sourceDisagreement && (
                    <div className="p-3 bg-[#161314] border border-amber-500/30 text-xs space-y-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                        <AlertTriangle
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Source Disagreement / Fact-Check Note</span>
                      </div>
                      <p className="text-[#CBD2DF] leading-relaxed">
                        {stmt.sourceDisagreement.summary}
                      </p>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
