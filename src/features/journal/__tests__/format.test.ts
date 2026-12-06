import { entryDateLabel, splitEntry, wordCount } from '../format';

describe('journal formatting', () => {
  it('uses the first line as the title', () => {
    expect(splitEntry('Slept badly again\nWoke up three times.')).toEqual({ title: 'Slept badly again', preview: 'Woke up three times.' });
  });

  it('splits a long single paragraph at its first sentence', () => {
    const s = splitEntry('Today was heavy at work and at home. I kept thinking about the meeting and could not switch off.');
    expect(s.title).toBe('Today was heavy at work and at home.');
    expect(s.preview).toBe('I kept thinking about the meeting and could not switch off.');
  });

  it('counts words', () => {
    expect(wordCount('  ')).toBe(0);
    expect(wordCount('one  two\nthree')).toBe(3);
  });

  it('labels today and yesterday', () => {
    const now = new Date(2026, 11, 6, 21, 0);
    expect(entryDateLabel(new Date(2026, 11, 6, 20, 15).toISOString(), now)).toMatch(/^Today · /);
    expect(entryDateLabel(new Date(2026, 11, 5, 9, 0).toISOString(), now)).toMatch(/^Yesterday · /);
  });
});
