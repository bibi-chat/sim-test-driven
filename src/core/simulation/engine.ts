/**
 * Core simulation engine that drives the event processing loop
 * 
 * @module core/simulation/engine
 */

import { produce } from 'immer';
import { v4 as uuidv4 } from 'uuid';
import { 
  Event, 
  EventHandler, 
  Action, 
  EventResult,
  SimulationOptions,
  DEFAULT_SIMULATION_OPTIONS,
  EventCategory,
  LogLevel
} from '../types';
import { Logger } from './logger';

export class SimulationEngine<S> {
  private state: S;
  private handlers: Map<string, EventHandler<S>> = new Map();
  private eventQueue: Event[] = [];
  private options: SimulationOptions;
  private logger: Logger;
  private isRunning = false;
  private eventHistory: Event[] = [];
  private stateHistory: S[] = [];
  private actionHistory: Action[][] = [];
  private onStateChangeListeners: ((state: S) => void)[] = [];

  /**
   * Creates a new simulation engine
   * 
   * @param initialState - The initial state for the simulation
   * @param options - Configuration options for the simulation
   */
  constructor(initialState: S, options: Partial<SimulationOptions> = {}) {
    this.state = initialState;
    this.options = { ...DEFAULT_SIMULATION_OPTIONS, ...options };
    this.logger = new Logger(this.options.logLevel);
    
    // Record initial state
    this.stateHistory.push(this.deepClone(initialState));
    
    this.logger.info('[ENGINE] Simulation engine initialized', { 
      initialState, 
      options: this.options 
    });
  }

  /**
   * Registers an event handler for a specific event type
   * 
   * @param eventType - The type of event to handle
   * @param handler - The handler function
   */
  registerHandler(eventType: string, handler: EventHandler<S>): void {
    this.handlers.set(eventType, handler);
    this.logger.debug(`[ENGINE] Registered handler for event type: ${eventType}`);
  }

  /**
   * Dispatches an event to be processed by the simulation
   * 
   * @param eventType - The type of event
   * @param payload - Optional event payload
   * @param category - Event category (defaults to USER_ACTION)
   * @returns The created event object
   */
  dispatch<T>(
    eventType: string, 
    payload?: T, 
    category: EventCategory = EventCategory.USER_ACTION
  ): Event<T> {
    const event: Event<T> = {
      id: uuidv4(),
      type: eventType,
      timestamp: new Date().toISOString(),
      category,
      payload,
    };
    
    this.logger.info(`[EVENT] Dispatched: ${eventType}`, { event });
    this.eventQueue.push(event);
    
    // Process immediately if not in batch mode
    if (this.isRunning) {
      this.processNextEvent();
    }
    
    return event;
  }

  /**
   * Starts the simulation processing loop
   */
  start(): void {
    if (this.isRunning) {
      this.logger.warn('[ENGINE] Simulation is already running');
      return;
    }
    
    this.isRunning = true;
    this.logger.info('[ENGINE] Simulation started');
    
    // Process any queued events
    this.processEvents();
  }

  /**
   * Stops the simulation processing loop
   */
  stop(): void {
    this.isRunning = false;
    this.logger.info('[ENGINE] Simulation stopped', { 
      eventCount: this.eventHistory.length,
      queuedEvents: this.eventQueue.length 
    });
  }

  /**
   * Resets the simulation to its initial state
   * 
   * @param newInitialState - Optional new initial state
   */
  reset(newInitialState?: S): void {
    this.stop();
    this.eventQueue = [];
    this.eventHistory = [];
    this.actionHistory = [];
    
    if (newInitialState) {
      this.state = newInitialState;
    } else {
      this.state = this.stateHistory[0];
    }
    
    this.stateHistory = [this.deepClone(this.state)];
    
    this.logger.info('[ENGINE] Simulation reset', { newState: this.state });
    this.notifyStateChangeListeners();
  }

  /**
   * Returns the current simulation state
   */
  getState(): S {
    return this.deepClone(this.state);
  }

  /**
   * Returns the complete history of events
   */
  getEventHistory(): Event[] {
    return [...this.eventHistory];
  }

  /**
   * Returns the complete history of states
   */
  getStateHistory(): S[] {
    return [...this.stateHistory];
  }

