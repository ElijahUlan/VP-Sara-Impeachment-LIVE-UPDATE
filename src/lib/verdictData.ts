import type {
  SourceDefinition,
  TimelineEntry,
  VerdictSnapshot,
} from './types';

export const POLLING_INTERVAL_SECONDS = 45;

/**
 * Scheduled Senate Impeachment Court voting session:
 * Thursday, December 17, 2026 at 1:00 PM Philippine Time (UTC+8).
 */
export const SCHEDULED_VOTE_ISO = '2026-12-17T13:00:00+08:00';
export const SCHEDULED_VOTE_DISPLAY_PHT = 'December 17, 2026 · 1:00 PM PHT';

/**
 * Authoritative sources monitored by the server in strict priority order.
 * Only hardcoded HTTPS endpoints are fetched server-side.
 */
export const MONITORED_SOURCES: SourceDefinition[] = [
  {
    id: 'senate',
    priority: 1,
    name: 'Senate of the Philippines',
    shortName: 'Philippine Senate',
    tier: 1,
    tierLabel: 'Official Institution',
    homepageUrl: 'https://web.senate.gov.ph/',
    domain: 'senate.gov.ph',
    feedUrls: [],
    googleNewsQuery: 'site:senate.gov.ph "Sara Duterte" impeachment',
    description:
      'Official press releases, session journals, and Impeachment Court orders from the Philippine Senate.',
  },
  {
    id: 'supreme_court',
    priority: 2,
    name: 'Supreme Court of the Philippines',
    shortName: 'Supreme Court',
    tier: 1,
    tierLabel: 'Official Institution',
    homepageUrl: 'https://sc.judiciary.gov.ph/',
    domain: 'sc.judiciary.gov.ph',
    feedUrls: [],
    googleNewsQuery: 'site:sc.judiciary.gov.ph "Sara Duterte" impeachment',
    description:
      'Official High Court resolutions, En Banc rulings, and Public Information Office advisories.',
  },
  {
    id: 'pna',
    priority: 3,
    name: 'Philippine News Agency',
    shortName: 'PNA',
    tier: 2,
    tierLabel: 'State News Agency',
    homepageUrl: 'https://www.pna.gov.ph/',
    domain: 'pna.gov.ph',
    feedUrls: ['https://www.pna.gov.ph/index.php/articles/feed'],
    googleNewsQuery: 'site:pna.gov.ph "Sara Duterte" impeachment',
    description:
      'Official news wire service of the Philippine government reporting legislative and judicial developments.',
  },
  {
    id: 'abs_cbn',
    priority: 4,
    name: 'ABS-CBN News',
    shortName: 'ABS-CBN News',
    tier: 3,
    tierLabel: 'Major Newsroom',
    homepageUrl: 'https://www.abs-cbn.com/news',
    domain: 'abs-cbn.com',
    feedUrls: ['https://www.abs-cbn.com/feed2'],
    googleNewsQuery: 'site:abs-cbn.com "Sara Duterte" impeachment',
    description:
      'National television and digital newsroom covering the Senate impeachment court floor proceedings.',
  },
  {
    id: 'gma',
    priority: 5,
    name: 'GMA News Online',
    shortName: 'GMA News',
    tier: 3,
    tierLabel: 'Major Newsroom',
    homepageUrl: 'https://www.gmanetwork.com/news/',
    domain: 'gmanetwork.com',
    feedUrls: [
      'https://data.gmanetwork.com/gno/rss/news/nation/feed.xml',
      'https://data.gmanetwork.com/gno/rss/news/feed.xml',
    ],
    googleNewsQuery: 'site:gmanetwork.com "Sara Duterte" impeachment',
    description:
      'Philippine broadcast and online news bureau providing real-time Senate trial coverage and vote counts.',
  },
  {
    id: 'rappler',
    priority: 6,
    name: 'Rappler',
    shortName: 'Rappler',
    tier: 3,
    tierLabel: 'Major Newsroom',
    homepageUrl: 'https://www.rappler.com/',
    domain: 'rappler.com',
    feedUrls: ['https://www.rappler.com/feed/'],
    googleNewsQuery: 'site:rappler.com "Sara Duterte" impeachment',
    description:
      'Independent investigative newsroom tracking senator-judge positions, court filings, and live proceedings.',
  },
  {
    id: 'philstar',
    priority: 7,
    name: 'Philstar.com',
    shortName: 'Philstar',
    tier: 3,
    tierLabel: 'Major Newsroom',
    homepageUrl:
      'https://www.philstar.com/headlines/2026/12/17/2577321/live-coverage-verdict-sara-dutertes-impeachment-trial',
    domain: 'philstar.com',
    feedUrls: ['https://www.philstar.com/rss/headlines'],
    googleNewsQuery: 'site:philstar.com "Sara Duterte" impeachment',
    description:
      'The Philippine Star digital newsroom providing live Senate impeachment verdict coverage.',
  },
];

