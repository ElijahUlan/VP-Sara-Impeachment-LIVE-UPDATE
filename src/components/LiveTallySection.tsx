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
  const fullSenateThresholdPercent = Math.min(
    100,
    Math.round((16 / totalSeatsForBar) * 100),
  );

  return (
    <section
      id="tally"
      aria-labelledby="tally-heading"
      className="py-8 sm:py-10 space-y-10"
    >
      {/* Editorial Section Masthead */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#222631]">
        <div>
          <h1
            id="tally-heading"
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white"
          >
            Senate Impeachment Vote Tally
          </h1>
          <p className="mt-1.5 text-sm text-[#A1A8B8]">
            Official roll-call counts, trial status, and Article XI
            constitutional rules.
          </p>
        </div>
        <span className="text-xs tabular-nums text-[#8E96A8]">
          Active baseline: {votes.participatingSenators} of{' '}
          {votes.fullSenateSize} senator-judges
        </span>
      </div>

      {/* Asymmetric 12-Col Broadsheet Ledger (Left 7: Vote Tally & Ruler, Right 5: Standing & Stages) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Monumental Unboxed Tally Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 sm:gap-y-0 sm:divide-x divide-[#222631] border-b border-[#222631] pb-7">
            <div className="pr-4 sm:pr-5">
              <p className="text-xs font-medium text-[#A1A8B8]">Guilty</p>
              <p
                className="mt-2 font-mono text-5xl sm:text-6xl font-semibold tabular-nums text-[#EF4444] leading-none"
                data-testid="guilty-count"
              >
                {votes.guilty}
              </p>
              <p className="mt-2.5 text-xs text-[#8E96A8]">
                {votes.votesRecorded
                  ? `${Math.max(0, votes.requiredForConviction - votes.guilty)} more to convict`
                  : 'Voting not yet open'}
              </p>
            </div>

            <div className="px-4 sm:px-5">
              <p className="text-xs font-medium text-[#A1A8B8]">Not Guilty</p>
              <p
                className="mt-2 font-mono text-5xl sm:text-6xl font-semibold tabular-nums text-[#22C55E] leading-none"
                data-testid="not-guilty-count"
              >
                {votes.notGuilty}
              </p>
              <p className="mt-2.5 text-xs text-[#8E96A8]">
                {votes.abstain > 0
                  ? `${votes.abstain} abstention${votes.abstain === 1 ? '' : 's'}`
                  : '0 abstentions'}
              </p>
            </div>

            <div className="pr-4 sm:px-5">
              <p className="text-xs font-medium text-[#A1A8B8]">Mistrial</p>
              <p
                className="mt-2 font-mono text-5xl sm:text-6xl font-semibold tabular-nums text-[#F59E0B] leading-none"
                data-testid="mistrial-count"
              >
                {votes.mistrial ?? 0}
              </p>
              <p className="mt-2.5 text-xs text-[#8E96A8]">
                Counted as abstention
              </p>
            </div>

            <div className="pl-4 sm:pl-5">
              <p className="text-xs font-medium text-[#A1A8B8]">
                Required to Convict
              </p>
              <p
                className="mt-2 font-mono text-5xl sm:text-6xl font-semibold tabular-nums text-[#FACC15] leading-none"
                data-testid="required-count"
              >
                {votes.requiredForConviction}
              </p>
              <p className="mt-2.5 text-xs text-[#8E96A8]">
                2/3 of {votes.participatingSenators} active
              </p>
            </div>
          </div>

          {/* Architectural Conviction Threshold Ruler */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-[#F5F6F8]">
                Conviction Threshold Ruler ({totalSeatsForBar} active
                senator-judges)
              </span>
              <span className="tabular-nums text-[#FACC15]">
                Threshold: {votes.requiredForConviction} Guilty votes
              </span>
            </div>

            <div className="relative mt-4">
              <div
                className="relative h-6 w-full bg-[#111318] border border-[#222631] flex overflow-hidden"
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
                {/* Active 2/3 marker (14 votes) */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[#FACC15]"
                  style={{ left: `${thresholdPercent}%` }}
                  aria-hidden="true"
                />
                {/* Full-Senate reference notch (16 votes) */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-[#4B5366]"
                  style={{ left: `${fullSenateThresholdPercent}%` }}
                  aria-hidden="true"
                />
              </div>

              {/* Scale Ticks */}
              <div className="relative mt-2 h-5 text-[11px] font-mono tabular-nums text-[#8E96A8]">
                <span className="absolute left-0">0</span>
                <span
                  className="absolute -translate-x-1/2 text-[#FACC15] font-semibold"
                  style={{ left: `${thresholdPercent}%` }}
                >
                  14 (2/3 active)
                </span>
                <span className="absolute right-0">{totalSeatsForBar}</span>
              </div>
            </div>

            <p className="mt-4 text-sm text-[#A1A8B8] leading-relaxed max-w-prose">
              {votes.thresholdNote}
            </p>
          </div>
        </div>

        {/* Right 5 Columns: Hairline-separated Trial Standing & Constitutional Stages */}
        <aside className="lg:col-span-5 lg:border-l lg:border-[#222631] lg:pl-8 space-y-8">
          <div>
            <h2 className="text-xs font-semibold text-[#8E96A8] tracking-wide">
              Current Procedural Standing
            </h2>
            <dl className="mt-4 divide-y divide-[#222631] border-t border-b border-[#222631] text-sm">
              <div className="py-3 flex flex-col gap-0.5">
                <dt className="text-xs text-[#8E96A8]">Impeachment Trial</dt>
                <dd className="font-medium text-[#F5F6F8]">
                  {snapshot.trialStatus}
                </dd>
              </div>
              <div className="py-3 flex flex-col gap-0.5">
                <dt className="text-xs text-[#8E96A8]">Senate Voting Status</dt>
                <dd className="font-medium text-[#F5F6F8]">
                  {snapshot.votingStatusLabel}
                </dd>
              </div>
              <div className="py-3 flex flex-col gap-0.5">
                <dt className="text-xs text-[#8E96A8]">Last Verified Update</dt>
                <dd className="tabular-nums text-[#E2E6EE]">
                  {formatPhilippineDateTime(snapshot.lastVerifiedUpdateIso)}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#8E96A8] tracking-wide">
              Constitutional Stages
            </h2>
            <ol className="mt-4 divide-y divide-[#222631] border-t border-b border-[#222631]">
              {snapshot.constitutionalStages.map((stage) => {
                const stateTextClass =
                  stage.state === 'completed'
                    ? 'text-[#22C55E]'
                    : stage.state === 'active'
                      ? 'text-[#FACC15]'
                      : 'text-[#8E96A8]';

                return (
                  <li key={stage.id} className="py-3.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-[#F5F6F8]">
                        {stage.stepNumber}. {stage.label}
                      </span>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap ${stateTextClass}`}
                      >
                        {stage.statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#A1A8B8] leading-relaxed">
                      {stage.detail}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>

      {/* Individual Senator Roll-Call Ledger */}
      <div className="pt-8 border-t border-[#222631]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Individual Senator-Judge Roll Call
          </h2>
          <span className="text-xs tabular-nums text-[#8E96A8]">
            {snapshot.senatorVotes.length} officially recorded
          </span>
        </div>

        {snapshot.senatorVotes.length === 0 ? (
          <p className="mt-3 text-sm text-[#A1A8B8] leading-relaxed max-w-2xl">
            No individual roll-call votes have been officially cast or confirmed
            yet. Each senator-judge’s vote will be recorded here with its
            official source link as soon as Senate floor voting opens.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto border-t border-[#222631]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#222631] text-xs text-[#8E96A8]">
                  <th className="py-2.5 pr-4 font-medium">Senator-Judge</th>
                  <th className="py-2.5 pr-4 font-medium">Vote</th>
                  <th className="py-2.5 pr-4 font-medium">Recorded (PHT)</th>
                  <th className="py-2.5 font-medium text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222631]">
                {snapshot.senatorVotes.map((vote) => (
                  <tr key={vote.senatorName}>
                    <td className="py-3 pr-4 font-medium text-[#F5F6F8]">
                      {vote.senatorName}
                    </td>
                    <td
                      className={`py-3 pr-4 font-mono text-xs font-semibold ${
                        vote.vote === 'GUILTY'
                          ? 'text-[#EF4444]'
                          : vote.vote === 'NOT_GUILTY'
                            ? 'text-[#22C55E]'
                            : 'text-[#CBD2DF]'
                      }`}
                    >
                      {vote.vote.replace('_', ' ')}
                    </td>
                    <td className="py-3 pr-4 text-xs tabular-nums text-[#8E96A8]">
                      {vote.recordedAtPht}
                    </td>
                    <td className="py-3 text-right">
                      <a
                        href={vote.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#60A5FA] hover:underline underline-offset-4"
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

      {/* Constitutional Distinction — 3 Editorial Columns */}
      <div className="pt-8 border-t border-[#222631] grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-sm font-semibold text-[#F5F6F8]">
            Impeachment (House of Representatives)
          </h3>
          <p className="mt-2 text-sm text-[#A1A8B8] leading-relaxed">
            Under Article XI, Section 3 of the 1987 Constitution, the House has
            the exclusive power to initiate impeachment. Approving Articles of
            Impeachment is a formal charge — it does not remove the Vice
            President from office.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#F5F6F8]">
            Trial (Senate Impeachment Court)
          </h3>
          <p className="mt-2 text-sm text-[#A1A8B8] leading-relaxed">
            The Senate has the sole power to try and decide all impeachment
            cases. Senators take an oath as senator-judges to weigh evidence and
            closing arguments from prosecution and defense.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#F5F6F8]">
            Conviction or Acquittal (Senate Verdict)
          </h3>
          <p className="mt-2 text-sm text-[#A1A8B8] leading-relaxed">
            Conviction requires a constitutional two-thirds vote and removes the
            official from office. If the threshold is not reached, the Vice
            President is acquitted and remains in office.
          </p>
        </div>
      </div>
    </section>
  );
}
