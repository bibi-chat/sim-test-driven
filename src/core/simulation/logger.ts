/**
 * Structured logging system for the simulation
 * 
 * @module core/simulation/logger
 */

import { LogEntry, LogLevel } from '../types';

export class Logger {
  private level: LogLevel;
  private entries: LogEntry[] = [];
  private listeners: ((entry: LogEntry) => void)[] = [];

  /**
   * Creates a new logger
   * 
   * @param level - Minimum log level to record
   */
  constructor(level: LogLevel = LogLevel.INFO) {
    this.level = level;
  }

  /**
   * Logs a message at DEBUG level
   * 
   * @param message - Log message
   * @param data - Optional data to include
   * @param tags - Optional tags for categorization
   */
  debug(message: string, data?: Record<string, unknown>, tags?: string[]): void {
    this.log(LogLevel.DEBUG, message, data, tags);
  }

  /**
   * Logs a message at INFO level
   * 
   * @param message - Log message
   * @param data - Optional data to include
   * @param tags - Optional tags for categorization
   */
  info(message: string, data?: Record<string, unknown>, tags?: string[]): void {
    this.log(LogLevel.INFO, message, data, tags);
  }

  /**
   * Logs a message at WARN level
   * 
   * @param message - Log message
   * @param data - Optional data to include
   * @param tags - Optional tags for categorization
   */
  warn(message: string, data?: Record<string, unknown>, tags?: string[]): void {
    this.log(LogLevel.WARN, message, data, tags);
  }

  /**
   * Logs a message at ERROR level
   * 
   * @param message - Log message
   * @param data - Optional data to include
   * @param tags - Optional tags for categorization
   */
  error(message: string, data?: Record<string, unknown>, tags?: string[]): void {
    this.log(LogLevel.ERROR, message, data, tags);
  }

  /**
   * Logs a message at the specified level
   * 
   * @param level - Log level
   * @param message - Log message
   * @param data - Optional data to include
   * @param tags - Optional tags for categorization
   */
  log(level: LogLevel, message: string, data?: Record<string, unknown>, tags?: string[]): void {
    if (this.shouldLog(level)) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        data,
        tags,
      };
      
      this.entries.push(entry);
      this.notifyListeners(entry);
      
      // If we're in a browser or Node.js environment, use console methods
      this.writeToConsole(entry);
    }
  }

  /**
   * Sets the minimum log level
   * 
   * @param level - New minimum log level
   */
  setLevel(level: LogLevel): void {
    this.level = level;
  }

  /**
   * Gets all log entries
   */
  getEntries(): LogEntry[] {
    return [...this.entries];
  }

  /**
   * Adds a listener for new log entries
   * 
   * @param listener - Function to call with new log entries
   */
  addListener(listener: (entry: LogEntry) => void): () => void {
    this.listeners.push(listener);
    
    // Return a function to remove the listener
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Clears all log entries
   */
  clear(): void {
    this.entries = [];
  }

  /**
   * Determines if a message at the given level should be logged
   * 
   * @param level - Log level to check
   */
  private shouldLog(level: LogLevel): boolean {
    const levels = Object.values(LogLevel);
    const currentLevelIndex = levels.indexOf(this.level);
    const messageLevelIndex = levels.indexOf(level);
    
    return messageLevelIndex >= currentLevelIndex;
  }

  /**
   * Notifies all listeners of a new log entry
   * 
   * @param entry - Log entry
   */
  private notifyListeners(entry: LogEntry): void {
    for (const listener of this.listeners) {
      listener(entry);
    }
  }

  /**
   * Writes a log entry to the console
   * 
   * @param entry - Log entry to write
   */
  private writeToConsole(entry: LogEntry): void {
    const timestamp = entry.timestamp.split('T')[1].split('.')[0]; // Extract time only
    const prefix = `[${timestamp}] [${entry.level}]`;
    
    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(prefix, entry.message, entry.data || '');
        break;
      case LogLevel.INFO:
        console.info(prefix, entry.message, entry.data || '');
        break;
      case LogLevel.WARN:
        console.warn(prefix, entry.message, entry.data || '');
        break;
      case LogLevel.ERROR:
        console.error(prefix, entry.message, entry.data || '');
        break;
    }
  }
}