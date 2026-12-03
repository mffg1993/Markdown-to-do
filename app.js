const ext=typeof browser!=='undefined'?browser:chrome;
const $=id=>document.getElementById(id);let cache={},path='',text='',busy=false,drag=null,collapsed=new Set(),sourceDirty=false,connectionScope='',scopeStale=false;const status=s=>$('status').textContent=s;
const uiScope=cfg=>JSON.stringify([cfg?.repo||'',cfg?.folder||'']);
function showConnection(cfg){
 connectionScope=cfg.scope||uiScope(cfg);
 $('repo').value=cfg.repo||'';$('folder').value=cfg.folder||'';
 $('location').textContent=cfg.repo?(cfg.repo+' / '+(cfg.folder||'(root)')):'Not connected';
}
const button=(label,fn,title=label)=>{const b=document.createElement('button');b.textContent=label;b.title=title;b.onclick=fn;return b};


function renderChecklist(p,s){
 const meta=readListMeta(p),due=$('dueDate');
 if(due.dataset.saved!==meta.due||due.dataset.path!==path){due.value=meta.due;due.dataset.saved=meta.due;due.dataset.path=path}
 const deadline=deadlineState(meta.due,localDate(),s);
 $('deadlineCard').dataset.tone=deadline.tone;
 $('deadlineTitle').textContent=deadline.title;$('deadlineMessage').textContent=deadline.message;
 $('saveDue').disabled=!path;$('clearDue').disabled=!path||!meta.due;due.disabled=!path;
 $('linkCount').textContent=meta.links.length?'('+meta.links.length+')':'';
 $('addLink').disabled=!path;
 const links=$('linkList');links.replaceChildren();
 for(const [i,link] of meta.links.entries()){
  const row=document.createElement('div');row.className='quick-link-row';
  const a=document.createElement('a');a.textContent=link.label;a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';a.title=link.url;
  const remove=button('×',()=>{if(busy||!path)return;const m=readListMeta(parse(text));if(m.links[i]?.url!==link.url||m.links[i]?.label!==link.label)return;m.links.splice(i,1);saveMeta(m)},'Remove link');
  row.append(a,remove);links.append(row);
 }
 if(!meta.links.length){const empty=document.createElement('p');empty.textContent='Add your manuscript, comments, data or reference links.';links.append(empty)}
}
async function saveMeta(meta){
 try{return await edit(writeListMeta(text,meta))}catch(e){status(e.message);return false}
}
$('saveDue').onclick=()=>{if(busy||!path)return;const meta=readListMeta(parse(text));meta.due=$('dueDate').value;saveMeta(meta)};
$('clearDue').onclick=async()=>{if(busy||!path)return;const meta=readListMeta(parse(text));meta.due='';if(await saveMeta(meta))$('dueDate').value=''};
$('addLink').onclick=async()=>{
 if(busy||!path)return;
 const label=$('linkLabel').value.trim(),url=$('linkUrl').value.trim();
 if(!label||!safeLink(url)){status('Enter a name and a valid HTTP or HTTPS URL.');return}
 try{const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol)||!parsed.hostname||parsed.username||parsed.password)throw Error('Invalid link')}
 catch(e){status('Enter a valid HTTP or HTTPS link without credentials.');return}
 const meta=readListMeta(parse(text));meta.links.push({label,url});
 if(await saveMeta(meta)){$('linkLabel').value='';$('linkUrl').value=''}
};
function renderArchive(p,filtered){
 const archived=archivedText(p),n=parse(archived).tasks.length;
 const eligible=archiveCandidates(p).reduce((sum,t)=>sum+p.tasks.filter(x=>x.i>=t.i&&x.i<t.end).length,0);
 $('archiveDone').disabled=!path||filtered||!eligible;
 $('archiveDone').textContent='Archive completed'+(eligible?' ('+eligible+')':'');
 $('archiveDone').title=filtered?'Clear filters to archive completed tasks':'Archive fully completed task blocks';
 $('archiveSummary').textContent=n?n+' archived':'No archived tasks';
 $('archiveDetails').hidden=p.activeEnd===p.lines.length;
 $('archiveContent').textContent=archived;
 $('restoreArchive').disabled=filtered;
}
$('archiveDone').onclick=()=>{
 if(busy||!path||$('priorityFilter').value!=='all'||$('completionFilter').value!=='all')return;
 const result=archiveCompleted(text,localDate());
 if(result.count&&confirm('Archive '+result.count+' completed tasks? Their notes and progress will be preserved.'))edit(result.text);
};
$('restoreArchive').onclick=()=>{
 if(busy||!path||$('priorityFilter').value!=='all'||$('completionFilter').value!=='all')return;
 if(confirm('Restore all archived tasks as active tasks under Restored tasks? Their original positions will not be restored.'))edit(restoreArchive(text));
};

