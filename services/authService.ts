// services/authService.ts
import { Role } from '../types';

import { API_BASE_URL } from './config';

interface AuthResponse {
  success: boolean;
  message?: string;
  user?: any;
}

/**
 * Authenticates a user against the backend database.
 * @param role The role of the user trying to log in.
 * @param id The user's ID.
 * @param password The user's password.
 * @returns A promise that resolves to an object containing success status and optional message.
 */
export const authenticateUser = async (role: Role, id: string, password: string): Promise<AuthResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role, id, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, message: data.message || 'Authentication failed' };
    }

    return { success: true, user: data.user };
  } catch (error) {
    console.error('Authentication error:', error);
    return { success: false, message: 'Network error: Could not connect to server.' };
  }
};