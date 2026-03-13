# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a vanilla JavaScript single-page application that provides essential productivity tools through a clean, minimal interface. The application operates entirely client-side with no backend dependencies, using the browser's Local Storage API for data persistence.

The dashboard integrates four core components:
- **Greeting Component**: Displays contextual time-based greetings with live date/time updates
- **Focus Timer**: A 25-minute Pomodoro countdown timer with start/stop/reset controls
- **Todo List**: Full CRUD task management with completion tracking
- **Quick Links**: Customizable website shortcuts for rapid navigation

All user data (tasks and links) persists across browser sessions via Local Storage, with graceful degradation when storage is unavailable. The application targets modern browsers (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+) and uses only standard Web APIs.

## Architecture

### High-Level Architecture

The application follows a component-based architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                     index.html                          │
│  ┌───────────────────────────────────────────────────┐ │
│  │            Greeting Component                     │ │
│  └───────────────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────────────┐ │
│  │            Focus Timer Component                  │ │
│  └───────────────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────────────┐ │
│  │            Todo List Component                    │ │
│  └───────────────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────────────┐ │
│  │            Quick Links Component                  │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │      app.js           │
              │  ┌─────────────────┐  │
              │  │ GreetingModule  │  │
              │  └─────────────────┘  │
              │  ┌─────────────────┐  │
              │  │  TimerModule    │  │
              │  └─────────────────┘  │
              │  ┌─────────────────┐  │
              │  │  TodoModule     │  │
              │  └─────────────────┘  │
              │  ┌─────────────────┐  │
              │  │  LinksModule    │  │
              │  └─────────────────┘  │
              │  ┌─────────────────┐  │
              │  │ StorageManager  │  │
              │  └─────────────────┘  │
              └───────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │   Local Storage API   │
              └───────────────────────┘
```

### Architectural Principles

1. **Module Pattern**: Each component is encapsulated in an IIFE (Immediately Invoked Function Expression) to avoid global namespace pollution
2. **Separation of Concerns**: Storage logic is isolated in a dedicated StorageManager module
3. **Event-Driven Updates**: DOM manipulation occurs in response to user interactions and timer events
4. **Fail-Safe Design**: Storage failures don't crash the application; components continue with in-memory state

### File Structure

```
productivity-dashboard/
├── index.html           # Main HTML document
├── css/
│   └── styles.css      # All styling rules
└── js/
    └── app.js          # All JavaScript logic
```

## Components and Interfaces

### 1. GreetingModule

**Responsibility**: Display current date, time, and contextual greeting based on time of day.

**Public Interface**:
```javascript
const GreetingModule = {
  init(): void
  // Initializes the greeting component, starts clock updates
}
```

**Internal Functions**:
- `updateDateTime()`: Updates date and time display every second
- `getGreeting(hour)`: Returns appropriate greeting string based on hour (0-23)
- `formatDate(date)`: Formats date as "Day, Month Date, Year"
- `formatTime(date)`: Formats time as "HH:MM:SS AM/PM"

**DOM Elements**:
- `#greeting-text`: Displays greeting message
- `#current-date`: Displays formatted date
- `#current-time`: Displays formatted time

**Update Frequency**: 1 second (via setInterval)

### 2. TimerModule

**Responsibility**: Manage 25-minute Pomodoro countdown timer with user controls.

**Public Interface**:
```javascript
const TimerModule = {
  init(): void
  // Initializes timer component and event listeners
}
```

**Internal State**:
- `remainingSeconds`: Current countdown value (0-1500)
- `isRunning`: Boolean indicating if timer is active
- `intervalId`: Reference to setInterval for cleanup

**Internal Functions**:
- `start()`: Begins countdown from current remainingSeconds
- `stop()`: Pauses countdown, preserves remainingSeconds
- `reset()`: Sets remainingSeconds to 1500, stops countdown
- `tick()`: Decrements remainingSeconds, updates display, checks for completion
- `formatTime(seconds)`: Converts seconds to "MM:SS" format

**DOM Elements**:
- `#timer-display`: Shows remaining time in MM:SS format
- `#timer-start`: Start button
- `#timer-stop`: Stop button
- `#timer-reset`: Reset button

**Timer Behavior**:
- Initial state: 25:00, not running
- At 00:00: stops automatically, remains at 00:00
- Reset: returns to 25:00 regardless of current state

### 3. TodoModule

**Responsibility**: Manage task list with CRUD operations and Local Storage persistence.

**Public Interface**:
```javascript
const TodoModule = {
  init(): void
  // Initializes todo component, loads from storage, sets up event listeners
}
```

**Internal State**:
- `todos`: Array of todo objects
  ```javascript
  {
    id: string,        // Unique identifier (timestamp-based)
    text: string,      // Task description
    completed: boolean // Completion status
  }
  ```

