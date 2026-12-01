/**
 * Checks a buyer's manual payment details before they're sent, the same way in the browser and on
 * the server, so a mistyped transaction id or phone number is caught while the buyer is still
 * there. Wallets (bKash, Nagad, Rocket…) get strict rules; bank transfers and others stay loose.
 */

export interface ManualProofMethod {
  kind: string;
  name: string;
  referenceLabel: string;
  senderLabel: string | null;
  fields: Array<{ label: string; value: string }>;
}

export interface ManualProofResult {
  /** Cleaned values to send: the id in capitals without spaces, the number as 01XXXXXXXXX. */
  reference: string;
  senderAccount: string;
  /** Messages by field ("reference", "senderAccount"); empty when everything is fine. */
  errors: Record<string, string>;
}

/** "+880 1712-345678", "8801712345678", "01712 345 678" → "01712345678" (or the digits as typed). */
export function normalizeBdMobile(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('880')) digits = digits.slice(2);
  else if (digits.startsWith('1') && digits.length === 10) digits = `0${digits}`;
  return digits;
}

const BD_MOBILE = /^01[3-9]\d{8}$/;
const WALLET_TXN = /^[A-Z0-9]{8,12}$/;

export function checkManualProof(
  method: ManualProofMethod,
  input: { reference: string; senderAccount?: string | null },
): ManualProofResult {
  const errors: Record<string, string> = {};
  const wallet = method.kind === 'MOBILE_WALLET';
  const rawRef = input.reference ?? '';
  const reference = wallet ? rawRef.replace(/[\s-]/g, '').toUpperCase() : rawRef.trim();
  const rawSender = (input.senderAccount ?? '').trim();
  const senderAccount = wallet && rawSender ? normalizeBdMobile(rawSender) : rawSender;

  if (!reference) {
    errors.reference = `Enter the ${method.referenceLabel}.`;
  } else if (wallet && !WALLET_TXN.test(reference)) {
    errors.reference = `That doesn’t look like a ${method.name} ${method.referenceLabel}. It’s 8 to 12 letters and numbers, like 9BG4A7XYZ1, in the message ${method.name} sent you.`;
  } else if (wallet && !/\d/.test(reference)) {
    errors.reference = `A ${method.referenceLabel} has numbers in it. Copy it from the ${method.name} message.`;
  } else if (reference.length < 3) {
    errors.reference = `Enter the full ${method.referenceLabel}.`;
  }

  if (method.senderLabel) {
    if (!senderAccount) {
      errors.senderAccount = `Enter the ${method.senderLabel.toLowerCase()}.`;
    } else if (wallet && !BD_MOBILE.test(senderAccount)) {
      errors.senderAccount = 'Enter the 11-digit number you sent from, like 01712345678.';
    } else if (wallet && method.fields.some((f) => normalizeBdMobile(f.value) === senderAccount)) {
      errors.senderAccount = `That’s our ${method.name} number. Enter the number you sent the money from.`;
    }
  }

  return { reference, senderAccount, errors };
}
