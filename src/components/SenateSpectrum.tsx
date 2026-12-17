import { useState } from 'react';
import { POSITION_CATEGORIES } from '../data/senatorsData';
import { groupSenatorsByCategory } from '../lib/senateDivide';
import type {
  PositionCategory,
  SenatorProfile,
} from '../lib/senateDivideTypes';
import { SenatorPortrait } from './SenatorPortrait';

interface SenateSpectrumProps {
  senators: SenatorProfile[];
  onSelectSenator: (senatorId: string) => void;
}

const MAIN_SPECTRUM_IDS: PositionCategory[] = [
  'scrutiny',
  'mixed',
  'defense_concerns',
  'procedural',
];

export function SenateSpectrum({
  senators,
  onSelectSenator,
}: SenateSpectrumProps) {
  const [showSecondaryOverlap, setShowSecondaryOverlap] = useState(false);
  const grouped = groupSenatorsByCategory(senators);

  const mainCategories = POSITION_CATEGORIES.filter((c) =>
    MAIN_SPECTRUM_IDS.includes(c.id),
  );
  const insufficientCategory = POSITION_CATEGORIES.find(
    (c) => c.id === 'insufficient',
  );
  const insufficientSenators = grouped.insufficient;

  return (
    <section
      aria-labelledby="spectrum-heading"
      className="pt-1"
      data-testid="senate-spectrum"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5">
        <div>
          <p className="text-xs font-semibold text-[#8E96A8]">
            Documented Posture Spectrum · Not a Vote Prediction
          </p>
          <h2
            id="spectrum-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F6F8]"
          >
            Where Documented Trial Statements Cluster
          </h2>
          <p className="mt-1.5 text-sm text-[#A1A8B8] max-w-3xl leading-relaxed">
            Each senator-judge is grouped by the primary focus of their verified
            floor remarks or legal filings—never by political faction or assumed
            verdict vote. Select any senator to inspect why they appear here and
            read cited sources.
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 text-xs text-[#CBD2DF] cursor-pointer select-none shrink-0 border border-[#222631] bg-[#111318] px-3 py-2 rounded-sm">
          <input
            type="checkbox"
            checked={showSecondaryOverlap}
            onChange={(e) => setShowSecondaryOverlap(e.target.checked)}
            className="accent-[#FACC15] w-3.5 h-3.5 cursor-pointer"
          />
          <span>Show multi-issue secondary positions</span>
        </label>
      </div>

      {/* Horizontal 4-area conceptual spectrum */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 border border-[#222631] divide-y md:divide-y-0 md:divide-x divide-[#222631] bg-[#0D0F14]">
        {mainCategories.map((category) => {
          const primaryList = grouped[category.id];
          const secondaryList = showSecondaryOverlap
            ? senators
                .filter(
                  (s) =>
                    s.primaryCategory !== category.id &&
                    s.secondaryCategories.includes(category.id),
                )
                .sort((a, b) => a.rollCallOrder - b.rollCallOrder)
            : [];

          return (
            <div
              key={category.id}
              className="flex flex-col p-4 sm:p-5 border-t md:border-t-0"
              data-testid={`spectrum-column-${category.id}`}
            >
              <div
                className="h-[2px] w-10 mb-3"
                style={{ backgroundColor: category.accentColor }}
                aria-hidden="true"
              />
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#F5F6F8] leading-snug">
                  {category.label}
                </h3>
                <span className="font-mono text-xs tabular-nums text-[#8E96A8] shrink-0">
                  {primaryList.length}
                </span>
              </div>
              <p className="mt-2 text-xs text-[#8E96A8] leading-relaxed">
                {category.description}
              </p>

              <ul className="mt-4 space-y-2 flex-1">
                {primaryList.map((senator) => (
                  <li key={senator.id}>
                    <button
                      type="button"
                      onClick={() => onSelectSenator(senator.id)}
                      data-testid={`spectrum-senator-${senator.id}`}
                      className="w-full text-left px-3 py-2.5 bg-[#12151C] hover:bg-[#191D27] border border-[#222631] hover:border-[#3E4659] rounded-sm transition-colors cursor-pointer group"
                    >
                      <div className="flex items-start gap-2.5">
                        <SenatorPortrait senator={senator} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors truncate">
                              {senator.fullName}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-[#7C8496] shrink-0">
                              #{String(senator.rollCallOrder).padStart(2, '0')}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#9AA2B4] line-clamp-2 leading-snug">
                            {senator.shortDescription}
                          </p>
                          {senator.secondaryCategories.length > 0 && (
                            <span className="mt-1.5 block text-[11px] text-[#7C8496]">
                              Also spans:{' '}
                              {senator.secondaryCategories
                                .map(
                                  (sc) =>
                                    POSITION_CATEGORIES.find((c) => c.id === sc)
                                      ?.shortLabel ?? sc,
                                )
                                .join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}

                {secondaryList.length > 0 && (
                  <li className="pt-2 mt-2 border-t border-dashed border-[#262B38]">
                    <span className="block text-[11px] font-medium text-[#7C8496] mb-1.5">
                      Secondary documented overlap ({secondaryList.length})
                    </span>
                    <div className="space-y-1.5">
                      {secondaryList.map((senator) => (
                        <button
                          key={`sec-${senator.id}`}
                          type="button"
                          onClick={() => onSelectSenator(senator.id)}
                          className="w-full text-left px-2.5 py-1.5 bg-[#0D1016] hover:bg-[#161A24] border border-dashed border-[#2B3140] rounded-sm transition-colors cursor-pointer flex items-center justify-between gap-2"
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <SenatorPortrait senator={senator} size="xs" />
                            <span className="text-xs font-medium text-[#CBD2DF] truncate">
                              {senator.fullName}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#7C8496] shrink-0">
                            Secondary
                          </span>
                        </button>
                      ))}
                    </div>
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Dedicated strip for Insufficient Documented Evidence */}
      {insufficientCategory && (
        <div
          className="mt-3 p-4 sm:p-5 bg-[#111318] border border-[#222631] flex flex-col md:flex-row md:items-center justify-between gap-4"
          data-testid="spectrum-column-insufficient"
        >
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-2 h-2 bg-[#64748B]"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-[#E2E6EE]">
                {insufficientCategory.label}{' '}
                <span className="font-mono text-xs font-normal text-[#8E96A8] ml-1">
                  ({insufficientSenators.length})
                </span>
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#8E96A8] leading-relaxed">
              {insufficientCategory.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {insufficientSenators.map((senator) => (
              <button
                key={senator.id}
                type="button"
                onClick={() => onSelectSenator(senator.id)}
                data-testid={`spectrum-senator-${senator.id}`}
                className="px-3 py-2 bg-[#0D0F14] hover:bg-[#191D27] border border-[#272D3B] hover:border-[#475569] rounded-sm text-left transition-colors cursor-pointer inline-flex items-center gap-2.5"
              >
                <SenatorPortrait senator={senator} size="sm" />
                <div>
                  <span className="block text-sm font-semibold text-[#F5F6F8]">
                    {senator.fullName}
                  </span>
                  <span className="block text-[11px] text-[#8E96A8]">
                    No documented floor statements
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
