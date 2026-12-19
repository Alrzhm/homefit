const {app,BrowserWindow,Menu,ipcMain,screen}=require("electron");const fs=require("fs"),path=require("path");
const lock=app.requestSingleInstanceLock();
if(!lock){app.quit()}else{
let win=null;
app.setAppUserModelId("com.homefit.app");
app.on("second-instance",()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
const dir=app.getPath("userData"),B=path.join(dir,"Backups"),DBF=path.join(dir,"homefit.db"),OLD=path.join(dir,"data.json"),WF=path.join(dir,"window.json");
// هر آیتم یک مهاجرت است؛ برای تغییر ساختار دیتابیس فقط یک آیتم به انتهای آرایه اضافه کن. قبل از اجرای مهاجرت‌ها بکاپ ساخته می‌شود.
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
function write(j){db.prepare("INSERT INTO state(id,json,updated) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json,updated=excluded.updated").run(j,new Date().toISOString())}
ipcMain.on("load",e=>{try{e.returnValue=db?(db.prepare("SELECT json FROM state WHERE id=1").get()||{json:"null"}).json:fs.readFileSync(OLD,"utf8")}catch(x){e.returnValue="null"}});
ipcMain.on("save",(e,j)=>{try{if(db)write(j);else{fs.writeFileSync(OLD+".tmp",j);fs.renameSync(OLD+".tmp",OLD)}}catch(x){}});
ipcMain.on("version",e=>e.returnValue=app.getVersion());
// ----- updater
let au=null;try{au=require("electron-updater").autoUpdater}catch(e){}
const send=o=>{if(win&&!win.isDestroyed())win.webContents.send("upd",o)};
if(au){au.on("checking-for-update",()=>send({k:"checking"}));au.on("update-available",i=>send({k:"avail",v:i.version}));au.on("update-not-available",()=>send({k:"none"}));
au.on("download-progress",p=>send({k:"prog",p:p.percent}));au.on("update-downloaded",()=>send({k:"ready"}));au.on("error",()=>send({k:"err"}))}
const check=()=>{if(!au||!app.isPackaged)return send({k:"err"});au.checkForUpdates().catch(()=>send({k:"err"}))};
ipcMain.on("check",check);ipcMain.on("install",()=>au&&au.quitAndInstall());
// ----- window state
const ld=()=>{try{return JSON.parse(fs.readFileSync(WF,"utf8"))}catch(e){return{}}};
app.whenReady().then(()=>{openDb();Menu.setApplicationMenu(null);
const st=ld(),o={width:st.width||1180,height:st.height||780,minWidth:420,minHeight:600,show:false,backgroundColor:"#1c1c1c",title:"HomeFit",icon:path.join(__dirname,"build","icon.ico"),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,"preload.js"),backgroundThrottling:false}};
if(st.x!=null&&screen.getAllDisplays().some(d=>{const b=d.workArea;return st.x>=b.x-50&&st.y>=b.y-50&&st.x<b.x+b.width-100&&st.y<b.y+b.height-100})){o.x=st.x;o.y=st.y}
win=new BrowserWindow(o);if(st.max)win.maximize();
let tm;const sv=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{fs.writeFileSync(WF,JSON.stringify({...win.getNormalBounds(),max:win.isMaximized()}))}catch(e){}},400)};
["resize","move","maximize","unmaximize"].forEach(e=>win.on(e,sv));
win.once("ready-to-show",()=>win.show());win.loadFile(path.join(__dirname,"src","index.html"));
if(app.isPackaged)setTimeout(check,4000)});
app.on("window-all-closed",()=>app.quit())}
