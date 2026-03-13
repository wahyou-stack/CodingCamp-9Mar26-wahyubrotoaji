# Productivity Dashboard

A client-side web application providing essential productivity tools in a single, minimal interface. Built with vanilla JavaScript, no build process required.

## Features

- **Time-Based Greeting**: Contextual greetings based on time of day with live clock
- **Pomodoro Timer**: 25-minute focus timer with start/stop/reset controls
- **Todo List**: Full CRUD task management with completion tracking and persistence
- **Quick Links**: Customizable website shortcuts with persistence

All data is stored locally in the browser using Local Storage.

## Getting Started

### Running the Application

Simply open `index.html` in a modern web browser. No build process or server required.

**Browser Requirements:**
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

### Development and Testing

#### Install Dependencies

```bash
npm install
```

#### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Testing Infrastructure

This project uses a dual testing approach:

### Property-Based Testing

Uses **fast-check** to verify universal properties across all inputs with minimum 100 iterations per test.

**Example:**
```javascript
// Feature: productivity-dashboard, Property 1: Greeting Time Mapping
fc.assert(
  fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
    const greeting = getGreeting(hour);
    // Verify correct greeting for all 24 hours
  }),
  { numRuns: 100 }
);
```

### Unit Testing

Uses **Jest** with **jsdom** environment to test specific examples, edge cases, and error conditions.

### Test Coverage

- **19 correctness properties** defined in design document
- **Target coverage**: 80% minimum (lines, branches, functions, statements)
- **Test files**: Located in `tests/` directory
- **Configuration**: `jest.config.js`

## Project Structure

```
productivity-dashboard/
├── index.html              # Main HTML document
├── css/
│   └── styles.css         # All styling rules
├── js/
│   └── app.js             # All JavaScript logic (modules)
├── tests/
│   ├── setup.js           # Jest configuration and mocks
│   ├── greeting.test.js   # GreetingModule tests
│   ├── timer.test.js      # TimerModule tests
│   ├── todo.test.js       # TodoModule tests
│   ├── links.test.js      # LinksModule tests
│   └── storage.test.js    # StorageManager tests
├── package.json           # Dependencies and scripts
├── jest.config.js         # Jest configuration
└── README.md              # This file
```

## Architecture

The application follows a component-based architecture with clear separation of concerns:

- **GreetingModule**: Time-based greeting and clock display
- **TimerModule**: Pomodoro countdown timer
- **TodoModule**: Task management with CRUD operations
- **LinksModule**: Quick links management
- **StorageManager**: Centralized Local Storage operations with error handling

All modules use the IIFE (Immediately Invoked Function Expression) pattern to avoid global namespace pollution.

## Error Handling

The application handles storage errors gracefully:

- **Storage Unavailable**: Continues in memory-only mode
- **Storage Full**: Displays error message, continues with in-memory state
- **Corrupted Data**: Clears corrupted data, initializes with empty collections

## License

MIT
