import { app as electronApp, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const isDev = process.env.NODE_ENV === 'production' ? false : true;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173'); // vite dev server for development
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, './client/dist/index.html'));
  }

  mainWindow.on('closed', () => {
    electronApp.quit();
  });
}

// ✅ Start backend server before Electron loads
if (!isDev) {
  import('../server/server.js').then((module) => {
    module.startServer().then(() => {
      console.log('✅ Backend server started from Electron main process');
    }).catch(err => {
      console.error('❌ Failed to start backend:', err.message);
    });
  }).catch(err => {
    console.error('❌ Failed to import backend:', err.message);
  });
}

electronApp.whenReady().then(() => {
  createWindow();

  electronApp.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

electronApp.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    electronApp.quit();
  }
});
