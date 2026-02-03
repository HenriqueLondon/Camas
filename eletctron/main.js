const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

let mainWindow;
let javaProcess;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'icon.ico')
  });

  // Inicia o Spring Boot
  startSpringBoot();

  // Aguarda o servidor iniciar e abre a aplicação
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:8080');
  }, 5000);

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (javaProcess) {
      javaProcess.kill();
    }
  });
}

function startSpringBoot() {
  const jarPath = path.join(__dirname, 'app.jar');

  if (fs.existsSync(jarPath)) {
    javaProcess = spawn('java', ['-jar', jarPath], {
      stdio: 'pipe'
    });

    javaProcess.stdout.on('data', (data) => {
      console.log(`Spring Boot: ${data}`);
    });

    javaProcess.stderr.on('data', (data) => {
      console.error(`Spring Boot Error: ${data}`);
    });

    javaProcess.on('close', (code) => {
      console.log(`Spring Boot encerrado com código: ${code}`);
      if (mainWindow) {
        mainWindow.close();
      }
    });
  } else {
    console.error('Arquivo JAR não encontrado!');
    mainWindow.loadFile('error.html');
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (javaProcess) {
    javaProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});