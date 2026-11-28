import { AccessibilityInfo } from 'react-native';

import { announce } from '../announce';

describe('announce', () => {
  it('queues the message behind what the screen reader is saying', () => {
    const announceWithOptions = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions')
      .mockImplementation(() => {});

    announce('The cars could not be loaded.');

    expect(announceWithOptions).toHaveBeenCalledWith('The cars could not be loaded.', {
      queue: true,
    });
  });
});
