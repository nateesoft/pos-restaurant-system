/**
 * Electron Main Process
 * This file serves as the entry point for the Electron desktop application.
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Keep a global reference of the window object
let mainWindow = null;

// Configuration
const isDev = process.env.NODE_ENV !== 'production';
const API_URL = process.env.API_URL || 'http://localhost:3001/api';

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    // POS-specific settings
    fullscreen: !isDev, // Full screen in production
    kiosk: !isDev, // Kiosk mode in production
    autoHideMenuBar: true,
    frame: isDev, // Show frame only in dev
  });

  // Load the app
  if (isDev) {
    // In development, load from Next.js dev server
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load from built Next.js export
    mainWindow.loadFile(path.join(__dirname, '../out/index.html'));
  }

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Prevent navigation to external URLs
  mainWindow.webContents.on('will-navigate', (event, url) => {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.origin !== 'http://localhost:3000' && !url.startsWith('file://')) {
        event.preventDefault();
      }
    } catch (e) {
      // Invalid URL, prevent navigation
      event.preventDefault();
    }
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // On macOS, re-create window when dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers for communication with renderer process
ipcMain.handle('get-api-url', () => {
  return API_URL;
});

ipcMain.handle('print-receipt', async (event, receiptData) => {
  // Handle receipt printing
  // This can integrate with thermal printers
  console.log('Printing receipt:', receiptData);
  return { success: true };
});

ipcMain.handle('open-cash-drawer', async () => {
  // Handle cash drawer opening
  // This can integrate with cash drawer hardware
  console.log('Opening cash drawer');
  return { success: true };
});
