import { FREQUENCY_PRESETS, setUpdateFrequency } from '../src/api/intervals';

describe('intervals api', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('exposes presets', () => {
    expect(FREQUENCY_PRESETS.normal).toBeDefined();
    expect(FREQUENCY_PRESETS.extreme.all_trades.min).toBe(5);
    expect(FREQUENCY_PRESETS.normal.candlestick).toBeDefined();
    expect(FREQUENCY_PRESETS.fast['v2/ticker'].min).toBeLessThan(
      FREQUENCY_PRESETS.normal['v2/ticker'].min,
    );
  });

  it('posts frequency preset', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => '',
    }) as unknown as typeof fetch;

    await setUpdateFrequency('fast');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/intervals'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('throws on failure', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'boom',
    }) as unknown as typeof fetch;

    await expect(setUpdateFrequency('extreme')).rejects.toThrow('boom');
  });
});
