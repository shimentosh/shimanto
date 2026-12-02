import { communityLinksOf, mergeCommunityLinks, setupGuidesOf } from './community.js';

const whatsapp = { label: 'WhatsApp group', url: 'https://chat.whatsapp.com/abc' };
const discord = { label: 'Discord', url: 'https://discord.gg/xyz' };

describe('communityLinksOf', () => {
  it('reads stored links', () => {
    expect(communityLinksOf([whatsapp, discord])).toEqual([whatsapp, discord]);
  });

  it('drops malformed entries instead of failing', () => {
    expect(
      communityLinksOf([
        whatsapp,
        { label: '', url: 'https://x.com' },
        { label: 'Plain http', url: 'http://insecure.example.com' },
        { label: 'Script', url: 'javascript:alert(1)' },
        'nope',
        null,
      ]),
    ).toEqual([whatsapp]);
    expect(communityLinksOf(null)).toEqual([]);
    expect(communityLinksOf({})).toEqual([]);
  });
});

describe('mergeCommunityLinks', () => {
  it('keeps order and lists each URL once across products', () => {
    expect(
      mergeCommunityLinks([[whatsapp], [{ ...whatsapp, label: 'Same group' }, discord], []]),
    ).toEqual([whatsapp, discord]);
  });
});

describe('setupGuidesOf', () => {
  it('lists each product’s guide once, in order, and skips products without one', () => {
    expect(
      setupGuidesOf([
        { name: 'Content OS', setupGuideUrl: 'https://shimanto.xyz/content-os/start' },
        { name: 'Templates', setupGuideUrl: null },
        { name: 'Content OS (BD)', setupGuideUrl: 'https://shimanto.xyz/content-os/start' },
        { name: 'Course', setupGuideUrl: 'https://shimanto.xyz/course/start' },
      ]),
    ).toEqual([
      { product: 'Content OS', url: 'https://shimanto.xyz/content-os/start' },
      { product: 'Course', url: 'https://shimanto.xyz/course/start' },
    ]);
  });
});
