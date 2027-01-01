import type { SkillAgent, SkillCategory } from '@shimanto/types';

/**
 * Search copy for the skills library's landing pages: one per category (/skills/category/…) and
 * one per AI tool (/skills/for/…). Each page targets what people actually type, e.g. "claude code
 * skills for video", so a new skill uploaded to a shelf lands on a page that can rank.
 */
export const categorySeo: Record<
  SkillCategory,
  { title: string; h1: string; intro: string; keywords: string[] }
> = {
  content: {
    title: 'Free AI Content Skills for Claude Code',
    h1: 'AI skills for content creators',
    intro:
      'Skills that turn one idea into posts, carousels, captions, threads and a full content calendar. Drop one into Claude Code and ask for the job in plain words.',
    keywords: [
      'content creation',
      'social media posts',
      'carousels',
      'captions',
      'content calendar',
    ],
  },
  video: {
    title: 'Free AI Video Skills for Claude Code',
    h1: 'AI skills for video',
    intro:
      'Skills that write scripts, plan reels and YouTube videos, and even render motion graphics and promos by code. No editing app, no templates.',
    keywords: ['video scripts', 'motion graphics', 'reels', 'youtube', 'video editing'],
  },
  marketing: {
    title: 'Free AI Marketing Skills for Claude Code',
    h1: 'AI skills for marketing',
    intro:
      'Skills for ads, funnels, launches, landing pages and email sequences. Each one follows a proven process, so the agent works like a marketer, not a guesser.',
    keywords: [
      'ad copy',
      'marketing funnels',
      'product launch',
      'email marketing',
      'landing pages',
    ],
  },
  seo: {
    title: 'Free AI SEO Skills for Claude Code',
    h1: 'AI skills for SEO',
    intro:
      'Skills for keyword research, SEO articles, technical audits, schema markup and internal links. Run a full SEO workflow from your terminal.',
    keywords: [
      'keyword research',
      'seo audit',
      'seo articles',
      'schema markup',
      'internal linking',
    ],
  },
  design: {
    title: 'Free AI Design Skills for Claude Code',
    h1: 'AI skills for design',
    intro:
      'Skills for brand kits, layouts, social graphics and visuals made in code. Consistent, on-brand design without opening a design app.',
    keywords: ['brand kit', 'social graphics', 'ui design', 'visual design', 'svg'],
  },
  writing: {
    title: 'Free AI Writing Skills for Claude Code',
    h1: 'AI skills for writing',
    intro:
      'Skills for copywriting, docs, scripts, newsletters and editing. They give the agent a voice and a structure, so the writing sounds human.',
    keywords: ['copywriting', 'newsletters', 'editing', 'documentation', 'scripts'],
  },
  development: {
    title: 'Free AI Coding Skills for Claude Code',
    h1: 'AI skills for developers',
    intro:
      'Skills for code reviews, tests, refactors, debugging and deploys. Teach the agent how your team ships, once, and it follows every time.',
    keywords: ['code review', 'testing', 'debugging', 'refactoring', 'deployment'],
  },
  automation: {
    title: 'Free AI Automation Skills for Claude Code',
    h1: 'AI skills for automation',
    intro:
      'Skills that build workflows, agents and integrations: scrape, sync, schedule and connect your tools without writing the glue code yourself.',
    keywords: ['workflow automation', 'ai agents', 'integrations', 'scraping', 'n8n'],
  },
  business: {
    title: 'Free AI Business Skills for Claude Code',
    h1: 'AI skills for business',
    intro:
      'Skills for sales, proposals, client work, finance and operations. The everyday jobs of running a business, done by your AI agent.',
    keywords: ['sales', 'proposals', 'client management', 'finance', 'operations'],
  },
  research: {
    title: 'Free AI Research Skills for Claude Code',
    h1: 'AI skills for research',
    intro:
      'Skills for market research, competitor analysis and data digging, with sources. Ask a question, get a report you can act on.',
    keywords: ['market research', 'competitor analysis', 'data analysis', 'reports', 'sources'],
  },
  productivity: {
    title: 'Free AI Productivity Skills for Claude Code',
    h1: 'AI skills for productivity',
    intro:
      'Skills for planning, notes, inbox and daily work. Small helpers that save an hour a day, every day.',
    keywords: ['planning', 'notes', 'task management', 'daily routine', 'personal productivity'],
  },
};

export const agentSeo: Record<
  SkillAgent,
  { title: string; h1: string; intro: string; install: string[] }
> = {
  'claude-code': {
    title: 'Free Claude Code Skills (SKILL.md) to Download',
    h1: 'Free Claude Code skills',
    intro:
      'Ready-made Agent Skills for Claude Code: each is a SKILL.md (sometimes with scripts) that teaches Claude one job. Download, drop it in your skills folder, and ask.',
    install: [
      'Download the skill free with your email.',
      'Put it in ~/.claude/skills/<skill-name>/ (or .claude/skills/ inside one project).',
      'Start Claude Code and ask for the job. Claude loads the skill by itself when it fits.',
    ],
  },
  claude: {
    title: 'Free Skills for the Claude App',
    h1: 'Free skills for the Claude app',
    intro:
      'Skills you can add to Claude on the web and desktop. Upload the skill and Claude uses it whenever your request matches.',
    install: [
      'Download the skill free with your email.',
      'In the Claude app, open the skills settings and upload the zip.',
      'Ask for the job in a chat. Claude uses the skill when it fits.',
    ],
  },
  codex: {
    title: 'Free Skills for OpenAI Codex',
    h1: 'Free skills for Codex',
    intro:
      'Skills that also run in OpenAI Codex: the same SKILL.md format, a folder per skill, picked up when your task matches.',
    install: [
      'Download the skill free with your email.',
      'Put the folder where Codex keeps its skills.',
      'Ask Codex for the job in plain words.',
    ],
  },
  gemini: {
    title: 'Free Skills for Gemini CLI',
    h1: 'Free skills for Gemini CLI',
    intro:
      'Skills that work with Google’s Gemini CLI. Add the instructions to Gemini and it follows the same step-by-step process.',
    install: [
      'Download the skill free with your email.',
      'Add it where Gemini CLI keeps skills or instructions.',
      'Ask Gemini for the job in plain words.',
    ],
  },
  cursor: {
    title: 'Free Skills and Rules for Cursor',
    h1: 'Free skills for Cursor',
    intro:
      'Skills you can use in Cursor’s agent as project rules: the same proven steps, inside your editor.',
    install: [
      'Download the skill free with your email.',
      'Add SKILL.md to your project’s rules.',
      'Ask Cursor’s agent for the job.',
    ],
  },
};
