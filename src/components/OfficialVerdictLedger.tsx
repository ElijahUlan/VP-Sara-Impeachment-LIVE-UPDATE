import { ExternalLink, ShieldCheck } from 'lucide-react';
import { EXCLUDED_SENATORS, SENATORS } from '../data/senatorsData';
import type {
  OfficialVerdictLedgerRow,
  OfficialVoteCategory,
} from '../lib/senateDivideTypes';
import { SenatorPortrait } from './SenatorPortrait';

interface OfficialVerdictLedgerProps {
  rows: OfficialVerdictLedgerRow[];
  requiredForConviction: number;
  votingStatusLabel: string;
  onSelectSenator: (senatorId: string) => void;
}

function getCategoryStyle(category: OfficialVoteCategory): string {
  switch (category) {
    case 'GUILTY':
      return 'text-[#EF4444] font-semibold';
    case 'NOT_GUILTY':
      return 'text-[#22C55E] font-semibold';
    case 'ABSTAINED':
      return 'text-[#FACC15] font-semibold';
    case 'MISTRIAL':
      return 'text-[#F59E0B] font-semibold';
    case 'ABSENT':
      return 'text-[#94A3B8] font-medium';
    case 'NOT_YET_RECORDED':
    default:
      return 'text-[#8E96A8]';
  }
}

