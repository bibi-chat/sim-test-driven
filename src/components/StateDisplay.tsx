/**
 * Component for displaying the current simulation state
 * 
 * @module components/StateDisplay
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { AppState } from '../domain/models/app-state';

interface StateDisplayProps {
  state: AppState;
}

/**
 * Renders a collapsible, formatted view of the application state
 */
export function StateDisplay({ state }: StateDisplayProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    user: true,
    session: true,
    modules: true,
    system: true,
    data: true,
  });

  // Toggle a section's expanded state
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  return (
    <div className="state-display">
      <div className="mb-4 p-2 bg-blue-50 dark:bg-blue-900 rounded">
        <p className="text-sm text-blue-700 dark:text-blue-300">
          <strong>Simulation Status:</strong>{' '}
          {state.isInitialized ? 'Initialized' : 'Not Initialized'} |{' '}
          <strong>Network:</strong> {state.system.networkStatus}
        </p>
      </div>
      
      <div className="space-y-4">
        {/* User Section */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div 
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 cursor-pointer"
            onClick={() => toggleSection('user')}
          >
            <h3 className="text-lg font-medium flex items-center">
              {expandedSections.user ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              User
            </h3>
            <div className="px-2 py-1 rounded text-sm bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200">
              {state.user ? 'Logged In' : 'Not Logged In'}
            </div>
          </div>
          
          {expandedSections.user && (
            <div className="p-3 bg-white dark:bg-gray-800">
              {state.user ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">ID:</div>
                    <div className="col-span-2 font-mono">{state.user.id}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">Username:</div>
                    <div className="col-span-2">{state.user.username}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">Email:</div>
                    <div className="col-span-2">{state.user.email}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">Active:</div>
                    <div className="col-span-2">{state.user.isActive ? 'Yes' : 'No'}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">Last Login:</div>
                    <div className="col-span-2">{state.user.lastLogin || 'Never'}</div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 italic">No user logged in</p>
              )}
            </div>
          )}
        </div>
        
        {/* Session Section */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div 
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 cursor-pointer"
            onClick={() => toggleSection('session')}
          >
            <h3 className="text-lg font-medium flex items-center">
              {expandedSections.session ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              Session
            </h3>
            <div className="px-2 py-1 rounded text-sm bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200">
              {state.session ? 'Active' : 'None'}
            </div>
          </div>
          
          {expandedSections.session && (
            <div className="p-3 bg-white dark:bg-gray-800">
              {state.session ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">ID:</div>
                    <div className="col-span-2 font-mono">{state.session.id}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">User ID:</div>
                    <div className="col-span-2 font-mono">{state.session.userId}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">Valid:</div>
                    <div className="col-span-2">{state.session.isValid ? 'Yes' : 'No'}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-gray-500 dark:text-gray-400">Expires:</div>
                    <div className="col-span-2">{new Date(state.session.expiresAt).toLocaleString()}</div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 italic">No active session</p>
              )}
            </div>
          )}
        </div>
        
        {/* Modules Section */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div 
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 cursor-pointer"
            onClick={() => toggleSection('modules')}
          >
            <h3 className="text-lg font-medium flex items-center">
              {expandedSections.modules ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              Modules
            </h3>
            <div className="px-2 py-1 rounded text-sm bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200">
              {state.modules.length} loaded
            </div>
          </div>
          
          {expandedSections.modules && (
            <div className="p-3 bg-white dark:bg-gray-800">
              {state.modules.length > 0 ? (
                <div className="space-y-4">
                  {state.modules.map((module) => (
                    <div key={module.id} className="border border-gray-200 dark:border-gray-600 p-3 rounded">
                      <div className="flex justify-between mb-2">
                        <h4 className="font-medium">{module.config.name}</h4>
                        <span className={`px-2 py-1 rounded text-xs ${
                          module.status === 'ACTIVE' 
                            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                            : module.status === 'ERROR'
                              ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                              : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                        }`}>
                          {module.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="text-gray-500 dark:text-gray-400">ID:</div>
                        <div className="col-span-2 font-mono truncate">{module.id}</div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="text-gray-500 dark:text-gray-400">Enabled:</div>
                        <div className="col-span-2">{module.config.isEnabled ? 'Yes' : 'No'}</div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="text-gray-500 dark:text-gray-400">Dependencies:</div>
                        <div className="col-span-2">
                          {module.dependencies.length > 0 
                            ? module.dependencies.join(', ') 
                            : 'None'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 italic">No modules loaded</p>
              )}
            </div>
          )}
        </div>
        
        {/* System Section */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div 
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 cursor-pointer"
            onClick={() => toggleSection('system')}
          >
            <h3 className="text-lg font-medium flex items-center">
              {expandedSections.system ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              System Status
            </h3>
            <div className={`px-2 py-1 rounded text-sm ${
              state.system.errors.length > 0
                ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                : 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
            }`}>
              {state.system.errors.length > 0 ? `${state.system.errors.length} Errors` : 'Healthy'}
            </div>
          </div>
          
          {expandedSections.system && (
            <div className="p-3 bg-white dark:bg-gray-800">
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-gray-500 dark:text-gray-400">Network:</div>
                  <div className="col-span-2">{state.system.networkStatus}</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-gray-500 dark:text-gray-400">Start Time:</div>
                  <div className="col-span-2">{new Date(state.system.startTime).toLocaleString()}</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-gray-500 dark:text-gray-400">Uptime:</div>
                  <div className="col-span-2">{state.system.uptime} seconds</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-gray-500 dark:text-gray-400">Last Activity:</div>
                  <div className="col-span-2">{new Date(state.system.lastActivityTime).toLocaleString()}</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-gray-500 dark:text-gray-400">Idle:</div>
                  <div className="col-span-2">{state.system.isIdle ? 'Yes' : 'No'}</div>
                </div>
                
                <div className="mt-4">
                  <h4 className="font-medium mb-2">Errors</h4>
                  {state.system.errors.length > 0 ? (
                    <div className="space-y-2 max-h-[200px] overflow-y-auto">
                      {state.system.errors.map((error, index) => (
                        <div key={index} className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-2 rounded text-sm">
                          <div className="flex justify-between">
                            <span>{error.message}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(error.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 italic">No errors</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}