import type { TokenStorage } from '@ssm/api-client';
import { isElectron } from '@/lib/platform';

/**
 * Electron token storage — uses IPC bridge to main process safeStorage.
 * Tokens are encrypted at rest using OS keychain.
 */
const electronTokenStorage: TokenStorage = {
  async getAccessToken() {
    return window.electronAPI!.getToken('access_token');
  },
  async getRefreshToken() {
    return window.electronAPI!.getToken('refresh_token');
  },
  async setTokens(accessToken: string, refreshToken: string) {
    await window.electronAPI!.saveToken('access_token', accessToken);
    await window.electronAPI!.saveToken('refresh_token', refreshToken);
  },
  async clearTokens() {
    await window.electronAPI!.deleteToken('access_token');
    await window.electronAPI!.deleteToken('refresh_token');
  },
};

const ACCESS_KEY = 'savia_access_token';
const REFRESH_KEY = 'savia_refresh_token';

/**
 * Web token storage — uses localStorage.
 * Less secure than Electron's safeStorage but functional for browser deployment.
 */
const webTokenStorage: TokenStorage = {
  async getAccessToken() {
    return localStorage.getItem(ACCESS_KEY);
  },
  async getRefreshToken() {
    return localStorage.getItem(REFRESH_KEY);
  },
  async setTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  async clearTokens() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

/**
 * Unified token storage — automatically picks the right implementation.
 * Electron: encrypted via OS keychain (safeStorage)
 * Web: localStorage
 */
export const tokenStorage: TokenStorage = isElectron()
  ? electronTokenStorage
  : webTokenStorage;
