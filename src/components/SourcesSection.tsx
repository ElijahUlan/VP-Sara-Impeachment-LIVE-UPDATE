import { ArrowUpRight } from 'lucide-react';
import { formatPhilippineDateTime } from '../lib/time';
import type { SourceCheckStatus } from '../lib/types';

interface SourcesSectionProps {
  sources: SourceCheckStatus[];
}

export function SourcesSection({ sources }: SourcesSectionProps) {
  return (
    <section
      id="sources"
      aria-labelledby="sources-heading"
      className="py-8 sm:py-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#232A38]">
        <div>
          <h1
            id="sources-heading"
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white"
          >
            Monitored Official &amp; News Sources
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
            Ranked in verification priority order. A final verdict is only
            confirmed by an official institutional announcement or independent
            corroboration across at least two reliable newsrooms.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((source) => {
          const statusLabel =
            source.status === 'ok'
              ? source.itemsFound > 0
                ? `Active · ${source.itemsFound} relevant item${source.itemsFound === 1 ? '' : 's'}`
                : 'Active · No new alerts'
              : 'Temporarily unreachable';

          const statusClass =
            source.status === 'ok' ? 'text-[#22C55E]' : 'text-amber-300';

          return (
            <div
              key={source.id}
              className="p-5 rounded-lg bg-[#12161E] border border-[#232A38] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-mono tabular-nums text-slate-300">
                    Priority 0{source.priority} · {source.tierLabel}
                  </span>
                </div>

                <h3 className="mt-2 text-base font-semibold text-white">
                  {source.name}
                </h3>

                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
                  {source.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#232A38] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className={`font-medium ${statusClass}`}>
                    {statusLabel}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                    Checked{' '}
                    {formatPhilippineDateTime(source.lastCheckedAt, {
                      shortDate: true,
                    })}
                  </div>
                </div>

                <a
                  href={source.homepageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#60A5FA] hover:text-[#93C5FD] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <span>Visit source</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
