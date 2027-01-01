import type { Metadata } from 'next';
import { ArticlesView } from './view';

export const metadata: Metadata = { title: 'Articles' };

export default function Page() {
  return <ArticlesView />;
}