**Internal Functions**:
- `loadTodos()`: Retrieves todos from StorageManager
- `saveTodos()`: Persists todos via StorageManager
- `addTodo(text)`: Creates new todo, saves, re-renders
- `editTodo(id, newText)`: Updates todo text, saves, re-renders
- `toggleTodo(id)`: Flips completed status, saves, re-renders
- `deleteTodo(id)`: Removes todo, saves, re-renders
- `render()`: Updates DOM to reflect current todos array

**DOM Elements**:
- `#todo-input`: Text input for new tasks
- `#todo-add-btn`: Add task button
- `#todo-list`: Container for todo items (ul/ol)
- `.todo-item`: Individual task elements (generated dynamically)

**Rendering Strategy**:
- Clear and rebuild todo list on each render
- Apply visual distinction to completed items (strikethrough, opacity, etc.)
- Attach event listeners to dynamically created buttons

### 4. LinksModule

**Responsibility**: Manage quick links collection with Local Storage persistence.

**Public Interface**:
```javascript
const LinksModule = {
  init(): void
  // Initializes links component, loads from storage, sets up event listeners
}
```

**Internal State**:
- `links`: Array of link objects
  ```javascript
  {
    id: string,  // Unique identifier (timestamp-based)
    name: string, // Display name
    url: string   // Target URL
  }
  ```

**Internal Functions**:
- `loadLinks()`: Retrieves links from StorageManager
- `saveLinks()`: Persists links via StorageManager
- `addLink(name, url)`: Creates new link, saves, re-renders
- `deleteLink(id)`: Removes link, saves, re-renders
- `openLink(url)`: Opens URL in new tab (window.open with target="_blank")
- `render()`: Updates DOM to reflect current links array

**DOM Elements**:
- `#link-name-input`: Text input for link display name
- `#link-url-input`: Text input for link URL
- `#link-add-btn`: Add link button
- `#links-container`: Container for link buttons (div)
- `.link-button`: Individual link buttons (generated dynamically)

**URL Handling**:
- Accept URLs with or without protocol
- Prepend "https://" if no protocol specified
- Open in new tab with `noopener noreferrer` for security

### 5. StorageManager

**Responsibility**: Centralize all Local Storage operations with error handling.

**Public Interface**:
```javascript
const StorageManager = {
  isAvailable(): boolean
  // Returns true if Local Storage is accessible
  
  get(key): any | null
  // Retrieves and parses JSON data, returns null on error
  
  set(key, value): boolean
  // Stringifies and stores data, returns success status
  
  remove(key): boolean
  // Removes item from storage, returns success status
  
  clear(): boolean
  // Clears all storage, returns success status
}
```

**Storage Keys**:
- `productivity-dashboard-todos`: Todo items array
- `productivity-dashboard-links`: Quick links array

**Error Handling**:
- Catches `QuotaExceededError` when storage is full
- Catches `SecurityError` when storage is disabled
- Catches `SyntaxError` when parsing corrupted JSON
- Returns null/false on errors, logs to console
- Never throws exceptions to calling code

**Data Validation**:
- Validates retrieved data is an array
- Returns empty array if data is corrupted or invalid
- Clears corrupted data automatically

## Data Models

### Todo Item

```javascript
{
  id: string,        // Unique identifier (Date.now() + random suffix)
  text: string,      // Task description (non-empty, trimmed)
  completed: boolean // Completion status (default: false)
}
```

**Validation Rules**:
- `id`: Must be unique, generated on creation
- `text`: Must be non-empty after trimming whitespace
- `completed`: Must be boolean, defaults to false

**Example**:
```javascript
{
  id: "1704067200000-abc123",
  text: "Review design document",
  completed: false
}
```

### Link Item

```javascript
{
  id: string,  // Unique identifier (Date.now() + random suffix)
  name: string, // Display name (non-empty, trimmed)
  url: string   // Target URL (validated format)
}
```

**Validation Rules**:
- `id`: Must be unique, generated on creation
- `name`: Must be non-empty after trimming whitespace
- `url`: Must be non-empty, normalized to include protocol

**Example**:
```javascript
{
  id: "1704067200000-xyz789",
  name: "GitHub",
  url: "https://github.com"
}
```

### Storage Schema

**Key**: `productivity-dashboard-todos`
**Value**: JSON array of Todo Items
```javascript
[
  { id: "...", text: "...", completed: false },
  { id: "...", text: "...", completed: true }
]
```

