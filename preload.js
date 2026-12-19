const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("hf",{
load:()=>{try{return JSON.parse(ipcRenderer.sendSync("load"))}catch(e){return null}},
save:j=>ipcRenderer.send("save",j),
version:()=>ipcRenderer.sendSync("version"),
check:()=>ipcRenderer.send("check"),
install:()=>ipcRenderer.send("install"),
onUpd:cb=>ipcRenderer.on("upd",(_,s)=>cb(s))});
