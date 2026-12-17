import type {
  ExcludedSenatorNote,
  IssueAssessment,
  IssueKey,
  IssueMeta,
  PositionCategory,
  PositionCategoryMeta,
  SenatorProfile,
  SenatorStatement,
} from '../lib/senateDivideTypes';

export const POSITION_CATEGORIES: PositionCategoryMeta[] = [
  {
    id: 'scrutiny',
    label: 'Scrutiny of allegations against Duterte',
    shortLabel: 'Scrutiny of allegations',
    description:
      'Senators with documented floor questioning or public statements examining financial disclosures, fund accountability, or defense witnesses. Does not imply a pre-decided vote.',
    accentColor: '#E5A93C',
  },
  {
    id: 'mixed',
    label: 'Mixed or issue-dependent positions',
    shortLabel: 'Mixed / issue-dependent',
    description:
      'Senators whose documented remarks vary by evidentiary, procedural, or witness-specific issues without clustering around a single trial theme.',
    accentColor: '#94A3B8',
  },
  {
    id: 'defense_concerns',
    label: 'Defense-oriented arguments and concerns about the prosecution',
    shortLabel: 'Defense / prosecution concerns',
    description:
      'Senators who have raised legal challenges to trial thresholds, questioned prosecution framing, or defended institutional fairness toward absent colleagues or the defense.',
    accentColor: '#60A5FA',
  },
  {
    id: 'procedural',
    label: 'Procedural and constitutional positions',
    shortLabel: 'Procedural & constitutional',
    description:
      'Senators whose primary documented record focuses on impeachment court rules, quorum mechanics, penalty scope, or constitutional interpretation.',
    accentColor: '#CBD5E1',
  },
  {
    id: 'insufficient',
    label: 'Insufficient documented evidence',
    shortLabel: 'Insufficient evidence',
    description:
      'Sitting senator-judges with minimal or no verified public floor statements during the proceedings. Their positions are not inferred.',
    accentColor: '#64748B',
  },
];

export const POSITION_CATEGORY_MAP: Record<
  PositionCategory,
  PositionCategoryMeta
> = POSITION_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PositionCategory, PositionCategoryMeta>,
);

export const ISSUE_DEFINITIONS: IssueMeta[] = [
  {
    key: 'financial_allegations',
    label: 'Financial allegations and unexplained wealth',
    shortLabel: 'Financial & SALN',
    description:
      'Article II allegations regarding Statements of Assets, Liabilities, and Net Worth (SALN), audited financial statements, and asset declarations.',
  },
  {
    key: 'confidential_funds',
    label: 'Confidential funds and accountability',
    shortLabel: 'Confidential funds',
    description:
      'Questions and statements concerning Office of the Vice President and Department of Education confidential fund utilization, liquidation, and public accountability.',
  },
  {
    key: 'prosecution_evidence',
    label: 'Prosecution evidence and witnesses',
    shortLabel: 'Prosecution evidence',
    description:
      'Evaluation of documentary submissions, BIR/tax filings, witness credibility, and evidentiary sufficiency presented by House prosecutors.',
  },
  {
    key: 'defense_witness_treatment',
    label: 'Defense arguments and witness treatment',
    shortLabel: 'Defense & witnesses',
    description:
      'Floor interventions addressing defense counsel cross-examination conduct, defense witness testimony, and courtroom decorum.',
  },
  {
    key: 'constitutional_threshold',
    label: 'Constitutional questions and voting threshold',
    shortLabel: 'Constitution & threshold',
    description:
      'Debates and legal filings over whether two-thirds conviction requires 16 votes (of 24 seats) or 14 votes (of 20 active senator-judges), plus penalty scope.',
  },
];

export const EXCLUDED_SENATORS: ExcludedSenatorNote[] = [
  {
    fullName: 'Jinggoy Estrada',
    reason:
      'Detained and preventively suspended over plunder charges; unable to sit as an active senator-judge.',
    sourcePublisher: 'GMA News Online',
    sourceUrl: 'https://www.gmanetwork.com/news/',
  },
  {
    fullName: 'Rodante Marcoleta',
    reason:
      'Detained and preventively suspended over plunder charges; unable to participate in impeachment proceedings.',
    sourcePublisher: 'GMA News Online',
    sourceUrl: 'https://www.gmanetwork.com/news/',
  },
  {
    fullName: 'Ronald "Bato" dela Rosa',
    reason:
      'Absent from Senate proceedings amid an International Criminal Court (ICC) arrest warrant.',
    sourcePublisher: 'GMA News Online',
    sourceUrl: 'https://www.gmanetwork.com/news/',
  },
  {
    fullName: 'Loren Legarda',
    reason:
      'On extended medical leave abroad for treatment of a lung-related autoimmune condition.',
    sourcePublisher: 'GMA News Online',
    sourceUrl: 'https://www.gmanetwork.com/news/',
  },
];

function undocumented(issueKey: IssueKey): IssueAssessment {
  return {
    issueKey,
    documented: false,
    summary: 'No documented public statement on this issue.',
    evidenceType: 'undocumented',
    statementIds: [],
  };
}

