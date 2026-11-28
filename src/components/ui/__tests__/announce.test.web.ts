import { announce } from '../announce';

describe('announce on the web', () => {
  it('does nothing, because live regions announce on the web', () => {
    const page = document.body.innerHTML;

    // React Native Web has no announceForAccessibilityWithOptions, so a call to it would throw.
    expect(() => announce('The cars could not be loaded.')).not.toThrow();
    expect(document.body.innerHTML).toBe(page);
  });
});
