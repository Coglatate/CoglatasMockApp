(() => {
  'use strict';
  const key = 'coglatas.mock.1';
  // Screen stories always start clean and never touch the full demo's data.
  const fixture = location.search === '?fixture=1';
  const $ = id => document.getElementById(id);
  const actions = new Map();
  const dialog = $('dialog');
  let lastPath, toastTimer;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function icon(name, size = 16) {
    const shape = Object.hasOwn(glyphs,name) ? glyphs[name] : glyphs.circle;
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
  }
  function avatar(name, size=28) {
    const letter=Array.from(name||'？')[0];
    const i='山佐鈴高伊田中'.indexOf(letter);
    const color=['#325078','#37586d','#514a70','#526359','#604957','#246581','#574582'][i] || '#31548a';
    return `<span class="avatar" title="${esc(name)}" style="--size:${size}px;background:${color}">${esc(letter)}</span>`;
  }
  const action = (key,handler) => actions.set(key,handler);
  function toast(message) {
    $('toast').textContent=message;
    $('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').classList.remove('on'),2500);
  }
  function save() {
    if (fixture) return;
    try { localStorage.setItem(key, JSON.stringify(C.state)); }
    catch { toast('保存領域を利用できないため、変更はこの画面でのみ有効です。'); }
  }
  function modal(title,body) {
    dialog.innerHTML=`<div class="dialog-head row"><h2 id="dialog-title">${esc(title)}</h2><span class="spacer"></span>
      <button class="icon-btn" aria-label="閉じる" data-action="close">${icon('x',20)}</button></div>
      <div class="dialog-body">${body}</div>`;
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('[autofocus]')?.focus();
    return dialog;
  }
  const closeModal = () => dialog.close();
  function go(path) {
    closeModal();
    if(location.hash==='#/'+path) render();
    else location.hash='/'+path;
  }
  const menu = [
    ['home','ホーム','house'],['projects','プロジェクト','briefcase-business'],['tasks','タスク','square-check'],
    ['files','ファイル','file'],['dm','DM','message-circle'],['team','チーム','users'],
    ['calendar','カレンダー','calendar'],['reports','レポート','chart-column'],['account','設定','settings']
  ];
  const more = [
    ['workspaces','ワークスペース','building-2'],['ide/graph/4','ProjectIDE','workflow'],
    ['ide/reviews/4','レビュー依頼','git-pull-request'],['notifications','通知','bell'],
    ['admin/audit','監査センター','shield-check'],['aq/feedback','発表のフィードバック','presentation'],
    ['announcements','お知らせ','megaphone'],['login','ログイン','log-out']
  ];
  const linkList = links => links.map(([path,title,i,sub])=>
    `<a class="choice" href="#/${esc(path)}">${icon(i,18)}<span>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</span>
    <span class="spacer"></span>${icon('chevron-right')}</a>`).join('');
  const actionItem = (name,title,i) => `<button class="choice" data-action="${name}">${icon(i,18)}${esc(title)}</button>`;
  function shell(page) {
    const {name,notices} = C.state;
    const count = notices.filter(n=>!n.read).length;
    const active=({ide:'projects',admin:'reports',inbox:'dm'})[page]||page;
    const p=page==='projects' ? C.project(C.parts[1]) : page==='ide' ? C.project(C.parts[2]||'4') : null;
    const ws=page==='workspaces' ? C.state.workspaces[Number(C.parts[1]||1)-1]
      : C.state.workspaces.find(w=>w.projects.includes(p?.id))||C.state.workspaces[0];
    // Weekly totals also include eight completed items outside the demonstration subset.
    const completed = C.state.tasks.filter(t=>t.status==='完了').length + 8;
    const total=20 + C.state.tasks.filter(t=>t.created).length;
    $('rail').innerHTML=`
      <a class="brand" href="#/home"><img src="assets/mark.svg" alt="" width="27">Coglatas</a>
      <a class="workspace-nav row ${page==='workspaces'?'selected':''}" href="#/workspaces/${Math.max(1,C.state.workspaces.indexOf(ws)+1)}"><span class="workspace-logo">W</span>
        <span><small>ワークスペース</small>${esc(ws?.name||"株式会社サンプル")}</span><span class="spacer"></span>${icon('chevron-down',14)}</a>
      <nav aria-label="メイン">${menu.map(([id,label,i])=>
        `<a href="#/${id}" ${active===id?'aria-current="page"':''}>${icon(i,18)}${label}</a>`).join('')}</nav>
      <div class="rail-foot"><button class="btn" data-action="new">${icon('plus',18)}新規作成</button>
        <div class="week"><div class="row">今週の進捗 <span class="spacer"></span>${completed} / ${Math.max(total,completed)}</div>
        ${C.meter(100*completed/Math.max(completed,total))}</div>
        <button data-action="help">${icon('circle-help',17)}ヘルプ</button>
        <a href="#/aq/feedback">${icon('message-circle-more',17)}フィードバック</a>
      </div>`;
    $('bar').innerHTML=`
      <button class="icon-btn burger" aria-expanded="false" aria-controls="rail" aria-label="メニュー" data-action="drawer">${icon('menu',22)}</button>
      <a class="mobile-brand" href="#/home"><img width="25" src="assets/mark.svg" alt="">Coglatas</a>
      <button class="btn project-select" data-action="pick">${icon('briefcase-business')}<span>${esc(p?.short||'すべてのプロジェクト')}</span>${icon('chevron-down',14)}</button>
      <button class="search-btn" data-action="search" aria-label="検索">${icon('search',18)}<span>プロジェクト・タスク・ファイル・メッセージを検索…</span>
      <kbd>${/Mac/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
      <span class="spacer"></span>
      <a href="#/notifications" class="icon-btn bell" aria-label="通知 ${count}件">${icon('bell',19)}${count?`<b>${count}</b>`:''}</a>
      <button data-action="help" class="icon-btn barHelp" aria-label="ヘルプ">${icon('circle-help',18)}</button>
      <a class="row profile" href="#/account" aria-label="${esc(name)}のアカウント">${avatar(name,30)}<span>${esc(name)}<small>株式会社サンプル</small></span></a>`;
  }
  function render() {
    const path=location.hash.replace(/^#\/?/,'') || 'home';
    const parts=path.split('/');
    const alias={teams:'team',messages:'team',signin:'login',settings:'account'};
    // Retain common product links when showing a workspace-scoped demo.
    if (parts[0]==='workspaces') {
      if (parts[2]==='channels') parts.splice(0,3,'team');
      else if (['files','projects'].includes(parts[2])) parts.splice(0,2);
    }
    if (parts[0]==='conversations') parts[0]='team';
    if(Object.hasOwn(alias,parts[0])) parts[0]=alias[parts[0]];
    C.parts=parts;
    const page=parts[0];
    const navigated=lastPath!==path;
    if(navigated){
      closeModal();
      document.body.classList.remove('drawer');
      lastPath=path;
      C.navigation=(C.navigation||0)+1;
    }
    document.body.dataset.theme=C.state.theme;
    document.body.classList.toggle('still',!C.state.motion);
    $('app').classList.toggle('auth',page==='login');
    const html=Object.hasOwn(C.pages,page)?C.pages[page](parts):null;
    shell(page);
    const view=$('view');
    view.innerHTML=html??`<div class="page"><h1>ページが見つかりません</h1><a class="btn" href="#/home">ホームへ戻る</a></div>`;
    document.title=(view.querySelector('h1')?.textContent||[...menu,...more].find(([id])=>id.split('/')[0]===page)?.[1]||'デモ')+' · Coglatas';
    if(navigated) {
      view.scrollTo(0,0);
      view.focus({preventScroll:true});
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches && C.state.motion)
        view.animate([{opacity:.68,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:155,easing:'ease-out'});
    }
  }
  function search() {
    C.unreadCount();
    const {projects,tasks,files,chat}=C.state;
    const items=[
      ...menu,...more,...projects.map(p=>['projects/'+p.id,p.name,'briefcase',p.group]),
      ...tasks.map(t=>[C.taskPath(t),t.title,'square-check',t.id+' · '+C.project(t.project)?.name]),
      ...files.map(f=>['files/'+f.id,f.name,'file',f.owner]),
      ...(chat?.rooms||[]).flatMap(r=>r.messages.map(m=>[(r.team?'team/':'dm/')+r.id,m.text,'message-circle',r.name+' · '+m.author]))
    ];
    modal('検索とコマンド',`<input class="field" id="find" type="search" autofocus aria-label="検索語" placeholder="名前・タスク ID・キーワードで検索…">
      <div id="hits" class="choices"></div>`);
    const input=$('find');
    function update() {
      const q=input.value.trim().toLowerCase();
      const found=q?items.filter(row=>row.join(' ').toLowerCase().includes(q)):more;
      $('hits').innerHTML=linkList(found.slice(0,40)) || C.empty('一致する項目はありません');
    }
    input.oninput=update;
    input.onkeydown=e=>{
      if (e.isComposing) return;
      if(e.key==='Enter') $('hits').querySelector('a')?.click();
      if(e.key==='ArrowDown') $('hits').querySelector('a')?.focus();
    };
    update();
  }
  action('close',closeModal);
  function drawer(open) {
    document.body.classList.toggle('drawer',open);
    document.querySelector('.burger')?.setAttribute('aria-expanded', String(open));
    document.querySelector(open ? '#rail .brand' : '.burger')?.focus();
  }
  action('drawer',()=>drawer(!document.body.classList.contains('drawer')));
  action('search',search);
  action('pick',()=>modal('プロジェクトを切り替え',linkList([menu[1],...C.state.projects.map(p=>['projects/'+p.id,p.name,'folder',p.group])])));
  action('new',()=>modal('新規作成',actionItem('new-project','プロジェクト','briefcase')+
    actionItem('new-task','タスク','square-check')+actionItem('dm-start','ダイレクトメッセージ','message-circle')+
    linkList([more[0],menu[3]])));
  action('dm-start',()=>C.startDM());
  action('help',()=>modal('Coglatas デモガイド',`
    <p class="muted">2026年10月18日のサンプルです。${fixture?'この画面を開き直すと変更がリセットされます。':'変更はこのブラウザ内に保存されます。'}外部への送信は行いません。</p>
    ${linkList([
      ['projects/1','プロジェクトの進捗を確認','briefcase','概要 → ボード → タスクの状態を更新'],
      ['team/design','会話から作業へ','message-circle','スレッドを開く → 添付ファイル・タスクを確認'],
      ['ide/graph/4','計画をレビュー','workflow','Graph → 検証 → 変更案 → 差分・レビュー'],
      ['aq/feedback','発表へのフィードバックを見る','presentation','発表を選択 → 回答を集計'],
      ['login','ログイン画面から始める','log-out']
    ])}
    <p class="muted">Ctrl / ⌘ + K で検索、Esc で閉じる</p>
    ${actionItem('reset','デモを初期状態に戻す','rotate-ccw')}`));
  action('reset',()=>modal('デモをリセット',`<p>このデモで追加・変更したデータと設定を消去し、ホームに戻ります。</p>
    <div class="actions"><button class="btn" data-action="close">キャンセル</button>
    <button class="btn primary" data-action="confirm-reset">初期状態に戻す</button></div>`));
  action('confirm-reset',()=>{
    try{if (!fixture) localStorage.removeItem(key);}catch{}
    location.replace('#/home');
    location.reload();
  });
  document.addEventListener('click',e=>{
    const control=e.target.closest('[data-action]');
    if(control && actions.has(control.dataset.action)) {
      e.preventDefault();
      actions.get(control.dataset.action)(control,e);
    }
    const link=e.target.closest('a[href^="#/"]');
    if(link && !e.defaultPrevented && !e.ctrlKey && !e.metaKey) {
      closeModal();
      document.body.classList.remove('drawer');
      if(link.hash===location.hash) render();
    }
    if(e.target===dialog) {
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
    }
  });
  document.querySelector('.skip').onclick=e=>{e.preventDefault();$('view').focus();};
  document.addEventListener('keydown',e=>{
    if (e.isComposing) return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();
      if(!dialog.open) search();
    }
    if(e.key==='Escape' && !dialog.open && document.body.classList.contains('drawer'))drawer(false);
    if(e.target.closest('#hits a') && ['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      (e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||$('find'))?.focus();
    }
  });
  Object.assign(C,{
    pages:{}, esc, icon, avatar, action, render, go, save, toast, modal, closeModal, linkList, actionItem,
    project:id=>C.state.projects.find(p=>p.id===id),
    taskPath:t=>`projects/${t.project}/tasks/${t.id}`,
    meter:(v,color='var(--blue)')=>`<span class="meter"><span style="width:${Math.max(0,Math.min(v,100))}%;background:${color}"></span></span>`,
    empty:msg=>`<div class="empty">${esc(msg)}</div>`,
    boot() {
      try{if (!fixture) C.state=JSON.parse(localStorage.getItem(key));}catch{}
      if(!C.state?.projects)C.state=C.seed();
      window.addEventListener('hashchange',render);
      render();
    }
  });
})();
