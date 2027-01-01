import type { PublicUpdatePart } from '@shimanto/types';

/* The timeline's types, apart from its data loading so client components can use them. */

export type TimelineKind = 'update' | 'article' | 'skill' | 'tool' | 'playbook' | 'case';

export interface TimelinePicture {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Served from the media host, which next/image isn't set up for. */
  remote?: boolean;
}

/** One entry on the home timeline: a post, or something that went up on the site. */
export interface TimelineEntry {
  id: string;
  kind: TimelineKind;
  /** ISO date it happened. */
  date: string;
  pinned?: boolean;
  /** The words of the post (an update's text, or the summary). */
  text: string;
  /** Title on the card (articles, tools, skills…). */
  title?: string;
  /** "Video skill", "Desktop app · Free", "Marketing"… */
  meta?: string;
  /** Where the entry opens. */
  href: string;
  picture?: TimelinePicture;
  /** An update's link card. */
  link?: { href: string; label: string };
  /** The rest of an update's thread. */
  thread?: PublicUpdatePart[];
}

export const KIND_LABEL: Record<TimelineKind, string> = {
  update: 'Post',
  article: 'Article',
  skill: 'AI skill',
  tool: 'Tool',
  playbook: 'Playbook',
  case: 'Case study',
};