  /**
   * Returns the complete history of actions
   */
  getActionHistory(): Action[][] {
    return [...this.actionHistory];
  }

  /**
   * Adds a listener for state changes
   * 
   * @param listener - Function to call when state changes
   */
  onStateChange(listener: (state: S) => void): () => void {
    this.onStateChangeListeners.push(listener);
    
    // Return a function to remove the listener
    return () => {
      this.onStateChangeListeners = this.onStateChangeListeners.filter(l => l !== listener);
    };
  }

  /**
   * Processes all queued events until the queue is empty
   */
  private processEvents(): void {
    while (this.isRunning && this.eventQueue.length > 0) {
      this.processNextEvent();
      
      // Check if we've reached the maximum number of events
      if (this.options.maxEvents && this.eventHistory.length >= this.options.maxEvents) {
        this.logger.warn('[ENGINE] Maximum number of events reached, stopping simulation');
        this.stop();
        break;
      }
    }
    
    if (this.isRunning && this.eventQueue.length === 0) {
      this.logger.info('[ENGINE] Event queue empty, simulation cycle complete');
    }
  }

  /**
   * Processes the next event in the queue
   */
  private processNextEvent(): void {
    const event = this.eventQueue.shift();
    if (!event) return;
    
    this.eventHistory.push(event);
    
    const handler = this.handlers.get(event.type);
    if (!handler) {
      this.logger.warn(`[ENGINE] No handler registered for event type: ${event.type}`, { event });
      return;
    }
    
    try {
      this.logger.debug(`[ENGINE] Processing event: ${event.type}`, { event });
      
      // Use Immer to ensure immutability
      const result = this.processEvent(event, handler);
      
      // Store the new state
      this.state = result.newState;
      this.stateHistory.push(this.deepClone(this.state));
      this.actionHistory.push([...result.actions]);
      
      // Notify listeners
      this.notifyStateChangeListeners();
      
      // Process resulting actions
      this.processActions(result.actions);
      
      this.logger.debug(`[ENGINE] Event processed: ${event.type}`, { 
        newState: this.state, 
        actions: result.actions 
      });
    } catch (error) {
      this.logger.error(`[ERROR] Error processing event: ${event.type}`, { 
        event, 
        error: error instanceof Error ? error.message : String(error) 
      });
      
      // Dispatch an error event
      this.dispatch('simulation.error', {
        originalEvent: event,
        error: error instanceof Error ? error.message : String(error)
      }, EventCategory.ERROR);
    }
  }

  /**
   * Processes an event with a handler using Immer for immutability
   * 
   * @param event - The event to process
   * @param handler - The handler function
   */
  private processEvent(event: Event, handler: EventHandler<S>): EventResult<S> {
    return produce({ newState: this.state, actions: [] as Action[] }, draft => {
      const result = handler(draft.newState, event);
      draft.newState = result.newState;
      draft.actions = result.actions;
    });
  }

  /**
   * Processes actions resulting from an event
   * 
   * @param actions - Array of actions to process
   */
  private processActions(actions: Action[]): void {
    for (const action of actions) {
      this.logger.debug(`[ACTION] Processing: ${action.type}`, { action });
      
      // Here you would handle actions based on their type
      // For now, we'll just log them
      
      // Some actions might result in new events being dispatched
      if (action.type === 'dispatch.event' && action.payload) {
        const { type, payload, category } = action.payload as {
          type: string;
          payload?: unknown;
          category?: EventCategory;
        };
        
        this.dispatch(type, payload, category);
      }
    }
  }

  /**
   * Notifies all state change listeners
   */
  private notifyStateChangeListeners(): void {
    const state = this.getState();
    for (const listener of this.onStateChangeListeners) {
      listener(state);
    }
  }

  /**
   * Creates a deep clone of an object to ensure immutability
   * 
   * @param obj - Object to clone
   */
  private deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Gets the logger instance
   */
  getLogger(): Logger {
    return this.logger;
  }

  /**
   * Sets the log level
   * 
   * @param level - New log level
   */
  setLogLevel(level: LogLevel): void {
    this.options.logLevel = level;
    this.logger.setLevel(level);
    this.logger.info(`[ENGINE] Log level set to ${level}`);
  }
}