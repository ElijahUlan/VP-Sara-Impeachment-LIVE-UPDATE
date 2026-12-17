import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { SENATORS, STATEMENTS } from '../data/senatorsData';
import {
  buildIssueComparison,
  buildOfficialVerdictLedger,
  filterSenators,
  filterStatements,
  groupSenatorsByCategory,
  validateSenatorDataset,
} from './senateDivide';
import type { SenatorVote } from './types';

const REQUIRED_20_SENATORS = [
  'Francis Escudero',
  'Sherwin Gatchalian',
  'Vicente Sotto III',
  'Juan Miguel Zubiri',
  'Alan Peter Cayetano',
  'Bam Aquino',
  'Pia Cayetano',
  'Joseph Victor Ejercito',
  'Christopher Lawrence Go',
  'Risa Hontiveros',
  'Panfilo Lacson',
  'Manuel Lapid',
  'Imee Marcos',
  'Robinhood Padilla',
  'Francis Pangilinan',
  'Erwin Tulfo',
  'Raffy Tulfo',
  'Joel Villanueva',
  'Camille Villar',
  'Mark Villar',
];

test('dataset includes all 20 required senator-judges and passes integrity validation', () => {
  const result = validateSenatorDataset(SENATORS, STATEMENTS);
  assert.equal(result.valid, true, result.errors.join('; '));

  const names = new Set(SENATORS.map((s) => s.fullName));
  for (const requiredName of REQUIRED_20_SENATORS) {
    assert.equal(
      names.has(requiredName),
      true,
      `Missing required senator: ${requiredName}`,
    );
  }
});

test('all 20 senator portrait files exist in public/senators with valid image bytes and Senate President votes last', () => {
  for (const senator of SENATORS) {
    const filePath = path.join(
      process.cwd(),
      'public',
      senator.portraitUrl.replace(/^\//, ''),
    );
    assert.equal(
      fs.existsSync(filePath),
      true,
      `Missing portrait file for ${senator.fullName}: ${filePath}`,
    );
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 5000, `Portrait file too small for ${senator.fullName}`);
    const isPng = buf[0] === 0x89 && buf[1] === 0x50;
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
    assert.ok(
      isPng || isJpg,
      `Portrait for ${senator.fullName} is neither valid PNG nor JPEG`,
    );
  }

  const gatchalian = SENATORS.find((s) => s.id === 'sherwin-gatchalian');
  assert.equal(gatchalian?.rollCallOrder, 20);
});

test('every Filipino quotation includes both original wording and separate English translation', () => {
  const filipinoQuotes = STATEMENTS.filter((s) => Boolean(s.originalFilipino));
  assert.ok(filipinoQuotes.length >= 2);
  for (const quote of filipinoQuotes) {
    assert.ok(quote.originalFilipino && quote.originalFilipino.length > 10);
    assert.ok(quote.englishTranslation && quote.englishTranslation.length > 10);
    assert.notEqual(quote.originalFilipino, quote.englishTranslation);
  }
});

test('groupSenatorsByCategory partitions all 20 senators including insufficient evidence', () => {
  const grouped = groupSenatorsByCategory(SENATORS);
  const total =
    grouped.scrutiny.length +
    grouped.mixed.length +
    grouped.defense_concerns.length +
    grouped.procedural.length +
    grouped.insufficient.length;
  assert.equal(total, 20);
  assert.ok(grouped.insufficient.length >= 2);
});

test('filterSenators supports text search, category filter, and documented issue filter', () => {
  const tulfoMatches = filterSenators(SENATORS, { query: 'Tulfo' });
  assert.equal(tulfoMatches.length, 2);

  const salnDocumented = filterSenators(SENATORS, {
    issueKey: 'financial_allegations',
  });
  assert.ok(salnDocumented.some((s) => s.id === 'francis-pangilinan'));
  assert.equal(
    salnDocumented.some((s) => s.id === 'manuel-lapid'),
    false,
  );
});

test('filterStatements filters accurately by senator and issue in reverse chronological order', () => {
  const escuderoThreshold = filterStatements(STATEMENTS, {
    senatorId: 'francis-escudero',
    issueKey: 'constitutional_threshold',
  });
  assert.ok(escuderoThreshold.length >= 2);
  for (let i = 1; i < escuderoThreshold.length; i++) {
    assert.ok(
      Date.parse(escuderoThreshold[i - 1].dateIso) >=
        Date.parse(escuderoThreshold[i].dateIso),
    );
  }
});

test('buildIssueComparison cleanly separates documented senators from undocumented senators', () => {
  const comparison = buildIssueComparison(SENATORS, 'confidential_funds');
  assert.equal(
    comparison.documented.length + comparison.undocumented.length,
    20,
  );
  assert.ok(comparison.undocumented.some((s) => s.id === 'mark-villar'));
});

test('buildOfficialVerdictLedger never predicts votes and prevents sibling surname collisions', () => {
  const emptyLedger = buildOfficialVerdictLedger(SENATORS, []);
  assert.equal(emptyLedger.length, 20);
  assert.ok(
    emptyLedger.every((row) => row.voteCategory === 'NOT_YET_RECORDED'),
  );

  const sampleOfficialVotes: SenatorVote[] = [
    {
      senatorName: 'Erwin Tulfo',
      vote: 'GUILTY',
      recordedAtPht: 'Dec 17, 2026, 2:15 PM PHT',
      sourceName: 'Senate of the Philippines',
      sourceUrl: 'https://web.senate.gov.ph/',
    },
  ];
  const ledgerWithOne = buildOfficialVerdictLedger(
    SENATORS,
    sampleOfficialVotes,
  );
  const erwin = ledgerWithOne.find((r) => r.senatorId === 'erwin-tulfo');
  const raffy = ledgerWithOne.find((r) => r.senatorId === 'raffy-tulfo');
  assert.equal(erwin?.voteCategory, 'GUILTY');
  assert.equal(raffy?.voteCategory, 'NOT_YET_RECORDED');
});