function renderProgress(p){
 const s=wholeListStats(p);renderChecklist(p,s);
 $('progressArc').style.strokeDashoffset=String(100*(1-s.fraction));
 $('progressArc').style.opacity=s.done?'1':'0';
 $('progressPercent').textContent=s.percent+'%';
 $('progressGraphic').setAttribute('aria-label',s.total?s.percent+' percent complete':'No tasks yet');
 $('progressCount').textContent=s.total?s.done+' of '+s.total+' tasks completed':'No tasks yet';
 $('progressRemaining').textContent=(s.total?(s.remaining?s.remaining+' remaining · whole list':'All tasks completed!'):'Whole list · all priorities')+(s.archived?' · '+s.archived+' archived':'');
}
let noteSnapshot=null,noteSaving=false;
function openNote(t){
 if(sourceDirty){status('Apply or export the raw Markdown draft before editing notes.');return}
 if(busy||!path)return;
 noteSnapshot={path,text,index:t.i,original:t.notes};
 $('noteTask').textContent=t.title;$('noteText').value=t.notes;
 $('noteStatus').textContent='Save to sync notes. An empty note removes it.';
 $('noteDialog').showModal();$('noteText').focus();
}
function closeNote(){
 if(noteSaving)return;
 if(noteSnapshot&&$('noteText').value!==noteSnapshot.original&&!confirm('Discard unsaved note changes?'))return;
 $('noteDialog').close();
}
$('cancelNote').onclick=closeNote;
$('noteDialog').addEventListener('cancel',e=>{e.preventDefault();closeNote()});
$('noteDialog').addEventListener('close',()=>{noteSnapshot=null});
$('saveNote').onclick=async()=>{
 const snap=noteSnapshot;if(!snap||noteSaving)return;
 const msg=s=>$('noteStatus').textContent=s;
 if(busy){msg('Another operation is running. Try Save again.');return}
 if(path!==snap.path||text!==snap.text||sourceDirty){msg('List changed. Copy your note, close, then reopen the task to save against the latest version.');return}
 const value=$('noteText').value;
 if(value.length>50000){msg('Notes must be under 50,000 characters.');return}
 const next=modify(snap.text,snap.index,'notes',value);
 if(next===snap.text){$('noteDialog').close();return}
 noteSaving=true;busy=true;$('saveNote').disabled=true;$('cancelNote').disabled=true;
 try{
  const r=await request({type:'edit',path:snap.path,previous:snap.text,text:next});
  load(r.cache,true);$('noteDialog').close();
 }catch(e){msg(e.message+' — unsaved note retained here. Copy it before closing.')}
 finally{noteSaving=false;busy=false;$('saveNote').disabled=false;$('cancelNote').disabled=false}
};

