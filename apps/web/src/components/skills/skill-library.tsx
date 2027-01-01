'use client';

import type { PublicSkill } from '@shimanto/types';
import { Icon } from '@shimanto/ui';
import { useMemo, useState } from 'react';
import { SkillRow } from './skill-row';

/** The library as a feed: a search box over one row per skill. Categories are tabs above it. */
export function SkillLibrary({ skills }: { skills: PublicSkill[] }) {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter(
      (s) =>
        !q ||
        [s.name, s.summary, s.description ?? '', ...s.tags].join(' ').toLowerCase().includes(q),
    );
  }, [skills, query]);

  return (
    <div>
      <div className="border-ink/10 border-b px-4 py-3">
        <label className="bg-ink/[0.06] rounded-pill flex h-10 items-center gap-2.5 px-4">
          <Icon name="search" className="text-ink-soft size-4" />
          <span className="sr-only">Search skills</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills"
            className="w-full bg-transparent text-[15px] outline-none"
          />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} skills shown
      </p>
      {shown.length > 0 ? (
        <ul>
          {shown.map((skill) => (
            <li key={skill.slug}>
              <SkillRow skill={skill} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft px-4 py-10 text-center text-[15px]">
          No skill matches “{query}” yet.{' '}
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-ink font-medium underline underline-offset-4"
          >
            Show all
          </button>
        </p>
      )}
    </div>
  );
}
