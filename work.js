(() => {
  'use strict';
  const {esc,icon,avatar,taskPath,project,title,stats,badge,due,check,meter,action,modal,go,empty}=C;
  const byId=id=>C.state.tasks.find(t=>t.id===id);
  const forProject=id=>C.state.tasks.filter(t=>t.project===id);
  const newTask=id=>id
    ? `<a class="btn primary" href="#/projects/${id}/tasks/new">${icon('plus')}タスク作成</a>`
    : `<button class="btn primary" data-action="new-task">${icon('plus')}タスク作成</button>`;
  const clock=()=>new Date().toTimeString().slice(0,5);
  const tab=(url,label,current)=>`<a href="#/${url}" ${current?'aria-current="page"':''}>${esc(label)}</a>`;
  const tabs=(options,key)=>`<nav class="wk-tabs">${options.map(([id,name,url])=>tab(url,name,id===key)).join('')}</nav>`;
  const options=(items,selected)=>items.map(item=>{
    const [id,label]=Array.isArray(item)?item:[item,item];
    return `<option value="${esc(id)}"${id===selected?' selected':''}>${esc(label)}</option>`;
  }).join('');
  function record(label,path) {
    C.state.activity.unshift({by:C.state.name,time:clock(),label,path});
    C.save();
  }
  function taskEvent(t,label) {
    t.version++;
    record(`${t.title} · ${label}`,taskPath(t));
  }
  function searchField(id,placeholder) {
    return `<label class="wk-search">${icon('search')}<input type="search" id="${id}" placeholder="${placeholder}" aria-label="${placeholder}"></label>`;
  }
  const open=t=>t.status!=='完了';
  const filters=C.filters={
    all:()=>true, mine:t=>t.owner===C.people[0]||t.owner===C.state.name,
    today:t=>open(t)&&t.due===C.today,week:t=>open(t)&&t.due>=C.today&&t.due<='2026-10-24',
    late:t=>open(t)&&t.due<C.today,review:t=>t.status==='レビュー',blocked:t=>t.status==='ブロック中',
    high:t=>t.priority==='高'&&open(t),done:t=>!open(t),watch:t=>t.watch,active:t=>t.status==='進行中'
  };
  let projectFilter='all', selected='1', reverse=false;
  const projectFilters={
    all:['すべて',()=>true],active:['進行中',p=>p.status==='進行中'],
    review:['レビュー待ち',p=>forProject(p.id).some(filters.review)],
    risk:['リスクあり',p=>forProject(p.id).some(t=>filters.late(t)||filters.blocked(t))],
    done:['完了',p=>p.status==='完了'],star:['お気に入り',p=>p.star]
  };
  function portfolio(filter) {
    const {projects}=C.state;
    projectFilter=Object.hasOwn(projectFilters,filter)?filter:'all';
    const count=k=>projects.filter(projectFilters[k][1]).length;
    return `<div class="page">
      ${title('プロジェクト','プロジェクトを比較・検索し、進捗とリスクを確認します。',`
        <a href="#/ide/graph/4" class="btn">${icon('workflow')}ProjectIDE</a>
        <button data-action="new-project" class="btn primary">${icon('plus')}プロジェクト作成</button>`)}
      ${stats([['進行中',count('active'),'briefcase','blue','projects/active'],['レビュー待ち',count('review'),'check','purple','projects/review'],
        ['リスクあり',count('risk'),'triangle-alert','amber','projects/risk'],['完了',count('done'),'circle-check','green','projects/done']])}
      <div class="panel wk-toolbar">${tabs(Object.entries(projectFilters).map(([k,[v]])=>[k,v+' '+count(k),'projects/'+k]),projectFilter)}
        ${searchField('wk-project-q','プロジェクトを検索…')}</div>
      <div id="wk-portfolio" class="wk-split">${projectRows()}</div>
    </div>`;
  }
  function projectRows(q='') {
    const list=C.state.projects.filter(projectFilters[projectFilter][1]).filter(p=>(p.name+p.group).toLowerCase().includes(q.toLowerCase()));
    if(reverse)list.reverse();
    const p=list.find(p=>p.id===selected)||list[0];
    if(!p)return empty('一致するプロジェクトがありません。');
    const related=forProject(p.id);
    return `<section class="panel wk-section"><div class="wk-heading row"><h2>プロジェクト一覧</h2><small>${list.length}件</small>
      <span class="spacer"></span><button class="btn" data-action="wk-reverse">更新順 ${icon(reverse?'arrow-up':'arrow-down',14)}</button></div>
      <div class="wk-scroll"><div class="wk-projects">
      <div class="wk-prow wk-columns"><span></span><span>プロジェクト</span><span>タスク</span><span>進捗</span><span>状態</span><span>期限</span><span></span></div>
      ${list.map(r=>`<div class="wk-prow ${r===p?'wk-highlight':''}">
        <button class="icon-btn" data-action="wk-pick" data-id="${r.id}" aria-label="${esc(r.name)}を選択" aria-pressed="${r===p}">${icon(r===p?'square-check':'square',15)}</button>
        <a href="#/projects/${r.id}" class="clip"><b>${esc(r.name)}</b><small>${esc(r.group)}</small></a>
        <span>${r.total}</span><div>${r.progress}%${meter(r.progress,'var(--primary)')}</div>
        ${badge(r.status)}<span>${due(r)}</span>
        <button class="icon-btn" data-action="project-menu" data-id="${r.id}" aria-label="プロジェクトメニュー">${icon('ellipsis')}</button></div>`).join('')}
      </div></div></section>
      <aside class="panel wk-pad wk-summary">
        <div class="row"><span class="symbol blue">${icon('briefcase-business',20)}</span><h2>${esc(p.name)}</h2>
        <span class="spacer"></span><button data-action="favorite" data-id="${p.id}" aria-label="お気に入り" aria-pressed="${p.star}" class="icon-btn">${icon('star',18)}</button></div>
        <div class="row">全体の進捗<span class="spacer"></span><strong>${p.progress}%</strong></div>${meter(p.progress,'var(--primary)')}
        <div class="wk-pairs">${[['合計タスク',p.total],['完了',p.done],['レビュー待ち',related.filter(filters.review).length],['ブロック',related.filter(filters.blocked).length]]
          .map(([key,n])=>`<div><small>${key}</small><h2>${n}</h2></div>`).join('')}</div>
        <h3>プロジェクト情報</h3>${facts([['グループ',p.group],['責任者',p.owner],['期限',C.jp(p.due)],['Revision','r'+p.revision]])}
        <a class="btn primary" href="#/projects/${p.id}">プロジェクトを開く</a><div class="row">
        <a class="btn" href="#/files/project/${p.id}">ファイルを開く</a><a class="btn" href="#/team/${p.room}">チームに移動</a></div>
      </aside>`;
  }
  const facts=pairs=>`<dl class="wk-facts">${pairs.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  function refreshProjects(){
    document.getElementById('wk-portfolio').innerHTML=projectRows(document.getElementById('wk-project-q').value);
  }
  action('wk-reverse',()=>{reverse=!reverse;refreshProjects();});
  action('wk-pick',el=>{selected=el.dataset.id;refreshProjects();});

  function taskRows(list) {
    if(!list.length)return empty('該当するタスクはありません。');
    return `<div class="wk-scroll"><div class="wk-tasks">
      <div class="wk-trow wk-columns"><span></span><span>タスク</span><span>プロジェクト</span><span>状態</span><span>優先度</span><span>期限</span><span>担当者</span><span></span></div>
      ${list.map(t=>`<div class="wk-trow">${check(t)}
        <a href="#/${taskPath(t)}" class="clip"><b>${esc(t.title)}</b><small>${esc(t.id)} ・ ${esc(t.stage)}</small></a>
        <a class="clip" href="#/projects/${t.project}">${esc(project(t.project).short)}</a>
        <button data-action="wk-status" data-id="${t.id}">${badge(t.status)}</button>
        ${badge(t.priority)}<span class="${filters.late(t)?'wk-late':''}">${esc(due(t))}</span>${avatar(t.owner,26)}
        <button class="icon-btn" aria-label="${esc(t.title)}を編集" data-action="edit-task" data-id="${t.id}">${icon('pencil',15)}</button></div>`).join('')}
      </div></div>`;
  }
  const labels={all:'すべて',mine:'自分の担当',today:'今日の期限',week:'今週の期限',review:'レビュー待ち',
    blocked:'ブロック中',watch:'ウォッチ中',high:'高優先度',late:'期限超過',active:'進行中',done:'完了'};
  let filter='all', desc=false, criteria={};
  function myTasks(route) {
    const tasks=C.state.tasks;
    const n=k=>tasks.filter(filters[k]).length;
    const saved=C.state.filters.find(f=>f.id===route);
    filter=saved?.filter||(Object.hasOwn(filters,route)?route:'all');
    criteria={q:'',project:'',priority:'',status:'',...saved?.criteria};
    const quick=keys=>keys.map(k=>[k,labels[k]+' '+n(k),'tasks/'+k]);
    return `<div class="page">
      ${title('マイタスク','優先度、期限、レビュー待ちを確認し、担当する作業を進めます。',`
        <button class="btn" data-action="wk-save-filter">${icon('bookmark')}表示条件を保存</button>${newTask()}`)}
      ${stats([['今日のタスク',n('today'),'square-check','blue','tasks/today'],['レビュー待ち',n('review'),'check','purple','tasks/review'],
        ['今週の期限',n('week'),'clock','amber','tasks/week'],['ブロック中',n('blocked'),'triangle-alert','red','tasks/blocked']])}
      <div class="panel wk-toolbar">${tabs(quick(['all','mine','review','active','done']),filter)}
        ${searchField('wk-task-q','タスク・プロジェクトを検索…').replace('type="search"',`type="search" value="${esc(criteria.q)}"`)}
        <button class="btn" data-action="wk-filter">${icon('list-filter')}絞り込み</button></div>
      <div class="wk-layout">
        <aside class="panel wk-saved"><h2>保存済みビュー</h2>
          ${tabs([...C.state.filters.map(f=>[f.id,f.name,'tasks/'+f.id]),...quick(['mine','today','week','review','blocked','watch','high','late'])],route||filter)}
        </aside>
        <section class="panel wk-section"><div class="wk-heading row">
          <h2>${esc(saved?.name||'タスク一覧')}</h2><small id="wk-count"></small><span class="spacer"></span>
          <a href="#/tasks/all" class="wk-link">条件をクリア</a>
          <button class="btn" data-action="wk-sort">期限順 ${icon('arrow-up-down',14)}</button></div>
          <div id="wk-list">${filteredRows()}</div></section>
      </div></div>`;
  }
  function filteredRows(){
    const rows=C.state.tasks.filter(filters[filter]).filter(t=>
      ['project','priority','status'].every(k=>!criteria[k]||criteria[k]===t[k]) &&
      [t.id,t.title,t.owner,project(t.project).name].join(' ').toLowerCase().includes(criteria.q.toLowerCase()));
    rows.sort((a,b)=>(desc?-1:1)*(a.due+a.time).localeCompare(b.due+b.time));
    return `<div class="wk-caption">${rows.length} 件 ・ ${esc([labels[filter],project(criteria.project)?.name,criteria.priority&&'優先度 '+criteria.priority,criteria.status].filter(Boolean).join(' / '))}</div>${taskRows(rows)}`;
  }
  function refreshTasks(){document.getElementById('wk-list').innerHTML=filteredRows();}
  document.addEventListener('input',({target})=>{
    if(target.id==='wk-task-q'){criteria.q=target.value;refreshTasks();}
    if(target.id==='wk-project-q')refreshProjects();
  });
  action('wk-sort',()=>{desc=!desc;refreshTasks();});
  action('wk-filter',()=>form('タスクを絞り込む',[
    ['project','プロジェクト',[['','すべて'],...projectOptions()]],['priority','優先度',[['','すべて'],'高','中','低']],
    ['status','状態',[['','すべて'],...C.stages]]
  ],criteria,'適用',data=>{Object.assign(criteria,data);refreshTasks();}));
  action('wk-save-filter',()=>form('表示条件を保存',[['name','ビュー名']],{},'保存',({name})=>{
    const id='saved-'+Date.now();
    C.state.filters.push({id,filter,name,criteria:{...criteria}});
    C.save();go('tasks/'+id);
  }));

  function board(tasks) {
    return `<div class="wk-board">${C.stages.map((s,i)=>{
      const group=tasks.filter(t=>t.status===s);
      return `<section data-drop="${i}" class="panel"><div class="row">${badge(s)}<small>${group.length}</small></div>
        ${group.map(t=>`<article draggable="true" data-card="${t.id}">
          <a href="#/${taskPath(t)}"><small>${t.id}</small><h3>${esc(t.title)}</h3></a>
          <div class="row">${badge(t.priority)}<small>${esc(due(t))}</small><span class="spacer"></span>${avatar(t.owner,23)}</div>
          <button data-action="wk-status" data-id="${t.id}">状態を変更 ${icon('chevron-down',13)}</button></article>`).join('')}
      </section>`;
    }).join('')}</div>`;
  }
  let drag;
  document.addEventListener('dragstart',event=>{
    drag=event.target.closest('[data-card]')?.dataset.card;
    if(drag)event.dataTransfer.setData('text/plain',drag);
  });
  document.addEventListener('dragover',e=>{
    const col=e.target.closest('[data-drop]');
    if(col&&drag){e.preventDefault();col.classList.add('wk-hover');}
  });
  document.addEventListener('dragleave',e=>e.target.closest('[data-drop]')?.classList.remove('wk-hover'));
  document.addEventListener('drop',e=>{
    const col=e.target.closest('[data-drop]');
    if(!col||!drag)return;
    e.preventDefault();
    const task=byId(drag);
    drag=null;
    setStatus(task,C.stages[Number(col.dataset.drop)]);
  });
  document.addEventListener('dragend',()=>{drag=null;});
  function timeline(p,tasks) {
    if(!tasks.length)return empty('タスクを作成するとガントに表示されます。');
    const day=86400000;
    const rows=tasks.map(t=>{
      const duration=C.effort(t);
      const end=Date.parse(t.due)/day+1;
      return {t,start:end-duration,duration,end};
    }).sort((a,b)=>a.start-b.start);
    const start=Math.min(...rows.map(r=>r.start))-1, end=Math.max(...rows.map(r=>r.end))+1;
    const percent=v=>100*v/(end-start)+'%';
    const periods=Math.min(9,end-start);
    const today=Date.parse(C.today)/day;
    return `<section class="panel wk-section">
      <div class="wk-heading row"><h2>ガント</h2><small>タスクの予定</small><span class="spacer"></span><a class="wk-link" href="#/ide/timeline/${p.id}">計画を編集 ${icon('arrow-right')}</a></div>
      <div class="wk-scroll"><div class="wk-gantt" style="--periods:${periods}">
      <div class="wk-grow wk-columns"><span>タスク名</span><div class="wk-dates">
      ${Array.from({length:periods},(_,i)=>`<span>${new Date((start+Math.floor(i*(end-start)/periods))*day).toISOString().slice(5,10).replace('-','/')}</span>`).join('')}</div></div>
      ${rows.map(({t,start:left,duration})=>`<a class="wk-grow" href="#/${taskPath(t)}">
          <span class="clip"><small>${esc(t.id)}</small>${esc(t.title)}</span>
          <div class="wk-track">${today>=start&&today<end?`<i style="left:${percent(today-start)}"></i>`:''}
          <span title="${esc(t.title)} ・ ${duration}日" style="left:${percent(left-start)};width:${percent(duration)};background:var(--${['muted','blue','purple','amber','green'][C.stages.indexOf(t.status)]})"></span></div></a>`).join('')}
      </div></div></section>`;
  }
  function overview(p,tasks) {
    const blocked=tasks.filter(filters.blocked);
    const statsList=[['全体進捗',p.progress+'%','タスク '+p.done+' / '+p.total+' 件完了'],['目標日',due(p),C.jp(p.due)],
      ['ブロック',blocked.length+' 件','担当者と状況を確認'],['計画バージョン','r'+p.revision,'Live']];
    return `<div class="metrics">${statsList.map(([k,n,v])=>`<div class="panel wk-kpi"><h3>${k}</h3><strong>${n}</strong><small>${v}</small></div>`).join('')}</div>
      <div class="wk-split">${timeline(p,tasks)}<aside class="panel wk-pad wk-summary">
      <h2>担当別の作業量</h2>
      ${[...new Set(tasks.map(t=>t.owner))].map(owner=>{
        const n=tasks.filter(t=>t.owner===owner&&open(t)).length;
        return `<div class="row">${avatar(owner,24)}<span class="clip">${esc(owner)}</span>${meter(n*30,n>=3?'var(--amber)':'var(--green)')}<small>${n}件</small></div>`;
      }).join('')||empty('担当タスクはありません')}
      <h3>要対応</h3>${C.linkList([...blocked,...tasks.filter(filters.review)].map(t=>[taskPath(t),t.title,'circle-alert',t.status]))||'<small>要対応のタスクはありません</small>'}
      <a class="btn" href="#/ide/reviews/${p.id}">変更案のレビュー</a>
      <a class="btn" href="#/team/${p.room}">チームで相談</a></aside></div>`;
  }
  function detail(p,key='overview') {
    const list=forProject(p.id);
    const base='projects/'+p.id;
    const views={overview:'概要',list:'タスク',board:'ボード',gantt:'ガント',members:'メンバー'};
    return `<div class="page">
      <div class="wk-breadcrumb"><a href="#/projects">プロジェクト</a> / ${esc(p.group)} / Live r${p.revision}</div>
      ${title(p.name,p.description||`${p.owner} ・ 期限 ${C.jp(p.due)}`,`
        <button class="icon-btn" data-action="edit-project" data-id="${p.id}" aria-label="プロジェクト設定">${icon('settings',18)}</button>
        ${newTask(p.id)}<a href="#/ide/graph/${p.id}" class="btn primary">${icon('workflow')}ProjectIDE で開く</a>`)}
      ${tabs([...Object.entries(views).map(([k,name])=>[k,name,base+'/'+k]),
        ['files','ファイル','files/project/'+p.id],['team','会話','team/'+p.room]],key)}
      ${p.total>list.length?`<small>全 ${p.total} 件のうち、デモ対象の ${list.length} 件を表示しています。</small>`:''}
      ${key==='list'?`<section class="panel">${taskRows(list)}</section>`:key==='board'?board(list):key==='gantt'?timeline(p,list):
        key==='members'?`<section class="panel wk-pad"><h2>プロジェクトメンバー</h2>${C.linkList([...new Set([p.owner,...list.map(t=>t.owner)])].map(name=>['team/'+p.room,name,'user',name===p.owner?'責任者':'メンバー']))}</section>`:overview(p,list)}
    </div>`;
  }
  function taskDetail(t) {
    const p=project(t.project);
    const files=C.state.files.filter(f=>f.links?.some(link=>link.path==='tasks/'+t.id));
    const effort=C.effort(t);
    return `<div class="page">
      <div class="wk-breadcrumb"><a href="#/projects">プロジェクト</a> / <a href="#/projects/${p.id}">${esc(p.name)}</a> / <a href="#/projects/${p.id}/list">タスク</a> / ${t.id}</div>
      ${title(t.title,`${t.id} ・ ${t.stage} ・ v${t.version}`,`
        <a class="btn" href="#/projects/${p.id}/board">${icon('kanban')}ボードで確認</a>
        <button class="btn" data-action="edit-task" data-id="${t.id}">${icon('pencil')}編集</button>
        <a class="btn primary" href="#/ide/graph/${p.id}/${t.id}">${icon('workflow')}ProjectIDE で計画を編集</a>`)}
      <div class="wk-split wk-details"><div class="wk-stack">
        <section class="panel wk-pad wk-stack"><h2>作業の進捗</h2>
          <div class="row wk-wrap">${badge(t.status)}
            <button class="btn" data-action="wk-status" data-id="${t.id}">状態を更新 ${icon('chevron-down')}</button>
            <button class="btn" data-action="wk-watch" data-id="${t.id}">${icon(t.watch?'bell-ring':'bell')}${t.watch?'ウォッチ中':'ウォッチ'}</button>
            <span class="spacer"></span><button class="btn" data-action="toggle-task" data-id="${t.id}">${icon('check')}${open(t)?'完了にする':'再開する'}</button>
          </div>
          ${t.description?`<p class="wk-body">${esc(t.description)}</p>`:''}
          ${facts([['担当者',t.owner],['優先度',t.priority],['期限',C.jp(t.due)+' '+t.time],['予定工数',effort+'日'],['親プロジェクト',p.name]])}
        </section>
        <section class="panel wk-pad wk-stack"><div class="row"><h2>チェックリスト</h2><small>${t.checks.filter(x=>x.done).length} / ${t.checks.length}</small></div>
          ${t.checks.map((x,i)=>`<label class="row wk-check"><input type="checkbox" data-item="${i}" data-id="${t.id}" ${x.done?'checked':''}><span>${esc(x.label)}</span></label>`).join('')}
          <form class="row" data-add="check" data-id="${t.id}"><input class="field" name="body" placeholder="項目を追加" required maxlength="100"><button class="btn">追加</button></form>
        </section>
        <section class="panel wk-pad"><div class="row"><h2>関連ファイル</h2><span class="spacer"></span><button class="btn" data-id="${t.id}" data-action="wk-link">${icon('link')}関連付け</button></div>
          ${C.linkList(files.map(f=>['files/'+f.id,f.name,'file','v'+f.version]))||'<small>ファイルはまだありません</small>'}</section>
      </div>
      <aside class="panel wk-pad wk-stack wk-comments"><h2>コメントと履歴</h2>
        ${t.comments.map(c=>`<div><div class="row">${avatar(c.by)}<b>${esc(c.by)}</b><small>${esc(c.time)}</small></div><p class="wk-body">${esc(c.body)}</p></div>`).join('')}
        ${C.state.activity.filter(a=>a.path===taskPath(t)).slice(0,5).map(a=>`<small>${esc(a.time+'　'+a.by+'　'+a.label)}</small>`).join('')}
        <form data-add="comment" data-id="${t.id}" class="wk-stack">
          <textarea name="body" rows="3" class="field" required maxlength="1500" placeholder="コメントを入力…"></textarea>
          <div class="actions"><a href="#/team/${p.room}" class="wk-link">チームで相談</a><span class="spacer"></span><button class="btn primary">${icon('send')}送信</button></div>
        </form>
      </aside></div></div>`;
  }
  C.pages.projects=([,id,key,tid])=>{
    if(!id||Object.hasOwn(projectFilters,id))return portfolio(id);
    const p=project(id);
    if(!p)return null;
    if(key==='tasks'&&tid==='new')return createTaskPage(p);
    if(key==='tasks'&&tid)return byId(tid)?.project===id?taskDetail(byId(tid)):null;
    return detail(p,key==='tasks'?'list':key);
  };
  C.pages.tasks=([,id])=>byId(id)?taskDetail(byId(id)):myTasks(id);
  function changeStatus(t,status) {
    if(status===t.status)return;
    const p=project(t.project);
    const delta=Number(status==='完了')-Number(!open(t));
    if(delta){
      p.done=Math.max(0,Math.min(p.total,p.done+delta));
      p.progress=Math.round(100*p.done/p.total);
      if(p.done===p.total)p.status='完了';
      else if(p.status==='完了')p.status='進行中';
    }
    if(open(t))t.previous=t.status;
    t.status=status;
  }
  function setStatus(t,status){
    C.closeModal();
    if(status!==t.status){
      changeStatus(t,status);
      taskEvent(t,`状態を「${status}」に変更`);C.toast(`${t.title} ・ ${status}`);
    }
    C.render();
  }
  action('toggle-task',el=>{
    const t=byId(el.dataset.id);
    setStatus(t,open(t)?'完了':t.previous||'進行中');
  });
  action('wk-status',el=>{
    const t=byId(el.dataset.id);
    modal('状態を更新',`<h3>${esc(t.title)}</h3>`+C.stages.map(s=>`
      <button class="choice" data-action="wk-apply" data-id="${t.id}" data-status="${s}">${badge(s)}${t.status===s?icon('check'):''}</button>`).join(''));
  });
  action('wk-apply',el=>setStatus(byId(el.dataset.id),el.dataset.status));
  action('wk-watch',el=>{
    const t=byId(el.dataset.id);
    t.watch=!t.watch;C.save();C.render();
  });
  action('wk-link',el=>{
    const t=byId(el.dataset.id);
    const candidates=C.state.files.filter(f=>f.project===t.project);
    if(!candidates.length) return modal('ファイルを選択',empty('このプロジェクトにファイルがありません。')+
      '<a class="btn" href="#/files/project/'+t.project+'">ファイルを追加</a>');
    modal('ファイルを選択',candidates.map(f=>`<button class="choice" data-action="fh-link" data-id="${esc(f.id)}" data-task="${t.id}">${icon('file')}${esc(f.name)}</button>`).join(''));
  });
  document.addEventListener('change',({target})=>{
    if(!target.matches('[data-item]'))return;
    const t=byId(target.dataset.id);
    t.checks[target.dataset.item].done=target.checked;
    taskEvent(t,'チェックリストを更新');C.render();
  });
  document.addEventListener('submit',e=>{
    const el=e.target;
    if(!el.dataset.add)return;
    e.preventDefault();
    const t=byId(el.dataset.id),body=el.elements.body.value.trim();
    if(!body)return;
    const comment=el.dataset.add==='comment';
    if(comment)t.comments.push({by:C.state.name,body,time:clock()});
    else t.checks.push({label:body,done:false});
    taskEvent(t,comment?'コメントを追加':'チェック項目を追加');C.render();C.toast('追加しました');
  });
  const readForm=el=>Object.fromEntries(Array.from(new FormData(el),([k,v])=>[k,v.trim()]));
  function controls(fields,defaults){
    return fields.map(([name,label,kind='text'])=>{
      const value=defaults[name]||'';
      const input=Array.isArray(kind)?`<select name="${name}" class="field">${options(kind,value)}</select>`:
        kind==='textarea'?`<textarea name="${name}" class="field" maxlength="700">${esc(value)}</textarea>`:
        `<input class="field" name="${name}" value="${esc(value)}" type="${kind}" maxlength="80" ${kind==='text'?'pattern=".*\\S.*"':''} required>`;
      return `<label>${label}${input}</label>`;
    }).join('');
  }
  function form(heading,fields,defaults,confirm,submit) {
    modal(heading,`<form id="wk-form" class="wk-stack">${controls(fields,defaults)}
      <div class="actions"><button type="button" class="btn" data-action="close">キャンセル</button>
      <button class="btn primary">${confirm}</button></div></form>`);
    const el=document.getElementById('wk-form');
    el.elements[0].focus();
    el.onsubmit=e=>{
      e.preventDefault();
      const data=readForm(el);
      if(fields.some(([k,,kind])=>!kind&&!data[k]))return;
      C.closeModal();submit(data);
    };
  }
  const projectOptions=()=>C.state.projects.map(p=>[p.id,p.name]);
  const people=()=>[...new Set([C.state.name,...C.people])];
  function projectForm(p) {
    form(p?'プロジェクト設定':'新規プロジェクト',[
      ['name','プロジェクト名'],['group','グループ'],['owner','責任者',people()],
      ['due','期限','date'],['description','概要（任意）','textarea']
    ],p||{group:'株式会社サンプル',due:'2026-11-30'},p?'保存':'プロジェクトを作成',data=>{
      const item=p||{id:String(C.state.projects.length+1),total:0,progress:0,done:0,room:'general',status:'進行中',cover:0,revision:1};
      Object.assign(item,data,{short:data.name});
      if(!p){
        C.state.projects.unshift(item);
        const workspace=C.parts[0]==='workspaces'?C.state.workspaces[Number(C.parts[1]||1)-1]:null;
        (workspace && workspace.role!=='Viewer'?workspace:C.state.workspaces[0]).projects.push(item.id);
      }
      const path='projects/'+item.id;
      selected=item.id;
      record(item.name+(p?' を編集':' を作成'),path);go(path);C.toast(p?'設定を保存しました':'プロジェクトを作成しました');
    });
  }
  // Both quick creation and the project route commit through the same state change.
  function saveTask(t,{status,...data}) {
    const item=t||{id:'TS-'+(100+C.state.tasks.length),stage:'作業',status:'未着手',checks:[],comments:[],version:0,created:true};
    Object.assign(item,data);
    if(!t){
      const p=project(item.project);
      p.total++;
      p.progress=Math.round(100*p.done/p.total);
      if(p.status==='完了')p.status='進行中';
      C.state.tasks.unshift(item);
    }
    changeStatus(item,status);
    taskEvent(item,t?'タスクを編集':'タスクを作成');
    go(taskPath(item));C.toast(t?'タスクを更新しました':'タスクを作成しました');
  }
  const taskDefaults=(id,date=C.today)=>({
    project:id,owner:C.state.name,priority:'中',status:'未着手',due:date,time:'17:00'
  });
  const assignments=()=>[
    ['owner','担当者',people()],['priority','優先度',['高','中','低']],['status','状態',C.stages]
  ];
  const deadline=[['due','期限','date'],['time','時刻','time']];
  const description=['description','説明（任意）','textarea'];

  function taskForm(t,pid,date) {
    const current=C.parts[0]==='projects'&&project(C.parts[1]);
    const defaults=t||taskDefaults(pid||current?.id||C.state.projects[0].id,date);
    form(t?'タスクを編集':'タスク作成',[
      ['title','タスク名'],...(t?[]:[['project','プロジェクト',projectOptions()]]),
      ...assignments(),...deadline,description
    ],defaults,t?'保存':'タスクを作成',data=>saveTask(t,data));
  }

  function taskPreview(t) {
    return `<div class="row">${badge(t.status)}<span class="spacer"></span>${badge(t.priority)}</div>
      <h3>${esc(t.title||'タスク名を入力してください')}</h3>
      <div class="row">${avatar(t.owner,24)}<span class="clip">${esc(t.owner)}</span></div>
      <div class="row muted">${icon('calendar',15)}${t.due?esc(C.jp(t.due)):'期限未設定'} ${esc(t.time)}</div>`;
  }
  function createTaskPage(p) {
    const defaults=taskDefaults(p.id);
    const parent='#/projects/'+p.id;
    return `<div class="page wk-create">
      <nav class="wk-breadcrumb" aria-label="パンくず">
        <a href="#/projects">プロジェクト</a> / <a href="${parent}">${esc(p.name)}</a> /
        <a href="${parent}/list">タスク</a> / 新規作成
      </nav>
      ${title('タスクを作成',p.name,`<a class="btn" href="${parent}">${icon('arrow-left')}プロジェクトに戻る</a>`)}
      <div class="wk-split wk-details">
        <form id="wk-create-task" class="panel wk-pad wk-stack" data-project="${p.id}">
          ${controls([['title','タスク名（必須）'],description],defaults)}
          <div class="wk-assign">${controls(assignments(),defaults)}</div>
          <div class="wk-deadline">${controls(deadline,defaults)}</div>
          <div class="actions">
            <a href="${parent}" class="btn">キャンセル</a>
            <button type="submit" class="btn primary">${icon('plus')}タスクを作成</button>
          </div>
        </form>
        <aside class="panel wk-pad wk-stack">
          <h2>タスクのプレビュー</h2>
          <div id="wk-preview" class="wk-stack">${taskPreview(defaults)}</div>
          <h2>プロジェクトの進捗</h2>
          <div class="row">${meter(p.progress)}<b>${p.progress}%</b></div>
          ${facts([['完了',p.done+' / '+p.total+' 件'],['責任者',p.owner],['目標日',C.jp(p.due)]])}
        </aside>
      </div>
    </div>`;
  }
  document.addEventListener('input',({target})=>{
    if(target.form?.id==='wk-create-task'){
      document.getElementById('wk-preview').innerHTML=taskPreview(readForm(target.form));
    }
  });
  document.addEventListener('submit',e=>{
    const el=e.target;
    if(el.id!=='wk-create-task')return;
    e.preventDefault();
    const data=readForm(el);
    if(!data.title||!el.reportValidity()||!project(el.dataset.project))return;
    saveTask(null,{...data,project:el.dataset.project});
  });
  action('new-project',()=>projectForm());
  action('edit-project',el=>projectForm(project(el.dataset.id)));
  action('new-task',el=>taskForm(null,el.dataset.project,el.dataset.due));
  action('edit-task',el=>taskForm(byId(el.dataset.id)));
})();
