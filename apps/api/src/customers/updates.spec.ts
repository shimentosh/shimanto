import type { Env } from '../config/env.js';
import type { StorageService } from '../media/storage.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { UpdatesService } from './updates.js';

const file = {
  label: 'Content OS',
  version: '2026-12-07 · 5241a37',
  media: { key: 'files/cos.zip', filename: 'cos.zip', size: 1234 },
};

function service(found: unknown = file) {
  const where: unknown[] = [];
  const prisma = {
    productFile: {
      findFirst: (args: { where: unknown }) => {
        where.push(args.where);
        return Promise.resolve(found);
      },
    },
  } as unknown as PrismaService;
  const storage = {
    signedDownloadUrl: (key: string) => Promise.resolve(`https://signed/${key}`),
  } as unknown as StorageService;
  const env = { JWT_ACCESS_SECRET: 'test-secret-that-is-long-enough' } as Env;
  return { updates: new UpdatesService(prisma, storage, env), where };
}

describe('update keys', () => {
  it('a key opens the newest file its owner bought, scoped to that owner', async () => {
    const { updates, where } = service();
    const { key } = updates.keyFor('cust1');
    expect(key).toMatch(/^cosu_cust1_/);
    const latest = await updates.latest(`Bearer ${key}`, 'Content OS');
    expect(latest).toMatchObject({ sha: '5241a37', url: 'https://signed/files/cos.zip' });
    expect(JSON.stringify(where[0])).toContain('"customerId":"cust1"');
  });

  it('accepts keys whose signature holds "_" or "-"', async () => {
    const { updates } = service();
    const ids = Array.from({ length: 200 }, (_, i) => `cust${i}`);
    const tricky = ids.map((id) => updates.keyFor(id).key).filter((k) => /[_-]/.test(k.slice(-32)));
    expect(tricky.length).toBeGreaterThan(0);
    for (const key of tricky)
      await expect(updates.latest(`Bearer ${key}`, 'Content OS')).resolves.toBeTruthy();
  });

  it('refuses a missing, forged or re-pointed key', async () => {
    const { updates } = service();
    const { key } = updates.keyFor('cust1');
    const mac = key.slice('cosu_cust1_'.length);
    for (const bad of [undefined, 'Bearer nope', `Bearer cosu_cust2_${mac}`, `Bearer ${key}x`])
      await expect(updates.latest(bad, 'Content OS')).rejects.toThrow(/not valid/);
  });

  it('no purchase, no file', async () => {
    const { updates } = service(null);
    const { key } = updates.keyFor('cust1');
    await expect(updates.latest(`Bearer ${key}`, 'Content OS')).rejects.toThrow(/No purchase/);
  });
});
