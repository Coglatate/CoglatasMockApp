(() => {
  const {icon, avatar, esc, meter, action, taskPath}=C;
  const due=(t)=>t.due===C.today?(t.time?'今日 '+t.time:'今日'):t.due.slice(5).replace('-','/');
  const badge=(s,color)=>`<span class="badge tone ${color||({
    '高':'red','中':'amber','レビュー':'purple','ブロック中':'red','完了':'green','進行中':'blue',
    'デザイン':'blue','コンテンツ':'green','リサーチ':'purple','ミーティング':'purple','企画':'blue','保留':'amber'
  })[s]||''}">${esc(s)}</span>`;
  const title=(heading,description,actions='')=>`<div class="page-head">
    <div><h1>${esc(heading)}</h1><p class="muted">${esc(description)}</p></div><div class="actions">${actions}</div></div>`;
  function stats(cards) {
    return `<div class="metrics">${cards.map(([label,n,glyph,color,target,delta])=>
      `<a class="panel metric ${color}" href="#/${target}">
        <span class="symbol">${icon(glyph,20)}</span>
        <div><strong>${esc(label)}</strong><div class="row"><b>${esc(n)}</b>${delta?`<span class="delta">${esc(delta)}</span>`:''}</div></div>
        <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span></a>`).join('')}</div>`;
  }
  const box=(name,en,url,body)=>`<section class="panel hbox">
    <div class="section-title row"><h2>${name}</h2><small>${en}</small><span class="spacer"></span><a href="#/${url}">すべて表示 ${icon('arrow-right',14)}</a></div>${body}</section>`;
  const art=p=>`style="background-position:${p.cover*50}% center"`;
  function cards(projects) {
    return `<div class="cards" role="list">${projects.map((p,i)=>`
      <article class="project-card" role="listitem">
        <a href="#/projects/${p.id}" aria-label="${esc(p.name)}">
          <div class="art" ${art(p)}>${badge(p.status)}</div>
          <div class="card-info">
            <h3 class="clip" title="${esc(p.name)}">${esc(p.name)}</h3><small>${esc(p.id==='1'?'株式会社サンプル':p.group)}</small>
            <div class="row">${meter(p.progress,i?'var(--green)':'var(--blue)')}<b>${p.progress}%</b></div>
            <div class="due">${icon('calendar',14)} 期限 ${jp(p.due)}</div>
            <div class="pile">${[1,2,0].map(i=>avatar(C.people[i],25)).join('')}<span>+2</span></div>
          </div>
        </a>
        <button class="icon-btn star ${p.star?'favorite':''}" data-action="favorite" aria-label="${esc(p.name)}のお気に入り" aria-pressed="${p.star}" data-id="${p.id}">${icon('star',19)}</button>
        <button class="icon-btn more" data-action="project-menu" data-id="${p.id}" aria-label="${esc(p.name)}のメニュー">${icon('ellipsis',18)}</button>
      </article>`).join('')}</div>`;
  }
  const jp=date=>date.replace(/-0?(\d{1,2})-0?(\d{1,2})/,'年$1月$2日');
  const projectMenu=id=>{
    const p=C.project(id);
    C.modal(p.name,C.linkList([
      ['projects/'+id,'プロジェクトを開く','briefcase'],['projects/'+id+'/board','ボード','kanban'],
      ['ide/graph/'+id,'ProjectIDE で開く','workflow'],['files/project/'+id,'プロジェクトファイル','folder'],
      ['team/'+p.room,'チームで相談','users']
    ])+`<button class="choice" data-action="edit-project" data-id="${id}">${icon('settings')}プロジェクト設定</button>`);
  };
  function attention() {
    const {tasks,notices}=C.state;
    const review=C.reviewCount(), late=tasks.filter(t=>C.filters.late(t)).length;
    const blocked=tasks.filter(t=>C.filters.blocked(t)).length;
    const mentions=notices.filter(n=>!n.read && n.icon==='at-sign').length;
    const count=C.unreadCount();
    return [
      ['レビュー依頼',`${review}件のレビュー依頼があります`,review,'triangle-alert','red',C.reviewPath()],
      ['期限切れのタスク',`${late}件のタスクが期限を過ぎています`,late,'clock','amber','tasks/late'],
      ['ブロック中のタスク',`${blocked}件のタスクがブロックされています`,blocked,'triangle-alert','amber','tasks/blocked'],
      ['自分宛のメンション',`${mentions}件の未読メンションがあります`,mentions,'at-sign','blue','notifications'],
      ['未読メッセージ',`${count}件のメッセージが未読です`,count,'message-circle-more','gray','inbox']
    ].map(([name,sub,n,glyph,color,path])=>`
      <a class="attn row ${color}" href="#/${path}"><span class="symbol">${icon(glyph,18)}</span>
      <span><b>${name}</b><small>${sub}</small></span><span class="spacer"></span>${n?`<b class="alert-count">${n}</b>`:''}${icon('chevron-right',14)}</a>`).join('');
  }
  const check=t=>`<button class="tick" data-action="toggle-task" data-id="${t.id}" role="checkbox" aria-label="${esc(t.title)}を完了" aria-checked="${t.status==='完了'}">${icon(t.status==='完了'?'square-check':'square',15)}</button>`;
  function todayTasks(tasks) {
    return `<div class="today"><div class="day-row day-head"><span>タスク名</span><span>プロジェクト</span><span>ステージ</span><span>優先度</span><span>期限</span></div>
      ${tasks.slice(0,5).map(t=>`<div class="day-item">${check(t)}
        <a class="day-row" href="#/${taskPath(t)}">
        <strong class="clip">${icon('file',13)} ${esc(t.title)}</strong><span class="clip">${icon('folder',13)} ${esc(C.project(t.project).short)}</span>
        ${badge(t.stage)}${badge(t.priority)}<span class="clip">${esc(due(t))}</span></a></div>`).join('')||C.empty('今日のタスクはすべて完了しました')}</div>`;
  }
  function recentProjects(projects) {
    return projects.slice(0,5).map(p=>`
      <a class="small-link recent" href="#/projects/${p.id}">
        <span class="art" ${art(p)}></span><span class="clip" title="${esc(p.name)}">${esc(p.name)}<small>${esc(p.id==='1'?'株式会社サンプル':p.group)}</small></span>
        <small>${p.progress}%</small>${meter(p.progress,'var(--primary)')}${badge(p.status)}</a>`).join('');
  }
  const roomPath=r=>(r.team?'team/':'dm/')+r.id;
  const more=(kind,id,name)=>`<button class="icon-btn" data-action="home-${kind}" data-id="${esc(id)}"
    aria-label="${esc(name)}のメニュー">${icon('ellipsis',16)}</button>`;
  function recentMessages() {
    const list=C.state.chat.rooms.filter(r=>!r.team||r.unread||r.messages.at(-1)?.mine);
    list.sort((a,b)=>Number(!!b.messages.at(-1)?.mine)-Number(!!a.messages.at(-1)?.mine)||
      Number(!!a.team)-Number(!!b.team)||Number(!!b.unread)-Number(!!a.unread));
    return list.slice(0,4).map(r=>{
      const m=r.messages.at(-1);
      const preview=m?.text||(m?'添付メッセージ':'会話を始める');
      return `<div class="quick-row">
        <a class="small-link msgs${r.unread?' unread':''}" href="#/${esc(roomPath(r))}">
          ${avatar(r.team?m?.author||r.name:r.name)}<b class="clip">${esc(r.name)}</b>
          <span class="clip">${esc(preview)}<small class="clip">${esc(r.team||(r.members?'グループDM':'ダイレクトメッセージ'))}</small></span>
          <span class="msg-time"><small>${esc(m?.time)}</small>${r.unread?`<b class="alert-count">${r.unread}</b>`:''}</span>
        </a>${more('room',r.id,r.name)}</div>`;
    }).join('');
  }
  function recentFiles(files) {
    return files.slice(0,4).map(f=>{
      const ext=f.name.includes('.')?f.name.split('.').pop().slice(0,3).toUpperCase():'FILE';
      return `<div class="quick-row">
        <a class="small-link recent-file" href="#/files/${esc(f.id)}">
          <span class="ext" data-ext="${esc(ext)}">${esc(ext)}</span>
          <span class="clip" title="${esc(f.name)}">${esc(f.name)}<small class="clip">${esc(C.project(f.project)?.name || '個人用')}</small></span>
          <small>${esc(f.time)}</small><small class="clip">${esc(f.owner)}</small>
        </a>${more('file',f.id,f.name)}</div>`;
    }).join('');
  }
  action('home-room',el=>{
    const room=C.state.chat.rooms.find(r=>r.id===el.dataset.id);
    const path=roomPath(room);
    C.modal(room.name,C.linkList([
      [path,'会話を開く','message-circle'],
      [path+'/files','共有ファイル','paperclip'],
      [path+'/tasks','共有タスク','square-check']
    ]));
  });
  action('home-file',el=>{
    const f=C.state.files.find(f=>f.id===el.dataset.id);
    C.modal(f.name,C.linkList([
      ['files/'+f.id,'プレビュー','file'],['files/project/'+f.project,'プロジェクトファイル','folder']
    ])+`<button class="choice" data-action="fh-link" data-id="${esc(f.id)}">${icon('link')}ファイルを関連付け</button>
    <button class="choice" data-action="fh-share" data-value="${esc(f.id)}">${icon('share-2')}共有リンクを表示</button>`);
  });
  C.pages.home=()=>{
    const {projects,tasks,files,name}=C.state;
    const today=tasks.filter(C.filters.today).sort((a,b)=>a.time.localeCompare(b.time));
    const list=[...projects].sort((a,b)=>Number(b.star)-Number(a.star));
    return `<div class="page home">
      ${title('ホーム','プロジェクトの進捗を確認し、今日の作業を進めましょう。',`
        <div class="hello"><small>2026年10月18日（日）</small><b class="clip">こんにちは、${esc(name.split(/[ 　]/)[0])}さん</b></div>
        <button class="btn primary" data-action="new-project">${icon('plus',18)}新規プロジェクト</button>
        <button class="btn" data-action="new-task">${icon('square-check')}タスク作成</button>
        <a href="#/files" class="btn">${icon('file')}ファイルを開く</a>
        <button class="btn" data-action="dm-start">${icon('message-circle-more')}DMを開始</button>`)}
      ${stats([
        ['進行中のプロジェクト',projects.filter(p=>p.status==='進行中').length,'briefcase-business','blue','projects/active','↑ 2'],
        ['本日のタスク',today.length,'square-check','green','tasks/today','↑ 1'],
        ['未読メッセージ',C.unreadCount(),'message-circle-more','purple','inbox','↑ 5'],
        ['最近のファイル',files.length,'file','blue','files','↑ 3']
      ])}
      <div class="h-grid hero">
        ${box('作業を再開','Continue working','projects',cards(list.slice(0,3)))}
        ${box('要対応','Needs attention','notifications',`<div class="attention">${attention()}</div>`)}
      </div>
      <div class="h-grid mid">
        ${box('今日のタスク','My tasks today','tasks/today',todayTasks(today))}
        ${box('最近のプロジェクト','Recent projects','projects',`<div class="compact-list">${recentProjects(projects)}</div>`)}
      </div>
      <div class="h-grid low">
        ${box('最近のメッセージ','Recent messages','inbox',`<div class="compact-list">${recentMessages()}</div>`)}
        ${box('最近のファイル','Recent files','files',`<div class="compact-list">${recentFiles(files)}</div>`)}
      </div>
    </div>`;
  };
  action('project-menu',el=>projectMenu(el.dataset.id));
  action('favorite',el=>{
    const p=C.project(el.dataset.id);
    p.star=!p.star;
    C.save();C.render();C.toast(p.star?'お気に入りに追加しました':'お気に入りから外しました');
  });
  Object.assign(C,{stats,title,jp,badge,due,check,attention});
})();
