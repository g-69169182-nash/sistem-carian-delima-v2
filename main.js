const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  console.log("✅ Electron started");

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const indexPath = path.join(__dirname, 'dist', 'index.html');
  console.log("📂 Cuba buka fail:", indexPath);

  win.loadFile(indexPath)
    .then(() => console.log("✅ index.html berjaya dimuat!"))
    .catch(err => console.error("❌ Gagal buka index.html:", err));

  win.webContents.openDevTools(); // buka dev tools
}

app.whenReady().then(() => {
  console.log("🚀 App ready, buat tetingkap...");
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
