const store = new Map();

const AsyncStorage = {
  setItem: jest.fn(async (key, value) => {
    store.set(key, value);
  }),
  getItem: jest.fn(async key => {
    return store.has(key) ? store.get(key) : null;
  }),
  removeItem: jest.fn(async key => {
    store.delete(key);
  }),
  clear: jest.fn(async () => {
    store.clear();
  }),
  __reset() {
    store.clear();
    AsyncStorage.setItem.mockClear();
    AsyncStorage.getItem.mockClear();
  },
};

module.exports = AsyncStorage;
module.exports.default = AsyncStorage;