**Key**: `productivity-dashboard-links`
**Value**: JSON array of Link Items
```javascript
[
  { id: "...", name: "...", url: "..." },
  { id: "...", name: "...", url: "..." }
]
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Greeting Time Mapping

For any hour value (0-23), the greeting function should return the correct greeting message according to the time ranges: "Good Morning" for 5-11, "Good Afternoon" for 12-16, "Good Evening" for 17-20, and "Good Night" for 21-4.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

### Property 2: Time Display Updates

For any initial time value, calling the update function should result in the displayed time changing to reflect the current time.

**Validates: Requirements 1.2**

### Property 3: Timer Format Conversion

For any number of seconds (0-1500), the format function should produce a string matching the pattern "MM:SS" where MM and SS are zero-padded two-digit numbers, and the conversion should be mathematically correct (MM = seconds ÷ 60, SS = seconds % 60).

**Validates: Requirements 2.2**

### Property 4: Timer Countdown Behavior

For any timer state with remaining seconds > 0, starting the timer and waiting one tick should result in remaining seconds decreasing by 1.

**Validates: Requirements 2.3, 2.7**

### Property 5: Timer Stop Preserves State

For any timer state, stopping the timer should preserve the current remaining seconds value, and subsequent ticks should not modify it.

**Validates: Requirements 2.4**

### Property 6: Timer Reset Idempotence

For any timer state, activating reset should set remaining seconds to 1500 and isRunning to false. Activating reset multiple times should produce the same result (idempotent operation).

**Validates: Requirements 2.5**

### Property 7: Todo Addition

For any non-empty task text (after trimming whitespace), adding it to the todo list should result in a new todo item with that text, completed status set to false, and the list length increasing by 1.

**Validates: Requirements 3.1**

### Property 8: Todo Rendering Completeness

For any todo item in the todos array, the rendered DOM should contain an element displaying that todo's text content and completion status.

**Validates: Requirements 3.2**

### Property 9: Todo Edit Updates Text

For any todo item and any new non-empty text, editing that todo should update its text field to the new value while preserving its id and completed status.

**Validates: Requirements 3.3**

### Property 10: Todo Toggle Idempotence

For any todo item, toggling its completion status twice should return it to its original completion state (toggle is its own inverse).

**Validates: Requirements 3.4**

### Property 11: Todo Deletion

For any todo list and any todo item in that list, deleting that todo should remove it from the list, and the deleted todo should not appear in subsequent renders.

**Validates: Requirements 3.5**

### Property 12: Todo Persistence Round Trip

For any array of todo items, saving to storage and then loading from storage should return an equivalent array (same todos with same id, text, and completed values).

**Validates: Requirements 4.1, 4.2, 4.3**

### Property 13: Link Addition

For any non-empty name and URL (after trimming whitespace), adding a link should result in a new link item with that name and URL, and the links collection length increasing by 1.

**Validates: Requirements 5.1**

### Property 14: Link Rendering Completeness

For any link item in the links array, the rendered DOM should contain a clickable element displaying that link's name.

**Validates: Requirements 5.2**

### Property 15: Link Click Behavior

For any link item, activating its button should trigger the openLink function with that link's URL as the argument.

**Validates: Requirements 5.3**

### Property 16: Link Deletion

For any links collection and any link item in that collection, deleting that link should remove it from the collection, and the deleted link should not appear in subsequent renders.

**Validates: Requirements 5.4**

### Property 17: Link Persistence Round Trip

For any array of link items, saving to storage and then loading from storage should return an equivalent array (same links with same id, name, and url values).

**Validates: Requirements 6.1, 6.2, 6.3**

### Property 18: Storage Unavailable Graceful Degradation

For any component operation (add, edit, delete), if Local Storage is unavailable, the operation should still succeed in memory and the application should continue functioning without throwing errors.

**Validates: Requirements 10.1, 10.4**

### Property 19: Corrupted Data Recovery

For any corrupted or invalid JSON data in Local Storage, the storage manager should return an empty array and clear the corrupted data, allowing the application to initialize with empty collections.

**Validates: Requirements 10.3**

## Error Handling

### Storage Error Scenarios

1. **Storage Unavailable** (SecurityError, disabled in browser settings)
   - Detection: Try-catch around `localStorage.setItem()` test
   - Response: Set internal flag `storageAvailable = false`
   - Behavior: All operations continue in-memory only, no persistence
   - User feedback: Display warning banner "Storage disabled - changes won't persist"

2. **Storage Full** (QuotaExceededError)
   - Detection: Catch `QuotaExceededError` on write operations
   - Response: Log error, return false from `StorageManager.set()`
   - Behavior: Continue with in-memory state, don't crash
   - User feedback: Display error message "Storage full - unable to save changes"

3. **Corrupted Data** (SyntaxError on JSON.parse)
   - Detection: Catch `SyntaxError` in `StorageManager.get()`
   - Response: Clear corrupted key, return empty array
   - Behavior: Initialize with empty collections
   - User feedback: Silent recovery (log to console for debugging)

4. **Invalid Data Structure** (data exists but not an array)
   - Detection: Type check after parsing JSON
   - Response: Clear invalid data, return empty array
   - Behavior: Initialize with empty collections
   - User feedback: Silent recovery (log to console for debugging)

### Input Validation

1. **Empty Task Text**
   - Validation: Trim input, check length > 0
   - Response: Ignore add operation, don't modify list
   - User feedback: Optional - shake input field or show brief message

2. **Empty Link Name or URL**
   - Validation: Trim inputs, check both length > 0
   - Response: Ignore add operation, don't modify collection
   - User feedback: Optional - highlight empty fields

3. **Invalid URL Format**
   - Validation: Check for basic URL structure
   - Response: Prepend "https://" if no protocol present
   - User feedback: None (auto-correction)

### Timer Edge Cases

1. **Timer at Zero**
   - Behavior: Stop automatically, remain at 00:00
   - Start button: Should restart from 00:00 (continue counting down would be invalid)
   - Reset button: Returns to 25:00

2. **Rapid Button Clicks**
   - Prevention: Disable buttons during state transitions
   - Alternative: Debounce click handlers

### DOM Manipulation Errors

1. **Missing DOM Elements**
   - Detection: Check for null after `querySelector`
   - Response: Log error, skip initialization of that component
   - Behavior: Other components continue to function

2. **Event Listener Failures**
   - Detection: Try-catch around event handler code
   - Response: Log error, don't crash application
   - Behavior: Component may be non-interactive but visible

## Testing Strategy

### Dual Testing Approach

The application will use both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs

Both approaches are complementary and necessary. Unit tests catch concrete bugs and validate specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Unit Testing Focus

Unit tests should focus on:
- Specific examples that demonstrate correct behavior (e.g., "Good Morning" at 9 AM)
- Integration points between components (e.g., StorageManager interaction)
- Edge cases (e.g., timer at 00:00, empty storage, corrupted data)
- Error conditions (e.g., storage unavailable, invalid inputs)

Avoid writing too many unit tests for scenarios that property tests will cover through randomization.

### Property-Based Testing Configuration

**Library Selection**: Use **fast-check** for JavaScript property-based testing

**Configuration Requirements**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: productivity-dashboard, Property {number}: {property_text}`

