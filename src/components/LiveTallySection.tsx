import { formatPhilippineDateTime } from '../lib/time';
import type { VerdictSnapshot } from '../lib/types';

interface LiveTallySectionProps {
  snapshot: VerdictSnapshot;
}

export function LiveTallySection({ snapshot }: LiveTallySectionProps) {
  const { votes } = snapshot;
  const totalSeatsForBar = Math.max(votes.participatingSenators, 20);
  const guiltyPercent = Math.min(
    100,
    Math.round((votes.guilty / totalSeatsForBar) * 100),
  );
  const notGuiltyPercent = Math.min(
    100 - guiltyPercent,
    Math.round((votes.notGuilty / totalSeatsForBar) * 100),
  );
  const thresholdPercent = Math.min(
    100,
    Math.round((votes.requiredForConviction / totalSeatsForBar) * 100),
  );

  return (
    <section
      id="tally"
      aria-labelledby="tally-heading"
      className="py-8 sm:py-10 space-y-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#232A38]">
        <div>
          <h1
            id="tally-heading"
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white"
          >
            Senate Impeachment Vote Tally
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Official roll-call figures, trial standing, and Philippine
            constitutional voting rules.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-400">
          Active Baseline: {votes.participatingSenators} of{' '}
          {votes.fullSenateSize} Senator-Judges
        </span>
      </div>

      {/* 4-Column Full-Width KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#232A38] rounded-lg bg-[#12161E] divide-y sm:divide-y-0 sm:divide-x divide-[#232A38]">
        <div className="p-6">
          <p className="text-xs font-medium text-slate-400">
            Senators Voted Guilty
          </p>
          <p
            className="mt-2 font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-[#EF4444]"
            data-testid="guilty-count"
          >
            {votes.guilty}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {votes.votesRecorded
              ? `${Math.max(0, votes.requiredForConviction - votes.guilty)} more needed for conviction`
              : 'Voting has not yet started'}
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-400">
            Senators Voted Not Guilty
          </p>
          <p
            className="mt-2 font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-[#22C55E]"
            data-testid="not-guilty-count"
          >
            {votes.notGuilty}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {votes.abstain > 0
              ? `${votes.abstain} abstention${votes.abstain === 1 ? '' : 's'} recorded`
              : '0 abstentions recorded'}
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-400">
            Votes Required for Conviction
          </p>
          <p
            className="mt-2 font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-[#FACC15]"
            data-testid="required-count"
          >
            {votes.requiredForConviction}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            2/3 of {votes.participatingSenators} active senator-judges
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-400">
            Last Verified Update
          </p>
          <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-slate-100 leading-snug">
            {formatPhilippineDateTime(snapshot.lastVerifiedUpdateIso, {
              shortDate: true,
            })}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {snapshot.votingStatusLabel}
          </p>
        </div>
      </div>

      {/* Conviction Threshold Bar */}
      <div className="p-6 rounded-lg bg-[#12161E] border border-[#232A38]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <span className="font-medium">
            Guilty vs. Not Guilty Distribution ({totalSeatsForBar} Active
            Senator-Judges)
          </span>
          <span className="font-mono tabular-nums text-[#FACC15]">
            Conviction Threshold: {votes.requiredForConviction} Votes
          </span>
        </div>

        <div
          className="relative mt-4 h-5 w-full rounded bg-[#0B0D11] border border-[#232A38] overflow-hidden flex"
          role="img"
          aria-label={`Senate vote bar: ${votes.guilty} guilty, ${votes.notGuilty} not guilty, ${votes.requiredForConviction} required to convict out of ${totalSeatsForBar} participating senators.`}
        >
          {guiltyPercent > 0 && (
            <div
              className="h-full bg-[#DC2626] transition-all duration-200"
              style={{ width: `${guiltyPercent}%` }}
            />
          )}
          {notGuiltyPercent > 0 && (
            <div
              className="h-full bg-[#16A34A] ml-auto transition-all duration-200"
              style={{ width: `${notGuiltyPercent}%` }}
            />
          )}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-[#FACC15]"
            style={{ left: `${thresholdPercent}%` }}
            aria-hidden="true"
          />
        </div>

        <p className="mt-4 text-xs sm:text-sm text-slate-400 leading-relaxed">
          {votes.thresholdNote}
        </p>
      </div>

      {/* Constitutional 3-Stage Process Strip */}
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Constitutional Impeachment Stages
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 border border-[#232A38] rounded-lg bg-[#12161E] divide-y md:divide-y-0 md:divide-x divide-[#232A38]">
          {snapshot.constitutionalStages.map((stage) => {
            const stateTextClass =
              stage.state === 'completed'
                ? 'text-[#22C55E]'
                : stage.state === 'active'
                  ? 'text-[#FACC15]'
                  : 'text-slate-400';

            return (
              <div key={stage.id} className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-100">
                    {stage.stepNumber}. {stage.label}
                  </span>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${stateTextClass}`}
                  >
                    {stage.statusLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {stage.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Individual Senator Votes Panel */}
      <div className="p-6 rounded-lg bg-[#12161E] border border-[#232A38]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-white">
            Individual Senator-Judge Votes
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            {snapshot.senatorVotes.length} officially recorded
          </span>
        </div>

        {snapshot.senatorVotes.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            No individual roll-call votes have been officially cast or confirmed
            yet. Each senator-judge’s vote will be listed here with its source
            link as soon as official Senate voting takes place.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#232A38] text-xs text-slate-400">
                  <th className="py-2 pr-4 font-medium">Senator-Judge</th>
                  <th className="py-2 pr-4 font-medium">Vote</th>
                  <th className="py-2 pr-4 font-medium">Recorded (PHT)</th>
                  <th className="py-2 font-medium text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232A38]">
                {snapshot.senatorVotes.map((vote) => (
                  <tr key={vote.senatorName}>
                    <td className="py-2.5 pr-4 font-medium text-slate-100">
                      {vote.senatorName}
                    </td>
                    <td
                      className={`py-2.5 pr-4 font-mono text-xs font-semibold ${
                        vote.vote === 'GUILTY'
                          ? 'text-[#EF4444]'
                          : vote.vote === 'NOT_GUILTY'
                            ? 'text-[#22C55E]'
                            : 'text-slate-300'
                      }`}
                    >
                      {vote.vote.replace('_', ' ')}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs tabular-nums text-slate-400">
                      {vote.recordedAtPht}
                    </td>
                    <td className="py-2.5 text-right">
                      <a
                        href={vote.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#60A5FA] hover:underline"
                      >
                        {vote.sourceName}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Constitutional Legal Distinction */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        <div className="pt-4 border-t border-[#232A38]">
          <h3 className="text-sm font-semibold text-slate-100">
            Impeachment (House of Representatives)
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Under Article XI, Section 3 of the 1987 Constitution, the House has
            the exclusive power to initiate impeachment. Approving Articles of
            Impeachment is a formal indictment — it does not remove the Vice
            President from office.
          </p>
        </div>

        <div className="pt-4 border-t border-[#232A38]">
          <h3 className="text-sm font-semibold text-slate-100">
            Trial (Senate Impeachment Court)
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            The Senate has the sole power to try and decide all cases of
            impeachment. Senators sit under oath as senator-judges to hear
            evidence and closing arguments from both prosecution and defense.
          </p>
        </div>

        <div className="pt-4 border-t border-[#232A38]">
          <h3 className="text-sm font-semibold text-slate-100">
            Conviction or Acquittal (Senate Verdict)
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Conviction requires a constitutional two-thirds vote and results in
            removal from office. If the threshold is not met, the official is
            acquitted and remains Vice President.
          </p>
        </div>
      </div>
    </section>
  );
}
