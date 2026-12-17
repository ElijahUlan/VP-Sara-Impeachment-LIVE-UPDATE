import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { SENATORS, STATEMENTS } from '../data/senatorsData';
import { buildOfficialVerdictLedger } from '../lib/senateDivide';
import { formatPhilippineDateTime } from '../lib/time';
import type {
  IssueKey,
  PositionCategory,
} from '../lib/senateDivideTypes';
import type { VerdictSnapshot } from '../lib/types';
import { IssueComparison } from './IssueComparison';
import { OfficialVerdictLedger } from './OfficialVerdictLedger';
import { SenateSpectrum } from './SenateSpectrum';
import { SenatorDetailView } from './SenatorDetailView';
import { SenatorGrid } from './SenatorGrid';
import { StatementTimeline } from './StatementTimeline';

type DivideSectionTab = 'overview' | 'issues' | 'timeline' | 'verdict';

interface SenateDividePageProps {
  snapshot: VerdictSnapshot;
  selectedSenatorId: string | null;
  onSelectSenator: (senatorId: string | null) => void;
}

const SECTION_TABS: Array<{ id: DivideSectionTab; label: string }> = [
  { id: 'overview', label: 'Spectrum & 20 Profiles' },
  { id: 'issues', label: 'Issue Comparison (5)' },
  { id: 'timeline', label: 'Statement Timeline' },
  { id: 'verdict', label: 'Official Verdict Tracker' },
];

