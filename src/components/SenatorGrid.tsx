import { Search, X } from 'lucide-react';
import {
  ISSUE_DEFINITIONS,
  POSITION_CATEGORIES,
  POSITION_CATEGORY_MAP,
} from '../data/senatorsData';
import { filterSenators, getSenatorStatements } from '../lib/senateDivide';
import type {
  IssueKey,
  PositionCategory,
  SenatorProfile,
  SenatorStatement,
} from '../lib/senateDivideTypes';
import { SenatorPortrait } from './SenatorPortrait';

interface SenatorGridProps {
  senators: SenatorProfile[];
  statements: SenatorStatement[];
  searchQuery: string;
  selectedCategory: PositionCategory | 'all';
  selectedIssue: IssueKey | 'all';
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: PositionCategory | 'all') => void;
  onIssueChange: (value: IssueKey | 'all') => void;
  onResetFilters: () => void;
  onSelectSenator: (senatorId: string) => void;
}

export function SenatorGrid({
  senators,
  statements,
  searchQuery,
  selectedCategory,
  selectedIssue,
  onSearchChange,
  onCategoryChange,
  onIssueChange,
  onResetFilters,
  onSelectSenator,
}: SenatorGridProps) {
  const filtered = filterSenators(senators, {
    query: searchQuery,
    category: selectedCategory,
    issueKey: selectedIssue,
  }).sort((a, b) => a.rollCallOrder - b.rollCallOrder);

  const hasFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedIssue !== 'all';

  return (
    <section
      aria-labelledby="profiles-heading"
      className="space-y-5"
      data-testid="senator-profiles-grid"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            id="profiles-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F6F8]"
          >
            All 20 Senator-Judge Profiles
          </h2>
          <p className="mt-1 text-sm text-[#A1A8B8]">
            Search by name, role, or topic, or filter by documented trial
            posture and subject.
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-[#8E96A8]">
          Showing {filtered.length} of {senators.length} senator-judges
        </p>
      </div>

      {/* Filter & search controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#111318] border border-[#222631] p-3.5">
        <div className="md:col-span-5 relative">
          <label htmlFor="senator-search-input" className="sr-only">
            Search senators by name, role, or topic
          </label>
          <Search
            className="w-4 h-4 text-[#7C8496] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="senator-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search senator name, role, or topic..."
            className="w-full bg-[#0A0B0E] border border-[#272D3B] focus:border-[#FACC15] rounded-sm pl-9 pr-8 py-2 text-sm text-[#F5F6F8] placeholder-[#6B7280] outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7C8496] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="md:col-span-4">
          <label htmlFor="senator-category-filter" className="sr-only">
            Filter by documented position area
          </label>
          <select
            id="senator-category-filter"
            value={selectedCategory}
            onChange={(e) =>
              onCategoryChange(e.target.value as PositionCategory | 'all')
            }
            className="w-full bg-[#0A0B0E] border border-[#272D3B] focus:border-[#FACC15] rounded-sm px-3 py-2 text-sm text-[#F5F6F8] outline-none cursor-pointer"
          >
            <option value="all">All documented posture areas</option>
            {POSITION_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="senator-issue-filter" className="sr-only">
            Filter by trial issue
          </label>
          <select
            id="senator-issue-filter"
            value={selectedIssue}
            onChange={(e) =>
              onIssueChange(e.target.value as IssueKey | 'all')
            }
            className="w-full bg-[#0A0B0E] border border-[#272D3B] focus:border-[#FACC15] rounded-sm px-3 py-2 text-sm text-[#F5F6F8] outline-none cursor-pointer"
          >
            <option value="all">All 5 trial issues</option>
            {ISSUE_DEFINITIONS.map((issue) => (
              <option key={issue.key} value={issue.key}>
                {issue.shortLabel}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="md:col-span-12 flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD2DF] hover:text-white underline underline-offset-4 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear all filters</span>
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 border border-[#222631] bg-[#111318] text-center space-y-2">
          <p className="text-sm font-semibold text-[#F5F6F8]">
            No senator-judges match your current filters.
          </p>
          <p className="text-xs text-[#8E96A8]">
            Try clearing the search query or selecting a broader issue category.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 px-3.5 py-2 text-xs font-semibold bg-[#F5F6F8] text-[#0A0B0E] rounded-sm hover:bg-white cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((senator) => {
            const category = POSITION_CATEGORY_MAP[senator.primaryCategory];
            const stmtCount = getSenatorStatements(
              senator.id,
              statements,
            ).length;

            return (
              <article
                key={senator.id}
                className="bg-[#111318] border border-[#222631] hover:border-[#3E4659] transition-colors flex flex-col"
                data-testid={`senator-card-${senator.id}`}
              >
                <button
                  type="button"
                  onClick={() => onSelectSenator(senator.id)}
                  className="p-4 sm:p-5 text-left flex-1 flex flex-col cursor-pointer group"
                >
                  <div className="flex items-start gap-3.5">
                    <SenatorPortrait senator={senator} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors truncate">
                        {senator.fullName}
                      </h3>
                      <p className="text-xs text-[#8E96A8] leading-snug mt-0.5">
                        {senator.senateRole}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 pl-2.5 border-l-2 text-xs font-medium text-[#CBD2DF]" style={{ borderColor: category.accentColor }}>
                    {category.label}
                  </div>

                  <p className="mt-3 text-sm text-[#CBD2DF] leading-relaxed flex-1">
                    {senator.shortDescription}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#1D212C] space-y-1.5 text-xs">
                    <p className="text-[#8E96A8] truncate">
                      Topics: {senator.topicTags.join(' · ')}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-[#7C8496]">
                      <span className="font-mono tabular-nums">
                        {stmtCount === 0
                          ? 'No documented statements'
                          : `${stmtCount} documented ${stmtCount === 1 ? 'record' : 'records'}`}
                      </span>
                      <span className="tabular-nums">
                        {senator.latestStatementDate
                          ? `Latest: ${senator.latestStatementDate}`
                          : 'Unrecorded'}
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