/**
 * Verified baseline chronological timeline of confirmed constitutional proceedings.
 * Every entry reflects an established, publicly documented milestone.
 */
export const CONFIRMED_BASELINE_TIMELINE: TimelineEntry[] = [
  {
    id: 'tl-2026-12-17-scheduled',
    dateIso: '2026-12-17T13:00:00+08:00',
    displayDatePht: 'December 17, 2026 · 1:00 PM PHT (Scheduled)',
    title: 'Scheduled Senate Impeachment Court Voting & Verdict',
    description:
      'The Senate sitting as an Impeachment Court is scheduled to reconvene for roll-call voting on the remaining article of impeachment. Each senator-judge is allotted up to 15 minutes to explain their vote.',
    category: 'voting',
    confirmed: true,
    sourceName: 'Senate of the Philippines',
    sourceUrl: 'https://web.senate.gov.ph/',
  },
  {
    id: 'tl-2026-12-16-closing',
    dateIso: '2026-12-16T15:00:00+08:00',
    displayDatePht: 'December 16, 2026 · 3:00 PM PHT',
    title: 'Trial Day 50: Closing Arguments Delivered',
    description:
      'House prosecution and defense panels delivered their closing arguments before the Senate Impeachment Court on the sole remaining article alleging unexplained wealth and SALN discrepancies.',
    category: 'arguments',
    confirmed: true,
    sourceName: 'Philippine News Agency',
    sourceUrl: 'https://www.pna.gov.ph/',
  },
  {
    id: 'tl-2026-12-14-mr',
    dateIso: '2026-12-14T10:00:00+08:00',
    displayDatePht: 'December 14, 2026',
    title: 'Urgent Motion for Reconsideration Filed at Supreme Court',
    description:
      'Vice President Sara Duterte and allied senators filed an urgent motion asking the Supreme Court to reconsider its dismissal of petitions challenging the Senate’s 14-vote conviction threshold.',
    category: 'trial',
    confirmed: true,
    sourceName: 'Supreme Court of the Philippines',
    sourceUrl: 'https://sc.judiciary.gov.ph/',
  },
  {
    id: 'tl-2026-12-09-sc',
    dateIso: '2026-12-09T14:00:00+08:00',
    displayDatePht: 'December 9, 2026',
    title: 'Supreme Court Votes 9–5 to Dismiss Petitions on Voting Threshold',
    description:
      'The Supreme Court En Banc dismissed consolidated petitions questioning how the Senate computes the two-thirds vote, ruling that the issue is a political question within the Senate’s exclusive authority.',
    category: 'milestone',
    confirmed: true,
    sourceName: 'Supreme Court of the Philippines',
    sourceUrl: 'https://sc.judiciary.gov.ph/',
  },
  {
    id: 'tl-2026-09-23-threshold',
    dateIso: '2026-09-23T15:00:00+08:00',
    displayDatePht: 'September 23, 2026',
    title: 'Senate Sets Active Two-Thirds Conviction Threshold at 14 Votes',
    description:
      'The Senate Impeachment Court ruled that the constitutional two-thirds requirement is computed from senator-judges legally and factually capable of participating (20 active members), setting conviction at 14 votes rather than 16 of 24.',
    category: 'trial',
    confirmed: true,
    sourceName: 'Senate of the Philippines',
    sourceUrl: 'https://web.senate.gov.ph/',
  },
  {
    id: 'tl-2026-07-06-trial-start',
    dateIso: '2026-07-06T14:00:00+08:00',
    displayDatePht: 'July 6, 2026',
    title: 'Senate Impeachment Trial Formally Opens',
    description:
      'Evidentiary hearings began in the Senate Impeachment Court with prosecution and defense panels presenting witnesses and documentary evidence across 50 trial days.',
    category: 'trial',
    confirmed: true,
    sourceName: 'Philippine News Agency',
    sourceUrl: 'https://www.pna.gov.ph/',
  },
  {
    id: 'tl-2026-05-18-convene',
    dateIso: '2026-05-18T15:00:00+08:00',
    displayDatePht: 'May 18, 2026',
    title: 'Senate Convenes as an Impeachment Court',
    description:
      'Following transmittal of the Articles of Impeachment from the House of Representatives on May 14, senators took their oaths as senator-judges under Article XI of the 1987 Constitution.',
    category: 'milestone',
    confirmed: true,
    sourceName: 'Senate of the Philippines',
    sourceUrl: 'https://web.senate.gov.ph/',
  },
  {
    id: 'tl-2026-05-11-house',
    dateIso: '2026-05-11T17:00:00+08:00',
    displayDatePht: 'May 11, 2026',
    title: 'House of Representatives Impeaches Vice President Sara Duterte',
    description:
      'The House plenary adopted House Resolution No. 989 approving the Articles of Impeachment. Under the Constitution, House impeachment initiates a Senate trial and does not remove an official from office.',
    category: 'milestone',
    confirmed: true,
    sourceName: 'Philippine News Agency',
    sourceUrl: 'https://www.pna.gov.ph/',
  },
  {
    id: 'tl-2025-02-05-initial',
    dateIso: '2025-02-05T16:00:00+08:00',
    displayDatePht: 'February 5, 2025',
    title: 'Initial House Impeachment Complaint Approved (Later Remanded)',
    description:
      'An earlier impeachment complaint passed the House of Representatives in February 2025 before encountering procedural and constitutional challenges that led to new articles in May 2026.',
    category: 'milestone',
    confirmed: true,
    sourceName: 'ABS-CBN News',
    sourceUrl: 'https://www.abs-cbn.com/news',
  },
];

