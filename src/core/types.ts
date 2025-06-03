/**
 * Core types for the simulation framework
 */

import { z } from 'zod';

/**
 * Unique identifier type
 */
export type ID = string;

/**
 * ISO timestamp string
 */
export type Timestamp = string;

/**
 * Event severity levels
 */
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

/**
 * Event categories for organizing and filtering events
 */
export enum EventCategory {
  USER_ACTION = 'USER_ACTION',
  SYSTEM = 'SYSTEM',
  NETWORK = 'NETWORK',
  TIMER = 'TIMER',
  ERROR = 'ERROR',
}

/**
 * Base event interface
 */
export interface Event<T = unknown> {
  id: ID;
  type: string;
  timestamp: Timestamp;
  category: EventCategory;
  payload?: T;
  meta?: Record<string, unknown>;
}

/**
 * Action represents a side effect that should be performed
 * as a result of processing an event
 */
export interface Action<T = unknown> {
  type: string;
  payload?: T;
  meta?: Record<string, unknown>;
}

/**
 * Result of processing an event
 */
export interface EventResult<S> {
  newState: S;
  actions: Action[];
}

/**
 * Handler function type - processes an event and returns a new state and actions
 */
export type EventHandler<S, E extends Event = Event> = (
  state: S,
  event: E
) => EventResult<S>;

/**
 * Log entry for recording simulation activity
 */
export interface LogEntry {
  timestamp: Timestamp;
  level: LogLevel;
  message: string;
  data?: Record<string, unknown>;
  tags?: string[];
}

/**
 * Schema validation for an event
 */
export const EventSchema = z.object({
  id: z.string().uuid(),
  type: z.string().min(1),
  timestamp: z.string().datetime(),
  category: z.nativeEnum(EventCategory),
  payload: z.any().optional(),
  meta: z.record(z.unknown()).optional(),
});

/**
 * Schema validation for an action
 */
export const ActionSchema = z.object({
  type: z.string().min(1),
  payload: z.any().optional(),
  meta: z.record(z.unknown()).optional(),
});

/**
 * Simulation configuration options
 */
export interface SimulationOptions {
  logLevel: LogLevel;
  randomSeed?: number;
  maxEvents?: number;
  runHeadless?: boolean;
}

/**
 * Default simulation options
 */
export const DEFAULT_SIMULATION_OPTIONS: SimulationOptions = {
  logLevel: LogLevel.INFO,
  maxEvents: 1000,
  runHeadless: false,
};