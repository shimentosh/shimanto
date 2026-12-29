import {
  CreativeSection,
  HeroSection,
  ManifestoSection,
  NowSection,
  PeopleSection,
  ProductsSection,
  SocialSection,
  ToolsSection,
  WorkSection,
  WritingSection,
} from '@/components/home/sections';
import { FreeResourcesSection } from '@/components/home/free-resources';

/** The products and free-resources sections read the API: re-rendered every 5 minutes (the Docker build has no API). */
export const revalidate = 300;

/**
 * Homepage, brief §4 ①–⑨ (⑩ "As seen in" stays hidden until there is real press; ⑪ is the
 * layout footer). Server-rendered with seed copy; Phase 4 adds the intro, GSAP choreography and
 * the 3D hero scene on top of this markup.
 */
export default function HomePage() {
  return (
    <main id="main">
      <HeroSection />
      <FreeResourcesSection />
      <ManifestoSection />
      <PeopleSection />
      <WorkSection />
      <ToolsSection />
      <ProductsSection />
      <WritingSection />
      <NowSection />
      <CreativeSection />
      <SocialSection />
    </main>
  );
}
