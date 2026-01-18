/**
 * Electron Preload Script
 * This script runs in the renderer process before other scripts
 * and provides a secure bridge between the renderer and main processes.
 */

import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// IPC without exposing the entire IPC API
contextBridge.exposeInMainWorld('electronAPI', {
  // Get API URL from main process
  getApiUrl: () => ipcRenderer.invoke('get-api-url'),

  // Print receipt
  printReceipt: (receiptData: any) => ipcRenderer.invoke('print-receipt', receiptData),

  // Open cash drawer
  openCashDrawer: () => ipcRenderer.invoke('open-cash-drawer'),

  // Check if running in Electron
  isElectron: true,

  // Platform info
  platform: process.platform,

  // App version
  version: process.env.npm_package_version || '1.0.0',
});

// Type definitions for the exposed API
declare global {
  interface Window {
    electronAPI: {
      getApiUrl: () => Promise<string>;
      printReceipt: (receiptData: any) => Promise<{ success: boolean }>;
      openCashDrawer: () => Promise<{ success: boolean }>;
      isElectron: boolean;
      platform: string;
      version: string;
    };
  }
}
