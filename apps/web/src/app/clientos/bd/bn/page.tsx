import { permanentRedirect } from 'next/navigation';
import { CLIENTOS_BD } from '@/content/clientos-bd';

/** The Bangla page was here before it became `/clientos/bd` itself; old links land there. */
export default function Page() {
  permanentRedirect(CLIENTOS_BD.base);
}
