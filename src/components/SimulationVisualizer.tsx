/**
 * Component for visualizing the simulation
 * 
 * @module components/SimulationVisualizer
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronDown, PlayCircle, Settings } from 'lucide-react';
import { SimulationEngine } from '../core/simulation/engine';
import { LogLevel, EventCategory } from '../core/types';
import { AppState, createInitialState } from '../domain/models/app-state';
import * as userHandlers from '../domain/handlers/user-actions';
import * as systemHandlers from '../domain/handlers/system-events';
import { LogDisplay } from './LogDisplay';
import { StateDisplay } from './StateDisplay';
import { EventControls } from './EventControls';

// Create the simulation engine with the initial state
const initialState = createInitialState();
const simulationEngine = new SimulationEngine<AppState>(initialState, { 
  logLevel: LogLevel.INFO 
});

// Register event handlers
simulationEngine.registerHandler('user.login', userHandlers.handleUserLogin);
simulationEngine.registerHandler('user.logout', userHandlers.handleUserLogout);
simulationEngine.registerHandler('user.input', userHandlers.handleUserInput);
simulationEngine.registerHandler('user.navigate', userHandlers.handleUserNavigate);
simulationEngine.registerHandler('system.initialize', systemHandlers.handleSystemInitialize);
simulationEngine.registerHandler('timer.timeout', systemHandlers.handleTimerTimeout);
simulationEngine.registerHandler('network.request', systemHandlers.handleNetworkRequest);
simulationEngine.registerHandler('error.runtime', systemHandlers.handleError);

/**
 * Main simulation visualization component
 */
export function SimulationVisualizer() {
  const [state, setState] = useState<AppState>(initialState);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'state' | 'logs' | 'events'>('state');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    controls: true,
    visualization: true,
  });

  // Listen for state changes
  useEffect(() => {
    const unsubscribe = simulationEngine.onStateChange((newState) => {
      setState(newState);
    });
    
    return unsubscribe;
  }, []);

  // Start/stop the simulation
  const toggleSimulation = useCallback(() => {
    if (isRunning) {
      simulationEngine.stop();
      setIsRunning(false);
    } else {
      simulationEngine.start();
      setIsRunning(true);
    }
  }, [isRunning]);

  // Reset the simulation
  const resetSimulation = useCallback(() => {
    simulationEngine.reset();
    setIsRunning(false);
  }, []);

  // Initialize the system
  const initializeSystem = useCallback(() => {
    simulationEngine.dispatch('system.initialize');
  }, []);

  // Toggle a section's expanded state
  const toggleSection = useCallback((section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  // Dispatch a login event
  const handleLogin = useCallback(() => {
    simulationEngine.dispatch('user.login', { 
      username: 'testuser', 
      password: 'password123' 
    });
  }, []);

  // Dispatch a logout event
  const handleLogout = useCallback(() => {
    simulationEngine.dispatch('user.logout');
  }, []);

  // Dispatch a network request event
  const handleNetworkRequest = useCallback(() => {
    simulationEngine.dispatch('network.request', {
      url: 'https://api.example.com/data',
      method: 'GET'
    }, EventCategory.NETWORK);
  }, []);

  // Dispatch an error event
  const triggerError = useCallback(() => {
    simulationEngine.dispatch('error.runtime', {
      message: 'Simulated runtime error',
      code: 'ERR_SIMULATION'
    }, EventCategory.ERROR);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-200">
      <header className="bg-indigo-600 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center">
            <PlayCircle className="mr-2" /> Simulation-Driven Development
          </h1>
          <div className="flex items-center space-x-2">
            <button 
              className="flex items-center px-3 py-1 bg-indigo-700 rounded hover:bg-indigo-800 transition"
              onClick={() => setActiveTab('state')}
            >
              <Settings size={16} className="mr-1" /> Settings
            </button>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        {/* Simulation Controls Section */}
        <section className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div 
            className="flex items-center justify-between p-4 cursor-pointer bg-gray-50 dark:bg-gray-700"
            onClick={() => toggleSection('controls')}
          >
            <h2 className="text-xl font-semibold flex items-center">
              {expandedSections.controls ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              Simulation Controls
            </h2>
            <div className="flex space-x-2">
              <button 
                className={`px-3 py-1 rounded flex items-center ${
                  isRunning 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-green-500 hover:bg-green-600'
                } text-white transition`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSimulation();
                }}
              >
                {isRunning ? <><Pause size={16} className="mr-1" /> Pause</> : <><Play size={16} className="mr-1" /> Start</>}
              </button>
              <button 
                className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white rounded flex items-center transition"
                onClick={(e) => {
                  e.stopPropagation();
                  resetSimulation();
                }}
              >
                <RotateCcw size={16} className="mr-1" /> Reset
              </button>
            </div>
          </div>
          
          {expandedSections.controls && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-600">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button 
                  className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded transition"
                  onClick={initializeSystem}
                  disabled={state.isInitialized}
                >
                  Initialize System
                </button>
                <button 
                  className="p-3 bg-green-500 hover:bg-green-600 text-white rounded transition"
                  onClick={handleLogin}
                  disabled={!!state.user}
                >
                  Simulate Login
                </button>
                <button 
                  className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded transition"
                  onClick={handleLogout}
                  disabled={!state.user}
                >
                  Simulate Logout
                </button>
                <button 
                  className="p-3 bg-purple-500 hover:bg-purple-600 text-white rounded transition"
                  onClick={handleNetworkRequest}
                >
                  Simulate Network Request
                </button>
                <button 
                  className="p-3 bg-red-500 hover:bg-red-600 text-white rounded transition"
                  onClick={triggerError}
                >
                  Trigger Error
                </button>
              </div>
              
              <div className="mt-4 flex space-x-2">
                <select 
                  className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                  value={simulationEngine.getLogger().getEntries()[0]?.level || LogLevel.INFO}
                  onChange={(e) => simulationEngine.setLogLevel(e.target.value as LogLevel)}
                >
                  {Object.values(LogLevel).map(level => (
                    <option key={level} value={level}>
                      Log Level: {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>
        
        {/* Visualization Section */}
        <section className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div 
            className="flex items-center justify-between p-4 cursor-pointer bg-gray-50 dark:bg-gray-700"
            onClick={() => toggleSection('visualization')}
          >
            <h2 className="text-xl font-semibold flex items-center">
              {expandedSections.visualization ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              Simulation Visualization
            </h2>
            <div className="flex space-x-2">
              <button 
                className={`px-3 py-1 rounded ${activeTab === 'state' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTab('state');
                }}
              >
                State
              </button>
              <button 
                className={`px-3 py-1 rounded ${activeTab === 'logs' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTab('logs');
                }}
              >
                Logs
              </button>
              <button 
                className={`px-3 py-1 rounded ${activeTab === 'events' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTab('events');
                }}
              >
                Events
              </button>
            </div>
          </div>
          
          {expandedSections.visualization && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-600 min-h-[400px]">
              {activeTab === 'state' && <StateDisplay state={state} />}
              {activeTab === 'logs' && <LogDisplay logger={simulationEngine.getLogger()} />}
              {activeTab === 'events' && <EventControls engine={simulationEngine} />}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}