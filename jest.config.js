module.exports = {
  preset: '@react-native/jest-preset',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: [
    'src/screens/**/*.{ts,tsx}',
    'src/hooks/**/*.{ts,tsx}',
    'src/ws/**/*.{ts,tsx}',
    'src/utils/**/*.{ts,tsx}',
    'src/api/**/*.{ts,tsx}',
    'src/components/**/*.{ts,tsx}',
    '!**/node_modules/**',
  ],
  coverageThreshold: {
    './src/screens/': {
      statements: 90,
      branches: 85,
      functions: 85,
      lines: 90,
    },
  },
  moduleNameMapper: {
    '^@react-native-async-storage/async-storage$':
      '<rootDir>/__mocks__/@react-native-async-storage/async-storage.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-screens|react-native-safe-area-context)/)',
  ],
};
