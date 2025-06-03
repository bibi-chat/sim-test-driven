/**
 * Event handlers for system events
 * 
 * @module domain/handlers/system-events
 */

import { Event, EventResult, EventCategory } from '../../core/types';
import { AppState, Module, ModuleStatus } from '../models/app-state';
import { v4 as uuidv4 } from 'uuid';

/**
 * Handles system initialization events
 * 
 * @param state - Current application state
 * @param event - Initialization event
 * @returns New state and actions
 */
export function handleSystemInitialize(
  state: AppState, 
  event: Event
): EventResult<AppState> {
  if (state.isInitialized) {
    return {
      newState: state,
      actions: [
        {
          type: 'log.warning',
          payload: { message: 'System already initialized' },
        },
      ],
    };
  }
  
  const now = new Date().toISOString();
  
  // Create default modules
  const coreModule: Module = {
    id: uuidv4(),
    name: 'core',
    status: ModuleStatus.ACTIVE,
    dependencies: [],
    config: {
      name: 'Core Module',
      isEnabled: true,
      settings: {},
    },
    createdAt: now,
    updatedAt: now,
  };
  
  const networkModule: Module = {
    id: uuidv4(),
    name: 'network',
    status: ModuleStatus.INITIALIZING,
    dependencies: ['core'],
    config: {
      name: 'Network Module',
      isEnabled: true,
      settings: {
        timeout: 30000,
        retries: 3,
      },
    },
    createdAt: now,
    updatedAt: now,
  };
  
  // Return new state and actions
  return {
    newState: {
      ...state,
      modules: [coreModule, networkModule],
      isInitialized: true,
      system: {
        ...state.system,
        startTime: now,
        lastActivityTime: now,
        isIdle: false,
      },
    },
    actions: [
      {
        type: 'log.info',
        payload: { message: 'System initialized successfully' },
      },
      {
        type: 'dispatch.event',
        payload: {
          type: 'timer.timeout',
          payload: { 
            id: 'network-init',
            duration: 2000,  // 2 seconds
          },
          category: EventCategory.TIMER,
        },
      },
    ],
  };
}

/**
 * Handles timer events
 * 
 * @param state - Current application state
 * @param event - Timer event with id and duration
 * @returns New state and actions
 */
export function handleTimerTimeout(
  state: AppState,
  event: Event<{ id: string; duration: number }>
): EventResult<AppState> {
  if (!event.payload?.id) {
    return {
      newState: state,
      actions: [],
    };
  }
  
  const now = new Date().toISOString();
  const { id } = event.payload;
  
  // Handle different timer events
  if (id === 'network-init') {
    // Update network module status
    const updatedModules = state.modules.map(module => {
      if (module.name === 'network') {
        return {
          ...module,
          status: ModuleStatus.ACTIVE,
          updatedAt: now,
        };
      }
      return module;
    });
    
    return {
      newState: {
        ...state,
        modules: updatedModules,
        system: {
          ...state.system,
          networkStatus: 'ONLINE',
          lastActivityTime: now,
        },
      },
      actions: [
        {
          type: 'log.info',
          payload: { message: 'Network module initialized' },
        },
        {
          type: 'notification.info',
          payload: { message: 'Network connection established' },
        },
      ],
    };
  }
  
  if (id === 'idle-check') {
    const lastActivity = new Date(state.system.lastActivityTime).getTime();
    const now = Date.now();
    const idleTime = Math.floor((now - lastActivity) / 1000); // seconds
    
    // If idle for more than 5 minutes (300 seconds)
    if (idleTime > 300 && !state.system.isIdle) {
      return {
        newState: {
          ...state,
          system: {
            ...state.system,
            isIdle: true,
          },
        },
        actions: [
          {
            type: 'log.info',
            payload: { message: 'System entering idle state' },
          },
          {
            type: 'notification.info',
            payload: { message: 'Application is idle. Activity will be suspended.' },
          },
        ],
      };
    }
    
    // Schedule next idle check
    return {
      newState: state,
      actions: [
        {
          type: 'dispatch.event',
          payload: {
            type: 'timer.timeout',
            payload: { 
              id: 'idle-check',
              duration: 60000, // Check every minute
            },
            category: EventCategory.TIMER,
          },
        },
      ],
    };
  }
  
  // Default case - unknown timer
  return {
    newState: state,
    actions: [
      {
        type: 'log.warning',
        payload: { message: `Unknown timer id: ${id}` },
      },
    ],
  };
}

/**
 * Handles network request events
 * 
 * @param state - Current application state
 * @param event - Network request event
 * @returns New state and actions
 */
export function handleNetworkRequest(
  state: AppState,
  event: Event<{ url: string; method: string; data?: unknown }>
): EventResult<AppState> {
  if (!event.payload?.url || !event.payload.method) {
    return {
      newState: state,
      actions: [
        {
          type: 'log.error',
          payload: { message: 'Invalid network request parameters' },
        },
      ],
    };
  }
  
  const now = new Date().toISOString();
  const { url, method, data } = event.payload;
  
  // Check if network is available
  if (state.system.networkStatus !== 'ONLINE') {
    return {
      newState: state,
      actions: [
        {
          type: 'log.error',
          payload: { message: 'Network unavailable for request', url, method },
        },
        {
          type: 'notification.error',
          payload: { message: 'Network unavailable. Please check your connection.' },
        },
        {
          type: 'dispatch.event',
          payload: {
            type: 'network.error',
            payload: { 
              url, 
              method, 
              error: 'Network unavailable',
              status: 0,
            },
            category: EventCategory.ERROR,
          },
        },
      ],
    };
  }
  
  // In a simulation, we'll just pretend to make the request
  // and dispatch a success response after a delay
  return {
    newState: {
      ...state,
      system: {
        ...state.system,
        lastActivityTime: now,
        isIdle: false,
      },
    },
    actions: [
      {
        type: 'log.info',
        payload: { message: `Network request: ${method} ${url}`, data },
      },
      {
        type: 'dispatch.event',
        payload: {
          type: 'timer.timeout',
          payload: { 
            id: `network-response-${Date.now()}`,
            duration: 500 + Math.random() * 1000, // Random delay between 500ms and 1500ms
          },
          category: EventCategory.TIMER,
        },
      },
    ],
  };
}

/**
 * Handles error events
 * 
 * @param state - Current application state
 * @param event - Error event
 * @returns New state and actions
 */
export function handleError(
  state: AppState,
  event: Event<{ message: string; code?: string; data?: unknown }>
): EventResult<AppState> {
  if (!event.payload?.message) {
    return {
      newState: state,
      actions: [],
    };
  }
  
  const now = new Date().toISOString();
  const { message, code, data } = event.payload;
  
  // Add error to the system errors list
  const updatedErrors = [
    ...state.system.errors,
    { message, timestamp: now },
  ].slice(-10); // Keep only the last 10 errors
  
  return {
    newState: {
      ...state,
      system: {
        ...state.system,
        errors: updatedErrors,
        lastActivityTime: now,
        isIdle: false,
      },
    },
    actions: [
      {
        type: 'log.error',
        payload: { message, code, data },
      },
      {
        type: 'notification.error',
        payload: { message, code },
      },
    ],
  };
}