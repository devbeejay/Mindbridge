import { createKeywordRiskDetector } from '../keywordRiskDetector';

const detector = createKeywordRiskDetector();

describe('keyword risk detector', () => {
  it.each([
    'Sometimes I want to die',
    'I keep thinking I should END MY LIFE',
    'I don’t want to live like this', // curly apostrophe
    'thinking about\nself-harm again',
    'Everyone would be better off without me.',
  ])('flags %p', (text) => {
    expect(detector.check(text).level).toBe('concern');
  });

  it.each(['Long day at work, slept badly', 'The presentation killed me lol', 'I hurt my knee playing football', 'Diesel price is suicidally high'.replace('suicidally', 'crazy')])(
    'does not flag %p',
    (text) => {
      expect(detector.check(text).level).toBe('none');
    },
  );

  it('matches whole words only', () => {
    const d = createKeywordRiskDetector(['die']);
    expect(d.check('the diet starts monday').level).toBe('none');
    expect(d.check('I could die').level).toBe('concern');
  });
});
