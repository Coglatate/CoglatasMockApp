// Run with node tests/smoke.mjs [optional path to the standalone HTML].
// This exercises generated markup, delegated actions and state with a small DOM double.
// It is intentionally independent of both a browser installation and the network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const page = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../index.html',import.meta.url));
const html = readFileSync(page,'utf8');
const elements = new Map(), events = {}, storage = new Map();
const noop = () => {};
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    id, dataset:{}, innerHTML:'', value:'', classList:{toggle:noop,add:noop,remove:noop},
    elements:[{focus:noop}], focus:noop, scrollTo:noop, animate:noop, showModal:noop,
    close:noop, querySelector:()=>null, matches:()=>false, reportValidity:()=>true
  });
  return elements.get(id);
}
const document = {
  body:element('body'), getElementById:element,
  querySelector:q=>q==='.skip'||q==='.chat-log'?element(q):null,
  querySelectorAll:()=>[],
  addEventListener:(name,fn)=>(events[name]??=[]).push(fn)
};
const context = vm.createContext({
  document, navigator:{platform:'test'}, location:{hash:'#/home'}, console, structuredClone,
  FormData:class extends Map {constructor(el){super(Object.entries(el.fields));}},
  setTimeout:noop, clearTimeout:noop, addEventListener:noop, matchMedia:()=>({matches:true}),
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
});
context.window=context;
for(const [,path,inline] of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  const code=path?readFileSync(resolve(dirname(page),path),'utf8'):inline;
  vm.runInContext(code,context,{filename:path||'inline.js'});
}
const {C}=context;
function route(path) {
  context.location.hash='#/'+path;
  C.render();
  const body=element('view').innerHTML;
  assert(body && !/ページが見つかりません|undefined|NaN/.test(body),path);
  return body;
}
function click(action,dataset={}) {
  const target={dataset:{action,...dataset},closest:s=>s==='[data-action]'?target:null};
  const event={target, preventDefault(){this.defaultPrevented=true;}};
  for(const listener of events.click)listener(event);
  assert.equal(event.defaultPrevented,true,'Unregistered action '+action);
}
function submit(id,fields,dataset={}) {
  const form=element(id);
  Object.assign(form,{fields,dataset,matches:s=>s==='form.fh-form' && id.startsWith('fh-')});
  const e={target:form,preventDefault:noop};
  form.onsubmit?.(e);
  for(const listener of events.submit)listener(e);
}
assert.equal(C.unreadCount(),12);
assert.equal(C.reviewCount(),2);
assert.equal(C.state.files.length,18);
const paths=new Set(['home','ide/graph/4','notifications','workspaces','aq/feedback','team/design/thread/3','login','admin/audit']);
for(const path of paths) {
  const content=route(path)+element('rail').innerHTML+element('bar').innerHTML;
  for(const [,dest] of content.matchAll(/href="#\/([^"]+)"/g)){
    // Bound the traversal of the calendar to the seed month.
    if(dest.startsWith('calendar/') && !dest.startsWith('calendar/2026-10-'))continue;
    assert(paths.size<1000,'Unbounded route expansion');
    paths.add(dest);
  }
}
assert(paths.size>200);
console.log(paths.size+' linked routes rendered');
route('projects/1/board');
const p=C.project('1');
const old=p.progress;
click('toggle-task',{id:'WEB-21'});
assert(p.progress>old);
assert.doesNotMatch(route('tasks/today'),/WEB-21/);
click('toggle-task',{id:'WEB-21'});
assert.equal(p.progress,old);
assert.match(route('tasks/today'),/WEB-21/);
click('new-project');
const pattern=element('dialog').innerHTML.match(/pattern="([^"]+)"/)[1];
assert(new RegExp(pattern,'v').test('新規開発'));
assert(!new RegExp(pattern,'v').test('    '));
submit('wk-form',{name:'新規開発',group:'デモ',owner:C.people[0],due:C.today,description:'計画案'});
const fresh=C.state.projects[0];
assert.equal(fresh.name,'新規開発');
assert.equal(C.due(fresh),'今日');
assert.match(route('ide/graph/'+fresh.id),/r1/);
click('new-task',{project:fresh.id});
submit('wk-form',{title:'資料を作成 <sample>',project:fresh.id,owner:C.people[0],status:'未着手',
  priority:'中',due:C.today,time:'14:00',description:'草稿'});
const task=C.state.tasks[0];
assert.equal(task.project,fresh.id);
assert.match(route(C.taskPath(task)),/&lt;sample&gt;/);
assert.match(route('projects/'+fresh.id+'/gantt'),/&lt;sample&gt;/);
click('toggle-task',{id:task.id});
assert.equal(fresh.progress,100);
assert.equal(fresh.status,'完了');
click('wk-link',{id:'CG-204'});
assert.doesNotMatch(element('dialog').innerHTML,/data-id="1"/);
click('fh-link',{id:'13',task:'CG-205'});
assert.match(element('dialog').innerHTML,/name="fileId"/);
submit('fh-link',{fileId:'13',path:'tasks/CG-205',relation:'成果物',version:'最新版'});
assert.match(route('projects/4/tasks/CG-205'),/architecture\.png/);
route('team/design/thread/3');
element('chat-input').value='<check>';
click('chat-send');
assert.match(route('team/design/thread/3'),/&lt;check&gt;/);
assert.equal(C.unreadCount(),9);
route('aq/feedback/1/answer');
submit('ws-answer',{score:'5',comment:'分かりやすい'},{id:'1'});
assert.match(route('aq/feedback/1'),/有効回答 4 件/);
route('ide/graph/4');
element('ide-effort').valueAsNumber=6;
click('ide-save');
route('ide/gate/4');
const t=C.state.tasks.find(t=>t.id==='CG-204');
click('ide-merge');
assert.equal(C.effort(t),3);
click('ide-validate');
click('ide-approve');
click('ide-merge');
assert.equal(C.effort(t),3);
click('ide-approve');
click('ide-merge');
assert.equal(C.effort(t),6);
assert.match(route(C.taskPath(t)),/6日/);
assert.equal(C.project('4').revision,42);
assert.equal(C.reviewCount(),1);
assert.equal(C.reviewPath(),'ide/reviews/1');
assert.equal(JSON.parse(storage.get('coglatas.mock.1')).projects[0].name,'新規開発');

// The direct project route works without first opening a quick-create dialog.
assert.match(route('projects/4/board'),/href="#\/projects\/4\/tasks\/new"/);
assert.match(route('projects/4/tasks/new'),/id="wk-create-task"/);
const total=C.project('4').total;
const scheduled={title:'発表用の資料 <確認>',priority:'高',owner:C.people[1],due:'2026-10-22',
  time:'16:30',description:'スライドを確認',status:'進行中'};
submit('wk-create-task',{...scheduled,title:'   '},{project:'4'});
assert.equal(C.project('4').total,total);
submit('wk-create-task',scheduled,{project:'4'});
const created=C.state.tasks[0];
assert.equal(created.project,'4');
assert.equal(C.project('4').total,total+1);
assert.equal(context.location.hash,'/'+C.taskPath(created));
assert.equal(JSON.parse(storage.get('coglatas.mock.1')).tasks[0].title,scheduled.title);
for(const path of [C.taskPath(created),'projects/4/board','projects/4/gantt','calendar/2026-10-22']){
  assert.match(route(path),/発表用の資料 &lt;確認&gt;/);
}
assert.doesNotMatch(route('projects/1/list'),/発表用の資料/);
console.log('Passed: project, task, timeline, file link, chat, feedback, review gate, persistence');
