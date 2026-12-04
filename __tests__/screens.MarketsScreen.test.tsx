/**
 * @format
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { MarketsScreen } from '../src/screens/MarketsScreen';

const mockNavigate = jest.fn();
const mockToggleFavorite = jest.fn();
const mockFavoritesState = { current: ['BTCUSD'] as string[] };

jest.mock('../src/hooks/useConnectionStatus', () => ({
  useConnectionStatus: () => 'connected',
}));

jest.mock('../src/hooks/useTicker', () => ({
  useTicker: () => ({
    BTCUSD: {
      type: 'v2/ticker',
      symbol: 'BTCUSD',
      close: 62000,
      mark_price: 62010,
      high: 63000,
      low: 61000,
      volume: 1200,
      funding_rate: 0.0001,
      ltp_change_24h: 1.02,
    },
  }),
}));

jest.mock('../src/hooks/useFavorites', () => ({
  useFavorites: () => ({
    favorites: mockFavoritesState.current,
    isFavorite: (symbol: string) => mockFavoritesState.current.includes(symbol),
    toggleFavorite: mockToggleFavorite,
  }),
}));

function findByTestId(root: ReactTestRenderer.ReactTestRenderer, id: string) {
  return root.root.findByProps({ testID: id });
}

describe('MarketsScreen', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockToggleFavorite.mockClear();
    mockFavoritesState.current = ['BTCUSD'];
  });

  it('renders markets and navigates on row press', async () => {
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <MarketsScreen
          navigation={{ navigate: mockNavigate } as never}
          route={{} as never}
        />,
      );
    });

    expect(findByTestId(tree, 'markets-screen')).toBeTruthy();
    expect(findByTestId(tree, 'market-row-BTCUSD')).toBeTruthy();

    await act(async () => {
      findByTestId(tree, 'market-row-BTCUSD').props.onPress();
    });
    expect(mockNavigate).toHaveBeenCalledWith('ProductDetail', {
      symbol: 'BTCUSD',
    });

    await act(async () => {
      findByTestId(tree, 'favorite-BTCUSD').props.onPress();
    });
    expect(mockToggleFavorite).toHaveBeenCalledWith('BTCUSD');
  });

  it('filters by search and favorites tab empty state', async () => {
    mockFavoritesState.current = [];
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <MarketsScreen
          navigation={{ navigate: mockNavigate } as never}
          route={{} as never}
        />,
      );
    });

    await act(async () => {
      findByTestId(tree, 'search-input').props.onChangeText('eth');
    });
    expect(findByTestId(tree, 'market-row-ETHUSD')).toBeTruthy();

    await act(async () => {
      findByTestId(tree, 'tab-favorites').props.onPress();
    });
    expect(findByTestId(tree, 'markets-empty')).toBeTruthy();

    await act(async () => {
      findByTestId(tree, 'tab-all').props.onPress();
      findByTestId(tree, 'search-input').props.onChangeText('zzzz');
    });
    expect(findByTestId(tree, 'markets-empty')).toBeTruthy();
  });
});
