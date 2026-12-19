const {app,BrowserWindow,Menu,ipcMain}=require("electron");const fs=require("fs"),path=require("path");
if(!app.requestSingleInstanceLock())app.quit();
app.setAppUserModelId("com.homefit.app");
const dir=app.getPath("userData"),B=path.join(dir,"backups"),DBF=path.join(dir,"homefit.db"),OLD=path.join(dir,"data.json");
// هر آیتم یک مهاجرت (migration) است. برای تغییر ساختار دیتابیس فقط یک آیتم به انتهای آرایه اضافه کن.
const MIG=[d=>d.exec("CREATE TABLE state(id INTEGER PRIMARY KEY CHECK(id=1),json TEXT NOT NULL,updated TEXT)")];
let db=null;
function prune(){try{fs.readdirSync(B).sort().slice(0,-10).forEach(f=>fs.unlinkSync(path.join(B,f)))}catch(e){}}
function openDb(){try{fs.mkdirSync(B,{recursive:true});
if(fs.existsSync(DBF)){fs.copyFileSync(DBF,path.join(B,`homefit-v${app.getVersion()}-${new Date().toISOString().replace(/[:.]/g,"-")}.db`));prune()}
const {DatabaseSync}=require("node:sqlite");db=new DatabaseSync(DBF);
db.exec("CREATE TABLE IF NOT EXISTS schema_version(v INTEGER NOT NULL)");
const row=db.prepare("SELECT v FROM schema_version").get();let v=row?row.v:0;
for(let i=v;i<MIG.length;i++)MIG[i](db);
db.exec("DELETE FROM schema_version");db.prepare("INSERT INTO schema_version(v) VALUES(?)").run(MIG.length);
if(!db.prepare("SELECT 1 FROM state").get()&&fs.existsSync(OLD))write(fs.readFileSync(OLD,"utf8"))}catch(e){db=null}}
function write(j){const t=new Date().toISOString();db.prepare("INSERT INTO state(id,json,updated) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json,updated=excluded.updated").run(j,t)}
ipcMain.on("load",e=>{try{e.returnValue=db?(db.prepare("SELECT json FROM state WHERE id=1").get()||{json:"null"}).json:fs.readFileSync(OLD,"utf8")}catch(x){e.returnValue="null"}});
ipcMain.on("save",(e,j)=>{try{if(db)write(j);else{fs.writeFileSync(OLD+".tmp",j);fs.renameSync(OLD+".tmp",OLD)}}catch(x){}});
app.whenReady().then(()=>{openDb();Menu.setApplicationMenu(null);
const w=new BrowserWindow({width:1100,height:760,minWidth:420,minHeight:600,show:false,backgroundColor:"#0f1115",title:"HomeFit",icon:path.join(__dirname,"build","icon.ico"),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,"preload.js"),backgroundThrottling:false}});
w.once("ready-to-show",()=>w.show());w.loadFile(path.join(__dirname,"src","index.html"));
if(app.isPackaged)try{require("electron-updater").autoUpdater.checkForUpdatesAndNotify()}catch(e){}});
app.on("window-all-closed",()=>app.quit());
