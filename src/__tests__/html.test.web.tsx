import { renderToStaticMarkup } from 'react-dom/server';

import Root from '@/app/+html';

function renderShell() {
  return renderToStaticMarkup(
    <Root>
      <div id="page" />
    </Root>,
  );
}

describe('the HTML shell', () => {
  it('tells a browser without JavaScript that the page needs it, before the page', () => {
    expect(renderShell()).toMatch(
      /<noscript><p[^>]*>Recharge cars needs JavaScript to show the cars\.<\/p><\/noscript><div id="page"><\/div>/,
    );
  });

  it("keeps the language, the viewport and the scroll reset of Expo's default", () => {
    const html = renderShell();

    expect(html).toContain('<html lang="en">');
    expect(html).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no"/>',
    );
    expect(html).toContain('<style id="expo-reset">');
  });
});
