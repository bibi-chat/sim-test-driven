# Simulation-Driven Development Framework

A robust framework designed for building interactive, state-driven applications using a simulation-first approach. This project emphasizes functional programming, modularity, type safety, and test-driven development to ensure maintainable and scalable applications.

## Features

*   **Headless CLI Simulation:** Run complex simulations without a UI, perfect for testing and data generation.
*   **Event-Driven Architecture:** A central simulation engine processes events and manages state transitions through pure functions.
*   **Pure Function Event Handlers:** State changes are handled deterministically, promoting predictability and testability.
*   **Structured Logging:** Consistent logging with timestamps and categories for easy debugging and analysis.
*   **Web-based Visualizer:** A real-time UI to monitor simulation state, events, and logs, providing immediate feedback during development.
*   **Type Safety:** Built with TypeScript to ensure strong typing across domain models and service contracts.

## Getting Started

### Prerequisites

*   Node.js (LTS version recommended)
*   npm or Yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone <your-repo-url>
    cd simulation-driven-development
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

## Running the Web UI

To start the development server and access the interactive simulation visualizer in your browser:

```bash
npm run dev
```

This will open the application at `http://localhost:5173`.

## Running the CLI Simulation

Run headless simulations directly from your terminal:

```bash
npm run cli -- [options]
```

### CLI Options

| Option            | Alias | Description                                     | Default |
| :---------------- | :---- | :---------------------------------------------- | :------ |
| `--log-level`     | `-l`  | Set log level (DEBUG, INFO, WARN, ERROR)       | `INFO`  |
| `--events`        | `-e`  | Number of events to simulate                    | `10`    |
| `--scenario`      | `-s`  | Scenario type (random, login, network)         | `random`|
| `--help`          | `-h`  | Show help message                              |         |

### Examples

Run a random simulation:
```bash
npm run cli
```

Run a login scenario with debug logging:
```bash
npm run cli -- -s login -l DEBUG -e 50
```

Run a network scenario:
```bash
npm run cli -- --scenario network
```

## Project Structure

```
src/
├── core/               # Core simulation engine and types
├── domain/            # Application state and handlers
├── components/        # React UI components
├── cli/              # CLI implementation
└── utils/test/       # Test utilities
```

## Development Guide

### Adding New Features

1. Define new events in `src/core/types.ts`
2. Extend `AppState` in `src/domain/models/app-state.ts`
3. Create handlers in `src/domain/handlers/`
4. Register handlers in `SimulationVisualizer.tsx` and `cli/index.ts`
5. Add UI components if needed
6. Write tests in `src/utils/test/`

### Best Practices

- Write pure functions for event handlers
- Use TypeScript for type safety
- Document with JSDoc comments
- Write tests before implementation
- Use structured logging
- Build incrementally

## Testing

Run the test suite:

```bash
npm test
```

## License

MIT