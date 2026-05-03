import { money, shortDate } from '../utils/format';

describe('format utils', () => {
  it('formats money for INR-style display', () => {
    expect(money(25000)).toBe('Rs. 25,000');
  });

  it('formats missing dates safely', () => {
    expect(shortDate()).toBe('-');
  });
});
