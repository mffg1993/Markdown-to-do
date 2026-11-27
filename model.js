const PRIORITIES=['','🔴','🟠','🟢'];
function splitPriority(title){const match=title.match(/^(🔴|🟠|🟢)(?:\s+|$)/u);return match?{priority:PRIORITIES.indexOf(match[1]),title:title.slice(match[0].length)}:{priority:0,title};}
function withPriority(title,priority){return PRIORITIES[priority]?PRIORITIES[priority]+(title?' '+title:''):title;}
// Line-oriented Markdown task model. Preserve all non-task lines and newline style.
function parse(text){const eol=text.includes('\r\n')?'\r\n':'\n',lines=text.split(/\r?\n/),tasks=[],heads=[];let fence=null;for(let i=0;i<lines.length;i++){const l=lines[i];const f=l.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);if(f){if(!fence)fence=f[1];else if(f[1][0]===fence[0]&&f[1].length>=fence.length&&!f[2].trim())fence=null;continue}if(fence)continue;const h=l.match(/^(#{1,6})\s+(.+)$/);if(h){heads.push({i,level:h[1].length,title:h[2]});continue}const m=l.match(/^(\s*)([-+*]|\d+[.)])(\s+\[)([ xX])(\]\s*)(.*)$/);if(m)tasks.push({i,indent:m[1].replace(/\t/g,'    ').length,m,done:m[4].toLowerCase()==='x',...splitPriority(m[6])})}for(const t of tasks){let end=t.i+1;while(end<lines.length){const l=lines[end];if(!l.trim()){let k=end;while(k<lines.length&&!lines[k].trim())k++;if(k>=lines.length||lines[k].match(/^\s*/)[0].replace(/\t/g,'    ').length<=t.indent)break;end=k;continue}if(l.match(/^\s*/)[0].replace(/\t/g,'    ').length<=t.indent)break;end++}t.end=end;t.parent=tasks.filter(p=>p.i<t.i&&p.end>t.i&&p.indent<t.indent).at(-1)?.i??null;t.section=heads.filter(h=>h.i<t.i).at(-1)?.i??-1}return {lines,tasks,heads,eol}}
function modify(text,i,kind,value){const p=parse(text),t=p.tasks.find(t=>t.i===i);if(!t)return text;if(kind==='delete')p.lines.splice(i,t.end-i);else{const m=t.m.slice(1);if(kind==='check')m[3]=value?'x':' ';if(kind==='edit')m[5]=withPriority(value,t.priority);if(kind==='priority'){if(!Number.isInteger(value)||value<0||value>=PRIORITIES.length)return text;m[5]=withPriority(t.title,value);}p.lines[i]=m.join('')}return p.lines.join(p.eol)}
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
if(typeof module!=='undefined')module.exports={parse,modify,move,filterTasks};
