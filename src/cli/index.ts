#!/usr/bin/env node
/**
 * CLI for running headless simulations
 * 
 * @module cli/index
 */

import { SimulationEngine } from '../core/simulation/engine';
import { LogLevel, EventCategory } from '../core/types';
import { AppState, createInitialState } from '../domain/models/app-state';
import * as userHandlers from '../domain/handlers/user-actions';
import * as systemHandlers from '../domain/handlers/system-events';

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
  logLevel: LogLevel.INFO,
  events: 10,
  scenarioType: 'random',
};

// Process arguments
for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '--log-level':
    case '-l':
      options.logLevel = args[++i] as LogLevel;
      break;
    case '--events':
    case '-e':
      options.events = parseInt(args[++i], 10);
      break;
    case '--scenario':
    case '-s':
      options.scenarioType = args[++i];
      break;
    case '--help':
    case '-h':
      printHelp();
      process.exit(0);
      break;
  }
}

/**
 * Print CLI help information
 */
function printHelp() {
  console.log(`
Simulation CLI

Usage:
  node src/cli/index.ts [options]

Options:
  --log-level, -l    Set log level (DEBUG, INFO, WARN, ERROR) [default: INFO]
  --events, -e       Number of events to simulate [default: 10]
  --scenario, -s     Scenario type (random, login, network) [default: random]
  --help, -h         Show this help message
  `);
}

/**
 * Run a headless simulation
 */
async function runSimulation() {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   Simulation-Driven Development - Headless CLI    ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
  
  console.log(`Running simulation with options:
  - Log Level: ${options.logLevel}
  - Events: ${options.events}
  - Scenario: ${options.scenarioType}
  `);
  
  // Create the simulation engine
  const initialState = createInitialState();
  const simulationEngine = new SimulationEngine<AppState>(initialState, {
    logLevel: options.logLevel,
    maxEvents: options.events,
    runHeadless: true,
  });
  
  // Register event handlers
  simulationEngine.registerHandler('user.login', userHandlers.handleUserLogin);
  simulationEngine.registerHandler('user.logout', userHandlers.handleUserLogout);
  simulationEngine.registerHandler('user.input', userHandlers.handleUserInput);
  simulationEngine.registerHandler('user.navigate', userHandlers.handleUserNavigate);
  simulationEngine.registerHandler('system.initialize', systemHandlers.handleSystemInitialize);
  simulationEngine.registerHandler('timer.timeout', systemHandlers.handleTimerTimeout);
  simulationEngine.registerHandler('network.request', systemHandlers.handleNetworkRequest);
  simulationEngine.registerHandler('error.runtime', systemHandlers.handleError);
  
  // Initialize the system
  simulationEngine.dispatch('system.initialize');
  
  // Run the selected scenario
  switch (options.scenarioType) {
    case 'login':
      await runLoginScenario(simulationEngine);
      break;
    case 'network':
      await runNetworkScenario(simulationEngine);
      break;
    case 'random':
    default:
      await runRandomScenario(simulationEngine);
      break;
  }
  
  // Start simulation
  simulationEngine.start();
  
  // Wait for all events to be processed
  await waitForSimulationToComplete(simulationEngine);
  
  // Print summary
  console.log('\nSimulation Summary:');
  console.log(`- Events processed: ${simulationEngine.getEventHistory().length}`);
  console.log(`- Final state changes: ${simulationEngine.getStateHistory().length}`);
  
  // Check for any errors
  const errors = simulationEngine.getState().system.errors;
  if (errors.length > 0) {
    console.log(`\n${errors.length} Errors encountered:`);
    errors.forEach((error, i) => {
      console.log(`  ${i + 1}. ${error.message} (${new Date(error.timestamp).toLocaleTimeString()})`);
    });
  } else {
    console.log('\nNo errors encountered.');
  }
  
  console.log('\nSimulation complete!');
}

/**
 * Run a login-focused scenario
 */
async function runLoginScenario(engine: SimulationEngine<AppState>) {
  console.log('\nRunning login scenario...');
  
  // Login flow
  engine.dispatch('user.login', { username: 'testuser', password: 'password123' });
  await delay(100);
  
  // Navigate to dashboard
  engine.dispatch('user.navigate', { path: '/dashboard' });
  await delay(100);
  
  // Update user settings
  engine.dispatch('user.input', { field: 'settings.notifications', value: true });
  await delay(100);
  
  // Logout
  engine.dispatch('user.logout');
  await delay(100);
  
  // Try to access protected route (should redirect)
  engine.dispatch('user.navigate', { path: '/dashboard/settings' });
}

/**
 * Run a network-focused scenario
 */
async function runNetworkScenario(engine: SimulationEngine<AppState>) {
  console.log('\nRunning network scenario...');
  
  // Login first
  engine.dispatch('user.login', { username: 'testuser', password: 'password123' });
  await delay(100);
  
  // Make successful network requests
  engine.dispatch('network.request', {
    url: 'https://api.example.com/users',
    method: 'GET'
  }, EventCategory.NETWORK);
  await delay(100);
  
  engine.dispatch('network.request', {
    url: 'https://api.example.com/posts',
    method: 'POST',
    data: { title: 'New Post', content: 'Content here' }
  }, EventCategory.NETWORK);
  await delay(100);
  
  // Simulate network error
  engine.dispatch('error.runtime', {
    message: 'Network request failed',
    code: 'ERR_NETWORK',
    data: { url: 'https://api.example.com/invalid' }
  }, EventCategory.ERROR);
}

/**
 * Run a random event scenario
 */
async function runRandomScenario(engine: SimulationEngine<AppState>) {
  console.log('\nRunning random scenario...');
  
  // Initialize the system first
  await delay(100);
  
  // Generate random events
  const eventTypes = [
    { type: 'user.login', payload: { username: 'testuser', password: 'password123' }, category: EventCategory.USER_ACTION },
    { type: 'user.logout', payload: {}, category: EventCategory.USER_ACTION },
    { type: 'user.navigate', payload: { path: '/dashboard' }, category: EventCategory.USER_ACTION },
    { type: 'user.navigate', payload: { path: '/settings' }, category: EventCategory.USER_ACTION },
    { type: 'user.input', payload: { field: 'search', value: 'test query' }, category: EventCategory.USER_ACTION },
    { type: 'network.request', payload: { url: 'https://api.example.com/data', method: 'GET' }, category: EventCategory.NETWORK },
    { type: 'error.runtime', payload: { message: 'Random error' }, category: EventCategory.ERROR },
  ];
  
  // Dispatch random events
  for (let i = 0; i < options.events - 1; i++) {
    const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    engine.dispatch(randomEvent.type, randomEvent.payload, randomEvent.category);
    await delay(50);
  }
}

/**
 * Helper to create a delay
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Wait for the simulation to complete
 */
async function waitForSimulationToComplete(engine: SimulationEngine<AppState>): Promise<void> {
  return new Promise(resolve => {
    const checkInterval = setInterval(() => {
      const currentEvents = engine.getEventHistory().length;
      
      // If we've processed all events or reached the max, we're done
      if (currentEvents >= options.events) {
        clearInterval(checkInterval);
        engine.stop();
        resolve();
      }
    }, 100);
  });
}

// Run the simulation
runSimulation().catch(error => {
  console.error('Error running simulation:', error);
  process.exit(1);
});