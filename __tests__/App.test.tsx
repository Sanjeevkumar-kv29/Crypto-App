/**
 * @format
 */

import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';

jest.mock('../src/hooks/useConnectionStatus', () => ({
  useConnectionStatus: () => 'connected',
}));

jest.mock('../src/hooks/useTicker', () => ({
  useTicker: () => ({}),
  useSingleTicker: () => null,
}));

jest.mock('../src/hooks/useFavorites', () => ({
  useFavorites: () => ({
    favorites: [],
    isFavorite: () => false,
    toggleFavorite: jest.fn(),
  }),
}));

jest.mock('../src/ws/WsManager', () => ({
  WsManager: {
    connect: jest.fn(),
    getStatus: () => 'connected',
    onStatus: (cb: (s: string) => void) => {
      cb('connected');
      return () => undefined;
    },
    subscribe: () => () => undefined,
  },
}));

test('renders app root', async () => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  expect(tree.toJSON()).toBeTruthy();
});
