'use client';

import { SKILL_CATEGORIES, type PublicSkill, type SkillCategory } from '@shimanto/types';
import { Icon, accentBg, cn } from '@shimanto/ui';
import { useMemo, useState } from 'react';
import { CATEGORY_LOOK } from './meta';
import { SkillCard } from './skill-card';

/** The library: a search box and a chip per shelf that has skills, over the grid. */
export function SkillLibrary({ skills }: { skills: PublicSkill[] }) {
  const [category, setCategory] = useState<SkillCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const shelves = useMemo(
    () =>
      SKILL_CATEGORIES.map((c) => ({
        ...c,
        count: skills.filter((s) => s.category === c.id).length,
      })).filter((c) => c.count > 0),
    [skills],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter(
      (s) =>
        (category === 'all' || s.category === category) &&
        (!q ||
          [s.name, s.summary, s.description ?? '', ...s.tags].join(' ').toLowerCase().includes(q)),
    );
  }, [skills, category, query]);

  const chip = (active: boolean) =>
    cn(
      'rounded-pill inline-flex items-center gap-2 border px-4 py-2 text-sm font-medium transition-colors',
      active ? 'bg-ink text-canvas border-ink' : 'border-ink/15 hover:border-ink/40',
    );

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
            className={chip(category === 'all')}
          >
            All <span className="opacity-60">{skills.length}</span>
          </button>
          {shelves.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={chip(category === c.id)}
            >
              <span
                aria-hidden="true"
                className={cn('size-2 rounded-full', accentBg[CATEGORY_LOOK[c.id].tone])}
              />
              {c.label} <span className="opacity-60">{c.count}</span>
            </button>
          ))}
        </div>
        <label className="border-ink/15 bg-paper rounded-pill flex items-center gap-2 border px-4 py-2.5 lg:w-72">
          <Icon name="search" className="text-ink-soft size-4" />
          <span className="sr-only">Search skills</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills"
            className="w-full bg-transparent outline-none"
          />
        </label>
      </div>

      {category !== 'all' && (
        <p className="text-ink-soft mt-6">
          {SKILL_CATEGORIES.find((c) => c.id === category)?.blurb}
        </p>
      )}

      <p className="sr-only" aria-live="polite">
        {shown.length} skills shown
      </p>

      {shown.length > 0 ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((skill) => (
            <li key={skill.slug}>
              <SkillCard skill={skill} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-ink/15 rounded-card text-ink-soft mt-8 border border-dashed p-10 text-center">
          No skill matches “{query}” yet.{' '}
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="text-ink font-medium underline underline-offset-4"
          >
            Show all
          </button>
        </p>
      )}
    </div>
  );
}
