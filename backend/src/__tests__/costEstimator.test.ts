import { estimateCost } from '../utils/costEstimator';

describe('estimateCost', () => {
  it('returns 0 for openrouter/free and openrouter models', () => {
    expect(estimateCost(1_000_000, 1_000_000, 'openrouter/free')).toBe(0);
    expect(estimateCost(500_000, 250_000, 'openrouter')).toBe(0);
  });

  it('calculates expected cost for gemini and groq models', () => {
    expect(estimateCost(1_000_000, 1_000_000, 'gemini-3.5-flash-lite')).toBe(0.375);
    expect(estimateCost(1_000_000, 1_000_000, 'qwen/qwen3.8-27b')).toBe(0.13);
  });

  it('clamps negative token counts to 0', () => {
    expect(estimateCost(-1000, -500, 'gemini-3.5-flash-lite')).toBe(0);
  });
});