function draw(){const box=$('tasks');box.replaceChildren();const p=parse(text);renderProgress(p);const view=filterTasks(p,$('priorityFilter').value,$('completionFilter').value);renderArchive(p,view.active);$('filterCount').textContent=view.active?view.matches.size+' of '+p.tasks.length+' tasks match':p.tasks.length+' tasks · '+p.tasks.filter(t=>!t.done).length+' pending';$('clearFilters').disabled=!view.active;$('filterHint').hidden=!view.active;$('add').disabled=view.active;$('task').disabled=view.active;let hiddenLevel=0,hiddenTaskEnd=-1;const events=[...p.heads.map(h=>({...h,heading:true})),...p.tasks].sort((a,b)=>a.i-b.i);for(const t of events){if(t.heading){if(view.active&&!view.visibleHeads.has(t.i))continue;hiddenTaskEnd=-1;if(hiddenLevel&&t.level>hiddenLevel)continue;hiddenLevel=0;const key=path+':h:'+t.i;const row=document.createElement('div');row.className='heading category-'+(p.heads.findIndex(h=>h.i===t.i)%6);row.style.paddingLeft=(6+(t.level-1)*8)+'px';const closed=!view.active&&collapsed.has(key);const toggle=button(closed?'▸':'▾',()=>{closed?collapsed.delete(key):collapsed.add(key);draw()},'Toggle category');toggle.disabled=view.active;const headingTitle=document.createElement('span');headingTitle.className='heading-title';headingTitle.textContent=t.title;const stats=sectionStats(p,t);const count=document.createElement('small');count.className='heading-count';count.textContent=stats.done+'/'+stats.total;count.title='Completed tasks including subsections';row.append(toggle,headingTitle,count);row.ondragover=e=>{if(!view.active&&drag!==null){e.preventDefault();row.classList.add('drop')}};row.ondragleave=()=>row.classList.remove('drop');row.ondrop=e=>{e.preventDefault();if(!view.active&&drag!==null)edit(move(text,drag,t.i,false,true));drag=null;row.classList.remove('drop')};box.append(row);if(closed)hiddenLevel=t.level;continue}if(hiddenLevel||t.i<hiddenTaskEnd||view.active&&!view.visibleTasks.has(t.i))continue;const row=document.createElement('div');row.className='task';row.style.marginLeft=Math.min(64,t.indent*5)+'px';if(view.active&&!view.matches.has(t.i)){row.classList.add('context-task');const cb=document.createElement('input');cb.type='checkbox';cb.checked=t.done;cb.disabled=true;const marker=document.createElement('span');marker.className='context-priority';marker.textContent=['⚪','🔴','🟠','🟢'][t.priority];const title=document.createElement('span');title.className='tasktitle'+(t.done?' done':'');title.textContent=t.title;const context=document.createElement('small');context.textContent='Parent';row.append(cb,marker,title,context);box.append(row);continue}const grip=document.createElement('span');grip.className='grip';grip.textContent='⠿';grip.draggable=!view.active;if(view.active)grip.style.visibility='hidden';grip.ondragstart=e=>{drag=t.i;e.dataTransfer.setData('text/plain',String(t.i));e.dataTransfer.effectAllowed='move'};grip.ondragend=()=>drag=null;row.ondragover=e=>{if(!view.active&&drag!==null){e.preventDefault();row.classList.add('drop')}};row.ondragleave=()=>row.classList.remove('drop');row.ondrop=e=>{e.preventDefault();if(!view.active&&drag!==null)edit(move(text,drag,t.i,e.clientY>row.getBoundingClientRect().top+row.offsetHeight/2));drag=null;row.classList.remove('drop')};const c=document.createElement('input');c.type='checkbox';c.checked=t.done;c.onchange=()=>edit(modify(text,t.i,'check',c.checked));const title=document.createElement('span');title.className='tasktitle'+(t.done?' done':'');title.textContent=t.title;title.ondblclick=()=>rename();function rename(){const input=document.createElement('input');input.value=t.title;title.replaceWith(input);input.focus();input.select();input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();edit(modify(text,t.i,'edit',input.value))}if(e.key==='Escape')draw()};input.onblur=()=>{if(input.isConnected)edit(modify(text,t.i,'edit',input.value))}}const siblings=p.tasks.filter(x=>x.parent===t.parent&&x.section===t.section&&x.indent===t.indent);const idx=siblings.findIndex(x=>x.i===t.i);const up=button('↑',()=>edit(move(text,t.i,siblings[idx-1].i)), 'Move up');up.disabled=view.active||idx===0;const down=button('↓',()=>edit(move(text,t.i,siblings[idx+1].i,true)),'Move down');down.disabled=view.active||idx===siblings.length-1;const priorityLabels=['Unassigned','High','Medium','Low'];const priority=button(['⚪','🔴','🟠','🟢'][t.priority],()=>edit(modify(text,t.i,'priority',(t.priority+1)%4)),priorityLabels[t.priority]+' priority — click to change');priority.className='priority';priority.setAttribute('aria-label',priorityLabels[t.priority]+' priority; click to change');const noteButton=button(t.notes?'📝 •':'📝',()=>openNote(t),t.notes?'View or edit task notes':'Add task notes');noteButton.className='note-button'+(t.notes?' has-notes':'');noteButton.setAttribute('aria-label',t.notes?'Edit task notes':'Add task notes');row.append(grip,c,priority,title,noteButton);if(!view.active&&p.tasks.some(x=>x.parent===t.i)){const key=path+':t:'+t.i,closed=collapsed.has(key);row.append(button(closed?'▸':'▾',()=>{closed?collapsed.delete(key):collapsed.add(key);draw()},'Toggle subtasks'));if(closed)hiddenTaskEnd=t.end}row.append(up,down,button('✎',rename,'Edit'));if(!view.active)row.append(button('＋',()=>{const v=prompt('Subtask');if(v?.trim()){const a=parse(text);a.lines.splice(t.end,0,t.m[1]+'    - [ ] '+v.trim());edit(a.lines.join(a.eol))}},'Add subtask'),button('×',()=>{if(confirm('Delete task and its nested content?'))edit(modify(text,t.i,'delete'))},'Delete'));box.append(row)}if(!p.tasks.length||view.active&&!view.matches.size){const a=document.createElement('p');a.textContent=p.tasks.length?'No tasks match these filters.':wholeListStats(p).archived?'No active tasks. See the archive below.':'No task checkboxes yet.';box.append(a)}const c=cache[path];if(!sourceDirty)$('source').value=text;status(sourceDirty?'Raw Markdown draft — click Apply source changes':!path?'Select or create a list':c?.error?c.error:c?.dirty?'● Local changes — automatic sync pending':'✓ Saved / up to date');$('discard').disabled=!path||!c?.dirty;}
function load(next,force=false){cache=next||{};const names=Object.keys(cache).sort();const old=path;if(!names.includes(path))path=names[0]||'';$('files').replaceChildren(...names.map(n=>{const o=document.createElement('option');o.value=n;o.textContent=n+(cache[n].dirty?' •':'');return o}));$('files').value=path;if(sourceDirty&&!force&&old===path){status('Source draft open — apply or copy before refreshing.');return}const nextText=cache[path]?.text||'';if(force||old!==path||text!==nextText){text=nextText;sourceDirty=false;draw()}else{const c=cache[path];status(c?.error|| (c?.dirty?'● Local changes — automatic sync pending':path?'✓ Saved / up to date':'Select or create a list'));$('discard').disabled=!c?.dirty}}
async function request(m){if(scopeStale)throw Error('Connection changed in another editor. Export drafts and reopen this extension.');const r=await ext.runtime.sendMessage({...m,scope:connectionScope});if(!r?.ok)throw Error(r?.error||'No response from extension');return r}
async function run(m){if(busy)return;busy=true;try{const r=await request(m);if(m.type==='connect'){const changed=connectionScope!==r.cfg.scope;showConnection(r.cfg);if(changed){path='';collapsed.clear();$('priorityFilter').value='all';$('completionFilter').value='all';$('linkLabel').value='';$('linkUrl').value=''}load(r.cache,changed)}else load(r.cache);return r}catch(e){status(e.message)}finally{busy=false}}
async function edit(next){if(!path||busy||next===text)return;if(sourceDirty){status('Apply or copy the raw Markdown draft first.');return}busy=true;const previous=text;try{const r=await request({type:'edit',path,previous,text:next});load(r.cache,true);return true}catch(e){$('source').value=next;sourceDirty=true;$('source').parentElement.open=true;status(e.message+' — attempted edit retained in source editor.')}finally{busy=false}}

