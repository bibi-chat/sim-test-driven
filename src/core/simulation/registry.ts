/**
 * Event registry for managing and creating standardized events
 * 
 * @module core/simulation/registry
 */

import { v4 as uuidv4 } from 'uuid';
import { Event, EventCategory } from '../types';

/**
 * Registry for creating and managing standardized events
 */
export class EventRegistry {
  private eventTypes: Map<string, { category: EventCategory, schema?: unknown }> = new Map();

  /**
   * Registers a new event type
   * 
   * @param type - Event type identifier
   * @param category - Event category
   * @param schema - Optional schema for validating payload
   */
  registerEventType(
    type: string, 
    category: EventCategory, 
    schema?: unknown
  ): void {
    this.eventTypes.set(type, { category, schema });
  }

  /**
   * Creates a new event of the specified type
   * 
   * @param type - Event type
   * @param payload - Event payload
   * @param meta - Optional metadata
   * @returns The created event
   * @throws Error if the event type is not registered
   */
  createEvent<T>(type: string, payload?: T, meta?: Record<string, unknown>): Event<T> {
    const eventType = this.eventTypes.get(type);
    if (!eventType) {
      throw new Error(`Event type not registered: ${type}`);
    }
    
    // TODO: Add payload validation using schema
    
    return {
      id: uuidv4(),
      type,
      timestamp: new Date().toISOString(),
      category: eventType.category,
      payload,
      meta,
    };
  }

  /**
   * Gets all registered event types
   */
  getEventTypes(): string[] {
    return Array.from(this.eventTypes.keys());
  }

  /**
   * Gets the category for a registered event type
   * 
   * @param type - Event type
   * @returns The event category or undefined if not registered
   */
  getEventCategory(type: string): EventCategory | undefined {
    return this.eventTypes.get(type)?.category;
  }

  /**
   * Checks if an event type is registered
   * 
   * @param type - Event type to check
   */
  hasEventType(type: string): boolean {
    return this.eventTypes.has(type);
  }

  /**
   * Registers common event types
   */
  registerCommonEvents(): void {
    // User action events
    this.registerEventType('user.click', EventCategory.USER_ACTION);
    this.registerEventType('user.input', EventCategory.USER_ACTION);
    this.registerEventType('user.submit', EventCategory.USER_ACTION);
    this.registerEventType('user.navigate', EventCategory.USER_ACTION);
    
    // System events
    this.registerEventType('system.initialize', EventCategory.SYSTEM);
    this.registerEventType('system.shutdown', EventCategory.SYSTEM);
    this.registerEventType('system.stateChange', EventCategory.SYSTEM);
    
    // Network events
    this.registerEventType('network.request', EventCategory.NETWORK);
    this.registerEventType('network.response', EventCategory.NETWORK);
    this.registerEventType('network.error', EventCategory.NETWORK);
    
    // Timer events
    this.registerEventType('timer.tick', EventCategory.TIMER);
    this.registerEventType('timer.timeout', EventCategory.TIMER);
    this.registerEventType('timer.interval', EventCategory.TIMER);
    
    // Error events
    this.registerEventType('error.validation', EventCategory.ERROR);
    this.registerEventType('error.runtime', EventCategory.ERROR);
    this.registerEventType('error.network', EventCategory.ERROR);
  }
}

// Create and export a singleton instance with common events registered
const registry = new EventRegistry();
registry.registerCommonEvents();

export default registry;