/**
 * Test for the user login flow
 * 
 * @module utils/test/user-login.test
 */

import { describe, it, expect } from 'vitest';
import { SimulationEngine } from '../../core/simulation/engine';
import { LogLevel } from '../../core/types';
import { AppState, createInitialState } from '../../domain/models/app-state';
import { handleUserLogin } from '../../domain/handlers/user-actions';
import { runSimulationTest } from './simulation-runner';

// Test the user login handler
describe('User Login Handler', () => {
  // Test successful login
  it('should handle successful login', async () => {
    const initialState = createInitialState();
    
    await runSimulationTest<AppState>({
      initialState,
      events: [
        {
          type: 'user.login',
          payload: {
            username: 'testuser',
            password: 'password123'
          }
        }
      ],
      assertions: (engine) => {
        const finalState = engine.getState();
        
        // User should be created
        expect(finalState.user).not.toBeNull();
        expect(finalState.user?.username).toBe('testuser');
        expect(finalState.user?.email).toBe('testuser@example.com');
        expect(finalState.user?.isActive).toBe(true);
        
        // Session should be created
        expect(finalState.session).not.toBeNull();
        expect(finalState.session?.isValid).toBe(true);
        expect(finalState.session?.userId).toBe(finalState.user?.id);
        
        // Check actions
        const actions = engine.getActionHistory()[0];
        const actionTypes = actions.map(a => a.type);
        
        expect(actionTypes).toContain('notification.success');
        expect(actionTypes).toContain('router.navigate');
        expect(actionTypes).toContain('dispatch.event');
        
        // Check navigation target
        const navAction = actions.find(a => a.type === 'router.navigate');
        expect(navAction?.payload).toEqual({ path: '/dashboard' });
      }
    });
  });
  
  // Test failed login (empty username)
  it('should handle failed login with empty username', async () => {
    const initialState = createInitialState();
    
    await runSimulationTest<AppState>({
      initialState,
      events: [
        {
          type: 'user.login',
          payload: {
            username: '',
            password: 'password123'
          }
        }
      ],
      assertions: (engine) => {
        const finalState = engine.getState();
        
        // User should still be null
        expect(finalState.user).toBeNull();
        expect(finalState.session).toBeNull();
        
        // Check error actions
        const actions = engine.getActionHistory()[0];
        const actionTypes = actions.map(a => a.type);
        
        expect(actionTypes).toContain('notification.error');
        expect(actionTypes).toContain('dispatch.event');
        
        // Check error details
        const errorAction = actions.find(a => a.type === 'notification.error');
        expect(errorAction?.payload).toHaveProperty('message');
        expect(errorAction?.payload.message).toContain('required');
      }
    });
  });
  
  // Direct unit test of the handler function
  it('should directly test the login handler', () => {
    const initialState = createInitialState();
    
    // Valid login
    const validResult = handleUserLogin(initialState, {
      id: '123',
      type: 'user.login',
      timestamp: new Date().toISOString(),
      category: 'USER_ACTION',
      payload: {
        username: 'testuser',
        password: 'password123'
      }
    });
    
    expect(validResult.newState.user).not.toBeNull();
    expect(validResult.newState.user?.username).toBe('testuser');
    expect(validResult.actions.length).toBeGreaterThan(0);
    
    // Invalid login
    const invalidResult = handleUserLogin(initialState, {
      id: '456',
      type: 'user.login',
      timestamp: new Date().toISOString(),
      category: 'USER_ACTION',
      payload: {
        username: '',
        password: ''
      }
    });
    
    expect(invalidResult.newState.user).toBeNull();
    expect(invalidResult.actions.some(a => a.type === 'notification.error')).toBe(true);
  });
});