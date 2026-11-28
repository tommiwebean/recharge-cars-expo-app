import Head from 'expo-router/head';

type Props = { title: string };

/**
 * Sets the document title from a screen's current state, such as "Car not found" after the data
 * has loaded. The pre-rendered HTML gets its title from the route's `generateMetadata`; this keeps
 * the title right in the browser after that (WCAG 2.4.2).
 */
export function DocumentTitle({ title }: Props) {
  return (
    <Head>
      <title>{title}</title>
    </Head>
  );
}
