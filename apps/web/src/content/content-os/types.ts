import type { Accent, IconName } from '@shimanto/ui';

/** A short line with its icon. */
export type Point = { text: string; icon: IconName };

/** Real outputs the brand memory visual can show. */
export type OutputMedia = 'carousel' | 'post' | 'story' | 'real-1' | 'real-2' | 'host';

/**
 * Every word on the Content OS sales page and its examples page, per language. The pages render
 * only from this, so a new language is a new copy file plus a route: `en.ts` → `/content-os`,
 * `bn.ts` → `/content-os/bn`. Both languages share one layout; only the words differ.
 * `{price}` is replaced with the live store price; `{videos}`, `{carousels}`, `{posts}` with counts.
 */
export interface ContentOsCopy {
  meta: { title: string; description: string };

  nav: {
    links: Array<{ href: string; label: string; icon: IconName }>;
    /** The dock's accessible name. */
    label: string;
    /** The Content OS pages: overview, features, guides. */
    pages: Array<{ href: string; label: string; icon: IconName }>;
    buy: string;
  };

  /** Above the fold on a phone: the promise, the price, one-time, and the order button. */
  hero: {
    /** The pill above the headline. `{claude}` in `text` becomes the Claude chip (spark + name). */
    badge: { name: string; text: string };
    /** A short offer line beside the price, shown with the struck-through full price. */
    offer?: string;
    title: { line1: string; line2: string };
    intro: string;
    /** Badge beside the price. */
    oneTime: string;
    buy: string;
    /** The second button: jumps to the demo video. */
    watch: string;
    /** Short order label for the sticky bar, beside the price. */
    order: string;
    /** Label before the platform logos under the hero. */
    madeFor: string;
    points: Point[];
  };

  /**
   * Words around the store's automatic offer (set in the admin under Coupons), shown only while
   * it runs. `{price}` is the offer price, `{regular}` the normal one, `{limit}` how many buyers
   * it's for, `{remaining}` how many are left. `badge` is used when the offer has no label.
   */
  offer: {
    badge: string;
    /** With a usage limit ("First 100 buyers pay $39"). */
    text: string;
    /** Under the offer's price, with a usage limit ("First 100 buyers · then $19"). */
    then: string;
    /** Without one ("$39 for a limited time"). */
    sale: string;
    left: string;
    note: string;
    buy: string;
  };

  /** The hero's chat: Content OS shown as a bot you talk to, cycling through real jobs. */
  /** The offer shown once when a visitor is about to leave (desktop: the pointer leaves the page). */
  exit: { label: string; title: string; rest: string; body: string; watch: string; close: string };
  bot: {
    /** Words on the platform mocks the chat replies with (a YouTube card, a Short, a post). */
    mock: { channel: string; handle: string; ready: string; draft: string };
    /** The chat's own section, next to it: the headline, a line, and what comes back. */
    ask: { eyebrow: string; title: string; rest: string; intro: string; points: string[] };
    name: string;
    status: string;
    placeholder: string;
    you: string;
    /** Screen-reader summary of the animated chat. */
    label: string;
    pause: string;
    play: string;
    soundOn: string;
    soundOff: string;
    /** After the last chat: the channel's month, growing ("Example"). */
    finale: {
      intro: string;
      title: string;
      views: string;
      subs: string;
      viral: string;
      example: string;
    };
    chats: Array<{
      /** Short label on the chip that switches to this chat. */
      chip: string;
      /** The chip's icon: a platform's logo (by name) or an icon. */
      chipIcon: { platform: string } | { icon: IconName };
      prompt: string;
      /** What it does before answering, one line each. */
      steps: string[];
      reply: string;
      /** Which real output to attach. */
      show: 'carousel' | 'reel' | 'post' | 'youtube';
    }>;
  };

