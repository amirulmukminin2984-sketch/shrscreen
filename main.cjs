const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, execFile } = require('child_process');
let win;
let configPath;
let cfg = { usbExe: '', airplayExe: '', resolution: '1920x1080', fps: '30', saveDir: '' };
let usbProc = null, wifiProc = null;
function loadConfig(){ try { cfg = {...cfg, ...JSON.parse(fs.readFileSync(configPath,'utf8'))}; } catch {} }
function saveConfig(){ fs.writeFileSync(configPath, JSON.stringify(cfg,null,2)); }
function sendStatus(){ if(win && !win.isDestroyed()) win.webContents.send('status', { usb: !!usbProc, wifi: !!wifiProc, config: cfg }); }
function createWindow(){
  win = new BrowserWindow({ width: 1180, height: 790, minWidth: 900, minHeight: 650, backgroundColor:'#0b1020', title:'iMirror Studio', webPreferences:{ preload:path.join(__dirname,'preload.cjs'), contextIsolation:true, nodeIntegration:false }});
  win.loadFile(path.join(__dirname,'index.html'));
}
app.whenReady().then(()=>{ configPath=path.join(app.getPath('userData'),'settings.json'); loadConfig(); if(!cfg.saveDir) cfg.saveDir=app.getPath('pictures'); saveConfig(); createWindow(); });
app.on('window-all-closed',()=>{ if(process.platform!=='darwin') app.quit(); });

ipcMain.handle('get-state',()=>({config:cfg,usb:!!usbProc,wifi:!!wifiProc}));
ipcMain.handle('pick-exe', async (_e, kind)=>{
 const r=await dialog.showOpenDialog(win,{title:kind==='usb'?'Pilih IosScreenCaptureTool.exe':'Pilih airplay-windows.exe',properties:['openFile'],filters:[{name:'Windows application',extensions:['exe']}]});
 if(!r.canceled && r.filePaths[0]){ cfg[kind==='usb'?'usbExe':'airplayExe']=r.filePaths[0]; saveConfig(); sendStatus(); return cfg; } return null;
});
ipcMain.handle('pick-folder', async()=>{ const r=await dialog.showOpenDialog(win,{properties:['openDirectory','createDirectory']}); if(!r.canceled){cfg.saveDir=r.filePaths[0];saveConfig();} return cfg.saveDir; });
ipcMain.handle('set-settings',(_e, data)=>{ cfg={...cfg,...data}; saveConfig(); sendStatus(); return cfg; });
ipcMain.handle('start-usb',()=>{
 if(!cfg.usbExe || !fs.existsSync(cfg.usbExe)) return {ok:false,error:'Pilih IosScreenCaptureTool.exe terlebih dahulu.'};
 if(usbProc) return {ok:true,message:'USB receiver sudah berjalan.'};
 usbProc=spawn(cfg.usbExe,[],{cwd:path.dirname(cfg.usbExe),detached:false,stdio:'ignore',windowsHide:false});
 usbProc.on('exit',()=>{usbProc=null;sendStatus();}); usbProc.on('error',()=>{usbProc=null;sendStatus();}); setTimeout(sendStatus,700); return {ok:true};
});
ipcMain.handle('start-wifi',()=>{
 if(!cfg.airplayExe || !fs.existsSync(cfg.airplayExe)) return {ok:false,error:'Pilih airplay-windows.exe terlebih dahulu.'};
 if(wifiProc) return {ok:true,message:'AirPlay receiver sudah berjalan.'};
 const args=['--log']; if(cfg.resolution) args.push('--mirror-res',cfg.resolution);
 wifiProc=spawn(cfg.airplayExe,args,{cwd:path.dirname(cfg.airplayExe),detached:false,stdio:'ignore',windowsHide:false});
 wifiProc.on('exit',()=>{wifiProc=null;sendStatus();}); wifiProc.on('error',()=>{wifiProc=null;sendStatus();}); setTimeout(sendStatus,700); return {ok:true};
});
ipcMain.handle('stop-engine',(_e,kind)=>{ const p=kind==='usb'?usbProc:wifiProc; if(p){p.kill(); if(kind==='usb') usbProc=null; else wifiProc=null;} sendStatus(); return true; });
ipcMain.handle('usb-screenshot',()=>new Promise(resolve=>{
 if(!cfg.usbExe || !fs.existsSync(cfg.usbExe)) return resolve({ok:false,error:'Pilih USB engine terlebih dahulu.'});
 const dir=cfg.saveDir || app.getPath('pictures'); fs.mkdirSync(dir,{recursive:true});
 const file=path.join(dir,`iMirror-USB-${new Date().toISOString().replace(/[:.]/g,'-')}.png`);
 execFile(cfg.usbExe,['--capture-frame',file],{cwd:path.dirname(cfg.usbExe)},(err)=>resolve(err?{ok:false,error:'Gagal mengambil screenshot. Pastikan aplikasi USB sedang berjalan dan layar iPhone sudah tampil.'}:{ok:true,file}));
}));
ipcMain.handle('open-folder',()=>shell.openPath(cfg.saveDir));
ipcMain.handle('open-url',(_e,url)=>shell.openExternal(url));