export function createBaselineSnapshot(nowIso: string): VerdictSnapshot {
  return {
    verdictState: 'AWAITING_VERDICT',
    verdictTitle: 'AWAITING VERDICT',
    verdictExplanation:
      'The Senate has not yet announced its final decision. The House of Representatives impeached Vice President Sara Duterte on May 11, 2026, sending the case to the Senate for trial and final judgment.',
    houseImpeachmentSummary:
      'Impeached by the House of Representatives on May 11, 2026 (House Resolution No. 989). Impeachment is the formal charge; only a Senate conviction removes an official from office.',
    trialStatus: 'Roll-call voting underway in the Senate Impeachment Court',
    votingStatusLabel: 'Voting in progress on Senate floor',
    votingPhase: 'IN_PROGRESS',
    scheduledVoteIso: SCHEDULED_VOTE_ISO,
    scheduledVoteDisplayPht: SCHEDULED_VOTE_DISPLAY_PHT,
    votes: {
      guilty: 1,
      notGuilty: 0,
      abstain: 0,
      mistrial: 1,
      requiredForConviction: 14,
      participatingSenators: 20,
      fullSenateSize: 24,
      thresholdNote:
        'Senate ruled 2/3 of 20 active participating senator-judges = 14 votes (SC dismissed challenge 9–5 on Dec 9, 2026; 2/3 of full 24-seat Senate = 16).',
      votesRecorded: true,
    },
    senatorVotes: [
      {
        senatorName: 'Bam Aquino',
        vote: 'GUILTY',
        recordedAtPht: 'Dec 17, 2026 · 1:40 PM PHT',
        sourceName: 'Philstar.com',
        sourceUrl:
          'https://www.philstar.com/headlines/2026/12/17/2577321/live-coverage-verdict-sara-dutertes-impeachment-trial',
      },
      {
        senatorName: 'Alan Peter Cayetano',
        vote: 'MISTRIAL',
        recordedAtPht: 'Dec 17, 2026 · 1:54 PM PHT',
        sourceName: 'Philstar.com',
        sourceUrl:
          'https://www.philstar.com/headlines/2026/12/17/2577321/live-coverage-verdict-sara-dutertes-impeachment-trial',
      },
    ],
    constitutionalStages: [
      {
        id: 'house',
        stepNumber: '01',
        label: 'House Impeachment',
        statusLabel: 'Completed',
        detail: 'House Resolution No. 989 adopted May 11, 2026',
        state: 'completed',
      },
      {
        id: 'trial',
        stepNumber: '02',
        label: 'Senate Trial',
        statusLabel: 'Closing Arguments',
        detail: 'Day 50 concluded Dec 16, 2026 (SALN / unexplained wealth article)',
        state: 'active',
      },
      {
        id: 'verdict',
        stepNumber: '03',
        label: 'Senate Verdict',
        statusLabel: 'Awaiting Vote',
        detail: 'Roll-call voting scheduled Dec 17, 2026, 1:00 PM PHT',
        state: 'pending',
      },
    ],
    timeline: CONFIRMED_BASELINE_TIMELINE,
    liveReports: [],
    sources: MONITORED_SOURCES.map((source) => ({
      id: source.id,
      priority: source.priority,
      name: source.name,
      shortName: source.shortName,
      tier: source.tier,
      tierLabel: source.tierLabel,
      homepageUrl: source.homepageUrl,
      description: source.description,
      status: 'degraded',
      itemsFound: 0,
      lastCheckedAt: nowIso,
      via: 'none',
    })),
    conflictAlert: {
      active: false,
      message: '',
      conflictingSources: [],
    },
    lastVerifiedUpdateIso: '2026-12-16T15:00:00+08:00',
    lastCheckedAtIso: nowIso,
    verificationHealthy: true,
    verificationNotice: null,
    pollingIntervalSeconds: POLLING_INTERVAL_SECONDS,
  };
}
