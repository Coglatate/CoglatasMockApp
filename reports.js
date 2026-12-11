(() => {
  'use strict';
  const {esc,icon,title,badge,avatar,taskPath,linkList,stats,meter}=C;
  const href=(path,label,cls='btn')=>`<a href="#/${esc(path)}" class="${cls}">${label}</a>`;
  const panel=(name,body,aside='')=>`<section class="panel rp-section"><div class="section-title row"><h2>${name}</h2><span class="spacer"></span>${aside}</div>${body}</section>`;
  const date=(y,m,d)=>new Date(Date.UTC(y,m,d)).toISOString().slice(0,10);
  const swatch=status=>({'完了':'green','ブロック中':'red','レビュー':'purple','進行中':'blue'})[status]||'muted';
  const addTask=day=>`<button class="btn primary" data-action="new-task" data-due="${day}">${icon('plus')}タスクを作成</button>`;
  C.pages.calendar=([,selected])=>{
    const day=/^[1-9]\d{3}-\d\d-\d\d$/.test(selected) && !isNaN(Date.parse(selected)) &&
      new Date(selected).toISOString().startsWith(selected) ? selected : C.today;
    const year=+day.slice(0,4), month=+day.slice(5,7)-1;
    const shift=new Date(Date.UTC(year,month,1)).getUTCDay();
    const n=new Date(Date.UTC(year,month+1,0)).getUTCDate();
    const tasks=[...C.state.tasks].sort((a,b)=>a.time.localeCompare(b.time));
    const due=tasks.filter(t=>t.due===day);
    const days=Array.from({length:7*Math.ceil((shift+n)/7)},(_,i)=>{
      const d=i+1-shift;
      const key=date(year,month,d);
      const items=tasks.filter(t=>t.due===key);
      const cls='rp-day'+(d<1||d>n?' rp-out':'')+(key===day?' rp-sel':'')+(key===C.today?' rp-today':'');
      return `<a class="${cls}" href="#/calendar/${key}" aria-label="${C.jp(key)}、タスク${items.length}件" ${day===key?'aria-current="date"':''}>
        <b>${Number(key.slice(-2))}</b>${items.map(t=>`<span class="clip" style="--accent:var(--${swatch(t.status)})">${esc(t.title)}</span>`).slice(0,2).join('')}
        ${items.length?'<small>'+items.length+'件</small>':''}</a>`;
    }).join('');
    const head=`<div class="section-title row"><h2>${year}年${month+1}月</h2><span class="spacer"></span>
      ${href('calendar/'+date(year,month-1,1),icon('chevron-left')+'前月')}
      ${href('calendar','今日')}${href('calendar/'+date(year,month+1,1),'翌月'+icon('chevron-right'))}</div>`;
    const list=due.map(t=>`<div class="rp-agenda row">${C.check(t)}<a href="#/${taskPath(t)}"><b>${esc(t.title)}</b>
      <small>${esc(t.time)} ・ ${esc(C.project(t.project)?.short)} ・ ${esc(t.owner)}</small></a>${badge(t.status)}</div>`).join('');
    return `<div class="page rp">${title('カレンダー','日付を選んでタスクの期限と担当者を確認できます。',href('tasks',icon('list')+'タスク一覧')+addTask(day))}
      <div class="rp-split"><section class="panel">${head}<div class="rp-calendar">
        ${Array.from('日月火水木金土').map(s=>'<div>'+s+'</div>').join('')}${days}</div></section>
        ${panel(C.jp(day), (list||C.empty('この日のタスクはありません'))+'<div class="rp-pad">'+addTask(day)+'</div>',badge(due.length+'件','blue'))}
      </div></div>`;
  };

  C.pages.reports=()=>{
    const {projects,tasks}=C.state;
    const distribution=C.stages.map(stage=>({stage,n:tasks.filter(t=>t.status===stage).length}));
    const done=tasks.filter(t=>t.status==='完了').length;
    const pct=n=>Math.round(100*n/Math.max(1,tasks.length));
    const atRisk=tasks.filter(t=>C.filters.blocked(t)||C.filters.late(t));
    const projectList=projects.map(p=>`<a class="rp-project" href="#/projects/${esc(p.id)}">
      <b class="clip">${esc(p.name)}</b>${meter(p.progress,p.progress===100?'var(--green)':'var(--blue)')}
      <strong>${p.progress}%</strong>${badge(p.status)}${icon('chevron-right')}</a>`).join('');
    const breakdown=distribution.map(({stage,n})=>`<div class="rp-stage"><b>${stage}</b>${meter(pct(n),'var(--'+swatch(stage)+')')}<span>${n}件</span></div>`).join('');
    const flags=atRisk.map(t=>href(taskPath(t),`<b class="clip">${esc(t.title)}</b><span class="spacer"></span>${badge(C.filters.late(t)?'期限切れ':t.status,'red')}`,'choice')).join('');
    return `<div class="page rp">${title('レポート','ワークスペース全体の進捗と対応が必要なタスクを確認します。',
      href('files/artifacts',icon('box')+'アーティファクト')+href('admin/audit',icon('shield-check')+'監査・検証センター','btn primary'))}
      ${stats([['進行中のプロジェクト',projects.filter(p=>p.status==='進行中').length,'briefcase','blue','projects/active'],
        ['タスク完了率',pct(done)+'%','circle-check','green','tasks'],['ブロック中',tasks.filter(C.filters.blocked).length,'triangle-alert','amber','tasks/blocked'],
        ['期限切れ',tasks.filter(C.filters.late).length,'clock','red','tasks/late']])}
      <div class="rp-split">${panel('プロジェクトの進捗',projectList,href('projects','すべて表示',''))}
        <div class="rp-stack">${panel('タスクの内訳','<div class="rp-pad">'+breakdown+'</div>',badge(tasks.length+'件','blue'))}
          ${panel('要対応',flags||C.empty('要対応のタスクはありません'))}
          ${panel('分析と証跡',linkList([['files/report','リリース判定レポート','file-text','Release readiness report'],['ide/reviews/4','変更案をレビュー','git-pull-request']]))}
        </div></div></div>`;
  };

  const seeded=[
    ['10:42','レビューを依頼','ide/reviews/4',1],['10:38','デザインファイルを共有','files/1',1],
    ['10:31','メンバーの権限を変更','workspaces',0],['10:25','タスクの状態を変更','projects/4/tasks/CG-204',3],
    ['10:12','レポートを生成','files/report',0],['09:57','プロジェクト計画を更新','projects/1',2],
    ['09:41','仕様書を追加','files/18',2],['09:12','レビュー資料を添付','projects/1/tasks/CG-201',1]
  ].map(([time,label,path,i])=>({time,label,path,by:C.people[i]}));
  let category='',search='',selection=0;
  const events=()=>[...C.state.activity,...seeded].map((r,i,all)=>({...r,id:'E-'+(1000+all.length-i),
      scope:r.path?.includes('tasks/')?'タスク':({projects:'プロジェクト',files:'ファイル',ide:'ProjectIDE'})[r.path?.split('/')[0]]||'ワークスペース'}));
  const filtered=()=>events().filter(e=>(!category||e.scope===category)&&
    [e.label,e.by,e.id,e.scope].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  function auditBody(){
    const rows=filtered(), active=rows[selection];
    const table=`<div class="rp-event rp-label"><span>時刻</span><span>イベント</span><span>実行者</span><span>対象</span></div>`+
      rows.map((r,i)=>`<button type="button" class="rp-event ${i===selection?'rp-sel':''}" data-action="rp-event" data-i="${i}" aria-pressed="${i===selection}">
        <small>${esc(r.time)}</small><b class="clip">${esc(r.label)}</b><span class="clip">${esc(r.by)}</span><span>${esc(r.scope)}</span></button>`).join('');
    const detail=active?`<div class="rp-pad rp-detail"><strong>${esc(active.label)}</strong>
      <div class="row">${avatar(active.by)}${esc(active.by)}</div>
      <p>イベント ID <b>${active.id}</b></p><p>時刻 <b>${esc(active.time)}</b></p><p>対象 <b>${esc(active.scope)}</b></p>
      ${href(active.path||'reports','対象を開く '+icon('arrow-right'),'btn primary')}</div>`:C.empty('対象なし');
    return panel('監査イベント',rows.length?table:C.empty('条件に一致する記録はありません'),badge(rows.length+'件','blue'))+panel('選択したイベント',detail);
  }
  C.pages.admin=()=>`<div class="page rp">${title('監査・検証センター','サンプルの履歴と、このブラウザで記録した作業を確認できます。',
    href('reports','レポートへ')+'<button class="btn primary" data-action="rp-export">'+icon('download')+'CSV を確認</button>')}
    <div class="panel rp-pad row rp-filters"><b>イベントログ</b><span class="spacer"></span>
      <input type="search" id="rp-search" placeholder="イベント・実行者を検索…" aria-label="監査イベントを検索" value="${esc(search)}">
      <select aria-label="対象の絞り込み" id="rp-scope"><option value="">すべての対象</option>${[...new Set(events().map(e=>e.scope))].map(t=>'<option '+(category===t?'selected':'')+'>'+t+'</option>').join('')}</select>
    </div>
    <div class="rp-split" id="rp-audit">${auditBody()}</div>
    ${panel('Claims / Evidence', linkList([['files/report','検証結果と証拠','file-check-2','レポートリーダー'],['files/artifacts','生成物とリビジョン','box','Artifact Repository']]))}
    </div>`;
  function refresh(i) {
    selection=i;
    document.getElementById('rp-audit').innerHTML=auditBody();
  }
  document.addEventListener('input',e=>{if(e.target.id==='rp-search'){search=e.target.value;refresh(0);}});
  document.addEventListener('change',e=>{if(e.target.id==='rp-scope'){category=e.target.value;refresh(0);}});
  C.action('rp-event',el=>refresh(+el.dataset.i));
  C.action('rp-export',()=>{
    const rows=filtered();
    if(!rows.length) return C.toast('出力できるイベントがありません');
    const cell=value=>{
      const s=String(value??'');
      return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
    };
    const csv=[['ID','時刻','イベント','実行者','対象'],...rows.map(r=>[r.id,r.time,r.label,r.by,r.scope])]
      .map(row=>row.map(cell).join(',')).join('\r\n');
    C.modal('監査イベント ・ '+rows.length+'件',`<textarea class="field" readonly aria-label="CSV プレビュー" rows="10">${esc(csv)}</textarea>
      <div class="actions"><button class="btn" data-action="close">閉じる</button><a class="btn primary" href="data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(csv)}" download="coglatas-demo-audit.csv">CSV を保存</a></div>`);
  });
})();