**Example Property Test Structure**:
```javascript
// Feature: productivity-dashboard, Property 1: Greeting Time Mapping
fc.assert(
  fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
    const greeting = getGreeting(hour);
    if (hour >= 5 && hour <= 11) return greeting === "Good Morning";
    if (hour >= 12 && hour <= 16) return greeting === "Good Afternoon";
    if (hour >= 17 && hour <= 20) return greeting === "Good Evening";
    return greeting === "Good Night";
  }),
  { numRuns: 100 }
);
```

### Test Coverage Goals

1. **Greeting Component**
   - Property test: Time-to-greeting mapping (all 24 hours)
   - Unit test: Date formatting example
   - Unit test: Time formatting example

2. **Timer Component**
   - Property test: Format conversion (0-1500 seconds)
   - Property test: Countdown behavior
   - Property test: Stop preserves state
   - Property test: Reset idempotence
   - Unit test: Timer reaches zero (edge case)
   - Unit test: Initial state is 25:00

3. **Todo Component**
   - Property test: Addition with random text
   - Property test: Edit updates text
   - Property test: Toggle idempotence
   - Property test: Deletion removes item
   - Property test: Rendering completeness
   - Property test: Persistence round trip
   - Unit test: Empty text rejection (edge case)
   - Unit test: Empty storage initialization (edge case)

4. **Links Component**
   - Property test: Addition with random name/URL
   - Property test: Deletion removes item
   - Property test: Rendering completeness
   - Property test: Persistence round trip
   - Unit test: URL normalization (prepend https://)
   - Unit test: Empty inputs rejection (edge case)
   - Unit test: Empty storage initialization (edge case)

5. **Storage Manager**
   - Property test: Round trip for any valid JSON data
   - Property test: Graceful degradation when unavailable
   - Property test: Corrupted data recovery
   - Unit test: Storage full error handling (edge case)
   - Unit test: Invalid data structure handling (edge case)

### Testing Tools

- **Test Framework**: Jest or Mocha
- **Property Testing**: fast-check
- **DOM Testing**: jsdom (for Node.js environment) or browser test runner
- **Coverage Tool**: Istanbul/nyc

### Continuous Integration

- Run all tests on every commit
- Maintain minimum 80% code coverage
- Property tests must pass 100 iterations without failure
- Unit tests must cover all edge cases identified in error handling section

