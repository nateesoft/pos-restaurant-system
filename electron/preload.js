/**
 * Electron Preload Script
 * This script runs in the renderer process before other scripts
 * and provides a secure bridge between the renderer and main processes.
 */

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// IPC without exposing the entire IPC API
contextBridge.exposeInMainWorld('electronAPI', {
  // Get API URL from main process
  getApiUrl: () => ipcRenderer.invoke('get-api-url'),

  // Print receipt
  printReceipt: (receiptData) => ipcRenderer.invoke('print-receipt', receiptData),

  // Open cash drawer
  openCashDrawer: () => ipcRenderer.invoke('open-cash-drawer'),

  // Check if running in Electron
  isElectron: true,

  // Platform info
  platform: process.platform,

  // App version
  version: process.env.npm_package_version || '1.0.0',
});
