/**
 * Component for displaying simulation logs
 * 
 * @module components/LogDisplay
 */

import React, { useState, useEffect } from 'react';
import { Logger } from '../core/simulation/logger';
import { LogEntry, LogLevel } from '../core/types';

interface LogDisplayProps {
  logger: Logger;
}

/**
 * Renders a styled log display with filtering options
 */
export function LogDisplay({ logger }: LogDisplayProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<LogLevel | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const logContainerRef = React.useRef<HTMLDivElement>(null);

  // Subscribe to log updates
  useEffect(() => {
    const unsubscribe = logger.addListener((entry) => {
      setLogs(prev => [...prev, entry]);
    });
    
    // Get initial logs
    setLogs(logger.getEntries());
    
    return unsubscribe;
  }, [logger]);

  // Auto-scroll to bottom when logs update
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  // Filter logs based on level and search term
  const filteredLogs = logs.filter(log => {
    const levelMatch = filter === 'ALL' || log.level === filter;
    const searchMatch = !searchTerm || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.data && JSON.stringify(log.data).toLowerCase().includes(searchTerm.toLowerCase()));
    
    return levelMatch && searchMatch;
  });

  // Get color for log level
  const getLogColor = (level: LogLevel) => {
    switch (level) {
      case LogLevel.DEBUG:
        return 'text-gray-500 dark:text-gray-400';
      case LogLevel.INFO:
        return 'text-blue-600 dark:text-blue-400';
      case LogLevel.WARN:
        return 'text-yellow-600 dark:text-yellow-500';
      case LogLevel.ERROR:
        return 'text-red-600 dark:text-red-500';
      default:
        return 'text-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4 flex flex-wrap gap-2 items-center">
        <select
          className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
          value={filter}
          onChange={(e) => setFilter(e.target.value as LogLevel | 'ALL')}
        >
          <option value="ALL">All Levels</option>
          {Object.values(LogLevel).map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
        
        <input
          type="text"
          placeholder="Search logs..."
          className="p-2 border border-gray-300 dark:border-gray-600 rounded flex-grow bg-white dark:bg-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={() => setAutoScroll(!autoScroll)}
            className="mr-2"
          />
          Auto-scroll
        </label>
        
        <button
          className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded transition"
          onClick={() => {
            logger.clear();
            setLogs([]);
          }}
        >
          Clear Logs
        </button>
      </div>
      
      <div 
        ref={logContainerRef}
        className="flex-grow overflow-y-auto font-mono text-sm border border-gray-200 dark:border-gray-700 rounded p-2 bg-gray-50 dark:bg-gray-900 h-[300px]"
      >
        {filteredLogs.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 italic p-2">No logs to display</p>
        ) : (
          filteredLogs.map((log, index) => (
            <div key={index} className="mb-1 hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded">
              <div className="flex">
                <span className="text-gray-500 dark:text-gray-400 mr-2">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className={`font-bold mr-2 ${getLogColor(log.level)}`}>
                  [{log.level}]
                </span>
                <span>{log.message}</span>
              </div>
              
              {log.data && (
                <pre className="text-xs mt-1 pl-4 text-gray-600 dark:text-gray-400 overflow-x-auto">
                  {JSON.stringify(log.data, null, 2)}
                </pre>
              )}
            </div>
          ))
        )}
      </div>
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        Showing {filteredLogs.length} of {logs.length} logs
      </div>
    </div>
  );
}