  /**
   * The transformation, told as a story: the creator's life today, and with Content OS. Sells
   * the change, not the tool. Hope, never a promised number.
   */
  shift: {
    eyebrow: string;
    title: string;
    rest: string;
    /** One line under the headline; the mock dashboard says the rest. */
    story: string;
    /** The team at work beside the growing channel: five roles, each with what it is doing. */
    team: { title: string; live: string; roles: Array<{ name: string; doing: string }> };
    /** An example channel's dashboard: views flat, then climbing once Content OS starts. */
    mock: {
      label: string;
      channel: string;
      handle: string;
      example: string;
      views: string;
      viewsGrowth: string;
      subs: string;
      subsGrowth: string;
      posted: string;
      postedValue: string;
      start: string;
      before: string;
      after: string;
      toasts: [{ platform: string; text: string }, { platform: string; text: string }];
    };
  };

  /** What it does, video first: the demo film, one card per job, and the way to the examples. */
  does: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    video: { label: string; caption: string };
    /**
     * One card per job: `media` is `card:<id>` for the loop made for that card (CARD_DEMOS), a
     * format or style id from demos.json, `host` for the brand host, or `carousel` for this page's
     * first carousel.
     */
    items: Array<{ title: string; body: string; icon: IconName; tone: Accent; media: string }>;
    /** The last card: a link to the examples page. `{videos}` is the demo count. */
    examples: { title: string; body: string };
  };

  /** The examples page: everything Content OS has made, kept off the sales page. */
  examples: {
    meta: { title: string; description: string };
    badge: string;
    title: string;
    rest: string;
    intro: string;
    sections: Array<{ href: string; label: string; icon: IconName }>;
    back: string;
  };

  carousels: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    pick: string;
    slideOf: string;
    prev: string;
    next: string;
    captionLabel: string;
    note: string;
    points: Point[];
  };

  posts: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    note: string;
    readMore: string;
    points: Point[];
  };

  gallery: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    all: string;
    showMore: string;
    close: string;
    vertical: string;
    landscape: string;
    /** Badge on a format that also comes in 16:9. */
    wideToo: string;
    note: string;
  };

  real: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
  };

  /** Past the catalogue: styles, a brand host, "make it like this", anything you describe. */
  beyond: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    /** Things to ask for, shown as chat bubbles. */
    asks: string[];
    /** One per style clip; `id` matches the clip in demos.json. */
    styles: Array<{ id: string; title: string; body: string }>;
    host: { title: string; body: string; sheet: string; emotions: string };
    note: string;
  };

  /**
   * Brand memory: a 3D "brain" of the context Content OS keeps per page, with real pages to
   * switch between. Each page's facts come from its own context files.
   */
  memory: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    switchLabel: string;
    /** The context categories orbiting the core. */
    categories: string[];
    /** Hint under the visual (drag to turn it). */
    hint: string;
    labels: {
      voice: string;
      audience: string;
      pillars: string;
      rule: string;
      colours: string;
      fonts: string;
      platform: string;
      language: string;
    };
    brands: Array<{
      id: string;
      name: string;
      /** Which logo to show. */
      logo: 'shimanto' | 'dotmirror';
      handle: string;
      /** Real work it made for this page, shown as the brain's output (keys into demos). */
      outputs: Array<{ label: string; media: OutputMedia }>;
      /** Brand name of the platform (its logo is looked up by it). */
      platform: string;
      colors: string[];
      fonts: string;
      language: string;
      voice?: string;
      audience?: string;
      pillars?: string;
      rule?: string;
    }>;
    note: string;
    /** Screen-reader description of the animation. */
    visualLabel: string;
  };

  /** Everything it can do, in four groups. */
  abilities: {
    eyebrow: string;
    title: string;
    rest: string;
    groups: Array<{ title: string; blurb: string; icon: IconName; tone: Accent; items: Point[] }>;
  };

  /** The install: who gets access, then one prompt pasted into Claude Code or Codex. */
  how: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    /** One short line per step, over its picture. `who` does it: you, or your AI. */
    steps: Array<{
      title: string;
      body: string;
      command?: string;
      icon: IconName;
      tone: Accent;
      who: 'you' | 'ai';
    }>;
    /** The chip on each step saying who does it. */
    who: { you: string; ai: string };
    /** Words inside the step pictures (see how-visuals.tsx). */
    visual: {
      paid: string;
      account: string;
      private: string;
      accepted: string;
      prompt: string;
      setup: [string, string, string];
      video: string;
      ready: string;
    };
    /** The one prompt that clones and sets everything up, folded away until opened. */
    prompt: {
      label: string;
      show: string;
      text: string;
      copy: string;
      copied: string;
      note: string;
    };
  };

  commands: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    /** Per command: a generic AI line, the same idea in the page's voice, and what you get. */
    list: Array<{
      command: string;
      does: string;
      icon: IconName;
      draft: string;
      human: string;
      result: string;
    }>;
    flow: {
      context: string;
      contextItems: string[];
      humanize: string;
      draft: string;
      yours: string;
      output: string;
      checks: string;
      label: string;
    };
  };

  /** It doesn't post for you; it makes what grows followers. Platform names map to their logos. */
  grow: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    platforms: string[];
    items: Array<{ title: string; body: string; icon: IconName; tone: Accent }>;
    note: string;
  };

  /** Bring your own bot: Content OS's MCP server lets a Grok bot or any agent run it. */
  bots: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    /** The picture: the bots on one side, the built-in MCP server, and the jobs it can run. */
    visual: {
      bots: string;
      any: string;
      server: string;
      built: string;
      does: string;
      jobs: string[];
      back: string;
    };
    items: Array<{ title: string; body: string; icon: IconName; tone: Accent }>;
  };

  /**
   * The wall: videos made with Content OS (made.ts) and other creators' reels as inspiration
   * (inspiration.ts) in one grid. The intro and every card must say which is which.
   */
  made: {
    eyebrow: string;
    title: string;
    rest: string;
    intro: string;
    all: string;
    /** The filter and the badge on videos made with the product. */
    madeWith: string;
    /** The filter for other creators' reels. */
    viral: string;
    /** Credit on another creator's reel; `{name}` is the account. */
    by: string;
    more: string;
    close: string;
    /** What the system was used for: the tag on each video made with it. */
    uses: Record<'faceless' | 'reels' | 'clipping' | 'talking' | 'carousel', string>;
    play: string;
    /** Opens the video on its platform; `{platform}` is its name. */
    open: string;
  };

  pricing: {
    eyebrow: string;
    title: string;
    rest: string;
    plan: string;
    priceNote: string;
    /** An offer beside the price, with the full price struck through (the Bangladesh page). */
    offer?: string;
    /** Heading over the list of what's included. */
    includedTitle: string;
    included: Point[];
    /** Where people get help: the community group and channels, open to everyone. */
    community: {
      title: string;
      body: string;
      channels: string[];
      /** The community is open to anyone: a line inviting them in before they buy. */
      openNow: string;
    };
    buy: string;
    comingSoon: string;
    refund: { before: string; link: string; after: string };
  };

  /**
   * Reviews from customers, approved in the admin. The section hides itself until there's one.
   * `{count}` is the number of reviews, `{average}` the average rating.
   */
  reviews: {
    eyebrow: string;
    title: string;
    rest: string;
    verified: string;
    /** "via {source}" */
    via: string;
    /** "Based on {count} reviews" */
    basedOn: string;
    basedOnOne: string;
  };

  /** Before you order: three things, then the optional keys. */
  requirements: {
    eyebrow: string;
    title: string;
    rest: string;
    /** `mark: 'claude'` shows Claude's spark in place of the icon. */
    items: Array<{ title: string; body: string; icon: IconName; tone: Accent; mark?: 'claude' }>;
    keys: { title: string; list: Array<{ key: string; unlocks: string }>; note: string };
  };

  faq: { eyebrow: string; title: string; rest: string; list: Array<{ q: string; a: string }> };

  final: { title: string; rest: string; buy: string; note: string };

  footer: {
    /** The secure-payment block: a label, and one line under the marks. */
    secure: { title: string; note: string };
    by: string;
    back: string;
    links: Array<{ href: string; label: string }>;
  };
}
