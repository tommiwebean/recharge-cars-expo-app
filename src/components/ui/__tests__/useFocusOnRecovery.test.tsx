import { render } from '@testing-library/react-native';

import { Heading } from '../Heading';
import { moveFocus } from '../moveFocus';
import { useFocusOnRecovery } from '../useFocusOnRecovery';

jest.mock('../moveFocus');

type Status = Parameters<typeof useFocusOnRecovery>[0];

function Page({ status }: { status: Status }) {
  const heading = useFocusOnRecovery(status);

  return (
    <Heading level={1} ref={heading}>
      Learn about XC90 Recharge plug-in hybrid
    </Heading>
  );
}

async function renderStatuses(...statuses: Status[]) {
  const [first, ...rest] = statuses;
  if (first === undefined) throw new Error('No status to render');
  const { rerender } = await render(<Page status={first} />);
  for (const status of rest) await rerender(<Page status={status} />);
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useFocusOnRecovery', () => {
  it('moves the focus to the heading when the page recovers from a load error', async () => {
    await renderStatuses('error', 'success');

    expect(moveFocus).toHaveBeenCalledTimes(1);
    expect(moveFocus).toHaveBeenCalledWith(expect.anything());
  });

  it.each<[string, Status[]]>([
    ['a first load', ['loading', 'success']],
    ['an error that lasts', ['error', 'error']],
    ['a page that loaded without trouble', ['success', 'success']],
  ])('leaves the focus alone after %s', async (_name, statuses) => {
    await renderStatuses(...statuses);

    expect(moveFocus).not.toHaveBeenCalled();
  });
});
