// Checklist metadata and archive are ordinary Markdown with reserved boundary comments.
const META_START='<!-- markdown-tasks:meta -->',META_END='<!-- /markdown-tasks:meta -->',ARCHIVE_START='<!-- markdown-tasks:archive -->';
function documentBounds(lines){
 let fence=null,metaStart=-1,metaEnd=-1,activeEnd=lines.length;
 for(let i=0;i<lines.length;i++){
  const line=lines[i],m=line.match(/^\s{0,3}(\x60{3,}|~{3,})(.*)$/);
  if(m){if(!fence)fence=m[1];else if(m[1][0]===fence[0]&&m[1].length>=fence.length&&!m[2].trim())fence=null;continue}
  if(fence)continue;
  if(line===ARCHIVE_START){activeEnd=i;break}
  if(line===META_START&&metaStart<0)metaStart=i;
  if(line===META_END&&metaStart>=0&&metaEnd<0)metaEnd=i;
 }
 return {activeEnd,metaStart,metaEnd};
}
function dateNumber(date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NaN;
 const d=new Date(date+'T00:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date?d.getTime()/86400000:NaN;
}
function localDate(date=new Date()){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function deadlineState(due,today,stats){
 if(!due||!Number.isFinite(dateNumber(due)))return {tone:'neutral',title:'No deadline set',message:'Set a date for this checklist.'};
 const days=dateNumber(due)-dateNumber(today);
 if(stats.total&&stats.remaining===0)return {tone:'success',title:'Mission accomplished! 🎉',message:'All tasks completed'};
 if(!Number.isFinite(days))return {tone:'neutral',title:due,message:'Checklist deadline'};
 if(days<0)return {tone:'danger',title:(-days)+' day'+(days===-1?'':'s')+' overdue',message:'Red alert! 🚨'};
 if(days===0)return {tone:'danger',title:'Due today!',message:'Deadline day! ⚡'};
 if(days<=2)return {tone:'urgent',title:days+' day'+(days===1?'':'s')+' left',message:'Final countdown! 🔥'};
 if(days<=7)return {tone:'warning',title:days+' days left',message:'The clock is ticking 👀'};
 return {tone:'success',title:days+' days left',message:'Plenty of runway 😎'};
}
function safeLink(url){return /^https?:\/\/[^/?#\s<>"\\]+(?:[/?#][^\s<>"\\]*)?$/i.test(url)&&!/[\u0000-\u001f\u007f]/.test(url);}
function readListMeta(p){
 const result={due:'',links:[],extra:[]};
 if(p.metaStart<0||p.metaEnd<=p.metaStart||p.metaEnd>=p.activeEnd)return result;
 for(const line of p.lines.slice(p.metaStart+1,p.metaEnd)){
  const due=line.match(/^\*\*Due:\*\* (\d{4}-\d{2}-\d{2})$/);
  const link=line.match(/^- \[(.+)\]\(<([^<>]+)>\)$/);
  if(due&&Number.isFinite(dateNumber(due[1])))result.due=due[1];
  else if(link&&safeLink(link[2]))result.links.push({label:link[1].replace(/\\([\\[\]])/g,'$1'),url:link[2]});
  else if(line!=='**Quick links:**'&&line!=='')result.extra.push(line);
 }
 return result;
}
function writeListMeta(text,meta){
 const p=parse(text);
 if(p.metaStart>=0&&(p.metaEnd<=p.metaStart||p.metaEnd>=p.activeEnd))throw Error('Unclosed checklist metadata block; repair in Markdown source.');
 if(meta.due&&!Number.isFinite(dateNumber(meta.due)))throw Error('Invalid deadline.');
 const lines=[];
 if(meta.due)lines.push('**Due:** '+meta.due);
 if(meta.links.length){
  lines.push('**Quick links:**');
  for(const link of meta.links){
   if(!link.label.trim()||/[\r\n]/.test(link.label)||!safeLink(link.url))throw Error('Use a single-line label and an HTTP or HTTPS link.');
   lines.push('- ['+link.label.replace(/[\\[\]]/g,'\\$&')+'](<'+link.url+'>)');
  }
 }
 lines.push(...(meta.extra||[]));
 const block=lines.length?[META_START,...lines,META_END]:[];
 if(p.metaStart>=0)p.lines.splice(p.metaStart,p.metaEnd-p.metaStart+1,...block);
 else if(block.length){
  const first=p.heads[0],at=first?.level===1&&!p.tasks.some(t=>t.i<first.i)?first.i+1:0;
  p.lines.splice(at,0,...(at?['']:[]),...block,'');
 }
 return p.lines.join(p.eol);
}
function archivedText(p){return p.activeEnd<p.lines.length?p.lines.slice(p.activeEnd+1).join(p.eol):'';}
function wholeListStats(p){
 const archived=parse(archivedText(p)).tasks;
 return {...completionStats([...p.tasks,...archived]),archived:archived.length};
}
function appendActive(text,incoming){
 const p=parse(text),active=p.lines.slice(0,p.activeEnd).join(p.eol).replace(/(?:\r?\n)*$/,'');
 const addition=incoming.replace(/\r\n?|\n/g,p.eol).replace(/(?:\r?\n)*$/,'');
 const next=(active?active+p.eol+p.eol:'')+addition+p.eol;
 return p.activeEnd<p.lines.length?next+p.eol+p.lines.slice(p.activeEnd).join(p.eol):next;
}
function archiveCandidates(p){
 const selected=[];let covered=-1;
 for(const t of p.tasks){
  if(t.i<covered||!t.done)continue;
  const subtree=p.tasks.filter(x=>x.i>=t.i&&x.i<t.end);
  if(subtree.every(x=>x.done)){selected.push(t);covered=t.end;}
 }
 return selected;
}
function archiveContext(p,t){
 const headings=[];
 for(const h of p.heads){if(h.i>=t.i)break;while(headings.length&&headings.at(-1).level>=h.level)headings.pop();headings.push(h)}
 const parents=[];let current=t;
 while(current.parent!==null){current=p.tasks.find(x=>x.i===current.parent);if(!current)break;parents.unshift(current.title)}
 return [...headings.map(h=>h.title),...parents].join(' / ')||'Checklist';
}
function archiveCompleted(text,today){
 const p=parse(text),selected=archiveCandidates(p);
 if(!selected.length)return {text,count:0};
 const active=p.lines.slice(0,p.activeEnd),archived=p.activeEnd<p.lines.length?p.lines.slice(p.activeEnd):[ARCHIVE_START,'## Archived tasks'];
 while(archived.length&&!archived.at(-1).trim())archived.pop();
 let count=0,lastContext=null;
 for(const t of selected){
  const context=archiveContext(p,t);
  if(context!==lastContext){archived.push('','### '+today+' — '+context,'');lastContext=context}
  const prefix=t.m[1];
  const block=p.lines.slice(t.i,t.end).map(l=>prefix&&l.startsWith(prefix)?l.slice(prefix.length):l);
  archived.push(...block,'');
  count+=p.tasks.filter(x=>x.i>=t.i&&x.i<t.end).length;
 }
 for(const t of selected.slice().reverse())active.splice(t.i,t.end-t.i);
 while(active.length&&!active.at(-1).trim())active.pop();
 return {text:[...active,...(active.length?['']:[]),...archived].join(p.eol),count};
}
function restoreArchive(text){
 const p=parse(text);if(p.activeEnd===p.lines.length)return text;
 const archived=p.lines.slice(p.activeEnd+1);
 if(archived[0]==='## Archived tasks')archived[0]='## Restored tasks';
 return [...p.lines.slice(0,p.activeEnd),...archived].join(p.eol);
}
// Explicit notes belong immediately below the task, four spaces deeper.
function readTaskNotes(lines,t){
 const prefix=t.m[1]+'    > Note:',notes=[];let end=t.i+1;
 while(end<lines.length&&(lines[end]===prefix||lines[end].startsWith(prefix+' '))){
  notes.push(lines[end]===prefix?'':lines[end].slice(prefix.length+1));end++;
 }
 return {notes:notes.join('\n'),notesEnd:end};
}
function completionStats(tasks){
 const total=tasks.length,done=tasks.filter(t=>t.done).length;
 return {total,done,remaining:total-done,percent:total?Math.round(100*done/total):0,fraction:total?done/total:0};
}
function sectionStats(p,h){
 const end=p.heads.find(x=>x.i>h.i&&x.level<=h.level)?.i??p.activeEnd;
 return completionStats(p.tasks.filter(t=>t.i>h.i&&t.i<end));
}
const PRIORITIES=['','🔴','🟠','🟢'];
function splitPriority(title){const match=title.match(/^(🔴|🟠|🟢)(?:\s+|$)/u);return match?{priority:PRIORITIES.indexOf(match[1]),title:title.slice(match[0].length)}:{priority:0,title};}
function withPriority(title,priority){return PRIORITIES[priority]?PRIORITIES[priority]+(title?' '+title:''):title;}
// Line-oriented Markdown task model. Preserve all non-task lines and newline style.
function parse(text){const eol=text.includes('\r\n')?'\r\n':'\n',lines=text.split(/\r?\n/),tasks=[],heads=[];const bounds=documentBounds(lines);const {activeEnd,metaStart,metaEnd}=bounds;let fence=null;for(let i=0;i<activeEnd;i++){if(metaStart>=0&&metaEnd>metaStart&&i>=metaStart&&i<=metaEnd)continue;const l=lines[i];const f=l.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);if(f){if(!fence)fence=f[1];else if(f[1][0]===fence[0]&&f[1].length>=fence.length&&!f[2].trim())fence=null;continue}if(fence)continue;const h=l.match(/^(#{1,6})\s+(.+)$/);if(h){heads.push({i,level:h[1].length,title:h[2]});continue}const m=l.match(/^(\s*)([-+*]|\d+[.)])(\s+\[)([ xX])(\]\s*)(.*)$/);if(m)tasks.push({i,indent:m[1].replace(/\t/g,'    ').length,m,done:m[4].toLowerCase()==='x',...splitPriority(m[6])})}for(const t of tasks){let end=t.i+1;while(end<activeEnd){const l=lines[end];if(!l.trim()){let k=end;while(k<activeEnd&&!lines[k].trim())k++;if(k>=activeEnd||lines[k].match(/^\s*/)[0].replace(/\t/g,'    ').length<=t.indent)break;end=k;continue}if(l.match(/^\s*/)[0].replace(/\t/g,'    ').length<=t.indent)break;end++}t.end=end;Object.assign(t,readTaskNotes(lines,t));t.parent=tasks.filter(p=>p.i<t.i&&p.end>t.i&&p.indent<t.indent).at(-1)?.i??null;t.section=heads.filter(h=>h.i<t.i).at(-1)?.i??-1}return {lines,tasks,heads,eol,...bounds}}
function modify(text,i,kind,value){const p=parse(text),t=p.tasks.find(t=>t.i===i);if(!t)return text;if(kind==='delete')p.lines.splice(i,t.end-i);else if(kind==='notes'){if(typeof value!=='string')return text;const normalized=value.replace(/\r\n?/g,'\n');const prefix=t.m[1]+'    > Note:';const newLines=normalized.trim()?normalized.split('\n').map(line=>prefix+(line?' '+line:'')):[];p.lines.splice(i+1,t.notesEnd-i-1,...newLines);}else{const m=t.m.slice(1);if(kind==='check')m[3]=value?'x':' ';if(kind==='edit')m[5]=withPriority(value,t.priority);if(kind==='priority'){if(!Number.isInteger(value)||value<0||value>=PRIORITIES.length)return text;m[5]=withPriority(t.title,value);}p.lines[i]=m.join('')}return p.lines.join(p.eol)}
function move(text,from,to,after=false,section=false){const p=parse(text),t=p.tasks.find(t=>t.i===from),target=p.tasks.find(t=>t.i===to);if(!t)return text;let at=section?to+1:after?target?.end:target?.i;if(at==null||at>=t.i&&at<=t.end)return text;if(!section&&(!target||target.indent!==t.indent))return text;if(section&&t.indent!==0)return text;const block=p.lines.splice(t.i,t.end-t.i);if(at>t.i)at-=block.length;p.lines.splice(at,0,...block);return p.lines.join(p.eol)}
// Filtering is a view operation; never rewrite or reorder Markdown.
function filterTasks(parsed,priority='all',completion='all'){
  const active=priority!=='all'||completion!=='all';
  const matches=new Set(),visibleTasks=new Set(),visibleHeads=new Set();
  const byId=new Map(parsed.tasks.map(t=>[t.i,t]));
  for(const t of parsed.tasks){
    if((priority==='all'||t.priority===Number(priority))&&
       (completion==='all'||(completion==='done'&&t.done)||(completion==='pending'&&!t.done))){
      matches.add(t.i);
      let current=t;
      while(current&&!visibleTasks.has(current.i)){
        visibleTasks.add(current.i);
        current=byId.get(current.parent);
      }
    }
  }
  // Maintain the ATX heading hierarchy for each visible task.
  const stack=[];
  const events=[...parsed.heads.map(h=>({...h,heading:true})),...parsed.tasks].sort((a,b)=>a.i-b.i);
  for(const event of events){
    if(event.heading){
      while(stack.length&&stack.at(-1).level>=event.level)stack.pop();
      stack.push(event);
    }else if(visibleTasks.has(event.i)){
      for(const h of stack)visibleHeads.add(h.i);
    }
  }
  return {active,matches,visibleTasks,visibleHeads};
}
// Plain-text checklist importer. Heuristics are intentionally previewable and editable.
function textToMarkdown(input){
  const lines=String(input).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
  const out=[], stack=[];
  let fence=null, lastTask=-1, seenContent=false;
  function heading(level,title){
    if(out.length&&out.at(-1)!=='')out.push('');
    out.push('#'.repeat(level)+' '+title.trim());out.push('');
    stack.length=0;lastTask=-1;seenContent=true;
  }
  function task(indent,title,done){
    // Indentation is relative to the previous task's actual input indentation.
    while(stack.length&&stack.at(-1).indent>=indent)stack.pop();
    const depth=stack.length;
    const line='    '.repeat(depth)+'- ['+(done?'x':' ')+'] '+title.trim();
    lastTask=out.length;out.push(line);stack.push({indent,depth});seenContent=true;
  }
  function explicit(s){
    const m=s.match(/^(?:(?:[-+*•▪◦–—]|\d+[.)])\s+)?\[([ xX])\](?:\s+|$)(.*)$/u);
    if(m)return {title:m[2],done:m[1].toLowerCase()==='x'};
    const box=s.match(/^([☐☑☒✓✔])\s*(.*)$/u);
    if(box)return {title:box[2],done:box[1]!=='☐'};
    const bullet=s.match(/^(?:[-+*•▪◦–—]|\d+[.)])\s+(.*)$/u);
    return bullet?{title:bullet[1],done:false}:null;
  }
  for(let i=0;i<lines.length;i++){
    const raw=lines[i],s=raw.trim(),indent=(raw.match(/^\s*/)||[''])[0].replace(/\t/g,'    ').length;
    const marker=s.match(/^(\x60{3,}|~{3,})(.*)$/);
    if(fence){out.push(raw);if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length&&!marker[2].trim())fence=null;continue}
    if(marker){fence=marker[1];out.push(raw);lastTask=-1;stack.length=0;seenContent=true;continue}
    if(!s){if(out.length&&out.at(-1)!=='')out.push('');lastTask=-1;continue}
    const mdHead=s.match(/^(#{1,6})\s+(.+)$/);
    if(mdHead&&indent===0){heading(mdHead[1].length,mdHead[2]);continue}
    const underline=lines[i+1]?.trim();
    if(indent===0&&!explicit(s)&&underline&&/^(={3,}|-{3,})$/.test(underline)){
      heading(underline[0]==='='?1:2,s);i++;continue;
    }
    // Numbered uppercase sections (2.1. FOCAL VOLUME) are headings, not tasks.
    const numbered=s.match(/^(\d+(?:\.\d+)*)[.)]?\s+(.+)$/);
    const upper=v=>/\p{Lu}/u.test(v)&&v===v.toUpperCase()&&v.length<=140;
    if(indent===0&&numbered&&upper(numbered[2])){
      heading(Math.min(6,numbered[1].split('.').length+1),s);continue;
    }
    if(lastTask>=0&&stack.length&&indent>stack.at(-1).indent&&/^> Note:(?: |$)/.test(s)){out.push('    '.repeat(stack.at(-1).depth+1)+s);continue}
    const item=explicit(s);
    if(item){task(indent,item.title,item.done);continue}
    if(indent===0&&s.endsWith(':')&&s.length<=140){heading(2,s.slice(0,-1));continue}
    if(indent===0&&upper(s)){heading(seenContent?2:1,s);continue}
    if(indent===0&&/^(={3,}|-{3,}|\*{3,})$/.test(s)){if(out.at(-1)!=='')out.push('');out.push('---','');lastTask=-1;stack.length=0;continue}
    // Wrapped descriptions below a task are joined, while explicitly marked
    // indented bullets/checkboxes above become subtasks.
    if(lastTask>=0&&stack.length&&indent>stack.at(-1).indent){
      out[lastTask]+=' '+s;continue;
    }
    task(indent,s,false);
  }
  while(out.length&&!out.at(-1))out.pop();
  return out.length?out.join('\n')+'\n':'';
}
if(typeof module!=='undefined')module.exports={parse,modify,move,filterTasks,textToMarkdown,completionStats,sectionStats,readListMeta,writeListMeta,deadlineState,localDate,safeLink,wholeListStats,appendActive,archiveCandidates,archiveCompleted,restoreArchive,archivedText};
