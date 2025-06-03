/**
 * Application state model for the simulation
 * 
 * @module domain/models/app-state
 */

/**
 * Generic entity interface with ID and creation timestamp
 */
export interface Entity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * User model
 */
export interface User extends Entity {
  username: string;
  email: string;
  isActive: boolean;
  lastLogin?: string;
}

/**
 * Session model
 */
export interface Session extends Entity {
  userId: string;
  isValid: boolean;
  expiresAt: string;
  data?: Record<string, unknown>;
}

/**
 * Application module status
 */
export enum ModuleStatus {
  INACTIVE = 'INACTIVE',
  INITIALIZING = 'INITIALIZING',
  ACTIVE = 'ACTIVE',
  ERROR = 'ERROR',
  SHUTTING_DOWN = 'SHUTTING_DOWN',
}

/**
 * Module configuration
 */
export interface ModuleConfig {
  name: string;
  isEnabled: boolean;
  settings: Record<string, unknown>;
}

/**
 * Application module
 */
export interface Module extends Entity {
  name: string;
  status: ModuleStatus;
  config: ModuleConfig;
  dependencies: string[];
  errors?: string[];
}

/**
 * Network status
 */
export enum NetworkStatus {
  OFFLINE = 'OFFLINE',
  CONNECTING = 'CONNECTING',
  ONLINE = 'ONLINE',
  UNSTABLE = 'UNSTABLE',
}

/**
 * System status information
 */
export interface SystemStatus {
  networkStatus: NetworkStatus;
  startTime: string;
  uptime: number; // in seconds
  lastActivityTime: string;
  isIdle: boolean;
  errors: { message: string; timestamp: string }[];
}

/**
 * Complete application state
 */
export interface AppState {
  user: User | null;
  session: Session | null;
  modules: Module[];
  system: SystemStatus;
  data: Record<string, unknown>;
  isInitialized: boolean;
}

/**
 * Creates an initial empty application state
 */
export function createInitialState(): AppState {
  const now = new Date().toISOString();
  
  return {
    user: null,
    session: null,
    modules: [],
    system: {
      networkStatus: NetworkStatus.OFFLINE,
      startTime: now,
      uptime: 0,
      lastActivityTime: now,
      isIdle: false,
      errors: [],
    },
    data: {},
    isInitialized: false,
  };
}