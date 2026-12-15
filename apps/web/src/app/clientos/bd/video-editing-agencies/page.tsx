import { NichePage, nicheMetadata } from '@/components/clientos/niche/niche-route';

/** The price comes from the store; the API's revalidation webhook refreshes it on change. */
export const revalidate = 3600;

/** ClientOS for one kind of Bangladeshi buyer, in Bangla, for Facebook ad traffic. */
export const generateMetadata = () => nicheMetadata('video-editing-agencies');

export default function Page() {
  return <NichePage slug="video-editing-agencies" />;
}
