const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('imirror', {
 state:()=>ipcRenderer.invoke('get-state'), pickExe:k=>ipcRenderer.invoke('pick-exe',k), pickFolder:()=>ipcRenderer.invoke('pick-folder'),
 settings:d=>ipcRenderer.invoke('set-settings',d), startUsb:()=>ipcRenderer.invoke('start-usb'), startWifi:()=>ipcRenderer.invoke('start-wifi'),
 stop:k=>ipcRenderer.invoke('stop-engine',k), screenshot:()=>ipcRenderer.invoke('usb-screenshot'), openFolder:()=>ipcRenderer.invoke('open-folder'), openUrl:u=>ipcRenderer.invoke('open-url',u),
 onStatus:cb=>ipcRenderer.on('status',(_e,s)=>cb(s))
});
