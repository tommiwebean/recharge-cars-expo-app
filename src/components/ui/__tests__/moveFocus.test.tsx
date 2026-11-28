import { render } from '@testing-library/react-native';
import { createRef } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';

import { Heading } from '../Heading';
import { moveFocus } from '../moveFocus';

describe('moveFocus', () => {
  it("moves the screen reader's focus to the element", async () => {
    const sendAccessibilityEvent = jest
      .spyOn(AccessibilityInfo, 'sendAccessibilityEvent')
      .mockImplementation(() => {});
    const ref = createRef<HostInstance>();
    await render(
      <Heading level={1} ref={ref}>
        Learn about XC90 Recharge plug-in hybrid
      </Heading>,
    );
    if (ref.current === null) throw new Error('The heading has no element');

    moveFocus(ref.current);

    expect(sendAccessibilityEvent).toHaveBeenCalledWith(ref.current, 'focus');
  });
});
