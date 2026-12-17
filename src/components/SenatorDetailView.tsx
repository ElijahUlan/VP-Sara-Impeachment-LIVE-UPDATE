import { AlertTriangle, ArrowLeft, ExternalLink } from 'lucide-react';
import {
  ISSUE_DEFINITIONS,
  POSITION_CATEGORY_MAP,
} from '../data/senatorsData';
import { getSenatorStatements } from '../lib/senateDivide';
import type {
  EvidenceType,
  OfficialVerdictLedgerRow,
  SenatorProfile,
  SenatorStatement,
} from '../lib/senateDivideTypes';
import { SenatorPortrait } from './SenatorPortrait';

interface SenatorDetailViewProps {
  senator: SenatorProfile;
  allSenators: SenatorProfile[];
  statements: SenatorStatement[];
  verdictRow: OfficialVerdictLedgerRow | undefined;
  onBack: () => void;
  onSelectSenator: (senatorId: string) => void;
}

function getEvidenceLabel(type: EvidenceType): string {
  switch (type) {
    case 'direct_quote':
      return 'Direct quotation';
    case 'paraphrase':
      return 'Paraphrase';
    case 'editorial_interpretation':
      return 'Editorial interpretation';
  }
}

export function SenatorDetailView({
  senator,
  allSenators,
  statements,
  verdictRow,
  onBack,
  onSelectSenator,
}: SenatorDetailViewProps) {
  const category = POSITION_CATEGORY_MAP[senator.primaryCategory];
  const senatorStatements = getSenatorStatements(senator.id, statements);

  const sorted = [...allSenators].sort(
    (a, b) => a.rollCallOrder - b.rollCallOrder,
  );
  const currentIdx = sorted.findIndex((s) => s.id === senator.id);
  const prevSenator = currentIdx > 0 ? sorted[currentIdx - 1] : null;
  const nextSenator =
    currentIdx >= 0 && currentIdx < sorted.length - 1
      ? sorted[currentIdx + 1]
      : null;

  return (
    <article
      className="py-6 sm:py-8 space-y-8"
      data-testid="senator-detail-view"
      data-senator-id={senator.id}
    >
      {/* Top dossier navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#222631]">
        <button
          type="button"
          onClick={onBack}
          data-testid="back-to-divide-button"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#CBD2DF] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to The Senate Divide</span>
        </button>

        <div className="flex items-center gap-4 text-xs text-[#8E96A8]">
          {prevSenator && (
            <button
              type="button"
              onClick={() => onSelectSenator(prevSenator.id)}
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Prev: {prevSenator.fullName}
            </button>
          )}
          {nextSenator && (
            <button
              type="button"
              onClick={() => onSelectSenator(nextSenator.id)}
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Next: {nextSenator.fullName}
            </button>
          )}
        </div>
      </div>

      {/* Senator Header */}
      <header className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-4 sm:gap-5">
          <SenatorPortrait senator={senator} size="lg" />
          <div>
            <p className="text-xs font-mono text-[#8E96A8] tabular-nums">
              Roll Call #{String(senator.rollCallOrder).padStart(2, '0')} of 20
              Active Senator-Judges
            </p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F5F6F8] leading-none">
              {senator.fullName}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#CBD2DF]">
              {senator.senateRole}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9AA2B4]">
              <a
                href={senator.officialSenateBioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#FACC15] underline underline-offset-4"
              >
                <span>Official Senate of the Philippines directory</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <span className="text-[#4B5366]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#7C8496]">
                Photo: {senator.portraitCredit}
              </span>
            </div>
          </div>
        </div>

        {/* Separate Official Vote Status box */}
        <div className="bg-[#111318] border border-[#222631] p-4 min-w-[230px]">
          <p className="text-xs font-medium text-[#8E96A8]">
            Official Impeachment Vote
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#F5F6F8]">
            {verdictRow?.officialVoteLabel ?? 'Not yet recorded'}
          </p>
          <p className="mt-1 text-xs text-[#7C8496]">
            {verdictRow?.sourceName
              ? `Confirmed by ${verdictRow.sourceName}`
              : 'Recorded only after official roll call'}
          </p>
        </div>
      </header>

      {/* Why this senator appears in this area */}
      <section className="bg-[#111318] border border-[#222631] p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#FACC15]">
            Editorial interpretation · Spectrum Placement Rationale
          </span>
          <span className="text-xs text-[#8E96A8]">
            Primary area: <strong className="text-[#F5F6F8]">{category.label}</strong>
          </span>
        </div>
        <p className="text-sm sm:text-base text-[#E2E6EE] leading-relaxed">
          {senator.placementRationale}
        </p>
        {senator.secondaryCategories.length > 0 && (
          <p className="text-xs text-[#9AA2B4]">
            Secondary documented areas:{' '}
            {senator.secondaryCategories
              .map((id) => POSITION_CATEGORY_MAP[id].label)
              .join('; ')}
            .
          </p>
        )}
      </section>

      {/* Background & Documented Trial Positions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-[#222631] pt-6">
        <div className="lg:col-span-5 space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F5F6F8]">
            Background &amp; Court Role
          </h2>
          <p className="text-sm text-[#CBD2DF] leading-relaxed">
            {senator.background}
          </p>
          <p className="pt-2 text-xs text-[#8E96A8]">
            Documented topics: {senator.topicTags.join(' · ')}
          </p>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#F5F6F8]">
            Documented Trial Positions
          </h2>
          <ul className="space-y-2.5 text-sm text-[#E2E6EE]">
            {senator.documentedTrialPositions.map((item, index) => (
              <li
                key={index}
                className="pl-3.5 border-l border-[#383F52] leading-relaxed"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Documented Statements & Citations */}
      <section className="border-t border-[#222631] pt-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F6F8]">
            Documented Statements &amp; Source Citations
          </h2>
          <span className="font-mono text-xs text-[#8E96A8] tabular-nums">
            {senatorStatements.length}{' '}
            {senatorStatements.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {senatorStatements.length === 0 ? (
          <div className="p-5 bg-[#111318] border border-[#222631] space-y-1.5">
            <p className="text-sm font-semibold text-[#F5F6F8]">
              Insufficient documented evidence
            </p>
            <p className="text-sm text-[#A1A8B8] leading-relaxed">
              No verified verbatim quotations or floor statements on the
              substantive articles of impeachment have been documented in
              official Senate transcripts or prioritized Philippine news
              archives for {senator.fullName}. This tracker does not infer or
              fabricate statements.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {senatorStatements.map((stmt) => (
              <div
                key={stmt.id}
                className="bg-[#111318] border border-[#222631] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold ${
                      stmt.evidenceType === 'direct_quote'
                        ? 'text-[#FACC15]'
                        : 'text-[#CBD2DF]'
                    }`}
                  >
                    {getEvidenceLabel(stmt.evidenceType)}
                  </span>
                  <span className="font-mono tabular-nums text-[#8E96A8]">
                    {stmt.displayDatePht} (PHT)
                  </span>
                </div>

                {stmt.originalFilipino && stmt.englishTranslation ? (
                  <div className="space-y-3">
                    <blockquote className="pl-4 border-l-2 border-[#FACC15] text-base text-[#F5F6F8] leading-relaxed">
                      <span className="block text-[11px] font-medium text-[#8E96A8] mb-1">
                        Original Filipino / Taglish wording
                      </span>
                      “{stmt.originalFilipino}”
                    </blockquote>
                    <div className="pl-4 border-l-2 border-[#383F52] text-sm text-[#CBD2DF] leading-relaxed">
                      <span className="block text-[11px] font-medium text-[#8E96A8] mb-1">
                        English translation
                      </span>
                      “{stmt.englishTranslation}”
                    </div>
                  </div>
                ) : stmt.evidenceType === 'direct_quote' ? (
                  <blockquote className="pl-4 border-l-2 border-[#FACC15] text-base text-[#F5F6F8] leading-relaxed">
                    “{stmt.text}”
                  </blockquote>
                ) : (
                  <p className="text-sm sm:text-base text-[#E2E6EE] leading-relaxed">
                    {stmt.text}
                  </p>
                )}

                <p className="text-xs text-[#9AA2B4] leading-relaxed">
                  <strong className="text-[#CBD2DF] font-medium">
                    Context:
                  </strong>{' '}
                  {stmt.context}
                </p>

                {/* Structured source metadata */}
                <div className="pt-3 border-t border-[#1D212C] text-xs text-[#9AA2B4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#E2E6EE]">
                      {stmt.source.publisher}
                    </span>{' '}
                    · <span>{stmt.source.title}</span> ·{' '}
                    <span className="tabular-nums">
                      {stmt.source.publishedDate}
                    </span>
                    {stmt.source.quoteOrTimestamp && (
                      <span className="block text-[#7C8496] mt-0.5">
                        Reference: {stmt.source.quoteOrTimestamp}
                      </span>
                    )}
                  </div>
                  <a
                    href={stmt.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#F5F6F8] hover:text-[#FACC15] underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>

                {/* Source Disagreement callout if present */}
                {stmt.sourceDisagreement && (
                  <div className="p-3.5 bg-[#161314] border border-amber-500/35 space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-amber-200">
                      <AlertTriangle
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Documented Disagreement / Clarification</span>
                    </div>
                    <p className="text-[#CBD2DF] leading-relaxed">
                      {stmt.sourceDisagreement.summary}
                    </p>
                    <ul className="space-y-1 pt-1">
                      {stmt.sourceDisagreement.sources.map((src, idx) => (
                        <li key={idx} className="text-[#9AA2B4]">
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#E2E6EE] hover:text-[#FACC15] underline underline-offset-4"
                          >
                            {src.publisher}
                          </a>
                          : {src.position}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Position Across All 5 Trial Issues */}
      <section className="border-t border-[#222631] pt-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#F5F6F8]">
          Record Across All 5 Core Trial Issues
        </h2>
        <div className="border border-[#222631] divide-y divide-[#222631]">
          {ISSUE_DEFINITIONS.map((issue) => {
            const assessment = senator.issueAssessments[issue.key];
            return (
              <div
                key={issue.key}
                className="p-4 bg-[#0D0F14] grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4"
              >
                <div className="md:col-span-4">
                  <p className="text-sm font-semibold text-[#F5F6F8]">
                    {issue.label}
                  </p>
                </div>
                <div className="md:col-span-8">
                  {assessment.documented ? (
                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-[#FACC15]">
                        {assessment.evidenceType === 'direct_quote'
                          ? 'Direct quotation documented'
                          : 'Paraphrase documented'}
                      </span>
                      <p className="text-sm text-[#E2E6EE] leading-relaxed">
                        {assessment.summary}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-[#7C8496] italic">
                      No documented public statement on this issue.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
}
