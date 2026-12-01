import { describe, expect, it } from 'vitest';
import { checkManualProof, normalizeBdMobile } from './manual-proof.js';

const bkash = {
  kind: 'MOBILE_WALLET',
  name: 'bKash',
  referenceLabel: 'Transaction ID (TrxID)',
  senderLabel: 'bKash number you sent from',
  fields: [{ label: 'bKash number', value: '01788548544' }],
};

describe('manual payment details', () => {
  it('normalises Bangladeshi mobile numbers', () => {
    expect(normalizeBdMobile('+880 1712-345678')).toBe('01712345678');
    expect(normalizeBdMobile('8801712345678')).toBe('01712345678');
    expect(normalizeBdMobile('1712345678')).toBe('01712345678');
  });

  it('accepts a real-looking bKash payment and cleans it', () => {
    expect(
      checkManualProof(bkash, { reference: ' bhk4 a7xyz1 ', senderAccount: '01712 345 678' }),
    ).toEqual({ reference: 'BHK4A7XYZ1', senderAccount: '01712345678', errors: {} });
  });

  it('catches made-up ids, wrong numbers and our own number', () => {
    expect(checkManualProof(bkash, { reference: 'asdf', senderAccount: '123' }).errors).toEqual({
      reference: expect.stringContaining('8 to 12'),
      senderAccount: expect.stringContaining('11-digit'),
    });
    expect(
      checkManualProof(bkash, { reference: 'ABCDEFGHIJ', senderAccount: '01788548544' }).errors,
    ).toEqual({
      reference: expect.stringContaining('numbers in it'),
      senderAccount: expect.stringContaining('our bKash number'),
    });
  });

  it('keeps bank transfers loose', () => {
    const bank = { ...bkash, kind: 'BANK_TRANSFER', senderLabel: null, fields: [] };
    expect(checkManualProof(bank, { reference: 'FT 2024/889' }).errors).toEqual({});
  });
});
