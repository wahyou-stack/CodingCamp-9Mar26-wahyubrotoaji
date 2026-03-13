# Productivity Dashboard Tests

This directory contains property-based tests and unit tests for the Productivity Dashboard application.

## Testing Approach

The application uses a dual testing approach:

- **Property-Based Tests**: Verify universal properties hold across all inputs using fast-check (minimum 100 iterations)
- **Unit Tests**: Verify specific examples, edge cases, and error conditions

## Test Structure

Each module has its own test file:

- `greeting.test.js` - Tests for GreetingModule (Properties 1-2)
- `timer.test.js` - Tests for TimerModule (Properties 3-6)
- `todo.test.js` - Tests for TodoModule (Properties 7-11)
- `links.test.js` - Tests for LinksModule (Properties 13-16)
- `storage.test.js` - Tests for StorageManager (Properties 12, 17-19)

## Running Tests

```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Property Test Configuration

- **Library**: fast-check v3.15.0
- **Minimum Iterations**: 100 per property test
- **Test Environment**: jsdom (for DOM manipulation testing)
- **Coverage Target**: 80% minimum

## Property Test Tag Format

Each property test includes a comment tag linking it to the design document:

```javascript
// Feature: productivity-dashboard, Property {number}: {property_text}
```

This ensures traceability between tests and design specifications.

## Test Files

### greeting.test.js
- Property 1: Greeting Time Mapping (validates Requirements 1.3-1.6)
- Property 2: Time Display Updates (validates Requirement 1.2)
- Unit tests for date/time formatting

### timer.test.js
- Property 3: Timer Format Conversion (validates Requirement 2.2)
- Property 4: Timer Countdown Behavior (validates Requirements 2.3, 2.7)
- Property 5: Timer Stop Preserves State (validates Requirement 2.4)
- Property 6: Timer Reset Idempotence (validates Requirement 2.5)
- Unit tests for timer edge cases

### todo.test.js
- Property 7: Todo Addition (validates Requirement 3.1)
- Property 8: Todo Rendering Completeness (validates Requirement 3.2)
- Property 9: Todo Edit Updates Text (validates Requirement 3.3)
- Property 10: Todo Toggle Idempotence (validates Requirement 3.4)
- Property 11: Todo Deletion (validates Requirement 3.5)
- Unit tests for todo edge cases

### links.test.js
- Property 13: Link Addition (validates Requirement 5.1)
- Property 14: Link Rendering Completeness (validates Requirement 5.2)
- Property 15: Link Click Behavior (validates Requirement 5.3)
- Property 16: Link Deletion (validates Requirement 5.4)
- Unit tests for link edge cases

### storage.test.js
- Property 12: Todo Persistence Round Trip (validates Requirements 4.1-4.3)
- Property 17: Link Persistence Round Trip (validates Requirements 6.1-6.3)
- Property 18: Storage Unavailable Graceful Degradation (validates Requirements 10.1, 10.4)
- Property 19: Corrupted Data Recovery (validates Requirement 10.3)
- Unit tests for storage edge cases

## Notes

- All property tests use `fc.assert()` with `{ numRuns: 100 }` configuration
- Tests use jsdom environment to test DOM manipulation
- localStorage is mocked in `setup.js` for consistent testing
- Each test file corresponds to a module in `js/app.js`
