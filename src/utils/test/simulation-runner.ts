/**
 * Utilities for running simulation tests
 * 
 * @module utils/test/simulation-runner
 */

import { SimulationEngine } from '../../core/simulation/engine';
import { Event, EventCategory, LogLevel } from '../../core/types';
import { expect } from 'vitest';

/**
 * Configuration for a simulation test
 */
export interface SimulationTestConfig<S> {
  initialState: S;
  events: Array<{
    type: string;
    payload?: unknown;
    category?: EventCategory;
  }>;
  expectedFinalState?: Partial<S>;
  assertions?: (engine: SimulationEngine<S>) => void;
  timeout?: number;
}

/**
 * Runs a simulation test with the given configuration
 * 
 * @param config - Test configuration
 * @returns The simulation engine after the test
 */
export async function runSimulationTest<S>(
  config: SimulationTestConfig<S>
): Promise<SimulationEngine<S>> {
  // Create simulation engine
  const engine = new SimulationEngine<S>(config.initialState, {
    logLevel: LogLevel.DEBUG,
    runHeadless: true,
  });
  
  // Keep track of processed events
  let processedEvents = 0;
  const totalEvents = config.events.length;
  
  // Add listener to track progress
  engine.onStateChange(() => {
    processedEvents++;
  });
  
  // Dispatch all events
  for (const event of config.events) {
    engine.dispatch(event.type, event.payload, event.category);
  }
  
  // Start the simulation
  engine.start();
  
  // Wait for all events to be processed
  await waitForCompletion(() => processedEvents >= totalEvents, config.timeout || 5000);
  
  // Stop the simulation
  engine.stop();
  
  // Verify final state if provided
  if (config.expectedFinalState) {
    const finalState = engine.getState();
    
    // Check each key in expected state
    for (const [key, value] of Object.entries(config.expectedFinalState)) {
      expect(finalState).toHaveProperty(key);
      expect(finalState[key as keyof S]).toEqual(value);
    }
  }
  
  // Run custom assertions if provided
  if (config.assertions) {
    config.assertions(engine);
  }
  
  return engine;
}

/**
 * Waits for a condition to be true
 * 
 * @param condition - Function that returns true when the condition is met
 * @param timeout - Maximum time to wait in milliseconds
 * @returns Promise that resolves when the condition is met
 * @throws Error if the timeout is reached
 */
export function waitForCompletion(
  condition: () => boolean,
  timeout: number = 5000
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check immediately
    if (condition()) {
      resolve();
      return;
    }
    
    const startTime = Date.now();
    const interval = setInterval(() => {
      // Check if condition is met
      if (condition()) {
        clearInterval(interval);
        resolve();
        return;
      }
      
      // Check if timeout is reached
      if (Date.now() - startTime > timeout) {
        clearInterval(interval);
        reject(new Error(`Timeout reached (${timeout}ms) waiting for condition`));
      }
    }, 50);
  });
}

/**
 * Verifies that an event results in specific actions
 * 
 * @param engine - Simulation engine
 * @param eventType - Event type to dispatch
 * @param payload - Event payload
 * @param expectedActionTypes - Expected action types
 * @returns Promise that resolves with the resulting actions
 */
export async function verifyEventActions<S>(
  engine: SimulationEngine<S>,
  eventType: string,
  payload: unknown,
  expectedActionTypes: string[]
): Promise<unknown[]> {
  // Reset event history
  engine.reset();
  
  // Dispatch the event
  engine.dispatch(eventType, payload);
  engine.start();
  
  // Wait for event to be processed
  await waitForCompletion(() => engine.getStateHistory().length > 1);
  
  // Get the actions from the latest state transition
  const actions = engine.getActionHistory()[0] || [];
  
  // Verify that the expected action types are present
  const actionTypes = actions.map(a => a.type);
  for (const expectedType of expectedActionTypes) {
    expect(actionTypes).toContain(expectedType);
  }
  
  return actions;
}