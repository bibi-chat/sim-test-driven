/**
 * Event handlers for user actions
 * 
 * @module domain/handlers/user-actions
 */

import { Event, EventResult, EventCategory } from '../../core/types';
import { AppState, User, Session } from '../models/app-state';
import { v4 as uuidv4 } from 'uuid';

/**
 * Handles user login events
 * 
 * @param state - Current application state
 * @param event - Login event with username and password
 * @returns New state and actions
 */
export function handleUserLogin(
  state: AppState, 
  event: Event<{ username: string; password: string }>
): EventResult<AppState> {
  // Validate input
  if (!event.payload?.username || !event.payload.password) {
    return {
      newState: state,
      actions: [
        {
          type: 'notification.error',
          payload: { message: 'Username and password are required' },
        },
        {
          type: 'dispatch.event',
          payload: {
            type: 'error.validation',
            payload: { field: 'login', message: 'Missing credentials' },
            category: EventCategory.ERROR,
          },
        },
      ],
    };
  }

  // In a real app, this would validate against a database
  // For simulation, we'll just create a user if the username isn't empty
  const now = new Date().toISOString();
  
  const user: User = {
    id: uuidv4(),
    username: event.payload.username,
    email: `${event.payload.username}@example.com`,
    isActive: true,
    lastLogin: now,
    createdAt: now,
    updatedAt: now,
  };
  
  const session: Session = {
    id: uuidv4(),
    userId: user.id,
    isValid: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    createdAt: now,
    updatedAt: now,
  };
  
  // Return new state and actions
  return {
    newState: {
      ...state,
      user,
      session,
      system: {
        ...state.system,
        lastActivityTime: now,
        isIdle: false,
      },
    },
    actions: [
      {
        type: 'notification.success',
        payload: { message: `Welcome, ${user.username}!` },
      },
      {
        type: 'router.navigate',
        payload: { path: '/dashboard' },
      },
      {
        type: 'dispatch.event',
        payload: {
          type: 'system.stateChange',
          payload: { user: user.id },
          category: EventCategory.SYSTEM,
        },
      },
    ],
  };
}

/**
 * Handles user logout events
 * 
 * @param state - Current application state
 * @param event - Logout event
 * @returns New state and actions
 */
export function handleUserLogout(state: AppState, event: Event): EventResult<AppState> {
  if (!state.user || !state.session) {
    return {
      newState: state,
      actions: [
        {
          type: 'notification.error',
          payload: { message: 'No active session to log out from' },
        },
      ],
    };
  }
  
  const now = new Date().toISOString();
  
  // Return new state and actions
  return {
    newState: {
      ...state,
      user: null,
      session: null,
      system: {
        ...state.system,
        lastActivityTime: now,
        isIdle: false,
      },
    },
    actions: [
      {
        type: 'notification.info',
        payload: { message: 'You have been logged out' },
      },
      {
        type: 'router.navigate',
        payload: { path: '/login' },
      },
      {
        type: 'dispatch.event',
        payload: {
          type: 'system.stateChange',
          payload: { user: null },
          category: EventCategory.SYSTEM,
        },
      },
    ],
  };
}

/**
 * Handles user input events
 * 
 * @param state - Current application state
 * @param event - Input event with field and value
 * @returns New state and actions
 */
export function handleUserInput(
  state: AppState,
  event: Event<{ field: string; value: unknown }>
): EventResult<AppState> {
  if (!event.payload?.field) {
    return {
      newState: state,
      actions: [],
    };
  }
  
  const now = new Date().toISOString();
  
  // Update the data store with the input value
  return {
    newState: {
      ...state,
      data: {
        ...state.data,
        [event.payload.field]: event.payload.value,
      },
      system: {
        ...state.system,
        lastActivityTime: now,
        isIdle: false,
      },
    },
    actions: [],
  };
}

/**
 * Handles user navigation events
 * 
 * @param state - Current application state
 * @param event - Navigation event with path
 * @returns New state and actions
 */
export function handleUserNavigate(
  state: AppState,
  event: Event<{ path: string }>
): EventResult<AppState> {
  if (!event.payload?.path) {
    return {
      newState: state,
      actions: [],
    };
  }
  
  const now = new Date().toISOString();
  const path = event.payload.path;
  
  // Check if user is authenticated for protected routes
  if (path.startsWith('/dashboard') && !state.user) {
    return {
      newState: state,
      actions: [
        {
          type: 'notification.warning',
          payload: { message: 'Please log in to access this page' },
        },
        {
          type: 'router.navigate',
          payload: { path: '/login', query: { redirect: path } },
        },
      ],
    };
  }
  
  // Return new state and actions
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
        type: 'router.navigate',
        payload: { path },
      },
    ],
  };
}