# Testing Guide

This document provides detailed information about the testing infrastructure for the Productivity Dashboard.

## Quick Start

1. **Install Node.js** (v16 or later recommended)
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run tests**:
   ```bash
   npm test
   ```

## Testing Framework

### Tools

- **Jest**: Test runner and assertion library
- **fast-check**: Property-based testing library
- **jsdom**: DOM implementation for Node.js testing

### Configuration

The testing infrastructure is configured via `jest.config.js`:

- **Test Environment**: jsdom (simulates browser DOM)
- **Test Pattern**: `tests/**/*.test.js`
- **Coverage Target**: 80% minimum
- **Property Test Iterations**: 100 minimum (configured via `FC_NUM_RUNS`)

## Test File Structure

Each module has a dedicated test file in the `tests/` directory:

```
tests/
├── setup.js              # Jest setup and localStorage mock
├── greeting.test.js      # GreetingModule tests (Properties 1-2)
├── timer.test.js         # TimerModule tests (Properties 3-6)
├── todo.test.js          # TodoModule tests (Properties 7-11)
├── links.test.js         # LinksModule tests (Properties 13-16)
└── storage.test.js       # StorageManager tests (Properties 12, 17-19)
```

## Property-Based Testing

### What is Property-Based Testing?

Property-based testing verifies that universal properties hold across all inputs by generating random test cases. Instead of testing specific examples, you define properties that should always be true.

### Example

```javascript
const fc = require('fast-check');

// Feature: productivity-dashboard, Property 3: Timer Format Conversion
test('should format any seconds value (0-1500) as MM:SS', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 1500 }),
      (seconds) => {
        const formatted = formatTime(seconds);
        
        // Property: Result matches MM:SS pattern
        expect(formatted).toMatch(/^\d{2}:\d{2}$/);
        
        // Property: Conversion is mathematically correct
        const [mm, ss] = formatted.split(':').map(Number);
        expect(mm).toBe(Math.floor(seconds / 60));
        expect(ss).toBe(seconds % 60);
      }
    ),
    { numRuns: 100 } // Minimum 100 iterations
  );
});
```

### Property Test Requirements

1. **Minimum 100 iterations** per test (configured globally)
2. **Tag format**: `// Feature: productivity-dashboard, Property {number}: {property_text}`
3. **Traceability**: Each property links to design document and requirements

## Unit Testing

### Purpose

Unit tests verify:
- Specific examples that demonstrate correct behavior
- Edge cases (empty inputs, boundary values, zero states)
- Error conditions (storage failures, invalid data)
- Integration between components

### Example

```javascript
describe('TimerModule Edge Cases', () => {
  test('should stop automatically when reaching 00:00', () => {
    const timer = createTimer();
    timer.remainingSeconds = 1;
    timer.start();
    
    // Wait for tick
    jest.advanceTimersByTime(1000);
    
    expect(timer.remainingSeconds).toBe(0);
    expect(timer.isRunning).toBe(false);
  });
});
```

## Test Coverage

### Running Coverage Reports

```bash
npm run test:coverage
```

This generates a coverage report in the `coverage/` directory.

### Coverage Targets

- **Lines**: 80% minimum
- **Branches**: 80% minimum
- **Functions**: 80% minimum
- **Statements**: 80% minimum

### Viewing Coverage

Open `coverage/lcov-report/index.html` in a browser to see detailed coverage information.

## Writing Tests

### Property Test Template

```javascript
// Feature: productivity-dashboard, Property X: Property Name
test('property description', () => {
  fc.assert(
    fc.property(
      // Generators for input values
      fc.string(),
      fc.integer(),
      // Test function
      (input1, input2) => {
        // Arrange
        const result = functionUnderTest(input1, input2);
        
        // Assert property holds
        expect(result).toSatisfyProperty();
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Test Template

```javascript
test('should handle specific scenario', () => {
  // Arrange
  const input = setupTestData();
  
  // Act
  const result = functionUnderTest(input);
  
  // Assert
  expect(result).toBe(expectedValue);
});
```

## Mocking localStorage

The `tests/setup.js` file provides a localStorage mock that:
- Implements the full localStorage API
- Resets before each test
- Allows testing storage operations without a real browser

```javascript
// In your tests, localStorage works as expected
localStorage.setItem('key', 'value');
expect(localStorage.getItem('key')).toBe('value');
```

## Debugging Tests

### Run Specific Test File

```bash
npx jest tests/timer.test.js
```

### Run Specific Test

```bash
npx jest -t "should format timer correctly"
```

### Watch Mode

```bash
npm run test:watch
```

This reruns tests automatically when files change.

### Verbose Output

```bash
npx jest --verbose
```

## Common Issues

### Test Timeout

If property tests take too long, reduce iterations temporarily:

```javascript
fc.assert(property, { numRuns: 10 }); // For debugging only
```

Remember to restore to 100 for final tests.

### DOM Not Available

Ensure `testEnvironment: 'jsdom'` is set in `jest.config.js`.

### Module Import Errors

If testing modules from `app.js`, you may need to refactor them into separate files or use a module bundler for testing.

## Best Practices

1. **Write properties first**: Define what should always be true
2. **Use smart generators**: Constrain input space intelligently
3. **Test edge cases separately**: Use unit tests for boundary conditions
4. **Keep tests focused**: One property or behavior per test
5. **Use descriptive names**: Test names should explain what's being verified
6. **Tag all property tests**: Include feature and property number comments

## Resources

- [fast-check Documentation](https://github.com/dubzzz/fast-check)
- [Jest Documentation](https://jestjs.io/)
- [Property-Based Testing Guide](https://fsharpforfunandprofit.com/posts/property-based-testing/)
