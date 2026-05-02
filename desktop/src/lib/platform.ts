/**
 * Platform detection — determines if running inside Electron or a regular web browser.
 *
 * Usage:
 *   import { isElectron } from '@/lib/platform';
 *   if (isElectron()) { ... } else { ... }
 */

let _isElectron: boolean | null = null;

export function isElectron(): boolean {
  if (_isElectron === null) {
    _isElectron =
      typeof window !== 'undefined' &&
      typeof window.electronAPI !== 'undefined';
  }
  return _isElectron;
}
