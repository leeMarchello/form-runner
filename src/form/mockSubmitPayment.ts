import { DeclineReason, SubmitResult } from './FlowTypes';

const DECLINE_REASONS: readonly DeclineReason[] = ['insufficient_funds', 'invalid_card', 'expired_card'];

export interface MockPaymentOptions {
  /** Artificial delay in ms (default: 1000) */
  delayMs?: number;
  /** Force a deterministic outcome while testing ('authorized' | 'declined' | 'error') */
  forceOutcome?: 'authorized' | 'declined' | 'error';
  /** Custom decline reason when forcing or rolling a decline */
  declineReason?: DeclineReason;
}

/**
 * Simulated payment processor matching the Primer mock behavior:
 * - ~20% rejects with a network error
 * - ~30% resolves with { status: "declined", reason }
 * - ~50% resolves with { status: "authorized", transactionId }
 */
export async function submitPayment(
  data: Record<string, string>,
  options: MockPaymentOptions = {}
): Promise<SubmitResult> {
  const { delayMs = 1000, forceOutcome, declineReason } = options;

  console.log('[mock submitPayment] payload:', data);

  await new Promise<void>((resolve) => {
    setTimeout(resolve, delayMs);
  });

  if (forceOutcome === 'error') {
    throw new Error('Network timeout');
  }

  if (forceOutcome === 'declined') {
    const reason = declineReason ?? DECLINE_REASONS[Math.floor(Math.random() * DECLINE_REASONS.length)];
    return { status: 'declined', reason };
  }

  if (forceOutcome === 'authorized') {
    return {
      status: 'authorized',
      transactionId: crypto.randomUUID(),
    };
  }

  const roll = Math.random();

  if (roll < 0.2) {
    throw new Error('Network timeout');
  }

  if (roll < 0.5) {
    const reason = declineReason ?? DECLINE_REASONS[Math.floor(Math.random() * DECLINE_REASONS.length)];
    return { status: 'declined', reason };
  }

  return {
    status: 'authorized',
    transactionId: crypto.randomUUID(),
  };
}
