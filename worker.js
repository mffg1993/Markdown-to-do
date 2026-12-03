let queue=Promise.resolve();
const extension=()=>typeof browser!=='undefined'?browser:chrome;
const serial=fn=>{const p=queue.then(fn);queue=p.catch(()=>{});return p};
const encode=s=>{const a=new TextEncoder().encode(s);let r='';for(let i=0;i<a.length;i+=8192)r+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(r)};
const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
function normalizeFolder(value=''){
 if(typeof value!=='string')throw Error('Invalid folder path');
 const folder=value.trim().replace(/^\/+|\/+$/g,'');
 if(!folder)return '';
 if(folder.split('/').some(s=>!s||s!==s.trim()||s==='.'||s==='..'||s.toLowerCase()==='.git'||/[\u0000-\u001f\u007f\\]/.test(s)))throw Error('Enter a relative folder path, e.g. Research/Checklists.');
 return folder;
}
const scopeKey=cfg=>JSON.stringify([cfg.repo||'',cfg.folder||'']);
const endpoint=p=>'/contents'+(p?'/'+p.split('/').map(encodeURIComponent).join('/'):'');
function listPath(cfg,p){
 if(typeof p!=='string'||!p||/[/\\\u0000-\u001f\u007f]/.test(p)||!/\.md$/i.test(p))throw Error('Invalid Markdown filename');
 return (cfg.folder?cfg.folder+'/':'')+p;
}
async function api(cfg,p,opts={}){
 if(!cfg.repo||!cfg.token)throw Error('Connect GitHub first');
 const r=await fetch('https://api.github.com/repos/'+cfg.repo+p,{...opts,headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'}});
 if(!r.ok){const j=await r.json().catch(()=>({}));const e=Error(r.status+': '+(j.message||r.statusText));e.code=r.status;throw e}return r.json();
}
async function state(){const s=await extension().storage.local.get(['cfg','cache']);return {cfg:s.cfg||{},cache:s.cache||{}}}
async function save(cache){await extension().storage.local.set({cache})}
async function folderEntries(cfg){
 let entries;
 try{entries=await api(cfg,endpoint(cfg.folder||''))}
 catch(e){if(e.code===404&&cfg.folder)throw Error('Folder not found or inaccessible: '+cfg.folder+'. Create it on GitHub with a file first and verify permissions.');throw e}
 if(!Array.isArray(entries))throw Error('Selected path is not a folder.');
 return entries;
}
// A draft can be uploaded over a newer revision only if it already contains
// every remote line changed since its base. Structural edits need manual review.
function containsRemoteEdits(base,remote,draft){
 const b=base.split('\n'),r=remote.split('\n'),d=draft.split('\n');
 if(b.length===r.length&&r.length===d.length&&r.every((line,i)=>line===b[i]||line===d[i]))return true;
 // Task completion can be matched by its unique text even if the local draft
 // inserted or reordered other tasks. Never infer a merge for remote prose,
 // renamed tasks, or duplicate task titles.
 if(b.length!==r.length)return false;
 const identity=line=>line.replace(/^(\s*(?:[-*+]|\d+[.)])\s*)\[[ xX]\]/,'$1[ ]');
 const checkbox=line=>line.match(/^\s*(?:[-*+]|\d+[.)])\s*\[([ xX])\]/)?.[1]?.toLowerCase();
 const counts=(lines,key)=>lines.filter(line=>identity(line)===key).length;
 for(let i=0;i<b.length;i++){
  if(b[i]===r[i])continue;
  if(!checkbox(b[i])||!checkbox(r[i])||identity(b[i])!==identity(r[i]))return false;
  const key=identity(b[i]);
  if(counts(b,key)!==1||counts(r,key)!==1||counts(d,key)!==1)return false;
  const local=d.find(line=>identity(line)===key);
  if(checkbox(local)!==checkbox(r[i]))return false;
 }
 return true;
}
async function syncOne(cfg,cache,p){
 let c=cache[p];
 try{
  const remotePath=listPath(cfg,p);
  let r;
  try{r=await api(cfg,endpoint(remotePath))}
  catch(e){if(e.code!==404)throw e;if(!(c?.dirty&&c.sha==null)){if(c?.dirty){c.error='Conflict: remote file deleted';return}delete cache[p];return}}
  if(r&&r.type!=='file')throw Error('Selected path is not a regular file.');
  const remote=r?decode(r.content):'';
  if(!c?.dirty){cache[p]={text:remote,base:remote,sha:r.sha,dirty:false};return}
  if(r&&remote===c.text){cache[p]={text:remote,base:remote,sha:r.sha,dirty:false};return}
  if((r?.sha??null)!==(c.sha??null)&&(!r||!containsRemoteEdits(c.base,remote,c.text))){c.error='Conflict: remote file changed. Export draft or reload remote.';return}
  let sha=r?.sha??null,result;
  for(let attempt=0;attempt<2;attempt++){
   const payload={message:'Update '+remotePath,content:encode(c.text)};if(sha)payload.sha=sha;
   try{result=await api(cfg,endpoint(remotePath),{method:'PUT',body:JSON.stringify(payload)});break}
   catch(e){
    if(e.code!==409||attempt)throw e;
    const latest=await api(cfg,endpoint(remotePath));
    if(latest.type!=='file')throw Error('Conflict: remote path is no longer a file. Export draft.');
    const current=decode(latest.content);
    if(current===c.text){cache[p]={text:current,base:current,sha:latest.sha,dirty:false};return}
    if(!containsRemoteEdits(c.base,current,c.text)){c.error='Conflict: remote file changed while syncing. Local draft kept; export it before reloading remote.';return}
    sha=latest.sha;
   }
  }
  cache[p]={text:c.text,base:c.text,sha:result.content.sha,dirty:false};
 }catch(e){if(c)c.error=e.message;else throw e}
}
async function refresh(cfg,cache,entries=null,persist=true){
 entries=entries??await folderEntries(cfg);
 const files=new Map(entries.filter(x=>x.type==='file'&&/\.md$/i.test(x.name)).map(x=>[x.name,x.sha]));
 for(const p of new Set([...files.keys(),...Object.keys(cache)])){
  if(!cache[p]||cache[p].dirty||!files.has(p)||files.get(p)!==cache[p].sha)await syncOne(cfg,cache,p);
  if(persist)await save(cache);
 }
}
async function handle(m){
 let {cfg,cache}=await state();
 if(m.scope!==scopeKey(cfg))throw Error('The repository or folder changed in another editor. Export any draft and reopen the extension.');
 if(m.type==='connect'){
  if(!/^[\w.-]+\/[\w.-]+$/.test(m.repo))throw Error('Enter owner/repository');
  const folder=normalizeFolder(m.folder);
  const token=m.token||(cfg.repo===m.repo?cfg.token:'');
  if(!token)throw Error('Enter a GitHub token for this repository.');
  const next={repo:m.repo,folder,token};
  const changed=scopeKey(cfg)!==scopeKey(next);
  if(changed&&Object.values(cache).some(c=>c.dirty))throw Error('Sync or export and resolve all local drafts before changing repository or folder.');
  const entries=await folderEntries(next);
  const candidate=changed?{}:cache;
  await refresh(next,candidate,entries,false);
  cfg=next;cache=candidate;await extension().storage.local.set({cfg,cache});
 }else if(m.type==='edit'){
  const c=cache[m.path];listPath(cfg,m.path);
  if(!c||c.text!==m.previous)throw Error('Local file changed in another window; copy your edit before refreshing.');
  cache[m.path]={...c,text:m.text,dirty:m.text!==c.base||c.sha==null};await save(cache);await extension().alarms.create('upload',{delayInMinutes:0.5});
 }else if(m.type==='new'){
  if(!/^[\w -]+\.md$/i.test(m.path)||cache[m.path])throw Error('Invalid or existing filename');
  listPath(cfg,m.path);
  if(m.initialText!==undefined&&(typeof m.initialText!=='string'||m.initialText.length>1000000))throw Error('Invalid or oversized imported content');
  cache[m.path]={text:m.initialText??('# '+m.path.slice(0,-3)+'\n\n'),base:'',sha:null,dirty:true};await save(cache);await extension().alarms.create('upload',{delayInMinutes:0.5});
 }else if(m.type==='discard'){
  const r=await api(cfg,endpoint(listPath(cfg,m.path)));if(r.type!=='file')throw Error('Selected path is not a regular file.');
  const t=decode(r.content);cache[m.path]={text:t,base:t,sha:r.sha,dirty:false};await save(cache);
 }else if(m.type==='sync'){if(cfg.token)await refresh(cfg,cache)}
 return {ok:true,cache,cfg:{repo:cfg.repo||'',folder:cfg.folder||'',scope:scopeKey(cfg),connected:!!cfg.token}};
}
if(typeof module!=='undefined')module.exports={normalizeFolder,scopeKey,endpoint,listPath,handle};
if(typeof browser!=='undefined'||typeof chrome!=='undefined'&&chrome.runtime){
 const ext=extension();
 // Firefox and Safari accept a Promise response; Chrome needs the callback and `true`.
 ext.runtime.onMessage.addListener((m,s,reply)=>{
  const result=serial(()=>handle(m)).catch(e=>({ok:false,error:e.message}));
  if(typeof browser!=='undefined')return result;
  result.then(reply);return true;
 });
 ext.alarms.onAlarm.addListener(()=>serial(async()=>{const {cfg,cache}=await state();if(cfg.token)await refresh(cfg,cache)}).catch(e=>console.warn(e.message)));
 async function setup(){if(!await ext.alarms.get('poll'))await extension().alarms.create('poll',{periodInMinutes:1})}
 ext.runtime.onInstalled.addListener(setup);ext.runtime.onStartup.addListener(setup);setup();
}
