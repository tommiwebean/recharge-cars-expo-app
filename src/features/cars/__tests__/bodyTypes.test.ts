import { formatBodyType } from '../bodyTypes';

describe('formatBodyType', () => {
  it.each([
    ['suv', 'SUV'],
    ['estate', 'Estate'],
    ['sedan', 'Sedan'],
  ] as const)('labels %s as %s', (bodyType, label) => {
    expect(formatBodyType(bodyType)).toBe(label);
  });
});
