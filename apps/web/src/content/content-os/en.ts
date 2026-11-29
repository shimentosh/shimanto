import type { ContentOsCopy } from './types';

export const en: ContentOsCopy = {
  meta: {
    title: 'Content OS: the AI content machine for growing channels',
    description:
      'Post every day without burning out. Content OS researches, writes, voices and edits your videos, Shorts, carousels and posts inside Claude or Codex, for YouTube, TikTok, Instagram and Facebook. {price}, one-time.',
  },

  nav: {
    links: [
      { href: '#does', label: 'What it does', icon: 'play' },
      { href: '#how', label: 'How it works', icon: 'compass' },
      { href: '#pricing', label: 'Price', icon: 'tag' },
      { href: '#faq', label: 'FAQ', icon: 'chat' },
    ],
    label: 'Content OS sections',
    pages: [
      { href: '/content-os', label: 'Overview', icon: 'home' },
      { href: '/content-os/examples', label: 'Examples', icon: 'eye' },
      { href: '/content-os/features', label: 'Features', icon: 'grid' },
      { href: '/content-os/guides', label: 'Guides', icon: 'book' },
    ],
    buy: 'Order · {price}',
  },

  hero: {
    badge: { name: 'Content OS', text: 'An AI content team in {claude}' },
    offer: 'Launch price',
    title: { line1: 'Post every day.', line2: 'Build your audience.' },
    intro: 'It researches, writes, voices and edits. You review and post.',
    oneTime: 'One-time payment',
    buy: 'Order Content OS · {price}',
    watch: 'Watch the demo',
    order: 'Order now',
    madeFor: 'Makes content for',
    points: [
      { text: 'Set up in 2 minutes', icon: 'clock' },
      { text: 'Lifetime updates', icon: 'repeat' },
      { text: '14-day refund', icon: 'refund' },
    ],
  },

  offer: {
    badge: 'Early-bird',
    text: 'First {limit} buyers pay {price}',
    sale: '{price} for a limited time',
    left: '{remaining} of {limit} left',
    note: 'Applied at checkout, no code to type. After that it’s {regular}.',
    buy: 'Order at {price}',
  },

  bot: {
    name: 'Content OS',
    status: 'runs 3 channels',
    placeholder: 'Ask for a video, a Short, ideas…',
    you: 'You',
    label:
      'An example chat: you ask Content OS for a YouTube video, a Short, a carousel or a post, it reads the channel’s brain and past videos, and replies with the finished files.',
    pause: 'Pause the chat',
    play: 'Play the chat',
    chats: [
      {
        chip: 'YouTube',
        chipIcon: { platform: 'YouTube' },
        prompt: 'Make today’s long video for my channel',
        steps: [
          'Reading the channel’s brain: niche, voice, past videos',
          'Topic picked from what’s working in the niche',
          'Script with sources, chapters and voiceover',
          'Rendered at 16:9, thumbnail included',
        ],
        reply: 'Video, thumbnail, title and description ready. Three Shorts cut from it, too.',
        show: 'youtube',
      },
      {
        chip: 'Short',
        chipIcon: { platform: 'TikTok' },
        prompt: 'Turn this week’s biggest story into a 40-second Short',
        steps: [
          'A hook for the first 2 seconds',
          'Script, voice and 6 scenes',
          'Rendered at 9:16, captions inside the safe areas',
        ],
        reply: 'Ready for TikTok, Reels and Shorts. Want two more angles on it?',
        show: 'reel',
      },
      {
        chip: 'Carousel',
        chipIcon: { platform: 'Instagram' },
        prompt: 'Make a carousel about 5 tasks you should never hand to AI',
        steps: [
          'Checking the last 30 posts so it doesn’t repeat',
          '3 concepts scored, the strongest picked',
          '9 slides designed and checked',
        ],
        reply: 'Done: 9 slides, 2 cover options, caption and hashtags. QA passed.',
        show: 'carousel',
      },
      {
        chip: 'Post',
        chipIcon: { platform: 'Facebook' },
        prompt: 'Write today’s post for the Facebook page',
        steps: [
          'Picked the pillar posted least this week',
          'Hook under 12 words',
          'Graphic in the page’s template, caption and hashtags',
        ],
        reply: 'Post and graphic ready. No made-up facts.',
        show: 'post',
      },
    ],
  },

  shift: {
    eyebrow: 'The shift',
    title: 'You have the ideas.',
    rest: 'You never had the hours.',
    story:
      'Every creator knows the feeling. A notebook full of video ideas, a channel you believe in, and another week that ends with nothing posted. Not because you aren’t good enough. Because one person can’t research, write, voice, edit and design every single day. Content OS is the team you never had.',
    before: {
      label: 'Today',
      items: [
        'Ideas pile up in your notes and never ship',
        'One video eats your whole weekend',
        'You post for a while, disappear, start over',
        'The algorithm forgets you',
      ],
    },
    after: {
      label: 'With Content OS',
      items: [
        'A finished video waits for you every morning',
        'You post every day, on every platform',
        'Your time goes to ideas and your audience',
        'The consistency real growth is built on',
      ],
    },
  },

  does: {
    eyebrow: 'The machine',
    title: 'One machine.',
    rest: 'A whole content team.',
    intro:
      'Everything a growing channel needs, made for you while you think about the next idea. Just ask in plain words.',
    video: {
      label: 'Play the Content OS story (1 min 44 s, no sound)',
      caption: 'One idea to finished videos, in 100 seconds.',
    },
    items: [
      {
        title: 'Clips & Shorts',
        body: 'Long video in, captioned Shorts out.',
        icon: 'layers',
        tone: 'create',
        media: 'podcast',
      },
      {
        title: 'Faceless channels',
        body: 'Script, voice and render. No camera.',
        icon: 'play',
        tone: 'spark',
        media: 'faceless',
      },
      {
        title: 'Talking-head edits',
        body: 'Your footage: cuts, captions, b-roll.',
        icon: 'user',
        tone: 'signal',
        media: 'talking-head',
      },
      {
        title: 'Carousels & posts',
        body: '39 layouts, captions included.',
        icon: 'grid',
        tone: 'build',
        media: 'carousel',
      },
      {
        title: 'AI voice',
        body: 'Voiceover and cloned voices, on your key.',
        icon: 'mic',
        tone: 'idea',
        media: 'host',
      },
      {
        title: 'Research to video',
        body: 'Finds sources, grabs clips, builds the video.',
        icon: 'globe',
        tone: 'signal',
        media: 'newsroom-explainer',
      },
      {
        title: 'Everything Claude can do',
        body: '43 skills and 18 agents on top.',
        icon: 'cpu',
        tone: 'build',
        media: 'mx-code-to-3d',
      },
    ],
    examples: {
      title: 'See all examples',
      body: '{videos} real videos, carousels and posts.',
    },
  },

  examples: {
    meta: {
      title: 'Content OS examples: the videos, carousels and posts it made',
      description:
        'Every demo Content OS has made: {videos} videos in every format, styles, a brand host, real client work, carousels and posts.',
    },
    badge: 'Content OS · examples',
    title: 'Made with Content OS.',
    rest: 'Every one of them.',
    intro: 'Real renders, not mockups. Tap any video to play it.',
    sections: [
      { href: '#demos', label: 'Videos', icon: 'video' },
      { href: '#styles', label: 'Styles', icon: 'palette' },
      { href: '#real', label: 'Client work', icon: 'briefcase' },
      { href: '#memory', label: 'Brand memory', icon: 'cpu' },
      { href: '#posts', label: 'Posts', icon: 'pen' },
      { href: '#commands', label: 'Commands', icon: 'code' },
    ],
    back: 'Back to the offer',
  },

  carousels: {
    eyebrow: 'Carousels',
    title: 'Swipe through real ones.',
    rest: 'In a real brand kit.',
    intro: 'Made by Content OS for Shimanto. Pick one and swipe.',
    pick: 'Pick a carousel',
    slideOf: 'Slide {n} of {total}',
    prev: 'Previous',
    next: 'Next',
    captionLabel: 'Caption',
    note: 'The same carousels run in Bangla on the Bangla page.',
    points: [
      { text: 'Hook to ask, every time', icon: 'target' },
      { text: '3+ layouts per carousel', icon: 'layers' },
      { text: '8 headline options', icon: 'list' },
    ],
  },

  posts: {
    eyebrow: 'Text posts & graphics',
    title: 'A post a day.',
    rest: 'In your face and voice.',
    intro: 'Graphic, caption and hashtags, as one set.',
    note: 'Real posts. Real photos. Real series.',
    readMore: 'Read the caption',
    points: [
      { text: 'Your photos', icon: 'user' },
      { text: 'Series that stick', icon: 'repeat' },
      { text: 'Captions per platform', icon: 'pen' },
    ],
  },

  gallery: {
    eyebrow: 'Every demo',
    title: '{videos} videos. All made in code.',
    rest: 'Pick a style. Press play.',
    intro: 'Every format, with a demo. Yours come out in your brand.',
    all: 'All',
    showMore: 'Show more',
    close: 'Close',
    vertical: '9:16',
    landscape: '16:9',
    wideToo: '16:9 too',
    note: 'Hover to preview. Click to watch.',
  },

  beyond: {
    eyebrow: 'Beyond the formats',
    title: 'If you can picture it,',
    rest: 'it can make it.',
    intro:
      '200+ formats is just the start. Describe a style, show a video you like or hand it your logo.',
    asks: [
      'History channel: hand-painted, like a storybook',
      'Copy the pacing of this Short, not the content',
      'Turn our logo into a mascot that hosts every video',
      'Science explainer as a pencil sketch, line by line',
      'True crime in newsroom style, with cut-out collage',
      'A calm, cinematic look for a finance channel',
    ],
    styles: [
      {
        id: 'hand-painted',
        title: 'Hand-painted',
        body: 'Brush strokes and paper texture, frame by frame.',
      },
      {
        id: 'collage-broll',
        title: 'Collage b-roll',
        body: 'Halftone cut-outs and sliding paper layers.',
      },
      {
        id: 'film-style',
        title: 'Editorial film',
        body: 'Magazine type and calm, cinematic pacing.',
      },
      {
        id: 'newsroom-explainer',
        title: 'Newsroom explainer',
        body: 'Ransom-note type over moving cut-outs.',
      },
      {
        id: 'handdraw-story',
        title: 'Pencil story',
        body: 'A sketchbook story drawn as it plays.',
      },
      {
        id: 'image-to-3d',
        title: 'Photo to 3D',
        body: 'One product photo becomes a spinning 3D model.',
      },
      {
        id: 'code-animation',
        title: 'UI motion',
        body: 'Product moments animated straight from code.',
      },
      {
        id: 'shot-recipe',
        title: 'Shot recipes',
        body: 'Camera moves from a library of 124 recipes.',
      },
      {
        id: 'anidoodle',
        title: 'Doodle animation',
        body: 'Hand-drawn doodles that bounce to life.',
      },
      { id: 'dream-loop', title: 'Dream loop', body: 'Soft line art that loops forever.' },
    ],
    host: {
      title: 'Your logo, as a host',
      body: 'Drawn from the Dot Mirror logo. Every emotion, same character, every time.',
      sheet: 'Mirro’s model sheet',
      emotions: 'Every emotion Mirro can show',
    },
    note: 'Some styles need an optional API key.',
  },

  real: {
    eyebrow: 'Real work',
    title: 'Real reels.',
    rest: 'For a real brand.',
    intro: 'Made for Dot Mirror. Posted as-is.',
  },

  memory: {
    eyebrow: 'Channel memory',
    title: 'It knows each channel.',
    rest: 'Every one gets its own brain.',
    intro:
      'Niche, voice, audience, colours, rules and every past post. Switch pages and watch it change.',
    switchLabel: 'Pick a page',
    categories: [
      'Brand',
      'Audience',
      'Voice',
      'Language',
      'Positioning',
      'Pillars',
      'Products',
      'Goals',
      'Rules',
      'AI instructions',
      'Visual identity',
      'History',
      'Knowledge',
    ],
    hint: 'Drag to turn it. Click to wake it up.',
    labels: {
      voice: 'Voice',
      audience: 'Audience',
      pillars: 'Pillars',
      rule: 'A rule it follows',
      colours: 'Colours',
      fonts: 'Fonts',
      platform: 'Main platform',
      language: 'Language',
    },
    brands: [
      {
        id: 'shimanto',
        name: 'Shimanto',
        logo: 'shimanto',
        handle: '@sh1manto',
        outputs: [
          { label: 'Carousel', media: 'carousel' },
          { label: 'Post', media: 'post' },
          { label: 'Video', media: 'story' },
        ],
        platform: 'Instagram',
        colors: ['#0A7BE0', '#C6F500', '#FAFAF7', '#0C0C0E'],
        fonts: 'Anek Bangla · Hind Siliguri',
        language: 'English and Bangla',
        voice: 'Practical, honest, direct, builder-first',
        audience: 'Business builders: founders, agency owners, SaaS builders',
        pillars:
          'Business · Marketing · Building · AI + Automation · Systems & Scale · Founder journey',
        rule: 'Show real work: what I built, what broke, how I fixed it, the result.',
      },
      {
        id: 'dotmirror',
        name: 'Dot Mirror',
        logo: 'dotmirror',
        handle: '@dotmirrorltd',
        outputs: [
          { label: 'Reel', media: 'real-1' },
          { label: 'Reel', media: 'real-2' },
          { label: 'Brand host', media: 'host' },
        ],
        platform: 'LinkedIn',
        colors: ['#0057FC', '#FFFFFF', '#0B0B0E'],
        fonts: 'Inter',
        language: 'English, SEO terms kept as people say them',
        voice: 'Intelligent, confident, data-driven, analytical',
        audience: 'SaaS founders, agency owners, SEO managers, growth leads',
        pillars:
          'Competitor intelligence · Search & AI · Digital PR · Link value · Business of visibility',
        rule: 'Investigate, don’t report: data, pattern, insight, then what to do.',
      },
    ],
    note: 'Real context from two real pages.',
    visualLabel:
      'An animation of a page’s brand memory: thirteen kinds of context orbit a glowing core and flow into it, and the core sends out carousels, reels and posts in that brand’s colours.',
  },

  abilities: {
    eyebrow: 'Everything it can do',
    title: 'A whole channel team.',
    rest: 'In one bot.',
    groups: [
      {
        title: 'Plan',
        blurb: 'Knows what worked and what’s missing.',
        icon: 'bulb',
        tone: 'spark',
        items: [
          { text: 'Three concepts, scored, the best one picked', icon: 'target' },
          { text: 'Pillar balance and repeat checks', icon: 'chart' },
          { text: 'A playbook of what wins in your niche', icon: 'book' },
          { text: 'Series with their own topics and rules', icon: 'layers' },
          { text: 'Campaigns: one idea, many posts', icon: 'megaphone' },
          { text: 'Posting plan with weekly slots', icon: 'calendar' },
        ],
      },
      {
        title: 'Research',
        blurb: 'Real sources, kept as evidence.',
        icon: 'search',
        tone: 'signal',
        items: [
          { text: 'A real browser: JS pages and sites you’re signed into', icon: 'globe' },
          { text: 'Screenshots and screen recordings of any site', icon: 'monitor' },
          { text: 'YouTube research: views, transcripts, comments', icon: 'play' },
          { text: 'Competitor channels at a glance', icon: 'eye' },
          { text: 'News scan with a business angle', icon: 'megaphone' },
          { text: 'Grabs logos and images, with their source', icon: 'download' },
        ],
      },
      {
        title: 'Go viral',
        blurb: 'Understands why reels spread.',
        icon: 'flask',
        tone: 'create',
        items: [
          { text: 'A viral library of reels you like', icon: 'archive' },
          { text: 'Hook, cuts and pacing measured frame by frame', icon: 'clock' },
          { text: '“Make it like this”: the structure, not the content', icon: 'repeat' },
          { text: 'A virality score before you post', icon: 'chart' },
          { text: 'A critic that scores every series part', icon: 'check' },
          { text: 'Second opinions on hooks and covers', icon: 'users' },
        ],
      },
      {
        title: 'Write',
        blurb: 'Your voice, on every platform.',
        icon: 'pen',
        tone: 'idea',
        items: [
          { text: 'Hooks, headlines and captions', icon: 'pen' },
          { text: 'LinkedIn posts and X threads', icon: 'list' },
          { text: 'Video scripts and storyboards', icon: 'file' },
          { text: 'Repurpose one idea for every platform', icon: 'repeat' },
          { text: 'Learns your rules with /teach', icon: 'spark' },
          { text: 'English, Bangla and more, per page', icon: 'globe' },
        ],
      },
      {
        title: 'Design',
        blurb: 'Your brand kit, every time.',
        icon: 'palette',
        tone: 'build',
        items: [
          { text: 'Carousels in 39 layouts', icon: 'grid' },
          { text: 'Graphics from 30 templates', icon: 'palette' },
          { text: 'AI images: draft, refine, pick', icon: 'spark' },
          { text: 'Edit an image with words', icon: 'pen' },
          { text: 'One photo to a 3D model', icon: 'box' },
          { text: 'A host character drawn from your logo', icon: 'user' },
        ],
      },
      {
        title: 'Video',
        blurb: 'Rendered on your own computer.',
        icon: 'video',
        tone: 'create',
        items: [
          { text: '80+ reel and Shorts formats', icon: 'video' },
          { text: '59 YouTube formats, with Shorts cut from each', icon: 'play' },
          { text: 'Motion graphics and 3D, made in code', icon: 'layers' },
          { text: 'Storyboard first, every shot approved', icon: 'list' },
          { text: 'Full AI video: Veo, Kling, Seedance', icon: 'rocket' },
          { text: 'Runs After Effects for you', icon: 'wrench' },
        ],
      },
      {
        title: 'Voice & sound',
        blurb: 'Words timed to the voice.',
        icon: 'mic',
        tone: 'signal',
        items: [
          { text: 'Voiceover in your cloned voice', icon: 'mic' },
          { text: 'Transcribes any audio, Bangla included', icon: 'file' },
          { text: 'Music and sound effects', icon: 'music' },
          { text: 'Conversations with several voices', icon: 'chat' },
          { text: 'Voice changer and voice isolator', icon: 'repeat' },
          { text: 'One voice for every video on a page', icon: 'lock' },
        ],
      },
      {
        title: 'Check & ship',
        blurb: 'Checked before you ever see it.',
        icon: 'shield',
        tone: 'build',
        items: [
          { text: '28 quality checks, visual review', icon: 'shield' },
          { text: 'Brand guard: colours, fonts, safe areas', icon: 'eye' },
          { text: 'Fact rules: no invented numbers', icon: 'check' },
          { text: 'Blurs emails and phone numbers on screen', icon: 'lock' },
          { text: 'Export packages: media, caption, hashtags', icon: 'download' },
          { text: 'Team sync with roles, a Studio agent, an API lab', icon: 'users' },
        ],
      },
    ],
  },

  how: {
    eyebrow: 'How it works',
    title: 'Running tonight.',
    rest: 'In four steps.',
    intro: '2 minutes to set up, and your AI does most of it. Then you just ask.',
    steps: [
      {
        title: 'Order',
        body: 'Pay once. Your account opens right away.',
        icon: 'cart',
        tone: 'spark',
      },
      {
        title: 'Get GitHub access',
        body: 'Connect GitHub in your account and accept the invite to the private repository.',
        icon: 'github',
        tone: 'signal',
      },
      {
        title: 'Paste one prompt',
        body: 'Open an empty folder in Claude or Codex. Paste the prompt below.',
        icon: 'spark',
        tone: 'idea',
      },
      {
        title: 'Name your channel',
        body: 'Tell it the niche and the language. It sets up the channel’s brain and makes the first video.',
        command: 'Start a history channel on YouTube',
        icon: 'video',
        tone: 'build',
      },
    ],
    prompt: {
      label: 'The install prompt',
      show: 'See the install prompt',
      text: 'Install Content OS in this folder.\n\nMy repository: [paste the link from your GitHub invite]\n\n1. Clone it into this folder with git. If GitHub asks me to sign in, walk me through it.\n2. Check Node.js 22+, pnpm, Git and FFmpeg. Install what’s missing after I say yes.\n3. Run pnpm install, then pnpm exec playwright install chromium.\n4. Copy .env.example to .env.local.\n5. Run pnpm cos doctor and fix everything it flags.\n6. Start the Studio with pnpm dev and give me the link.\n\nOne short line per step. Ask before anything that needs my password or costs money.',
      copy: 'Copy',
      copied: 'Copied',
      note: 'Works in Claude (the desktop app, VS Code or the terminal) and in Codex. Nothing else to install by hand.',
    },
  },

  commands: {
    eyebrow: 'Prefer shortcuts?',
    title: 'One line.',
    rest: 'A day’s work.',
    intro: 'Plain words work. Shortcuts are faster.',
    list: [
      {
        command: '/next-post shimanto',
        does: 'Concepts for the next post, each with its reasoning',
        icon: 'bulb',
        draft: 'Unlock the power of AI for your business today!',
        human: 'I gave AI my 5 worst tasks. It failed at 3.',
        result: '3 concepts, each with a reason',
      },
      {
        command: '/carousels shimanto 10',
        does: 'Ten carousels in one batch, checked and rendered',
        icon: 'grid',
        draft: '10 Amazing Tips To Boost Your Productivity',
        human: 'Do more without hiring more people',
        result: '10 carousels, rendered',
      },
      {
        command: '/video shimanto "launch day" 45s reel',
        does: 'Script, voice, scenes and a finished reel',
        icon: 'video',
        draft: 'Introducing our revolutionary new launch!',
        human: 'We shipped at 2 am. Here’s what broke.',
        result: '45 s reel, 9:16, voice and music',
      },
      {
        command: '/repurpose shimanto <id> --to linkedin-post,x-thread',
        does: 'One idea, rewritten for each platform',
        icon: 'repeat',
        draft: 'Check out our latest post!',
        human: 'Same idea, shaped for how each platform reads.',
        result: 'LinkedIn post + X thread',
      },
      {
        command: '/teach shimanto "never use question hooks"',
        does: 'Feedback that becomes a lasting rule',
        icon: 'spark',
        draft: 'Have you ever wondered why…?',
        human: 'Got it: no question hooks on this page, ever.',
        result: 'Saved as a lasting rule',
      },
      {
        command: '/experience "shipped X, Y broke, fixed with Z"',
        does: 'Your real work, saved as material',
        icon: 'briefcase',
        draft: 'Hard work always pays off.',
        human: 'Payments failed for 2 days. One header fixed it.',
        result: 'Saved as material',
      },
      {
        command: '/news',
        does: 'Relevant news with a business angle',
        icon: 'megaphone',
        draft: 'Huge news in AI this week!',
        human: 'Google changed one thing. Here’s what it means for your clicks.',
        result: '3 stories with a business angle',
      },
      {
        command: '/qa shimanto --all --fix',
        does: 'Check everything and fix what fails',
        icon: 'shield',
        draft: 'Text overflows on slide 4',
        human: 'Slide 4 fixed: the hook is now 9 words.',
        result: 'Every check passed',
      },
    ],
    flow: {
      context: 'Pulls in your context',
      contextItems: ['Voice', 'Audience', 'Past posts', 'Pillars', 'Rules', 'Brand kit'],
      humanize: 'Writes like you, not like AI',
      draft: 'Generic AI',
      yours: 'Your voice',
      output: 'Best version, checked',
      checks: '28 quality checks',
      label: 'Run a shortcut',
    },
  },

  grow: {
    eyebrow: 'Grow',
    title: 'It won’t post for you.',
    rest: 'It makes what gets followed.',
    intro:
      'No auto-posting. Uploading takes a minute. The bot does the hours of work before it, so every video has a real shot at the follow.',
    platforms: ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X', 'Threads'],
    items: [
      {
        title: 'Hooks that stop the scroll',
        body: 'The first 2 seconds are written first, then the rest.',
        icon: 'target',
        tone: 'spark',
      },
      {
        title: 'Original every time',
        body: 'A fresh script and new visuals per video. YouTube and Facebook hold back near-identical, mass-made uploads.',
        icon: 'shield',
        tone: 'build',
      },
      {
        title: 'Never goes quiet',
        body: 'Make a week of videos in one sitting.',
        icon: 'calendar',
        tone: 'signal',
      },
      {
        title: 'Learns what spreads',
        body: 'Save videos you like. It measures their hook, cuts and pacing.',
        icon: 'flask',
        tone: 'create',
      },
      {
        title: 'Never repeats itself',
        body: 'It checks past videos before it picks a topic.',
        icon: 'repeat',
        tone: 'idea',
      },
      {
        title: 'Sized for each platform',
        body: '9:16 for Shorts, Reels and TikTok, 16:9 for YouTube.',
        icon: 'grid',
        tone: 'signal',
      },
      {
        title: 'Facts it can back up',
        body: 'Numbers come from a real source, kept as evidence.',
        icon: 'check',
        tone: 'build',
      },
      {
        title: 'Your files, your channels',
        body: 'Plain files on your computer. No account to lose.',
        icon: 'lock',
        tone: 'spark',
      },
    ],
    note: 'Nobody honest can promise views or monetisation. Content OS makes sure every video deserves them.',
  },

  bots: {
    eyebrow: 'Bring your own bot',
    title: 'Your bot runs it.',
    rest: 'Grok, Claude, any agent.',
    intro:
      'Already have an AI bot? Hand it Content OS. A built-in MCP server lets a Grok bot, a Claude bot or any agent take full control: research, scripts, voice, edits, renders and exports.',
    items: [
      {
        title: 'Full control',
        body: 'The bot gets every Content OS command, from research to the finished file. It reads the rulebook first, so it works the way you set it up.',
        icon: 'cpu',
        tone: 'signal',
      },
      {
        title: 'One bot, one channel',
        body: 'Add a bot in Studio → Bots and it gets its own key and setup text to paste. Remove it and its key stops at once.',
        icon: 'key',
        tone: 'idea',
      },
      {
        title: 'From any computer',
        body: 'Bots can live on their own computers, on your network or through a tunnel. Finished videos and slides come back as download links.',
        icon: 'globe',
        tone: 'build',
      },
      {
        title: 'You still decide',
        body: 'Posting, deleting and settings wait for your word. You see every command each bot ran.',
        icon: 'shield',
        tone: 'spark',
      },
    ],
  },

  pricing: {
    eyebrow: 'Pricing',
    title: 'Pay once.',
    rest: 'Grow for years.',
    plan: 'Content OS',
    priceNote: 'One-time payment',
    offer: 'Launch price',
    includedTitle: 'What you get',
    included: [
      { text: 'The full Content OS source code', icon: 'code' },
      { text: 'Installs with one prompt in Claude or Codex', icon: 'spark' },
      { text: 'The Studio to review and export every video', icon: 'monitor' },
      { text: '43 skills and 18 specialist agents', icon: 'cpu' },
      { text: 'Every video format, headline and motion demo', icon: 'video' },
      { text: 'Private GitHub repository: update with one git pull', icon: 'github' },
      { text: 'Every future update, for life', icon: 'repeat' },
      { text: 'Optional team sync server you can host yourself', icon: 'cloud' },
    ],
    buy: 'Order Content OS',
    comingSoon: 'Coming soon',
    refund: {
      before:
        'Doesn’t work as described and we can’t fix it? You get a full refund within 14 days. See the ',
      link: 'refund policy',
      after: '.',
    },
  },

  reviews: {
    eyebrow: 'Reviews',
    title: 'From people using it.',
    rest: 'In their own words.',
    summary: '{average} out of 5 · {count} reviews',
    one: '{average} out of 5 · 1 review',
  },

  requirements: {
    eyebrow: 'Before you order',
    title: 'What you need.',
    rest: 'Less than you think.',
    items: [
      {
        title: 'Claude (or Codex)',
        body: 'On your own Claude or ChatGPT plan, on a Mac or Windows computer.',
        icon: 'cpu',
        mark: 'claude',
        tone: 'signal',
      },
      {
        title: '2 minutes',
        body: 'Paste one prompt. It installs Node.js, FFmpeg and the rest while you watch.',
        icon: 'clock',
        tone: 'spark',
      },
      {
        title: 'Your own API keys',
        body: 'Optional. Each key you add switches on a power, billed to you by that provider.',
        icon: 'key',
        tone: 'idea',
      },
    ],
    keys: {
      title: 'Optional keys',
      list: [
        { key: 'OpenAI', unlocks: 'AI images' },
        { key: 'ElevenLabs', unlocks: 'Voices, music, sound effects' },
        { key: 'Fish Audio', unlocks: 'A cloned voice' },
        { key: 'SnapGen', unlocks: 'AI video' },
        { key: 'fal.ai', unlocks: '3D models' },
      ],
      note: 'No key, no feature. Paid APIs bill you directly, and it asks before spending.',
    },
  },

  faq: {
    eyebrow: 'FAQ',
    title: 'Good questions.',
    rest: 'Straight answers.',
    list: [
      {
        q: 'What is a cash cow channel?',
        a: 'A channel that grows without a face on camera: history, finance, science, stories, top 10s and the like. The hard part is making good videos, every day, for months. That’s the part Content OS does.',
      },
      {
        q: 'Does it post for me?',
        a: 'No. It stops at export: the video, thumbnail, title, caption and hashtags, ready to upload. Posting takes a minute. Making the video is the part that takes hours.',
      },
      {
        q: 'Will it really grow my channel?',
        a: 'It gives you what growth needs most: good content, every single day. The ideas, the niche and the patience are still yours. No tool can promise numbers or monetisation, and we won’t. YouTube and Facebook hold back mass-produced, near-identical videos, so Content OS writes a fresh script and makes new visuals for every one.',
      },
      {
        q: 'Claude or Codex?',
        a: 'Either. Content OS ships with instructions for both, and you use your own Claude or ChatGPT plan.',
      },
      {
        q: 'Can my own bot run it?',
        a: 'Yes. Content OS comes with an MCP server for bots. Add a bot in Studio → Bots, paste it the setup text, and a Grok bot, a Claude bot or any agent can run a channel end to end. Posting and deleting still wait for you.',
      },
      {
        q: 'Do I need to know how to code?',
        a: 'No. You ask in plain words. If something breaks, ask your AI: it knows the whole project.',
      },
      {
        q: 'What does it cost to run?',
        a: 'Your Claude or ChatGPT plan, plus any optional media APIs you switch on (images, voice, AI video), billed to your own accounts. Content OS itself is a one-time {price}.',
      },
      {
        q: 'Does it work in Bangla?',
        a: 'Yes. Each channel sets its own language, and Bangla gets Bangla-safe type and Bangla transcription.',
      },
    ],
  },

  final: {
    title: 'A year from now,',
    rest: 'you’ll be glad you started today.',
    buy: 'Order Content OS · {price}',
    note: 'One-time payment · One-prompt install · Lifetime updates',
  },

  footer: {
    by: 'Content OS is made by Shimanto.',
    back: 'Back to shimanto.xyz',
    links: [
      { href: '/legal/terms', label: 'Terms' },
      { href: '/legal/privacy', label: 'Privacy' },
      { href: '/legal/refund', label: 'Refunds' },
    ],
  },
};
