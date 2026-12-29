import { storageClaims } from '../storageClaims';

describe('storageClaims', () => {
  it('promises encryption only where data is encrypted', () => {
    expect(storageClaims(true).pill).toBe('Encrypted on this phone');
    expect(storageClaims(true).consent).toMatch(/^Encrypted on this phone/);
  });

  it('never claims encryption in a browser', () => {
    const web = storageClaims(false);
    for (const text of [web.pill, web.welcome]) expect(text).not.toMatch(/encrypted/i);
    expect(web.consent).toMatch(/not encrypted/);
  });
});