export function SenateDividePage({
  snapshot,
  selectedSenatorId,
  onSelectSenator,
}: SenateDividePageProps) {
  const [activeTab, setActiveTab] = useState<DivideSectionTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    PositionCategory | 'all'
  >('all');
  const [selectedIssue, setSelectedIssue] = useState<IssueKey | 'all'>('all');

  const officialVerdictRows = useMemo(
    () => buildOfficialVerdictLedger(SENATORS, snapshot.senatorVotes),
    [snapshot.senatorVotes],
  );

  const activeSenator = selectedSenatorId
    ? SENATORS.find((s) => s.id === selectedSenatorId) ?? null
    : null;

  if (activeSenator) {
    const verdictRow = officialVerdictRows.find(
      (r) => r.senatorId === activeSenator.id,
    );
    return (
      <SenatorDetailView
        senator={activeSenator}
        allSenators={SENATORS}
        statements={STATEMENTS}
        verdictRow={verdictRow}
        onBack={() => onSelectSenator(null)}
        onSelectSenator={(id) => onSelectSenator(id)}
      />
    );
  }

  return (
    <div
      className="py-6 sm:py-10 space-y-7 sm:space-y-8"
      data-testid="senate-divide-page"
    >
      {/* A. Editorial Overview */}
      <header className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-semibold text-[#FACC15]">
              Investigative Record · Philippine Senate Impeachment Court
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.9] text-[#F5F6F8]">
              THE SENATE DIVIDE
            </h1>
            <p className="text-lg sm:text-xl font-medium text-[#CBD2DF]">
              20 Senator-Judges. One Impeachment Trial.
            </p>
            <p className="pt-1 text-sm sm:text-base text-[#A1A8B8] leading-relaxed">
              An evidence-based record of what each active senator-judge
              personally stated, questioned, or filed during the 2026
              impeachment trial of Vice President Sara Duterte. Direct
              quotations, Filipino translations, paraphrases, and editorial
              summaries are explicitly labeled; verdict votes are never
              predicted.
            </p>
          </div>

          {/* Live Trial Status Fact Strip */}
          <div className="bg-[#111318] border border-[#222631] p-4 sm:p-5 lg:w-[360px] shrink-0 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#1D212C]">
              <span className="text-[#8E96A8] whitespace-nowrap shrink-0">
                Active Judges
              </span>
              <span className="font-mono font-semibold text-[#F5F6F8] tabular-nums text-right whitespace-nowrap">
                20 of 24 (4 excluded)
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#1D212C]">
              <span className="text-[#8E96A8] whitespace-nowrap shrink-0">
                Trial Status
              </span>
              <span className="font-semibold text-[#FACC15] text-right whitespace-nowrap">
                {snapshot.verdictTitle}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#1D212C]">
              <span className="text-[#8E96A8] whitespace-nowrap shrink-0">
                Threshold
              </span>
              <span className="font-mono text-[#F5F6F8] tabular-nums text-right whitespace-nowrap">
                {snapshot.votes.requiredForConviction} of 20 votes
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-[#8E96A8]">
              <span className="whitespace-nowrap shrink-0">Last Checked</span>
              <span className="font-mono tabular-nums text-[#CBD2DF] text-right whitespace-nowrap">
                {formatPhilippineDateTime(snapshot.lastCheckedAtIso, {
                  shortDate: true,
                })}
              </span>
            </div>
            <a
              href="https://web.senate.gov.ph/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#CBD2DF] hover:text-[#FACC15] underline underline-offset-4 pt-1"
            >
              <span>Source: Senate of the Philippines</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Editorial Sub-Navigation placed directly under Overview for instant above-the-fold switching */}
      <div
        role="tablist"
        aria-label="Senate Divide investigative views"
        className="flex flex-wrap gap-x-7 gap-y-2 border-b border-[#222631]"
      >
        {SECTION_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`divide-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm sm:text-base font-semibold border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#FACC15] text-white'
                  : 'border-transparent text-[#8E96A8] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* B + C. Interactive Spectrum & All 20 Profiles */}
      {activeTab === 'overview' && (
        <div className="space-y-10">
          <SenateSpectrum
            senators={SENATORS}
            onSelectSenator={(id) => onSelectSenator(id)}
          />

          <div className="border-t border-[#222631] pt-8">
            <SenatorGrid
              senators={SENATORS}
              statements={STATEMENTS}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              selectedIssue={selectedIssue}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onIssueChange={setSelectedIssue}
              onResetFilters={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedIssue('all');
              }}
              onSelectSenator={(id) => onSelectSenator(id)}
            />
          </div>
        </div>
      )}

      {/* D. Issue Comparison */}
      {activeTab === 'issues' && (
        <IssueComparison
          senators={SENATORS}
          statements={STATEMENTS}
          onSelectSenator={(id) => onSelectSenator(id)}
        />
      )}

      {/* E. Statement Timeline */}
      {activeTab === 'timeline' && (
        <StatementTimeline
          senators={SENATORS}
          statements={STATEMENTS}
          onSelectSenator={(id) => onSelectSenator(id)}
        />
      )}

      {/* F. Official Verdict Tracker */}
      {activeTab === 'verdict' && (
        <OfficialVerdictLedger
          rows={officialVerdictRows}
          requiredForConviction={snapshot.votes.requiredForConviction}
          votingStatusLabel={snapshot.votingStatusLabel}
          onSelectSenator={(id) => onSelectSenator(id)}
        />
      )}

      {/* G. Methodology & Evidence Classification Legend */}
      <section
        aria-labelledby="evidence-methodology-heading"
        className="border-t border-[#222631] pt-6"
      >
        <h2
          id="evidence-methodology-heading"
          className="text-xs font-semibold text-[#8E96A8]"
        >
          Source &amp; Fact-Checking Methodology
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-[#9AA2B4]">
          <div className="p-3.5 bg-[#111318] border border-[#222631]">
            <p className="font-semibold text-[#FACC15]">Direct quotation</p>
            <p className="mt-1 leading-relaxed">
              Verbatim wording verified from official Senate proceedings or
              prioritized Philippine newsrooms.
            </p>
          </div>
          <div className="p-3.5 bg-[#111318] border border-[#222631]">
            <p className="font-semibold text-[#F5F6F8]">English translation</p>
            <p className="mt-1 leading-relaxed">
              Displayed separately beneath original Filipino or Taglish
              quotations without altering the senator’s original words.
            </p>
          </div>
          <div className="p-3.5 bg-[#111318] border border-[#222631]">
            <p className="font-semibold text-[#CBD2DF]">Paraphrase</p>
            <p className="mt-1 leading-relaxed">
              Neutral factual summary of a verified hearing intervention, motion,
              or court filing when verbatim text is not cited.
            </p>
          </div>
          <div className="p-3.5 bg-[#111318] border border-[#222631]">
            <p className="font-semibold text-[#CBD2DF]">
              Editorial interpretation
            </p>
            <p className="mt-1 leading-relaxed">
              Clearly labeled explanation of how documented statements are
              grouped. Never predicts a senator-judge’s verdict vote.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
