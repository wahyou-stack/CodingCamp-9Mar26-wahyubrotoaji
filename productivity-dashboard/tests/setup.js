/**
 * Jest Setup File
 * 
 * This file runs before each test suite to configure the testing environment.
 */

// Configure fast-check for property-based testing
// Minimum 100 iterations per property test as per design requirements
global.FC_NUM_RUNS = 100;

// Mock localStorage for testing
class LocalStorageMock {
  constructor() {
    this.store = {};
  }

  clear() {
    this.store = {};
  }

  getItem(key) {
    return this.store[key] || null;
  }

  setItem(key, value) {
    this.store[key] = String(value);
  }

  removeItem(key) {
    delete this.store[key];
  }

  get length() {
    return Object.keys(this.store).length;
  }

  key(index) {
    const keys = Object.keys(this.store);
    return keys[index] || null;
  }
}

global.localStorage = new LocalStorageMock();

// Reset localStorage before each test
beforeEach(() => {
  global.localStorage.clear();
});