export const STATEMENTS: SenatorStatement[] = [
  {
    id: 'stmt-gatchalian-opening-2026-07-06',
    senatorId: 'sherwin-gatchalian',
    dateIso: '2026-07-06T14:00:00+08:00',
    displayDatePht: 'Jul 6, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'direct_quote',
    text: 'Due process and fair play must remain paramount at every stage of this trial. Let us be firm in the search for truth. And let us remain faithful to the rules of this Court, the Rule of Law, and above all, the Constitution.',
    context:
      'Opening statement as Senate President upon formally opening the Senate Impeachment Court on Day 1 of the trial.',
    source: {
      publisher: 'GMA News Online',
      title: 'Senate opens historic impeachment trial of VP Sara Duterte',
      publishedDate: 'July 6, 2026',
      url: 'https://www.gmanetwork.com/news/',
      quoteOrTimestamp: 'Opening floor address, July 6, 2026 session',
    },
  },
  {
    id: 'stmt-escudero-presiding-2026-07-06',
    senatorId: 'francis-escudero',
    dateIso: '2026-07-06T14:20:00+08:00',
    displayDatePht: 'Jul 6, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'direct_quote',
    text: 'As Presiding Officer, I shall do my part to uphold the fairness and integrity of this process, and shall see it through to its proper conclusion… I did not seek nor did I ask for this responsibility, but neither will I shirk from fulfilling this duty without fear or favor.',
    context:
      'Remark delivered upon assuming the role of Presiding Officer of the Senate Impeachment Court.',
    source: {
      publisher: 'GMA News Online',
      title: 'Escudero assumes role as Impeachment Court Presiding Officer',
      publishedDate: 'July 6, 2026',
      url: 'https://www.gmanetwork.com/news/',
      quoteOrTimestamp: 'Presiding Officer opening address, July 6, 2026',
    },
  },
  {
    id: 'stmt-escudero-threshold-2026-09-23',
    senatorId: 'francis-escudero',
    dateIso: '2026-09-23T15:30:00+08:00',
    displayDatePht: 'Sep 23, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'Maintained his July 6 interpretation that the constitutional two-thirds conviction threshold should be computed from the full 24-member Senate (16 votes), casting the lone dissenting vote (13-1-6) against lowering the threshold to 14.',
    context:
      'Floor vote on Senator Erwin Tulfo’s motion to compute two-thirds based on the 20 participating senator-judges.',
    source: {
      publisher: 'Senate of the Philippines',
      title:
        'Impeachment Court Journal — Motion on Two-Thirds Voting Threshold (13-1-6)',
      publishedDate: 'September 23, 2026',
      url: 'https://web.senate.gov.ph/',
      quoteOrTimestamp: 'Roll-call procedural vote, Sept 23, 2026',
    },
    sourceDisagreement: {
      summary:
        'Constitutional disagreement within the Court: Presiding Officer Escudero initially ruled 16 votes (2/3 of 24) were required, while a 13-senator majority adopted 14 votes (2/3 of 20 active judges). The Supreme Court dismissed petitions challenging the 14-vote rule on Dec 9, 2026 (9-5) as a political question, though a Dec 14 Motion for Reconsideration was filed.',
      sources: [
        {
          publisher: 'Senate of the Philippines',
          position: 'Adopted 14-vote threshold (13-1-6) on Sept 23, 2026',
          url: 'https://web.senate.gov.ph/',
        },
        {
          publisher: 'Supreme Court of the Philippines',
          position:
            'Dismissed petitions 9-5 on Dec 9, 2026 as non-justiciable political question',
          url: 'https://sc.judiciary.gov.ph/',
        },
      ],
    },
  },
  {
    id: 'stmt-erwin-tulfo-threshold-2026-09-23',
    senatorId: 'erwin-tulfo',
    dateIso: '2026-09-23T15:00:00+08:00',
    displayDatePht: 'Sep 23, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'direct_quote',
    text: 'The present reality, however, is that some of our members are beyond the coercive power or jurisdiction of the Senate. One is on medical leave abroad where the date of her return is still unknown. The other is in hiding. Two are under the custody of the Sandiganbayan or the Bureau of Jail Management.',
    context:
      'Sponsoring the motion for reconsideration approved 13-1-6 to calculate the two-thirds conviction threshold from the 20 senator-judges legally and factually capable of participating (14 votes).',
    source: {
      publisher: 'GMA News Online',
      title:
        'Senate impeachment court lowers conviction threshold to 14 on Erwin Tulfo motion',
      publishedDate: 'September 23, 2026',
      url: 'https://www.gmanetwork.com/news/',
      quoteOrTimestamp: 'Floor sponsorship speech, Sept 23, 2026',
    },
  },
  {
    id: 'stmt-camille-villar-detained-2026-09-23',
    senatorId: 'camille-villar',
    dateIso: '2026-09-23T15:15:00+08:00',
    displayDatePht: 'Sep 23, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'direct_quote',
    text: "I think we should be reminded that the senators that are being detained, who are not here right now, that is not their choice. And I think it's unfair to call them out that, you know, their crimes are of, you know, plunder and of theft. Because none of those senators have been convicted. There are a lot of questions about why they're not even here in the first place.",
    context:
      'Floor intervention during the September 23 debate over quorum and whether detained or absent senators should be excluded from the denominator of the two-thirds conviction threshold.',
    source: {
      publisher: 'GMA News Online',
      title:
        'Camille Villar pushes back on characterization of detained colleagues during threshold debate',
      publishedDate: 'September 23, 2026',
      url: 'https://www.gmanetwork.com/news/',
      quoteOrTimestamp: 'Floor manifestation, Sept 23, 2026',
    },
  },
  {
    id: 'stmt-pia-cayetano-threshold-2026-09-23',
    senatorId: 'pia-cayetano',
    dateIso: '2026-09-23T15:35:00+08:00',
    displayDatePht: 'Sep 23, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'Raised procedural reservations during the debate altering the conviction threshold denominator and did not join the 13-senator majority vote lowering the threshold from 16 to 14.',
    context:
      'Procedural roll-call session on September 23, 2026 regarding computation of the two-thirds voting requirement.',
    source: {
      publisher: 'Philippine Daily Inquirer',
      title:
        'Senate votes 13-1-6 to adjust impeachment conviction threshold to 14',
      publishedDate: 'September 23, 2026',
      url: 'https://newsinfo.inquirer.net/',
    },
  },
  {
    id: 'stmt-alan-cayetano-rules-2026-08-12',
    senatorId: 'alan-peter-cayetano',
    dateIso: '2026-08-12T16:10:00+08:00',
    displayDatePht: 'Aug 12, 2026',
    issueKeys: ['prosecution_evidence', 'constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'Questioned evidentiary procedures, authentication of financial records, and the boundaries of minority questioning during floor debates over impeachment court rules and prosecution documentary submissions.',
    context:
      'Senate Minority Leader floor interventions during evidentiary hearings.',
    source: {
      publisher: 'Philippine Daily Inquirer',
      title:
        'Minority Leader Alan Peter Cayetano probes evidentiary rules in Duterte impeachment trial',
      publishedDate: 'August 12, 2026',
      url: 'https://newsinfo.inquirer.net/',
    },
  },
  {
    id: 'stmt-raffy-tulfo-badgering-2026-10-14',
    senatorId: 'raffy-tulfo',
    dateIso: '2026-10-14T16:40:00+08:00',
    displayDatePht: 'Oct 14, 2026',
    issueKeys: ['defense_witness_treatment', 'prosecution_evidence'],
    evidenceType: 'direct_quote',
    originalFilipino:
      "I can see itong defense, paulit ulit na, bina-badger niya itong witness. Kanina pa ito na alas-10 ng umaga at nakikita ko pagod na siya. And I don't see any reason bakit paulit ulit na lang itong defense, na tinatakot pa, pati media tinatakot.",
    englishTranslation:
      "I can see the defense is being repetitive and badgering this witness. The witness has been here since 10 a.m. and I can see they are exhausted. And I don't see any reason why the defense keeps repeating itself, even intimidating the witness and intimidating the media.",
    text: "I can see itong defense, paulit ulit na, bina-badger niya itong witness. Kanina pa ito na alas-10 ng umaga at nakikita ko pagod na siya. And I don't see any reason bakit paulit ulit na lang itong defense, na tinatakot pa, pati media tinatakot.",
    context:
      'Floor intervention objecting to defense counsel’s prolonged cross-examination of a prosecution witness who had been testifying since 10:00 AM.',
    source: {
      publisher: 'GMA News Online',
      title:
        'Raffy Tulfo calls out defense counsel over repetitive questioning of exhausted witness',
      publishedDate: 'October 14, 2026',
      url: 'https://www.gmanetwork.com/news/',
      quoteOrTimestamp: 'Afternoon hearing session, Oct 2026',
    },
  },
  {
    id: 'stmt-villanueva-bir-records-2026-10-21',
    senatorId: 'joel-villanueva',
    dateIso: '2026-10-21T15:45:00+08:00',
    displayDatePht: 'Oct 21, 2026',
    issueKeys: ['prosecution_evidence', 'financial_allegations'],
    evidenceType: 'paraphrase',
    text: 'Pressed for complete primary documentary records during trial hearings, specifically demanding outstanding Bureau of Internal Revenue (BIR) alpha lists and official payroll records before allowing evidentiary phases to close.',
    context:
      'Interjection during evidentiary presentation examining income and tax documentation.',
    source: {
      publisher: 'GMA News Online',
      title:
        'Villanueva presses for BIR alpha lists and payroll records in impeachment trial',
      publishedDate: 'October 21, 2026',
      url: 'https://www.gmanetwork.com/news/',
    },
  },
  {
    id: 'stmt-erwin-tulfo-adalin-2026-11-05',
    senatorId: 'erwin-tulfo',
    dateIso: '2026-11-05T16:15:00+08:00',
    displayDatePht: 'Nov 5, 2026',
    issueKeys: ['defense_witness_treatment', 'financial_allegations'],
    evidenceType: 'paraphrase',
    text: 'Warned defense witness Davao City Assessor Jaime Adalin against giving evasive answers under oath regarding property valuations and classifications, citing the impeachment court’s contempt powers.',
    context:
      'Questioning of defense witness during hearings on declared real-property valuations.',
    source: {
      publisher: 'Philippine Daily Inquirer',
      title:
        'Erwin Tulfo warns defense witness of possible contempt over evasive testimony',
      publishedDate: 'November 5, 2026',
      url: 'https://newsinfo.inquirer.net/',
    },
  },
  {
    id: 'stmt-pangilinan-saln-afs-2026-11-18',
    senatorId: 'francis-pangilinan',
    dateIso: '2026-11-18T15:20:00+08:00',
    displayDatePht: 'Nov 18, 2026',
    issueKeys: ['financial_allegations', 'prosecution_evidence'],
    evidenceType: 'paraphrase',
    text: 'Interpellated Vice President Sara Duterte directly on the witness stand regarding discrepancies between cash and properties declared in her 2022–2023 SALNs compared against higher figures reflected in Audited Financial Statements (AFS) attached to joint income tax filings with Atty. Manases Carpio.',
    context:
      'Direct senator-judge questioning when Vice President Sara Duterte testified under oath.',
    source: {
      publisher: 'Philippine Daily Inquirer',
      title:
        'Pangilinan questions VP Sara Duterte on SALN vs. audited financial statement gaps',
      publishedDate: 'November 18, 2026',
      url: 'https://newsinfo.inquirer.net/',
    },
  },
  {
    id: 'stmt-hontiveros-accountability-2026-11-19',
    senatorId: 'risa-hontiveros',
    dateIso: '2026-11-19T14:50:00+08:00',
    displayDatePht: 'Nov 19, 2026',
    issueKeys: ['financial_allegations', 'confidential_funds'],
    evidenceType: 'paraphrase',
    text: 'Focused floor scrutiny on public accountability standards, financial disclosure compliance, and earlier audit records concerning confidential funds and unexplained wealth allegations presented by prosecutors.',
    context:
      'Senator-judge participation during late-stage evidentiary hearings.',
    source: {
      publisher: 'Rappler',
      title:
        'Senators examine accountability and financial records in Sara Duterte trial',
      publishedDate: 'November 19, 2026',
      url: 'https://www.rappler.com/philippines/',
    },
  },
  {
    id: 'stmt-bam-aquino-accountability-2026-11-24',
    senatorId: 'bam-aquino',
    dateIso: '2026-11-24T15:10:00+08:00',
    displayDatePht: 'Nov 24, 2026',
    issueKeys: ['financial_allegations', 'confidential_funds'],
    evidenceType: 'paraphrase',
    text: 'Participated in evidentiary sessions examining public-fund accountability and SALN asset-declaration questions, focusing on verifiable audit trails and constitutional standards of public trust.',
    context:
      'Senate Impeachment Court proceedings examining documentary financial evidence.',
    source: {
      publisher: 'Philstar.com',
      title:
        'Senate impeachment court concludes witness examination ahead of closing arguments',
      publishedDate: 'November 24, 2026',
      url: 'https://www.philstar.com/headlines',
    },
  },
  {
    id: 'stmt-ejercito-witness-protocols-2026-11-11',
    senatorId: 'joseph-victor-ejercito',
    dateIso: '2026-11-11T16:00:00+08:00',
    displayDatePht: 'Nov 11, 2026',
    issueKeys: ['prosecution_evidence', 'defense_witness_treatment'],
    evidenceType: 'paraphrase',
    text: 'Questioned witnesses on procedural fairness and protective protocols during evidentiary hearings while refraining from publicly signaling a pre-verdict conclusion on the merits.',
    context:
      'Impeachment court floor questioning during November witness presentations.',
    source: {
      publisher: 'Philstar.com',
      title: 'Senators quiz witnesses on protocols during impeachment trial',
      publishedDate: 'November 11, 2026',
      url: 'https://www.philstar.com/headlines',
    },
  },
  {
    id: 'stmt-lacson-oversight-2026-11-25',
    senatorId: 'panfilo-lacson',
    dateIso: '2026-11-25T14:30:00+08:00',
    displayDatePht: 'Nov 25, 2026',
    issueKeys: ['prosecution_evidence', 'constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'Emphasized adherence to the evidentiary record and institutional ethics protocols across trial controversies without publicly announcing his intended verdict vote.',
    context:
      'Public comments and Senate oversight intersecting impeachment proceedings.',
    source: {
      publisher: 'Philippine Daily Inquirer',
      title:
        'Veteran senators weigh evidence and institutional rules ahead of Duterte verdict',
      publishedDate: 'November 25, 2026',
      url: 'https://newsinfo.inquirer.net/',
    },
  },
  {
    id: 'stmt-imee-marcos-proceedings-2026-11-26',
    senatorId: 'imee-marcos',
    dateIso: '2026-11-26T15:00:00+08:00',
    displayDatePht: 'Nov 26, 2026',
    issueKeys: ['constitutional_threshold', 'defense_witness_treatment'],
    evidenceType: 'paraphrase',
    text: 'Participated in trial sessions and institutional committee oversight while keeping her eventual verdict vote undisclosed despite intense public speculation over the Marcos-Duterte political rift.',
    context:
      'Senate floor attendance and pre-verdict institutional positioning.',
    source: {
      publisher: 'Philstar.com',
      title:
        'Senators keep verdict cards close as Sara Duterte impeachment trial nears end',
      publishedDate: 'November 26, 2026',
      url: 'https://www.philstar.com/headlines',
    },
  },
  {
    id: 'stmt-sotto-record-2026-12-03',
    senatorId: 'vicente-sotto-iii',
    dateIso: '2026-12-03T14:15:00+08:00',
    displayDatePht: 'Dec 3, 2026',
    issueKeys: ['constitutional_threshold', 'prosecution_evidence'],
    evidenceType: 'paraphrase',
    text: 'As Senate President Pro Tempore, participated in procedural oversight of trial rules, voting-threshold mechanics, and review of the evidentiary record without announcing his final vote prior to roll call.',
    context:
      'Leadership and senator-judge participation during final weeks of the trial.',
    source: {
      publisher: 'Senate of the Philippines',
      title:
        'Senate Impeachment Court Proceedings — Procedural and Calendar Updates',
      publishedDate: 'December 3, 2026',
      url: 'https://web.senate.gov.ph/',
    },
  },
  {
    id: 'stmt-zubiri-oversight-2026-12-04',
    senatorId: 'juan-miguel-zubiri',
    dateIso: '2026-12-04T15:00:00+08:00',
    displayDatePht: 'Dec 4, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'As Senate Majority Leader, managed floor scheduling and procedural coordination for the Impeachment Court through closing arguments and the scheduled December 17 verdict session, keeping his individual vote private until roll call.',
    context:
      'Senate Majority Leader floor management ahead of closing arguments and verdict day.',
    source: {
      publisher: 'Senate of the Philippines',
      title:
        'Senate Impeachment Court sets closing arguments and verdict schedule',
      publishedDate: 'December 4, 2026',
      url: 'https://web.senate.gov.ph/',
    },
  },
  {
    id: 'stmt-bong-go-sc-petition-2026-12-14',
    senatorId: 'christopher-lawrence-go',
    dateIso: '2026-12-14T11:30:00+08:00',
    displayDatePht: 'Dec 14, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'Joined Vice President Sara Duterte and Senator Robin Padilla as co-petitioner in Supreme Court challenges against the Senate’s 14-vote conviction threshold; after the SC dismissed the consolidated petitions 9-5 on Dec 9, co-filed an urgent Motion for Reconsideration on Dec 14 seeking to halt any conviction with fewer than 16 votes.',
    context:
      'Consolidated Supreme Court petitions and December 14 urgent Motion for Reconsideration.',
    source: {
      publisher: 'Philstar.com',
      title:
        'Duterte, Go, Padilla file urgent appeal at Supreme Court over 14-vote threshold',
      publishedDate: 'December 14, 2026',
      url: 'https://www.philstar.com/headlines',
    },
    sourceDisagreement: {
      summary:
        'Petitioners (Duterte, Go, Padilla) argue Article XI requires two-thirds of all 24 constitutional Senate seats (16 votes), whereas the Senate majority maintains the denominator excludes senators legally or physically beyond the Court’s jurisdiction (14 votes of 20).',
      sources: [
        {
          publisher: 'Philstar.com',
          position: 'Petitioners seek reinstatement of 16-vote requirement',
          url: 'https://www.philstar.com/headlines',
        },
        {
          publisher: 'Supreme Court of the Philippines',
          position:
            'Dismissed original petition 9-5 on Dec 9, 2026; MR filed Dec 14',
          url: 'https://sc.judiciary.gov.ph/',
        },
      ],
    },
  },
  {
    id: 'stmt-padilla-sc-petition-2026-12-14',
    senatorId: 'robinhood-padilla',
    dateIso: '2026-12-14T11:35:00+08:00',
    displayDatePht: 'Dec 14, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'paraphrase',
    text: 'Co-filed the consolidated Supreme Court petition and December 14 urgent Motion for Reconsideration alongside VP Sara Duterte and Sen. Bong Go challenging the Senate Impeachment Court’s 14-vote conviction rule as unconstitutional.',
    context:
      'Supreme Court legal challenge to the Sept 23 threshold ruling; Rappler separately fact-checked and refuted false online claims on Dec 16 that Padilla was barred from voting.',
    source: {
      publisher: 'Philstar.com',
      title:
        'Duterte, Padilla, Go ask Supreme Court to reconsider 9-5 ruling on conviction threshold',
      publishedDate: 'December 14, 2026',
      url: 'https://www.philstar.com/headlines',
    },
    sourceDisagreement: {
      summary:
        'Viral social media posts claimed Sen. Robin Padilla was prohibited from voting in the impeachment verdict; a December 16 Rappler fact-check confirmed he remains an eligible sitting senator-judge.',
      sources: [
        {
          publisher: 'Rappler',
          position:
            'Fact-check confirmed Padilla is NOT barred from voting in the verdict',
          url: 'https://www.rappler.com/philippines/',
        },
        {
          publisher: 'Senate of the Philippines',
          position: 'Lists Padilla among the 20 active sitting senator-judges',
          url: 'https://web.senate.gov.ph/',
        },
      ],
    },
  },
  {
    id: 'stmt-escudero-penalty-2026-12-15',
    senatorId: 'francis-escudero',
    dateIso: '2026-12-15T18:00:00+08:00',
    displayDatePht: 'Dec 15, 2026',
    issueKeys: ['constitutional_threshold'],
    evidenceType: 'direct_quote',
    originalFilipino:
      'Discretion ng Senado kung iimpose isa lang, or dalawa. It is up to the Senate whether to impose one penalty or both.',
    englishTranslation:
      'It is within the Senate’s discretion whether to impose only one penalty or both (removal from office and perpetual disqualification from holding public office).',
    text: 'Discretion ng Senado kung iimpose isa lang, or dalawa. It is up to the Senate whether to impose one penalty or both.',
    context:
      'Statement on his podcast "Chiz Wiz: Usapang May Laman" clarifying that under Article XI, Section 3(7), the Senate may decide separately on removal from office and perpetual disqualification from public office if a conviction occurs.',
    source: {
      publisher: 'Philippine Daily Inquirer',
      title:
        'Escudero explains Senate discretion on removal vs. perpetual disqualification penalties',
      publishedDate: 'December 15, 2026',
      url: 'https://newsinfo.inquirer.net/',
      quoteOrTimestamp: 'Podcast episode "Chiz Wiz: Usapang May Laman"',
    },
  },
  {
    id: 'stmt-gatchalian-calm-2026-12-16',
    senatorId: 'sherwin-gatchalian',
    dateIso: '2026-12-16T17:15:00+08:00',
    displayDatePht: 'Dec 16, 2026',
    issueKeys: ['constitutional_threshold', 'defense_witness_treatment'],
    evidenceType: 'paraphrase',
    text: 'Urged legislative and public calm following closing arguments on Day 50; during trial sessions he also intervened to maintain floor decorum and strike unparliamentary remarks, and is scheduled to cast his vote last in the alphabetical roll call as Senate President.',
    context:
      'Closing-arguments session (Dec 16, 2026) and Senate President floor stewardship.',
    source: {
      publisher: 'Philstar.com',
      title:
        'Closing arguments wrap up; Senate President Gatchalian calls for calm ahead of Dec 17 vote',
      publishedDate: 'December 16, 2026',
      url: 'https://www.philstar.com/headlines',
    },
  },
];

export const SENATORS: SenatorProfile[] = [
  {
    id: 'bam-aquino',
    rollCallOrder: 1,
    fullName: 'Bam Aquino',
    shortName: 'B. Aquino',
    surname: 'Aquino',
    initials: 'BA',
    portraitUrl: '/senators/bam-aquino.png',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Returning senator and former chair of education and trade committees; scheduled first alphabetically to cast and explain his vote (up to 15 minutes) during the December 17 roll call.',
    shortDescription:
      'Examined public-fund accountability and financial-disclosure documentation during trial sessions.',
    primaryCategory: 'scrutiny',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement based on documented participation in evidentiary hearings examining public-fund accountability and SALN asset-declaration records. Does not predict his verdict vote.',
    documentedTrialPositions: [
      'Participated in sessions examining public-fund accountability and SALN documentation.',
      'Scheduled to open the alphabetical roll-call voting and explanation of votes on December 17, 2026.',
    ],
    topicTags: ['Financial Disclosures', 'Confidential Funds', 'Accountability'],
    latestStatementDate: 'Nov 24, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: {
        issueKey: 'financial_allegations',
        documented: true,
        summary:
          'Participated in evidentiary review of SALN asset-declaration questions and audit documentation.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-bam-aquino-accountability-2026-11-24'],
      },
      confidential_funds: {
        issueKey: 'confidential_funds',
        documented: true,
        summary:
          'Addressed public-fund accountability standards and audit trail requirements during proceedings.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-bam-aquino-accountability-2026-11-24'],
      },
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'alan-peter-cayetano',
    rollCallOrder: 2,
    fullName: 'Alan Peter Cayetano',
    shortName: 'A. Cayetano',
    surname: 'Cayetano',
    initials: 'AC',
    portraitUrl: '/senators/alan-peter-cayetano.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senate Minority Leader · Senator-Judge',
    background:
      'Veteran lawmaker, former House Speaker, and former Foreign Affairs Secretary serving as Senate Minority Leader in the 20th Congress.',
    shortDescription:
      'Questioned evidentiary rules, financial-record authentication, and minority floor boundaries.',
    primaryCategory: 'defense_concerns',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement reflects documented floor interventions scrutinizing prosecution evidentiary procedures, authentication of financial records, and minority questioning rules. Not a prediction of his vote.',
    documentedTrialPositions: [
      'Probed evidentiary procedures and authentication standards for prosecution financial records.',
      'Engaged in floor debates defending minority questioning boundaries and impeachment court rules.',
    ],
    topicTags: ['Evidentiary Rules', 'Minority Rights', 'Court Procedures'],
    latestStatementDate: 'Aug 12, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Questioned authentication standards and evidentiary procedures for prosecution documentary submissions.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-alan-cayetano-rules-2026-08-12'],
      },
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Raised procedural points regarding impeachment court ground rules and minority questioning boundaries.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-alan-cayetano-rules-2026-08-12'],
      },
    },
  },
  {
    id: 'pia-cayetano',
    rollCallOrder: 3,
    fullName: 'Pia Cayetano',
    shortName: 'P. Cayetano',
    surname: 'Cayetano',
    initials: 'PC',
    portraitUrl: '/senators/pia-cayetano.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Lawyer and multi-term senator who previously chaired major Senate finance, health, and sustainable development committees.',
    shortDescription:
      'Expressed procedural reservations over changing the conviction threshold denominator.',
    primaryCategory: 'procedural',
    secondaryCategories: ['mixed'],
    placementRationale:
      'Editorial placement reflects her documented procedural reservations during the September 23 threshold vote, where she did not join the 13-senator majority lowering the threshold to 14.',
    documentedTrialPositions: [
      'Expressed procedural reservations regarding the September 23 motion adjusting the conviction threshold.',
      'Did not join the 13-senator majority vote lowering the threshold from 16 to 14.',
    ],
    topicTags: ['Voting Threshold', 'Procedural Rules'],
    latestStatementDate: 'Sep 23, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Raised procedural reservations during the Sept 23 voting-threshold session and did not vote with the 13-senator majority.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-pia-cayetano-threshold-2026-09-23'],
      },
    },
  },
  {
    id: 'joseph-victor-ejercito',
    rollCallOrder: 4,
    fullName: 'Joseph Victor Ejercito',
    shortName: 'JV Ejercito',
    surname: 'Ejercito',
    initials: 'JE',
    portraitUrl: '/senators/joseph-victor-ejercito.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Multi-term senator and former San Juan mayor focusing on infrastructure, local governance, and Senate ethics oversight.',
    shortDescription:
      'Questioned witnesses on protective protocols and evidentiary procedure with an issue-dependent posture.',
    primaryCategory: 'mixed',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement reflects measured, issue-specific floor questioning regarding witness protocols and hearing procedures without signaling alignment with either side.',
    documentedTrialPositions: [
      'Questioned witnesses on procedural fairness and protective protocols during November evidentiary hearings.',
      'Maintained a non-committal public stance ahead of the December 17 roll-call vote.',
    ],
    topicTags: ['Witness Protocols', 'Procedural Fairness'],
    latestStatementDate: 'Nov 11, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Questioned witnesses on procedural and documentation protocols during November evidentiary sessions.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-ejercito-witness-protocols-2026-11-11'],
      },
      defense_witness_treatment: {
        issueKey: 'defense_witness_treatment',
        documented: true,
        summary:
          'Addressed witness protection and fair-treatment protocols during cross-examination hearings.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-ejercito-witness-protocols-2026-11-11'],
      },
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'francis-escudero',
    rollCallOrder: 5,
    fullName: 'Francis Escudero',
    shortName: 'F. Escudero',
    surname: 'Escudero',
    initials: 'FE',
    portraitUrl: '/senators/francis-escudero.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Impeachment Court Presiding Officer · Senator-Judge',
    background:
      'Lawyer, veteran legislator, and former Senate President designated as Presiding Officer managing courtroom rulings throughout the 50-day impeachment trial.',
    shortDescription:
      'Enforced court rules, dissented against the 14-vote threshold, and noted penalty discretion.',
    primaryCategory: 'procedural',
    secondaryCategories: ['mixed'],
    placementRationale:
      'Editorial placement reflects his formal role as Presiding Officer enforcing courtroom decorum, his lone dissent (13-1-6) preserving the 16-vote constitutional threshold interpretation, and his legal clarification on separate penalty voting.',
    documentedTrialPositions: [
      'Pledged upon taking the chair to uphold fairness and integrity "without fear or favor."',
      'Initially ruled 16 votes (2/3 of 24) were required and cast the lone No vote (13-1-6) against lowering the threshold to 14.',
      'Clarified on Dec 15 that removal from office and perpetual disqualification are discretionary penalties that the Senate could address separately.',
    ],
    topicTags: [
      'Presiding Officer',
      '16 vs 14 Threshold',
      'Penalty Scope',
      'Court Rules',
    ],
    latestStatementDate: 'Dec 15, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Cast the lone dissenting vote (13-1-6) opposing the 14-vote threshold and stated the Senate has discretion on imposing removal alone or both removal and perpetual disqualification.',
        evidenceType: 'direct_quote',
        statementIds: [
          'stmt-escudero-presiding-2026-07-06',
          'stmt-escudero-threshold-2026-09-23',
          'stmt-escudero-penalty-2026-12-15',
        ],
      },
    },
  },
  {
    id: 'sherwin-gatchalian',
    rollCallOrder: 20,
    fullName: 'Sherwin Gatchalian',
    shortName: 'S. Gatchalian',
    surname: 'Gatchalian',
    initials: 'SG',
    portraitUrl: '/senators/sherwin-gatchalian.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senate President · Senator-Judge',
    background:
      'Elected Senate President of the 20th Congress; formally opened the Impeachment Court and scheduled to cast his vote last in the roll call.',
    shortDescription:
      'Emphasized due process, constitutional rules, floor decorum, and calm ahead of the verdict.',
    primaryCategory: 'procedural',
    secondaryCategories: [],
    placementRationale:
      'Editorial placement is anchored in his opening constitutional charge emphasizing due process and fair play, floor interventions striking unparliamentary remarks, and calls for institutional calm.',
    documentedTrialPositions: [
      'Opened the trial on July 6 emphasizing that due process, fair play, and the Constitution must remain paramount.',
      'Intervened to preserve floor decorum and urged calm following December 16 closing arguments.',
    ],
    topicTags: ['Senate President', 'Due Process', 'Courtroom Decorum'],
    latestStatementDate: 'Dec 16, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: {
        issueKey: 'defense_witness_treatment',
        documented: true,
        summary:
          'Stepped in during heated floor exchanges to maintain courtroom decorum and strike unparliamentary remarks.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-gatchalian-calm-2026-12-16'],
      },
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Charged the court on Day 1 to remain faithful to due process, court rules, and the Constitution; urged calm ahead of the Dec 17 roll call.',
        evidenceType: 'direct_quote',
        statementIds: [
          'stmt-gatchalian-opening-2026-07-06',
          'stmt-gatchalian-calm-2026-12-16',
        ],
      },
    },
  },
  {
    id: 'christopher-lawrence-go',
    rollCallOrder: 6,
    fullName: 'Christopher Lawrence Go',
    shortName: 'Bong Go',
    surname: 'Go',
    initials: 'CG',
    portraitUrl: '/senators/christopher-lawrence-go.png',
    portraitCredit: 'Official Commission on Appointments portrait (Public domain)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Re-elected senator and longtime former Special Assistant to former President Rodrigo Duterte; chairs health and sports legislative panels.',
    shortDescription:
      'Co-petitioned the Supreme Court to invalidate the 14-vote conviction threshold.',
    primaryCategory: 'defense_concerns',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement reflects his formal legal filings alongside VP Sara Duterte and Sen. Robin Padilla challenging the Senate’s September 23 ruling lowering the conviction threshold to 14 votes.',
    documentedTrialPositions: [
      'Did not join the September 23 Senate vote lowering the conviction threshold from 16 to 14.',
      'Co-petitioned the Supreme Court with VP Duterte and Sen. Padilla to strike down the 14-vote rule.',
      'Co-filed an urgent Motion for Reconsideration on December 14 after the SC’s 9-5 dismissal.',
    ],
    topicTags: ['Supreme Court Petition', '16-Vote Threshold', 'Constitutional Challenge'],
    latestStatementDate: 'Dec 14, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Co-filed consolidated Supreme Court petitions and a Dec 14 urgent Motion for Reconsideration arguing conviction strictly requires 16 votes (2/3 of 24).',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-bong-go-sc-petition-2026-12-14'],
      },
    },
  },
  {
    id: 'risa-hontiveros',
    rollCallOrder: 7,
    fullName: 'Risa Hontiveros',
    shortName: 'R. Hontiveros',
    surname: 'Hontiveros',
    initials: 'RH',
    portraitUrl: '/senators/risa-hontiveros.png',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Multi-term senator known for public accountability, women and children’s welfare, and Senate oversight investigations.',
    shortDescription:
      'Scrutinized financial disclosure compliance, confidential fund audits, and accountability standards.',
    primaryCategory: 'scrutiny',
    secondaryCategories: [],
    placementRationale:
      'Editorial placement reflects documented trial scrutiny of financial disclosure compliance, confidential-fund audit records, and public accountability allegations.',
    documentedTrialPositions: [
      'Scrutinized accountability records, SALN disclosures, and prior confidential fund audit findings during trial sessions.',
    ],
    topicTags: ['Accountability', 'Financial Disclosures', 'Confidential Funds'],
    latestStatementDate: 'Nov 19, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: {
        issueKey: 'financial_allegations',
        documented: true,
        summary:
          'Examined SALN compliance and unexplained-wealth allegations presented during evidentiary sessions.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-hontiveros-accountability-2026-11-19'],
      },
      confidential_funds: {
        issueKey: 'confidential_funds',
        documented: true,
        summary:
          'Highlighted public-fund accountability standards and audit findings raised in trial records.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-hontiveros-accountability-2026-11-19'],
      },
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'panfilo-lacson',
    rollCallOrder: 8,
    fullName: 'Panfilo Lacson',
    shortName: 'P. Lacson',
    surname: 'Lacson',
    initials: 'PL',
    portraitUrl: '/senators/panfilo-lacson.png',
    portraitCredit: 'Official Commission on Appointments portrait (Public domain)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Veteran senator, former Philippine National Police chief, and longtime budget-scrutiny advocate returning to the Senate in the 20th Congress.',
    shortDescription:
      'Emphasized strict adherence to the evidentiary record and institutional ethics rules.',
    primaryCategory: 'mixed',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement reflects his emphasis on evidentiary standards and legislative ethics oversight while keeping his ultimate verdict judgment undisclosed.',
    documentedTrialPositions: [
      'Emphasized reliance on the verified evidentiary record and Senate ethics standards during trial controversies.',
    ],
    topicTags: ['Evidentiary Record', 'Ethics Oversight'],
    latestStatementDate: 'Nov 25, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Stressed strict evaluation of the formal evidentiary record before rendering judgment.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-lacson-oversight-2026-11-25'],
      },
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Participated in institutional and ethics oversight intersecting trial procedure.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-lacson-oversight-2026-11-25'],
      },
    },
  },
  {
    id: 'manuel-lapid',
    rollCallOrder: 9,
    fullName: 'Manuel Lapid',
    shortName: 'Lito Lapid',
    surname: 'Lapid',
    initials: 'ML',
    portraitUrl: '/senators/manuel-lapid.png',
    portraitCredit: 'Official Commission on Appointments portrait (Public domain)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Multi-term senator and former Pampanga governor sitting as an active member of the 20-member Senate Impeachment Court.',
    shortDescription:
      'Active sitting senator-judge with no verified public floor statements documented on specific trial issues.',
    primaryCategory: 'insufficient',
    secondaryCategories: [],
    placementRationale:
      'Labeled "Insufficient documented evidence" because no verified floor questioning or public statements on the merits of the trial appear in official Senate transcripts or major newsroom archives.',
    documentedTrialPositions: [
      'Insufficient documented evidence: attended as one of the 20 sitting senator-judges without documented public floor speeches on the articles of impeachment.',
    ],
    topicTags: ['Insufficient Documented Evidence'],
    latestStatementDate: null,
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'imee-marcos',
    rollCallOrder: 10,
    fullName: 'Imee Marcos',
    shortName: 'I. Marcos',
    surname: 'Marcos',
    initials: 'IM',
    portraitUrl: '/senators/imee-marcos.png',
    portraitCredit: 'Official Commission on Appointments portrait (Public domain)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Re-elected senator and former Ilocos Norte governor participating in Senate oversight and impeachment sessions.',
    shortDescription:
      'Participated in trial and committee oversight while keeping her individual verdict posture undisclosed.',
    primaryCategory: 'mixed',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement reflects documented institutional participation amid a complex political landscape without verified floor statements committing to prosecution or defense arguments.',
    documentedTrialPositions: [
      'Participated in Senate impeachment court sessions and related oversight committees without pre-announcing a verdict stance.',
    ],
    topicTags: ['Institutional Oversight', 'Undisclosed Vote'],
    latestStatementDate: 'Nov 26, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: {
        issueKey: 'defense_witness_treatment',
        documented: true,
        summary:
          'Participated in sessions and institutional oversight without issuing a pre-verdict endorsement of either panel’s claims.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-imee-marcos-proceedings-2026-11-26'],
      },
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Engaged in procedural sessions while refraining from publicly disclosing her final vote intention.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-imee-marcos-proceedings-2026-11-26'],
      },
    },
  },
  {
    id: 'robinhood-padilla',
    rollCallOrder: 11,
    fullName: 'Robinhood Padilla',
    shortName: 'R. Padilla',
    surname: 'Padilla',
    initials: 'RP',
    portraitUrl: '/senators/robinhood-padilla.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Senator and constitutional-amendments panel chair serving as an eligible sitting senator-judge in the 20th Congress.',
    shortDescription:
      'Co-petitioned the Supreme Court to overturn the 14-vote conviction threshold.',
    primaryCategory: 'defense_concerns',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement is based on his joint Supreme Court petitions and December 14 Motion for Reconsideration alongside VP Duterte and Sen. Go contesting the 14-vote conviction rule.',
    documentedTrialPositions: [
      'Co-petitioned the Supreme Court with VP Duterte and Sen. Go arguing conviction requires 16 votes.',
      'Co-filed an urgent December 14 Motion for Reconsideration after the SC dismissed the petition 9-5.',
      'Confirmed eligible to vote in the verdict (Rappler Dec 16 fact-check refuted claims he was barred).',
    ],
    topicTags: ['Supreme Court Petition', '16-Vote Threshold', 'Voting Eligibility'],
    latestStatementDate: 'Dec 14, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Challenged the Senate’s 14-vote threshold at the Supreme Court and filed a Dec 14 Motion for Reconsideration seeking to enforce a 16-vote rule.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-padilla-sc-petition-2026-12-14'],
      },
    },
  },
  {
    id: 'francis-pangilinan',
    rollCallOrder: 12,
    fullName: 'Francis Pangilinan',
    shortName: 'Kiko Pangilinan',
    surname: 'Pangilinan',
    initials: 'FP',
    portraitUrl: '/senators/francis-pangilinan.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Lawyer, returning multi-term senator, and former Senate Majority Leader with prior impeachment-trial experience.',
    shortDescription:
      'Directly questioned VP Sara Duterte on discrepancies between her SALNs and Audited Financial Statements.',
    primaryCategory: 'scrutiny',
    secondaryCategories: [],
    placementRationale:
      'Editorial placement reflects his direct floor interpellation of Vice President Sara Duterte regarding numerical discrepancies between her 2022–2023 SALNs and Audited Financial Statements.',
    documentedTrialPositions: [
      'Interpellated VP Sara Duterte on the witness stand over discrepancies between her 2022–2023 SALNs and joint tax Audited Financial Statements with Atty. Manases Carpio.',
    ],
    topicTags: ['SALN vs AFS', 'Direct Interpellation', 'Unexplained Wealth'],
    latestStatementDate: 'Nov 18, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: {
        issueKey: 'financial_allegations',
        documented: true,
        summary:
          'Directly questioned VP Sara Duterte under oath on gaps between cash/property figures in her 2022–2023 SALNs and higher figures in Audited Financial Statements.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-pangilinan-saln-afs-2026-11-18'],
      },
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Used tax filings and Audited Financial Statements in the evidentiary record to test asset declarations during witness questioning.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-pangilinan-saln-afs-2026-11-18'],
      },
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'vicente-sotto-iii',
    rollCallOrder: 13,
    fullName: 'Vicente Sotto III',
    shortName: 'Tito Sotto',
    surname: 'Sotto',
    initials: 'VS',
    portraitUrl: '/senators/vicente-sotto-iii.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senate President Pro Tempore · Senator-Judge',
    background:
      'Former Senate President returning as Senate President Pro Tempore in the 20th Congress; veteran of prior Philippine impeachment trials.',
    shortDescription:
      'Participated in procedural oversight and evidentiary review as Senate President Pro Tempore.',
    primaryCategory: 'procedural',
    secondaryCategories: ['mixed'],
    placementRationale:
      'Editorial placement reflects his leadership role in procedural trial oversight and review of threshold rules without making a public pre-verdict vote declaration.',
    documentedTrialPositions: [
      'Participated as Senate President Pro Tempore in overseeing impeachment rules, voting-threshold mechanics, and evidentiary sessions.',
    ],
    topicTags: ['Senate Leadership', 'Procedural Oversight'],
    latestStatementDate: 'Dec 3, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Reviewed evidentiary submissions as an active senator-judge without disclosing a pre-verdict conclusion.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-sotto-record-2026-12-03'],
      },
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Participated in Impeachment Court leadership oversight on voting-threshold and calendar procedures.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-sotto-record-2026-12-03'],
      },
    },
  },
  {
    id: 'erwin-tulfo',
    rollCallOrder: 14,
    fullName: 'Erwin Tulfo',
    shortName: 'E. Tulfo',
    surname: 'Tulfo',
    initials: 'ET',
    portraitUrl: '/senators/erwin-tulfo.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'First-term senator, former broadcast journalist, and former DSWD Secretary.',
    shortDescription:
      'Authored the 14-vote conviction threshold motion and warned a defense witness over evasive answers.',
    primaryCategory: 'procedural',
    secondaryCategories: ['scrutiny'],
    placementRationale:
      'Editorial placement reflects his decisive September 23 procedural motion establishing the 14-vote threshold (approved 13-1-6), alongside sharp floor scrutiny warning a defense witness about contempt.',
    documentedTrialPositions: [
      'Sponsored the September 23 motion setting the two-thirds conviction threshold at 14 votes based on the 20 participating senator-judges.',
      'Warned defense witness Davao City Assessor Jaime Adalin of possible contempt for evasive answers under oath.',
    ],
    topicTags: ['14-Vote Threshold Motion', 'Defense Witness', 'Contempt Warning'],
    latestStatementDate: 'Nov 5, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: {
        issueKey: 'financial_allegations',
        documented: true,
        summary:
          'Pressed Davao City Assessor Jaime Adalin on property valuations and classifications tied to Article II asset declarations.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-erwin-tulfo-adalin-2026-11-05'],
      },
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: {
        issueKey: 'defense_witness_treatment',
        documented: true,
        summary:
          'Sharply warned defense witness Jaime Adalin against evasive answers under oath, citing Senate contempt powers.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-erwin-tulfo-adalin-2026-11-05'],
      },
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Authored the motion approved 13-1-6 arguing absent/detained senators are beyond the Senate’s coercive jurisdiction, setting two-thirds at 14 of 20.',
        evidenceType: 'direct_quote',
        statementIds: ['stmt-erwin-tulfo-threshold-2026-09-23'],
      },
    },
  },
  {
    id: 'raffy-tulfo',
    rollCallOrder: 15,
    fullName: 'Raffy Tulfo',
    shortName: 'R. Tulfo',
    surname: 'Tulfo',
    initials: 'RT',
    portraitUrl: '/senators/raffy-tulfo.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Senator and former public-affairs broadcaster serving his first Senate term.',
    shortDescription:
      'Reprimanded defense counsel for badgering an exhausted witness and scrutinized defense witness credibility.',
    primaryCategory: 'scrutiny',
    secondaryCategories: ['mixed'],
    placementRationale:
      'Editorial placement reflects his direct floor reprimand of defense counsel for repetitive cross-examination and witness intimidation, plus scrutiny of defense witnesses.',
    documentedTrialPositions: [
      'Publicly reprimanded defense counsel on the floor for repetitively badgering an exhausted prosecution witness and intimidating media.',
      'Questioned defense witness credibility and warned evasive witnesses regarding contempt citations.',
    ],
    topicTags: ['Witness Treatment', 'Defense Cross-Examination', 'Court Decorum'],
    latestStatementDate: 'Oct 14, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Intervened during testimony of a prosecution witness to curb prolonged repetitive questioning.',
        evidenceType: 'direct_quote',
        statementIds: ['stmt-raffy-tulfo-badgering-2026-10-14'],
      },
      defense_witness_treatment: {
        issueKey: 'defense_witness_treatment',
        documented: true,
        summary:
          'Called out defense counsel for "badgering" an exhausted witness and intimidating media during cross-examination.',
        evidenceType: 'direct_quote',
        statementIds: ['stmt-raffy-tulfo-badgering-2026-10-14'],
      },
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'joel-villanueva',
    rollCallOrder: 16,
    fullName: 'Joel Villanueva',
    shortName: 'J. Villanueva',
    surname: 'Villanueva',
    initials: 'JV',
    portraitUrl: '/senators/joel-villanueva.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Multi-term senator, former Senate Majority Leader, and former TESDA Director General.',
    shortDescription:
      'Demanded complete BIR alpha lists and official payroll records before closing evidentiary phases.',
    primaryCategory: 'mixed',
    secondaryCategories: ['scrutiny'],
    placementRationale:
      'Editorial placement reflects his focus on securing missing primary tax and payroll records to ensure an adequate documentary basis, without taking a partisan trial posture.',
    documentedTrialPositions: [
      'Intervened during hearings to demand outstanding BIR alpha lists and official payroll records before allowing proceedings to advance.',
    ],
    topicTags: ['BIR Records', 'Payroll Documentation', 'Evidentiary Completeness'],
    latestStatementDate: 'Oct 21, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: {
        issueKey: 'financial_allegations',
        documented: true,
        summary:
          'Pressed for primary BIR alpha lists and payroll records needed to verify income and financial assertions.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-villanueva-bir-records-2026-10-21'],
      },
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: {
        issueKey: 'prosecution_evidence',
        documented: true,
        summary:
          'Demanded outstanding documentary submissions from tax authorities before closing evidentiary review.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-villanueva-bir-records-2026-10-21'],
      },
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'camille-villar',
    rollCallOrder: 17,
    fullName: 'Camille Villar',
    shortName: 'C. Villar',
    surname: 'Villar',
    initials: 'CV',
    portraitUrl: '/senators/camille-villar.jpg',
    portraitCredit: 'Official COMELEC Proclamation portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'First-term senator and former House Deputy Speaker representing Las Piñas.',
    shortDescription:
      'Defended presumption of innocence for detained colleagues during the voting-threshold debate.',
    primaryCategory: 'defense_concerns',
    secondaryCategories: ['procedural'],
    placementRationale:
      'Editorial placement reflects her September 23 floor defense of detained senators’ presumption of innocence and skepticism toward excluding absent members from the constitutional voting denominator.',
    documentedTrialPositions: [
      'Pushed back during the September 23 threshold debate, stating detained senators are not absent by choice and have not been convicted of any crime.',
    ],
    topicTags: ['Quorum & Threshold', 'Presumption of Innocence', 'Detained Colleagues'],
    latestStatementDate: 'Sep 23, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Argued during the Sept 23 threshold debate that detained senators are not absent by choice, have not been convicted, and should not be unfairly called out.',
        evidenceType: 'direct_quote',
        statementIds: ['stmt-camille-villar-detained-2026-09-23'],
      },
    },
  },
  {
    id: 'mark-villar',
    rollCallOrder: 18,
    fullName: 'Mark Villar',
    shortName: 'M. Villar',
    surname: 'Villar',
    initials: 'MV',
    portraitUrl: '/senators/mark-villar.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senator-Judge (20th Congress)',
    background:
      'Senator and former Secretary of Public Works and Highways sitting as one of the 20 active senator-judges.',
    shortDescription:
      'Active sitting senator-judge with no verified public floor statements documented on specific trial issues.',
    primaryCategory: 'insufficient',
    secondaryCategories: [],
    placementRationale:
      'Labeled "Insufficient documented evidence" because he maintained a reserved public posture with no verified floor statements on the articles of impeachment prior to the roll-call vote.',
    documentedTrialPositions: [
      'Insufficient documented evidence: sitting member of the 20-senator Impeachment Court with no documented floor speeches on the substantive charges.',
    ],
    topicTags: ['Insufficient Documented Evidence'],
    latestStatementDate: null,
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: undocumented('constitutional_threshold'),
    },
  },
  {
    id: 'juan-miguel-zubiri',
    rollCallOrder: 19,
    fullName: 'Juan Miguel Zubiri',
    shortName: 'Migz Zubiri',
    surname: 'Zubiri',
    initials: 'JZ',
    portraitUrl: '/senators/juan-miguel-zubiri.jpg',
    portraitCredit: 'Official Senate portrait (Public domain / Wikimedia Commons)',
    senateRole: 'Senate Majority Leader · Senator-Judge',
    background:
      'Veteran senator and former Senate President serving as Senate Majority Leader in the 20th Congress.',
    shortDescription:
      'Coordinated impeachment floor scheduling and procedural sessions as Senate Majority Leader.',
    primaryCategory: 'procedural',
    secondaryCategories: ['mixed'],
    placementRationale:
      'Editorial placement reflects his institutional floor-management role scheduling closing arguments and verdict sessions without publicly signaling his vote.',
    documentedTrialPositions: [
      'Managed floor scheduling and procedural coordination for the Impeachment Court through closing arguments and the December 17 verdict calendar.',
    ],
    topicTags: ['Majority Leader', 'Trial Calendar', 'Procedural Coordination'],
    latestStatementDate: 'Dec 4, 2026',
    officialSenateBioUrl: 'https://web.senate.gov.ph/',
    issueAssessments: {
      financial_allegations: undocumented('financial_allegations'),
      confidential_funds: undocumented('confidential_funds'),
      prosecution_evidence: undocumented('prosecution_evidence'),
      defense_witness_treatment: undocumented('defense_witness_treatment'),
      constitutional_threshold: {
        issueKey: 'constitutional_threshold',
        documented: true,
        summary:
          'Managed procedural floor scheduling through closing arguments and the December 17 verdict session without pre-announcing a vote.',
        evidenceType: 'paraphrase',
        statementIds: ['stmt-zubiri-oversight-2026-12-04'],
      },
    },
  },
];