export function OfficialVerdictLedger({
  rows,
  requiredForConviction,
  votingStatusLabel,
  onSelectSenator,
}: OfficialVerdictLedgerProps) {
  const counts = {
    guilty: rows.filter((r) => r.voteCategory === 'GUILTY').length,
    notGuilty: rows.filter((r) => r.voteCategory === 'NOT_GUILTY').length,
    mistrial: rows.filter((r) => r.voteCategory === 'MISTRIAL').length,
    abstained: rows.filter((r) => r.voteCategory === 'ABSTAINED').length,
    absent: rows.filter((r) => r.voteCategory === 'ABSENT').length,
    pending: rows.filter((r) => r.voteCategory === 'NOT_YET_RECORDED').length,
  };

  return (
    <section
      aria-labelledby="official-verdict-ledger-heading"
      className="space-y-6"
      data-testid="official-verdict-ledger"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#8E96A8]">
            Separate Roll-Call Record · Official Confirmed Votes Only
          </p>
          <h2
            id="official-verdict-ledger-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F6F8]"
          >
            Official Impeachment Verdict Tracker
          </h2>
          <p className="mt-1 text-sm text-[#A1A8B8] max-w-3xl leading-relaxed">
            This table is strictly separate from the documented statement
            spectrum. No vote is ever populated from predictions, prior
            questioning, or political affiliations.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#CBD2DF] md:text-right shrink-0 md:whitespace-nowrap">
          Status: {votingStatusLabel}
        </span>
      </div>

      {/* Explicit anti-prediction notice */}
      <div className="p-4 bg-[#111318] border border-[#222631] flex items-start gap-3 text-xs sm:text-sm text-[#CBD2DF]">
        <ShieldCheck
          className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="text-[#F5F6F8]">Verification Rule:</strong> Each
          senator-judge remains listed as{' '}
          <span className="font-mono text-[#F5F6F8]">Not yet recorded</span>{' '}
          until their official alphabetical roll-call vote is confirmed by the
          Senate Impeachment Court or corroborated prioritized newsrooms.{' '}
          <span className="font-mono tabular-nums text-[#FACC15]">
            {requiredForConviction} of {rows.length}
          </span>{' '}
          Guilty votes are required for conviction under the September 23 Senate
          ruling.
        </p>
      </div>

      {/* Numeric summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-6 border border-[#222631] divide-y sm:divide-y-0 sm:divide-x divide-[#222631] bg-[#0D0F14]">
        <div className="p-3.5">
          <span className="block text-xs text-[#8E96A8]">Guilty</span>
          <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#EF4444]">
            {counts.guilty}
          </span>
        </div>
        <div className="p-3.5">
          <span className="block text-xs text-[#8E96A8]">Not guilty</span>
          <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#22C55E]">
            {counts.notGuilty}
          </span>
        </div>
        <div className="p-3.5">
          <span className="block text-xs text-[#8E96A8]">Mistrial</span>
          <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#F59E0B]">
            {counts.mistrial}
          </span>
        </div>
        <div className="p-3.5">
          <span className="block text-xs text-[#8E96A8]">Abstained</span>
          <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#FACC15]">
            {counts.abstained}
          </span>
        </div>
        <div className="p-3.5">
          <span className="block text-xs text-[#8E96A8]">Absent</span>
          <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#94A3B8]">
            {counts.absent}
          </span>
        </div>
        <div className="p-3.5">
          <span className="block text-xs text-[#8E96A8]">Not yet recorded</span>
          <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#F5F6F8]">
            {counts.pending}
          </span>
        </div>
      </div>

      {/* 20-senator roll-call table */}
      <div className="overflow-x-auto border border-[#222631]">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#111318] border-b border-[#222631] text-xs font-semibold text-[#8E96A8]">
              <th scope="col" className="py-3 px-4 font-mono w-14">
                #
              </th>
              <th scope="col" className="py-3 px-4">
                Senator-Judge
              </th>
              <th scope="col" className="py-3 px-4 hidden md:table-cell">
                Senate Role
              </th>
              <th scope="col" className="py-3 px-4">
                Official Vote
              </th>
              <th scope="col" className="py-3 px-4">
                Confirming Source
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1D212C] bg-[#0D0F14]">
            {rows.map((row) => {
              const senator = SENATORS.find((s) => s.id === row.senatorId);
              return (
                <tr
                  key={row.senatorId}
                  className="hover:bg-[#12151D] transition-colors"
                  data-testid={`verdict-row-${row.senatorId}`}
                >
                  <td className="py-3 px-4 font-mono text-xs text-[#7C8496] tabular-nums">
                    {String(row.rollCallOrder).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onSelectSenator(row.senatorId)}
                      className="inline-flex items-center gap-2.5 text-left group cursor-pointer"
                    >
                      {senator && <SenatorPortrait senator={senator} size="xs" />}
                      <div>
                        <span className="block font-semibold text-[#F5F6F8] group-hover:text-[#FACC15] transition-colors">
                          {row.fullName}
                        </span>
                        <span className="block md:hidden text-xs text-[#7C8496] mt-0.5">
                          {row.senateRole}
                        </span>
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#9AA2B4] hidden md:table-cell">
                    {row.senateRole}
                  </td>
                  <td
                    className={`py-3 px-4 text-xs sm:text-sm ${getCategoryStyle(row.voteCategory)}`}
                  >
                    {row.officialVoteLabel}
                    {row.recordedAtPht && (
                      <span className="block font-mono text-[11px] font-normal text-[#7C8496]">
                        {row.recordedAtPht}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#8E96A8]">
                    {row.sourceName && row.sourceUrl ? (
                      <a
                        href={row.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#CBD2DF] hover:text-[#FACC15] underline underline-offset-4"
                      >
                        <span>{row.sourceName}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span>Awaiting official roll call</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Context note on 4 excluded/absent senators */}
      <div className="pt-2 space-y-3">
        <h3 className="text-xs font-semibold text-[#8E96A8]">
          4 Non-Participating / Excluded Seats (Out of 24 Constitutional Senate
          Seats)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EXCLUDED_SENATORS.map((item) => (
            <div
              key={item.fullName}
              className="p-3.5 bg-[#111318] border border-[#222631] text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#E2E6EE]">
                  {item.fullName}
                </span>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#8E96A8] hover:text-[#FACC15] underline underline-offset-4"
                >
                  {item.sourcePublisher}
                </a>
              </div>
              <p className="text-[#9AA2B4] leading-relaxed">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