let importReady=false;
const importMessage=s=>$('importStatus').textContent=s;
function importButtons(){const ready=importReady&&!!$('importPreview').value.trim();$('applyImport').disabled=!ready;$('downloadImport').disabled=!ready}
function invalidateImport(){importReady=false;importButtons();importMessage('Convert the input to update the preview.')}
$('importText').oninput=invalidateImport;
$('importPreview').oninput=importButtons;
$('importFile').onchange=async()=>{
  const f=$('importFile').files[0];if(!f)return;
  if(f.size>1000000){importMessage('Choose a text file smaller than 1 MB.');return}
  try{$('importText').value=await f.text();$('importName').value=f.name.replace(/\.[^.]+$/,'').replace(/[^\w -]/g,'_');invalidateImport();$('convertText').click()}
  catch(e){importMessage('Could not read file: '+e.message)}
};
$('convertText').onclick=()=>{
  if($('importText').value.length>1000000){importMessage('Use less than 1 million characters.');return}
  const converted=textToMarkdown($('importText').value);
  $('importPreview').value=converted;importReady=!!converted.trim();importButtons();
  const count=parse(converted).tasks.length;
  importMessage(importReady?count+' tasks detected. Review headings and indentation; you can edit the preview.':'Paste or open a nonempty text file.');
};
$('importMode').onchange=()=>{const isNew=$('importMode').value==='new';$('importName').hidden=!isNew;$('importNameLabel').hidden=!isNew};
$('downloadImport').onclick=()=>{
  if(!importReady)return;
  const content=$('importPreview').value;if(!content.trim())return;
  const name=($('importName').value.trim()||'Imported-list').replace(/\.md$/i,'').replace(/[^\w -]/g,'_')+'.md';
  const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('applyImport').onclick=async()=>{
  if(busy||!importReady)return;
  if(sourceDirty){importMessage('Apply or copy your existing Markdown source draft first.');return}
  const incoming=$('importPreview').value;if(!incoming.trim())return;
  if(incoming.length>1000000){importMessage('Preview is too large (1 million characters maximum).');return}
  const mode=$('importMode').value,target=path;
  let message;
  if(mode==='new'){
    const name=$('importName').value.trim().replace(/\.md$/i,'')+'.md';
    if(!/^[\w -]+\.md$/i.test(name)){importMessage('Enter a filename using letters, numbers, spaces, underscores or hyphens.');return}
    if(cache[name]){importMessage('That list exists. Choose a different filename or select it and append.');return}
    message={type:'new',path:name,initialText:incoming};
  }else{
    if(!target||!cache[target]){importMessage('Select a destination list first.');return}
    if(mode==='replace'&&!confirm('Replace all contents of '+target+'? Export a copy first if needed.'))return;
    const eol=parse(text).eol,normalized=incoming.replace(/\r\n?|\n/g,eol);
    if(mode==='append'&&normalized.split(/\r?\n/).some(l=>[META_START,META_END,ARCHIVE_START].includes(l))){importMessage('Import a full checklist with metadata or archive as a new list, rather than appending it.');return}
    const next=mode==='append'?appendActive(text,normalized):normalized;
    message={type:'edit',path:target,previous:text,text:next};
  }
  busy=true;$('applyImport').disabled=true;
  try{
    const r=await request(message);path=message.path;
    $('priorityFilter').value='all';$('completionFilter').value='all';
    load(r.cache,true);
    importMessage('Imported into '+message.path+'. Saved locally; GitHub sync pending.');
    // Keep preview for download, but prevent accidental duplicate import.
    importReady=false;$('applyImport').disabled=true;$('downloadImport').disabled=true;
    $('importPanel').open=false;
  }catch(e){importMessage(e.message+' — preview retained.');importButtons()}
  finally{busy=false}
};

$('priorityFilter').onchange=()=>draw();$('completionFilter').onchange=()=>draw();$('clearFilters').onclick=()=>{$('priorityFilter').value='all';$('completionFilter').value='all';draw()};
$('source').oninput=()=>{sourceDirty=true;status('Raw Markdown draft — click Apply source changes')};$('apply').onclick=()=>{const next=$('source').value;sourceDirty=false;edit(next)};
$('files').onchange=()=>{if(sourceDirty&&!confirm('Discard unapplied source changes?')){$('files').value=path;return}path=$('files').value;text=cache[path]?.text||'';sourceDirty=false;draw()};$('settings').onclick=()=>{$('config').hidden=!$('config').hidden};$('expand').onclick=()=>ext.tabs.create({url:ext.runtime.getURL('index.html')});$('connect').onclick=async()=>{if(sourceDirty){status('Apply or export the raw Markdown draft before changing connection.');return}const r=await run({type:'connect',repo:$('repo').value.trim(),folder:$('folder').value,token:$('token').value.trim()});if(r){$('config').hidden=true;$('token').value=''}};$('refresh').onclick=()=>run({type:'sync'});$('new').onclick=async()=>{if(sourceDirty)return status('Apply source changes first');const n=prompt('List filename (without .md)');if(!n)return;const p=n.trim().replace(/\.md$/i,'')+'.md';const r=await run({type:'new',path:p});if(r){path=p;load(r.cache,true)}};$('add').onclick=()=>{if($('priorityFilter').value!=='all'||$('completionFilter').value!=='all')return;const v=$('task').value.trim();if(v&&path){edit(appendActive(text,'- [ ] '+v));$('task').value=''}};$('task').onkeydown=e=>{if(e.key==='Enter')$('add').click()};$('discard').onclick=()=>{if(confirm('Discard local changes and reload GitHub version? Export first if needed.')){sourceDirty=false;run({type:'discard',path})}};$('download').onclick=()=>{if(!path)return;const u=URL.createObjectURL(new Blob([sourceDirty?$('source').value:text],{type:'text/markdown'}));const a=document.createElement('a');a.href=u;a.download=path;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};ext.storage.onChanged.addListener((changes,area)=>{if(area!=='local'||busy)return;if(changes.cfg&&uiScope(changes.cfg.newValue)!==connectionScope){scopeStale=true;status('Connection changed in another editor. Export any draft and reopen this extension.');return}if(changes.cache&&!scopeStale)load(changes.cache.newValue)});(async()=>{const s=await ext.storage.local.get(['cfg','cache']);showConnection(s.cfg||{});load(s.cache,true);if(s.cfg?.token)run({type:'sync'});else{$('config').hidden=false;status('Connect your private GitHub repository')}})();
