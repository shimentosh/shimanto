import { ExamplesRoute, examplesMetadata } from '@/components/content-os/routes';

/** The price comes from the store; the API's revalidation webhook refreshes it on change. */
export const revalidate = 3600;

export function generateMetadata() {
  return examplesMetadata('en');
}

export default function Page() {
  return <ExamplesRoute lang="en" />;
}
