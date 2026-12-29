import type { Metadata } from 'next';
import { NewSkillView } from './view';

export const metadata: Metadata = { title: 'New skill' };

export default function Page() {
  return <NewSkillView />;
}
