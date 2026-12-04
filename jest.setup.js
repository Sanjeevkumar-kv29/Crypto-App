/* global jest */

jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
  Screen: 'Screen',
  ScreenContainer: 'ScreenContainer',
  NativeScreen: 'NativeScreen',
  NativeScreenContainer: 'NativeScreenContainer',
}));

global.requestAnimationFrame = cb => {
  return setTimeout(cb, 0);
};
global.cancelAnimationFrame = id => {
  clearTimeout(id);
};
