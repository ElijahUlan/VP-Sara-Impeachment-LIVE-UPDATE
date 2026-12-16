import { ArrowUpRight } from 'lucide-react';
import { formatPhilippineDateTime } from '../lib/time';
import type { SourceCheckStatus } from '../lib/types';

interface SourcesSectionProps {
  sources: SourceCheckStatus[];
}

export function SourcesSection({ sources }: SourcesSectionProps) {
  const officialSources = sources.filter((s) => s.tier === 1);
  const newsroomSources = sources.filter((s) => s.tier > 1);

  return (
    <section
      id="sources"
      aria-labelledby="sources-heading"
      className="py-8 sm:py-10 space-y-10"
    >
      <div className="pb-5 border-b border-[#222631]">
        <h1
          id="sources-heading"
          className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white"
        >
          Monitored Official &amp; News Sources
        </h1>
        <p className="mt-1.5 text-sm text-[#A1A8B8] max-w-2xl leading-relaxed">
          Ranked in strict verification priority order. A final verdict is only
          confirmed by an official constitutional institution or independent
          corroboration across at least two reliable newsrooms.
        </p>
      </div>

      {/* Tier 1: Official Philippine Constitutional Institutions */}
      <div>
        <h2 className="text-xs font-semibold text-[#8E96A8] tracking-wide">
          Tier 1 · Official Philippine Institutions
        </h2>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#222631] border-y border-[#222631]">
          {officialSources.map((source, idx) => {
            const statusLabel =
              source.status === 'ok'
                ? source.itemsFound > 0
                  ? `Active · ${source.itemsFound} relevant item${source.itemsFound === 1 ? '' : 's'}`
                  : 'Active · No new alerts'
                : 'Temporarily unreachable';
            const statusClass =
              source.status === 'ok' ? 'text-[#22C55E]' : 'text-[#F59E0B]';

            return (
              <div
                key={source.id}
                className={`py-6 flex flex-col justify-between gap-5 ${
                  idx === 0 ? 'md:pr-8' : 'md:pl-8'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#8E96A8] tabular-nums">
                    <span className="font-mono text-[#FACC15]">
                      0{source.priority}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{source.tierLabel}</span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold text-[#F5F6F8]">
                    {source.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A1A8B8] leading-relaxed max-w-prose">
                    {source.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-3 border-t border-[#222631]/70">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className={`font-medium ${statusClass}`}>
                      {statusLabel}
                    </span>
                    <span className="text-[#383F52]" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums text-[#7C8496]">
                      Checked{' '}
                      {formatPhilippineDateTime(source.lastCheckedAt, {
                        shortDate: true,
                      })}
                    </span>
                  </div>

                  <a
                    href={source.homepageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#60A5FA] hover:text-[#93C5FD] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Official portal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier 2 & 3: State Wire & National Newsrooms — Compact Editorial Ledger */}
      <div>
        <h2 className="text-xs font-semibold text-[#8E96A8] tracking-wide">
          Tier 2 &amp; 3 · State News Agency &amp; National Newsrooms
        </h2>

        <ol className="mt-4 divide-y divide-[#222631] border-y border-[#222631]">
          {newsroomSources.map((source) => {
            const statusLabel =
              source.status === 'ok'
                ? source.itemsFound > 0
                  ? `Active · ${source.itemsFound} relevant item${source.itemsFound === 1 ? '' : 's'}`
                  : 'Active · No new alerts'
                : 'Temporarily unreachable';
            const statusClass =
              source.status === 'ok' ? 'text-[#22C55E]' : 'text-[#F59E0B]';

            return (
              <li
                key={source.id}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <div className="md:col-span-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#8E96A8]">
                      0{source.priority}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#F5F6F8]">
                        {source.name}
                      </h3>
                      <p className="text-xs text-[#7C8496]">
                        {source.tierLabel}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <p className="text-sm text-[#A1A8B8] leading-relaxed">
                    {source.description}
                  </p>
                </div>

                <div className="md:col-span-3 md:text-right flex flex-wrap md:flex-col md:items-end justify-between gap-1.5 text-xs">
                  <span className={`font-medium ${statusClass}`}>
                    {statusLabel}
                  </span>
                  <span className="tabular-nums text-[#7C8496]">
                    Checked{' '}
                    {formatPhilippineDateTime(source.lastCheckedAt, {
                      shortDate: true,
                    })}
                  </span>
                  <a
                    href={source.homepageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#60A5FA] hover:text-[#93C5FD] hover:underline underline-offset-4 whitespace-nowrap shrink-0 mt-0.5"
                  >
                    <span>Visit source</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
