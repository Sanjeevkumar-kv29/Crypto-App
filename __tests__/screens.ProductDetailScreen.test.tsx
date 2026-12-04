/**
 * @format
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ProductDetailScreen } from '../src/screens/ProductDetailScreen';

const mockToggleFavorite = jest.fn();
const mockSetFrequency = jest.fn();

jest.mock('../src/hooks/useConnectionStatus', () => ({
  useConnectionStatus: () => 'reconnecting',
}));

const mockTickerState = {
  current: {
    type: 'v2/ticker',
    symbol: 'BTCUSD',
    close: 62000,
    mark_price: 62010,
    high: 63000,
    low: 61000,
    volume: 1_200_000,
    funding_rate: 0.0001,
    ltp_change_24h: 0.98,
    description: 'Bitcoin Perpetual',
  } as Record<string, unknown> | null,
};

jest.mock('../src/hooks/useTicker', () => ({
  useSingleTicker: () => mockTickerState.current,
  useTicker: () => ({}),
}));

jest.mock('../src/hooks/useOrderbook', () => ({
  useOrderbook: () => ({
    bids: [{ price: 100, size: 1, total: 1, depthPercent: 100 }],
    asks: [{ price: 101, size: 1, total: 1, depthPercent: 100 }],
    spread: { absolute: 1, percent: 1 },
  }),
}));

jest.mock('../src/hooks/useTrades', () => ({
  useTrades: () => [
    {
      id: 't1',
      price: 100,
      size: 2,
      side: 'buy',
      timestamp: Date.now() * 1000,
      isNew: false,
    },
    {
      id: 't2',
      price: 99,
      size: 1,
      side: 'sell',
      timestamp: Date.now() * 1000,
      isNew: false,
    },
  ],
}));

jest.mock('../src/hooks/useFavorites', () => ({
  useFavorites: () => ({
    favorites: ['BTCUSD'],
    isFavorite: () => true,
    toggleFavorite: mockToggleFavorite,
  }),
}));

jest.mock('../src/hooks/useCandles', () => ({
  useCandles: () => [
    { start: 1, open: 100, high: 105, low: 98, close: 103 },
    { start: 2, open: 103, high: 106, low: 100, close: 101 },
    { start: 3, open: 101, high: 104, low: 99, close: 104 },
  ],
}));

jest.mock('../src/api/intervals', () => ({
  setUpdateFrequency: (...args: unknown[]) => mockSetFrequency(...args),
  FREQUENCY_PRESETS: {},
  PRESET_HINT: {
    normal: '~1 update / sec',
    fast: '~5–8 updates / sec',
    extreme: 'max stress (~60fps UI)',
  },
}));

const mockWindow = { width: 400, height: 800, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  default: () => mockWindow,
}));

function findByTestId(root: ReactTestRenderer.ReactTestRenderer, id: string) {
  return root.root.findByProps({ testID: id });
}

describe('ProductDetailScreen', () => {
  beforeEach(() => {
    mockToggleFavorite.mockClear();
    mockSetFrequency.mockReset();
    mockSetFrequency.mockResolvedValue(undefined);
    mockWindow.width = 400;
    mockTickerState.current = {
      type: 'v2/ticker',
      symbol: 'BTCUSD',
      close: 62000,
      mark_price: 62010,
      high: 63000,
      low: 61000,
      volume: 1_200_000,
      funding_rate: 0.0001,
      ltp_change_24h: 0.98,
      description: 'Bitcoin Perpetual',
    };
  });

  it('renders placeholders when ticker is unavailable', async () => {
    mockTickerState.current = null;
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProductDetailScreen
          navigation={{} as never}
          route={{ params: { symbol: 'BTCUSD' } } as never}
        />,
      );
    });
    expect(findByTestId(tree, 'product-detail-screen')).toBeTruthy();
  });

  it('renders detail metrics orderbook trades and toggles favorite', async () => {
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProductDetailScreen
          navigation={{} as never}
          route={{ params: { symbol: 'BTCUSD' } } as never}
        />,
      );
    });

    expect(findByTestId(tree, 'product-detail-screen')).toBeTruthy();
    expect(findByTestId(tree, 'orderbook')).toBeTruthy();
    expect(findByTestId(tree, 'trades-list')).toBeTruthy();
    expect(findByTestId(tree, 'mini-price-chart')).toBeTruthy();
    expect(findByTestId(tree, 'frequency-control')).toBeTruthy();

    await act(async () => {
      findByTestId(tree, 'detail-favorite-BTCUSD').props.onPress();
    });
    expect(mockToggleFavorite).toHaveBeenCalledWith('BTCUSD');
  });

  it('renders side-by-side layout on wide screens', async () => {
    mockWindow.width = 900;
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProductDetailScreen
          navigation={{} as never}
          route={{ params: { symbol: 'BTCUSD' } } as never}
        />,
      );
    });
    expect(findByTestId(tree, 'product-detail-screen')).toBeTruthy();
  });

  it('applies frequency presets and surfaces errors', async () => {
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProductDetailScreen
          navigation={{} as never}
          route={{ params: { symbol: 'ETHUSD' } } as never}
        />,
      );
      await Promise.resolve();
    });
    expect(mockSetFrequency).toHaveBeenCalledWith('normal');

    await act(async () => {
      findByTestId(tree, 'freq-fast').props.onPress();
      await Promise.resolve();
    });
    expect(mockSetFrequency).toHaveBeenCalledWith('fast');

    mockSetFrequency.mockRejectedValueOnce(new Error('offline'));
    await act(async () => {
      findByTestId(tree, 'freq-extreme').props.onPress();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(findByTestId(tree, 'freq-error').props.children).toBe('offline');
  });
});

