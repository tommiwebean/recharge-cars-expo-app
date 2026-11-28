import { render, screen } from '@testing-library/react';

import { Heading } from '../Heading';
import { VisuallyHidden } from '../VisuallyHidden';

function renderHiddenHeading() {
  render(
    <VisuallyHidden>
      <Heading level={1}>Recharge cars</Heading>
    </VisuallyHidden>,
  );
  return screen.getByRole('heading', { level: 1, name: 'Recharge cars' });
}

describe('VisuallyHidden on the web', () => {
  it('keeps its content in the document for assistive technology', () => {
    expect(renderHiddenHeading().tagName).toBe('H1');
  });

  it('hides its content from view with the sr-only technique', () => {
    const style = renderHiddenHeading().parentElement?.style;

    expect(style?.position).toBe('absolute');
    expect(style?.width).toBe('1px');
    expect(style?.height).toBe('1px');
    expect(style?.overflow).toBe('hidden');
    expect(style?.clip).toBe('rect(0px, 0px, 0px, 0px)');
    expect(style?.whiteSpace).toBe('nowrap');
  });
});
