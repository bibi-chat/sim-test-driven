/**
 * Component for controlling and dispatching events
 * 
 * @module components/EventControls
 */

import React, { useState } from 'react';
import { SimulationEngine } from '../core/simulation/engine';
import { EventCategory } from '../core/types';
import { AppState } from '../domain/models/app-state';

interface EventControlsProps {
  engine: SimulationEngine<AppState>;
}

/**
 * Renders a form for dispatching custom events to the simulation
 */
export function EventControls({ engine }: EventControlsProps) {
  const [eventType, setEventType] = useState('user.login');
  const [eventCategory, setEventCategory] = useState<EventCategory>(EventCategory.USER_ACTION);
  const [payloadJson, setPayloadJson] = useState('{\n  "username": "testuser",\n  "password": "password123"\n}');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Common event types for quick selection
  const commonEventTypes = [
    { type: 'user.login', category: EventCategory.USER_ACTION },
    { type: 'user.logout', category: EventCategory.USER_ACTION },
    { type: 'user.navigate', category: EventCategory.USER_ACTION },
    { type: 'system.initialize', category: EventCategory.SYSTEM },
    { type: 'network.request', category: EventCategory.NETWORK },
    { type: 'error.runtime', category: EventCategory.ERROR },
  ];
  
  // Suggested payloads for common event types
  const suggestedPayloads: Record<string, string> = {
    'user.login': '{\n  "username": "testuser",\n  "password": "password123"\n}',
    'user.logout': '{}',
    'user.navigate': '{\n  "path": "/dashboard"\n}',
    'system.initialize': '{}',
    'network.request': '{\n  "url": "https://api.example.com/data",\n  "method": "GET"\n}',
    'error.runtime': '{\n  "message": "Simulated runtime error",\n  "code": "ERR_SIMULATION"\n}',
  };
  
  // Handle event type selection
  const handleEventTypeChange = (type: string, category: EventCategory) => {
    setEventType(type);
    setEventCategory(category);
    setPayloadJson(suggestedPayloads[type] || '{}');
  };
  
  // Dispatch the event
  const handleDispatch = () => {
    try {
      setError(null);
      setSuccess(null);
      
      // Parse the JSON payload
      let payload = {};
      if (payloadJson.trim()) {
        payload = JSON.parse(payloadJson);
      }
      
      // Dispatch the event
      const event = engine.dispatch(eventType, payload, eventCategory);
      
      setSuccess(`Event dispatched: ${event.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-lg font-medium mb-2">Quick Events</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {commonEventTypes.map(({ type, category }) => (
              <button
                key={type}
                className={`p-2 rounded text-sm border ${
                  eventType === type
                    ? 'bg-blue-100 border-blue-500 dark:bg-blue-900 dark:border-blue-600'
                    : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => handleEventTypeChange(type, category)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Custom Event</h3>
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Event Type
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                placeholder="e.g., user.login"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Event Category
              </label>
              <select
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                value={eventCategory}
                onChange={(e) => setEventCategory(e.target.value as EventCategory)}
              >
                {Object.values(EventCategory).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Event Payload (JSON)
        </label>
        <textarea
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded font-mono bg-white dark:bg-gray-700 h-32"
          value={payloadJson}
          onChange={(e) => setPayloadJson(e.target.value)}
          placeholder="Enter JSON payload"
        />
      </div>
      
      {error && (
        <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">
          {error}
        </div>
      )}
      
      {success && (
        <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
          {success}
        </div>
      )}
      
      <div className="flex justify-end">
        <button
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition"
          onClick={handleDispatch}
        >
          Dispatch Event
        </button>
      </div>
      
      <div>
        <h3 className="text-lg font-medium mb-2">Event History</h3>
        <div className="border border-gray-200 dark:border-gray-700 rounded max-h-[200px] overflow-y-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Category
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {engine.getEventHistory().slice().reverse().map((event, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="px-3 py-2 text-sm">
                    {event.type}
                  </td>
                  <td className="px-3 py-2 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      event.category === EventCategory.USER_ACTION
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                        : event.category === EventCategory.SYSTEM
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                          : event.category === EventCategory.NETWORK
                            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300'
                            : event.category === EventCategory.ERROR
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                              : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                    }`}>
                      {event.category}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}