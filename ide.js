(() => {
  'use strict';
  const C = window.C;
  const { esc, icon, avatar } = C;
  const views = { overview: '概要', graph: 'Graph', table: 'Table', board: 'Board', timeline: 'Timeline' };
  const stages = C.stages;
  const colors = ['muted', 'blue', 'purple', 'red', 'green'];
  const seeded = { 4: 18, 1: 21 };
  const getTasks = id => C.state.tasks.filter(t => String(t.project) === id);
  const defaultEffort = t => t.id === 'CG-204' ? 3 : t.id === 'CG-205' ? 4 : 2;
  C.effort = t => C.state.ide?.[t.project]?.effort[t.id] || defaultEffort(t);
  const number = n => 'P-' + String(n).padStart(3, '0');
  const progress = p => p.merged ? 'Merged' : p.reviews === 2 ? 'Approved' : 'WaitingForReview';

  // Only this local plan changes during review. Task completion and due dates stay live.
  function planFor(id) {
    const plans = C.state.ide ??= {};
    if (!plans[id]) {
      const tasks = getTasks(id);
      const task = tasks.find(t => t.id === 'CG-204') || tasks[0];
      const plan = plans[id] = { revision: C.project(id)?.revision || 1, effort: {}, events: [] };
      if (seeded[id] && task) {
        const from = defaultEffort(task);
        plan.proposal = { num: seeded[id], task: task.id, from, to: from + 1,
          rev: 42, checks: false, reviews: 1, merged: false };
      }
    }
    return plans[id];
  }

  function queue() {
    return C.state.projects.map(project => ({ project, p: planFor(String(project.id)).proposal }))
      .filter(({ p }) => p).sort((a,b) => a.p.num - b.p.num);
  }
  const pendingReviews = () => queue().filter(({p}) => !p.merged && p.reviews < 2);
  C.reviewCount = () => pendingReviews().length;
  C.reviewPath = () => 'ide/reviews/' + (pendingReviews()[0]?.project.id || '4');

  let ui = {}, work;
  function context(parts) {
    const project = C.state.projects.find(p => String(p.id) === (parts[2] || '4')) || C.state.projects[0];
    if (!project) return null;
    const id = String(project.id), plan = planFor(id), p = plan.proposal;
    const tasks = getTasks(id);
    const tab = parts[1] || 'graph';
    if (ui.id !== id || ui.state !== C.state) {
      ui = { id, state:C.state, dock:'Problems', layer:'構造', step:0, closed:!!p?.merged };
    }
    // A task detail deep link selects the corresponding graph node on entry.
    if (C.navigation !== ui.navigation) {
      ui.navigation=C.navigation;
      if (tab==='graph' && tasks.some(t=>t.id===parts[3])) ui.selected=parts[3];
    }
    if (ui.tab !== tab) {
      ui.tab = tab;
      ui.left = ui.right = false;
      if (tab === 'reviews') ui.closed = !!p?.merged;
    }
    const a = tasks.find(t => t.id === p?.task) || tasks.find(t => t.id === 'CG-204') || tasks[0];
    const b = tasks.find(t => t.id !== a?.id && t.id === 'CG-205') || tasks.find(t => t !== a);
    const release = id === '4';
    const effort = C.effort;
    const planned = t => p && !p.merged && p.task === t.id ? p.to : effort(t);
    const model = (key, kind, title, color, desc) => ({ id:key, kind, title, color, desc });
    const nodes = [
      model('REQ-004','Requirement',release ? '権限の境界を保証' : '成果物の品質保証','purple','受け入れ条件と検証結果を紐付けます。'),
      ...tasks.map(t => ({ ...model(t.id,'Task',t.title,'blue', planned(t)+'d · '+t.status), task:t })),
      model('MS-01','Milestone',release ? 'v1.0 リリース' : 'プロジェクト完了','text','すべての必須タスクが完了したら到達します。'),
      model('RES-02','Resource',release ? 'Backend Team' : '制作チーム','green','タスクを実行するチームです。'),
      model('CON-05','Constraint',release ? 'Tenant boundary' : '品質基準','amber','公開前に検証が必要です。'),
      model('WF-01','Workflow',release ? 'Release approval' : '公開承認','purple','2 名の承認が必要です。')
    ];
    const find = key => nodes.find(n => n.id === key);
    const selected = find(ui.selected) || find(a?.id) || nodes[0];
    const proposalTask = tasks.find(t => t.id === p?.task);
    const checked = p?.checks && !!proposalTask;
    const allowed = checked && p.reviews === 2 && !p.merged;
    const issues = [];
    if (p && !p.merged && !checked) issues.push(['Warning', 'RES-014', '工数変更後の計画を再検証してください。', 'validation']);
    if (p && !p.merged && p.reviews < 2) issues.push(['Review', 'WF-01', '承認があと ' + (2 - p.reviews) + ' 件必要です。', 'reviews']);
    if (p && !p.merged) issues.push(['Info', 'DRAFT-01', '計画変更は Merge 後に反映されます。', 'gate']);
    return { id, project, plan, p, tab, tasks, a, b, effort, planned, nodes, find, selected,
      proposalTask, checked, allowed, issues };
  }

  const route = tab => '#/ide/' + tab + '/' + encodeURIComponent(work.id);
  const link = (tab, label, cls = 'btn') =>
    `<a href="${route(tab)}" class="${cls}"${tab===work.tab?' aria-current="page"':''}>${label}</a>`;
  const button = (action, label, value = '', cls = 'btn') =>
    `<button type="button" class="${cls}" data-action="ide-${action}" data-value="${esc(value)}">${label}</button>`;
  const select = (key, label, cls) => button('select',label,key,cls);
  const active = on => on ? ' active' : '';
  const status = t => `<span class="ide-label" style="--tone:var(--${colors[stages.indexOf(t.status)] || 'muted'})">${esc(t.status)}</span>`;
  const addTask = () => `<button type="button" class="btn" data-action="new-task" data-project="${esc(work.id)}">${icon('plus',14)}Task</button>`;
  const title = (text, opts = '') => `<div class="ide-title"><h3>${text}</h3>${opts}</div>`;
  const tabs = () => Object.entries(views).map(([key,name]) => link(key,name,'ide-tab'+active(key === work.tab))).join('');
  const card = (name,text,color='text') => `<section class="ide-stat"><span>${name}</span><strong style="color:var(--${color})">${text}</strong></section>`;
  const stats = items => `<div class="ide-stats">${items.map(x => card(...x)).join('')}</div>`;
  const checkLabel = () => work.checked ? 'Current' : 'Stale';
  const projectLink = () => `<a class="ide-home" href="#/projects/${encodeURIComponent(work.id)}">${esc(work.project.name)}</a>`;

  function explorer() {
    const { tasks, p, selected } = work;
    const entry = (id,label) => select(id,label,'ide-item'+active(selected.id===id));
    return `<aside class="ide-explorer ide-box">
      <div class="ide-caption">EXPLORER ${button('left','閉じる','','ide-close')}</div>${projectLink()}
      <details open><summary>Source</summary>
        ${entry('REQ-004','Requirements (1)')}
        ${link('table', 'Tasks ('+tasks.length+')','ide-item')}
        ${entry('MS-01','Milestones (1)')}${entry('RES-02','Resources (1)')}
        ${entry('CON-05','Constraints (1)')}${entry('WF-01','Workflows (1)')}
      </details>
      <details open><summary>Validation</summary>
        ${link('validation','Project Tests','ide-item')}${link('run','Runs / Trace','ide-item')}
      </details>
      <details open><summary>Versioning</summary>
        ${link('reviews','Review Queue','ide-item')}
        ${p ? link('diff','Semantic Diff','ide-item')+link('gate','Merge Gate','ide-item') : ''}
        ${button('dock','History','History','ide-item')}
      </details>
      <div class="ide-caption">OPEN DOCUMENTS</div>
      <span class="ide-blue">◆ &nbsp; ${views[work.tab] || (work.tab === 'run' ? 'Simulation' : 'Validation')}</span>
      <div class="ide-local"><b>Draft / release-plan</b><br>ローカルで編集中</div>
    </aside>`;
  }

  function inspector() {
    const { selected:n, effort, planned, p, plan, find } = work;
    const t = n.task;
    const rows = t ? [['状態', status(t)], ['担当',esc(t.owner)], ['優先度',esc(t.priority)],
      ['Duration',effort(t)+' working days'],['Resource',find('RES-02').title],
      ['Requirement', select('REQ-004','REQ-004','ide-blue')], ['Branch','release-plan']] :
      [['種別',n.kind],['Branch','release-plan'],['Revision','r'+plan.revision]];
    return `<aside class="ide-inspector ide-box">
      <div class="ide-caption">INSPECTOR ${button('right','閉じる','','ide-close')}</div>
      <div class="ide-pinned">● &nbsp; Draft r${plan.revision+1}</div>
      <h3>${esc(n.title)}</h3>
      <div class="ide-kind">${n.kind} / ${esc(n.id)}</div>
      <dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${t ? `<a class="ide-blue" href="#/${esc(C.taskPath(t))}">タスク詳細を開く →</a>
      <h4>変更案のプレビュー</h4>
      <label for="ide-effort">Duration / 計画フィールド</label>
      <div class="ide-edit">${effort(t)}d → <input class="field" type="number" id="ide-effort" min="1" max="60" required value="${planned(t) === effort(t) ? (effort(t) === 60 ? 59 : effort(t)+1) : planned(t)}"> 日</div>
      <div class="ide-note"><b>提案として保存</b><p>計画への反映には検証とレビューが必要です。${p && !p.merged ? '変更すると現在の提案と承認を更新します。' : ''}</p></div>
      ${button('save','変更案に保存','','btn primary')}` :
      `<p>${n.desc}</p>${link(n.id==='WF-01' && p ? 'gate' : 'validation','関連する検証を開く')}`}
    </aside>`;
  }

  function graph() {
    const { a, b, selected, find } = work;
    const other = selected.task && selected.id !== a?.id ? selected.task : b;
    const keys = ['REQ-004', a?.id, other?.id, 'MS-01', 'RES-02', 'CON-05', 'WF-01'];
    const captions = ['allocation','constrains','approval guard'];
    if (!a) return `<div class="ide-empty">タスクを追加して計画を始めましょう。${addTask()}</div>`;
    return `${title('Structure Graph',`<span class="muted">${keys.filter(Boolean).length} nodes</span>${addTask()}`)}
      <div class="ide-switch">${['構造','影響','実行'].map(layer => layer==='実行' ?
        link('run',layer,'ide-tab') : button('layer',layer,layer,'ide-tab'+active(layer===ui.layer))).join('')}</div>
      <div class="ide-canvas">
        <div class="ide-graph${ui.layer==='影響' ? ' impact':''}">
        ${keys.map((key,i) => {
          const n = find(key);
          if (!n) return '<span class="ide-pass"></span>';
          const top = i<4;
          const note = n.task ? n.desc : ['受け入れ条件','','','Target','担当チーム','Invariant','2 reviewers'][i];
          return `<div style="--tone:var(--${n.color})" class="ide-node${top ? '' : ' bottom'}${active(selected.id===key)}">
              ${top ? '' : `<span class="ide-edge">${captions[i-4]}</span>`}
              ${select(key,`<span><b>${n.kind.toUpperCase()}</b> ${esc(key)}</span><strong>${esc(n.title)}</strong><small>${esc(note)}</small>`,'ide-node-card')}
            </div>`;
        }).join('')}
        </div>
      </div>
      <div class="ide-bottom">${ui.layer==='影響' ? 'タスクの工数変更 → 後続タスクとリリースに影響' : '100% ・ 全体表示'} <span>Draft r${work.plan.revision+1}</span></div>`;
  }

  function overview() {
    const { a, b, tasks, find, p, issues } = work;
    return `${title('Workbench / Project 概要')}
      ${stats([['Requirements','1','purple'],['Tasks',tasks.length,'blue'],['Problems',issues.length,'amber']])}
      <div class="ide-overview">
        <section><h3>Structure Graph ・ 最近の編集</h3><p class="muted">要件 → Task → Milestone の依存を確認</p>
          ${['REQ-004',a?.id,b?.id,'MS-01'].filter(Boolean).map(k=>select(k,`<small>${esc(k)}</small> ${esc(find(k).title)}`,'ide-route')).join('')}
          ${link('graph','Graph を開く →')}</section>
        <section><h3>現在の Draft</h3>
          ${p ? `<p class="ide-pinned">${number(p.num)} · r${p.rev}</p><h4>${esc(p.task)} / Duration</h4>
            <h3>${p.from}d → ${p.to}d</h3><p class="muted">${progress(p)}</p>${link('gate','Merge Gate')}` :
            '<p>タスクを選択して工数を変更できます。</p>'+link('table','Table を開く')}
        </section></div>`;
  }

  function table() {
    const { tasks, selected, planned } = work;
    const rows = tasks.filter(t=>!ui.filter || t.status === ui.filter);
    return `${title('Task Table',addTask())}
      <div class="ide-switch">${icon('list-filter',15)}
        <select class="field" id="ide-filter" aria-label="ステータスで絞り込む">
          <option value="">すべての状態</option>
          ${stages.map(s=>`<option${ui.filter===s?' selected':''}>${s}</option>`).join('')}
        </select><span class="muted">${rows.length} / ${tasks.length} Tasks</span></div>
      <div class="ide-scroll"><div class="ide-sheet">
        <div class="ide-tr"><span>ID</span><span>Task</span><span>担当</span><span>状態</span><span>期限</span><span>工数</span></div>
        ${rows.map(t=>select(t.id,`<span>${esc(t.id)}</span><b>${esc(t.title)}</b>
          <span>${esc(t.owner)}</span>${status(t)}<span>${esc(t.due.slice(5).replace('-','/'))}</span>
          <span>${planned(t)}d</span>`,'ide-tr'+active(selected.id===t.id))).join('')}
      </div>${rows.length ? '' : '<p>該当するタスクはありません。</p>'}</div>`;
  }

  function board() {
    const { tasks, selected } = work;
    const columns = stages.filter(s=>s!=='ブロック中' || tasks.some(t=>t.status===s));
    return `${title('Task Board',addTask())}
      <div class="ide-scroll"><div class="ide-columns">
       ${columns.map(s=>{
         const lane = tasks.filter(t=>t.status === s);
         return `<section><h4><span style="color:var(--${colors[stages.indexOf(s)]})">●</span> ${s} &nbsp; ${lane.length}</h4>
           ${lane.map(t=>select(t.id,`<small>${esc(t.id)}</small><b>${esc(t.title)}</b><span class="row">
             ${esc(t.priority)} ${avatar(t.owner,24)}</span>`,'ide-tile'+active(t.id===selected.id))).join('')}
           ${lane.length ? '' : '<small>タスクなし</small>'}</section>`;
       }).join('')}</div></div>`;
  }

  function timeline() {
    const { tasks, planned, selected } = work;
    const day = 86400000;
    const rows = tasks.filter(t=>Number.isFinite(Date.parse(t.due))).map(t=>{
      const end = Date.parse(t.due) / day + 1;
      return { t, end, start: end - planned(t) };
    }).sort((a,b)=>a.start-b.start);
    if (!rows.length) return title('Timeline / Gantt',addTask()) + '<p>期限を設定したタスクがありません。</p>';
    const min = rows[0].start, max = Math.max(...rows.map(r=>r.end)), range = max-min;
    const parts = Math.min(7,range);
    const ticks = Array.from({length:parts},(_,i)=>new Date((min+Math.floor(range*i/parts))*day).toISOString().slice(5,10).replace('-','/'));
    return `${title('Timeline / Gantt',addTask())}
      <div class="ide-scroll"><section class="ide-times" style="--parts:${parts}">
        <div class="ide-time"><span>Task / 期限</span><div>${ticks.map(t=>`<span>${t}</span>`).join('')}</div></div>
        ${rows.map(({t,start,end},i)=>select(t.id,`
          <span><small>${esc(t.id)} ・ ${esc(t.due.slice(5))}</small>${esc(t.title)}</span>
          <div><b style="margin-left:${100*(start-min)/range}%;width:${100*(end-start)/range}%;background:var(--${['blue','purple','green','amber'][i%4]})">${planned(t)}d</b></div>
        `,'ide-time'+active(t.id===selected.id))).join('')}</section></div>
      <p class="muted">期限から予定工数を逆算したプレビュー</p>`;
  }

  function checkAction() {
    if (!work.proposalTask || work.p?.merged) return '';
    return button('validate',work.checked ? '再検証' : '検証を実行','','btn primary');
  }

  function validation() {
    const { p, checked, proposalTask } = work;
    const state = checked ? 'Complete' : 'Pending';
    return `${title('Compiler & Validation', checkAction())}
      ${p ? `<p>${number(p.num)} ・ Candidate r${p.rev} ・ ${esc(proposalTask?.title || 'タスクなし')}</p>
        ${stats([['入力', 'r'+p.rev],['検証結果',checked?'Pass':'Stale',checked?'green':'amber'],['レビュー',p.reviews+' / 2','blue']])}
        <h3>Compiler stages</h3>
        ${[['Decode','計画フィールドの読み込み'],['Resolve','対象タスクの参照'],['Validate','工数の範囲と差分'],['Plan','変更案の確定']].map(([key,label])=>`
          <div class="ide-check"><strong>${key}</strong><span>${label}</span><b class="${checked?'ide-good':'ide-wait'}">${state}</b></div>`).join('')}
        <p class="muted">この検証はローカルの変更案のみを対象にします。</p>
        <div class="ide-switch">${link('diff','差分を見る')}${link('gate','Merge Gate →')}</div>` :
        '<p>検証対象がありません。タスクを選び、Inspector で変更案を保存してください。</p>'+link('table','タスクを選択')}`;
  }

  function simulation() {
    const { a,b,planned } = work;
    const seq = [a,b].filter(Boolean);
    if (!seq.length) return title('Simulation',addTask()) + '<p>実行対象のタスクがありません。</p>';
    const step = Math.min(ui.step,seq.length);
    const day = seq.slice(0,step).reduce((n,t)=>n+planned(t),0);
    const done = step===seq.length;
    return `${title('Simulation / Semantic Debugger')}
      <div class="ide-switch">${done ? '' : button('step',icon('play',14)+' 次のイベント','','btn primary')}
        ${button('restart','最初から')}</div>
      ${stats([['Virtual clock','Day '+(day+1),'blue'],['状態',done?'Complete':'Paused',done?'green':'amber'],['完了',step+' / '+seq.length]])}
      <h3>Execution Trace</h3>
      ${seq.map((t,i)=>select(t.id,`<span>${esc(t.id)}</span><b>${esc(t.title)} ・ ${planned(t)}d</b>
      <span class="${i<step?'ide-good':i===step?'ide-blue':'muted'}">${i<step?'Completed':i===step?'Ready':'Waiting'}</span>`,'ide-check')).join('')}
      <p class="muted">先頭のタスクから順番に実行するシミュレーションです。タスクの状態は変更しません。</p>
      ${link('timeline','Timeline を確認 →')}`;
  }

  function dock() {
    const { issues, plan, checked } = work;
    const rows = {
      Problems: issues,
      Output: [['Plan', 'r'+plan.revision, '計画を読み込みました。','overview']],
      Tests: [['Tests', 'Draft', checked ? '検証済み' : '検証結果を確認','validation']],
      Trace: [['Trace','Local','シミュレーションの実行状況を開く','run']],
      History: plan.events.map(e=>['History',e.rev,e.text,'reviews'])
    };
    return `<div class="ide-dock ide-box">
      <div class="ide-switch">${Object.keys(rows).map(key=>button('dock',key+(key==='Problems'?' '+issues.length:''),key,'ide-tab'+active(ui.dock===key))).join('')}</div>
      ${rows[ui.dock].map(([type,id,text,tab])=>link(tab,`<b>${type}</b><span>${esc(id)}</span><span>${esc(text)}</span>→`,'ide-log')).join('') ||
        '<p class="muted">表示する項目はありません。</p>'}
    </div>`;
  }

  function bench() {
    const { p, plan, tab } = work;
    const body = { overview,graph,table,board,timeline,validation,run:simulation };
    const toggle = (side,label) => button(side,icon('panel-'+side,16)+`<span>${label}</span>`,'','btn ide-toggle ide-'+side);
    return `<div class="ide-layout${ui.left?' show-left':''}${ui.right?' show-right':''}">
      ${explorer()}
      <header class="ide-bar ide-box"><div><h3>ProjectIDE / ${projectLink()}</h3><small>Workspace / Source model</small></div>
        <span class="ide-pinned">Draft · release-plan</span><small class="ide-rev">Base r${plan.revision} → Draft r${plan.revision+1}</small>
        <div class="ide-controls">${toggle('left','探索')}${link('validation','検証')}${link('reviews',p?'変更案共有':'レビュー')}
        ${link('run','実行')}${toggle('right','詳細')}</div></header>
      <nav class="ide-projections ide-box" aria-label="ProjectIDE 表示切替">${tabs()}</nav>
      <section class="ide-document ide-box">${Object.hasOwn(body,tab) ? body[tab]() : graph()}</section>
      ${dock()}${inspector()}
    </div>`;
  }

  function reviews() {
    const { p, proposalTask, checked } = work;
    const list = queue();
    const count = C.reviewCount();
    const show = ui.closed ? list.filter(item=>item.p.merged) : list.filter(item=>!item.p.merged);
    const inView = p && Boolean(p.merged)===Boolean(ui.closed);
    return `${stats([['レビュー待ち',count,'blue'],['承認済み',list.filter(x=>x.p.reviews===2&&!x.p.merged).length,'green'],
      ['古い Checks',list.filter(x=>!x.p.checks).length,'amber'],['反映済み',list.filter(x=>x.p.merged).length,'purple']])}
      <div class="ide-pair">
        <section class="ide-box">${title('レビュー対象の Proposal',button('closed',ui.closed?'進行中を表示':'反映済みを表示'))}
          ${show.length ? `<div class="ide-scroll"><div class="ide-review-list"><div class="ide-review-row"><span>ID</span><span>Project / Proposal</span><span>Reviews</span><span>Checks</span></div>
             ${show.map(({project,p:item})=>`<a class="ide-review-row${active(item===p)}" href="#/ide/reviews/${encodeURIComponent(project.id)}">
             <b>${number(item.num)}</b><span>${esc(project.name)}<small>${esc(item.task)} ・ 工数変更</small></span>
             <span>${item.reviews} / 2</span><b class="${item.checks?'ide-good':'ide-wait'}">${item.checks?'Current':'Stale'}</b></a>`).join('')}
          </div></div>` : '<p>該当する提案はありません。</p>'}
        </section>
        <section class="ide-box">${inView ? `<h3>${number(p.num)} / Review detail</h3>
          <p class="muted">Candidate r${p.rev} · ${progress(p)}</p>
          <h4>${esc(proposalTask?.title || p.task)}</h4>
          <p>Duration &nbsp; ${p.from}d → ${p.to}d</p>
          <p class="ide-kind">${checked ? '最新の検証結果があります。' : '変更後の計画を再検証してください。'}</p>
          <div class="ide-switch">${link('diff','差分を開く','btn primary')}${link('gate','Merge Gate')}</div>
          ` : '<h3>Review detail</h3><p>一覧から提案を選択してください。</p>'}</section>
      </div>
      ${inView ? `<section class="ide-box"><h3>レビューと会話</h3><p><b class="ide-blue">高橋 亮</b>　変更後の工数を確認しました。最新の検証結果を確認してください。</p>
        <p class="muted">同じ候補に対する 2 名の承認が必要です。計画を再編集すると承認はリセットされます。</p></section>` : ''}`;
  }

  function diff() {
    const { p, proposalTask } = work;
    const column = (isNew) => `<section class="ide-box">
      <h3>${isNew ? 'Candidate / r'+p.rev : 'Base / r'+(p.rev-1)}</h3>
      <p class="muted">${isNew ? '変更後の計画' : '比較対象の計画'}</p>
      <h4>Task / ${esc(p.task)}</h4><div class="ide-change">${esc(proposalTask?.title || p.task)}</div>
      <h4>Duration</h4><div class="ide-change ${isNew?'ide-good':'ide-bad'}">${isNew ? '+ '+p.to : '− '+p.from}d</div>
      <h4>担当</h4><div class="ide-change">${esc(proposalTask?.owner || '未割当')}</div>
    </section>`;
    return `<section class="ide-box">${title('構造化された変更', link('gate','Merge Gate →','btn primary'))}
      <p class="muted">Task / ${esc(p.task)} ・ 1 changed object</p></section>
      <div class="ide-pair equal">${column(false)}${column(true)}</div>`;
  }

  function gate() {
    const { p, checked, allowed, proposalTask } = work;
    const complete = allowed || p.merged;
    const tests = [
      ['Candidate identity','対象タスクを参照できる',!!proposalTask],
      ['Project validation','変更後の工数を検証済み',checked],
      ['Required reviews','2 名のレビューが完了',p.reviews===2]
    ];
    return `${stats([['Candidate','r'+p.rev,'purple'],['Reviewer',p.reviews+' / 2',p.reviews===2?'green':'amber'],
      ['Checks',checkLabel(),checked?'green':'amber'],['Merge',p.merged?'Merged':allowed?'Ready':'Blocked',complete?'green':'red']])}
      <div class="ide-pair">
        <section class="ide-box"><h3>必須条件と現在の結果</h3>
        ${tests.map(([name,text,ok])=>`<div class="ide-check"><strong>${name}</strong><span>${text}</span>
          <b class="${ok?'ide-good':'ide-wait'}">${ok?'Current':'Pending'}</b></div>`).join('')}</section>
        <section class="ide-box ide-decision">
          <h3>${p.merged?'変更を反映しました':allowed?'反映できます':'未完了の条件'}</h3>
          ${tests.filter(row=>!row[2]).map(row=>`<p class="ide-wait">● &nbsp; ${row[1]}</p>`).join('')}
          ${p.merged ? link('graph','Graph に戻る','btn primary') :
            (!checked ? checkAction() : p.reviews<2 ? button('approve','レビューを承認（デモ）','','btn primary') : '') +
            (allowed ? button('merge','Merge を実行（デモ）','','btn primary') : '<button class="btn" disabled>Merge（無効）</button>')}
        </section>
      </div>
      <section class="ide-box"><h3>監査と Review のトレース</h3><p class="ide-blue">${number(p.num)} → Candidate r${p.rev} → ${p.reviews} reviews → ${p.merged?'Merged':allowed?'Ready':'Pending'}</p>
        <p class="muted">変更はこの端末のデモ用計画にのみ反映されます。</p></section>`;
  }

  function version() {
    const { p,tab } = work;
    const names = { reviews:'レビューキュー', diff:'Semantic Diff', gate:'Merge Gate' };
    return `<div class="ide-version">
      <header class="ide-title"><h2>${names[tab]}</h2>${link('graph','ProjectIDE に戻る')}</header>
      <div class="muted">${projectLink()} ・ ${p ? number(p.num)+' / Base r'+(p.rev-1)+' → Candidate r'+p.rev : '提案なし'}</div>
      <nav class="ide-switch ide-box" aria-label="レビュー工程">${Object.keys(names).filter(k => k==='reviews'||p)
        .map(k=>link(k,names[k],'ide-tab'+active(tab===k))).join('')}</nav>
      ${!p||tab==='reviews' ? reviews() : tab==='gate' ? gate() : diff()}
    </div>`;
  }

  C.pages.ide = parts => {
    work = context(parts);
    if (!work) return '<p>プロジェクトがありません。</p>';
    return `<div class="ide-root">${['reviews','diff','gate'].includes(work.tab) ? version() : bench()}</div>`;
  };

  function record(text) {
    const {plan,p} = work;
    plan.events.unshift({rev:'r'+p.rev,text});
    plan.events = plan.events.slice(0,20);
    C.state.activity.unshift({by:C.state.name,time:new Date().toTimeString().slice(0,5),
      label:work.project.name+' · '+text, path:'ide/gate/'+work.id});
    C.save();
    C.render();
    C.toast(text);
  }
  function change(name,value) {
    const positions = ['.ide-document','.ide-canvas','.ide-scroll','.ide-dock'].map(selector=>{
      const panel = document.querySelector(selector);
      return panel && { selector, top:panel.scrollTop, left:panel.scrollLeft };
    });
    ui[name]=value;
    C.render();
    for (const pos of positions) {
      if (pos) document.querySelector(pos.selector)?.scrollTo(pos.left,pos.top);
    }
  }
  C.action('ide-left',()=>{ ui.right=false; change('left',!ui.left); });
  C.action('ide-right',()=>{ ui.left=false; change('right',!ui.right); });
  C.action('ide-layer',el=>change('layer',el.dataset.value));
  C.action('ide-dock',el=>{ ui.left=false; change('dock',el.dataset.value); });
  C.action('ide-step',()=>change('step',ui.step+1));
  C.action('ide-restart',()=>change('step',0));
  C.action('ide-closed',()=>change('closed',!ui.closed));
  document.addEventListener('change',event=>{
    if (event.target.id==='ide-filter') change('filter',event.target.value);
  });
  document.addEventListener('keydown',event=>{
    if (C.parts[0]!=='ide' || event.key!=='Escape' || document.querySelector('dialog[open]')) return;
    if ((ui.left || ui.right) && document.querySelector(ui.left?'.ide-explorer .ide-close':'.ide-inspector .ide-close')?.offsetWidth) {
      ui.left=ui.right=false;
      C.render();
    }
  });
  C.action('ide-select',el=>{
    ui.left=false;
    ui.right=true;
    change('selected',el.dataset.value);
    const pane=document.querySelector('.ide-inspector');
    if (pane && getComputedStyle(pane).position==='absolute') pane.scrollIntoView({block:'nearest'});
  });
  C.action('ide-save',()=>{
    const input=document.getElementById('ide-effort');
    if (!input.reportValidity()) return;
    const { selected:{task}, effort, plan, p } = work;
    const to = input.valueAsNumber, from = effort(task);
    if (to===from) return C.toast('現在の工数と異なる値を入力してください。');
    if (!p || p.merged || p.task!==task.id || p.to!==to) {
      const num = p && !p.merged ? p.num : Math.max(21,...queue().map(item=>item.p.num))+1;
      plan.proposal = { num, task:task.id, from, to, rev:plan.revision+1, checks:false, reviews:0, merged:false };
      work.p=plan.proposal;
      ui.step=0;
      record('変更案を保存しました。');
    }
    ui.closed=false;
    C.go('ide/diff/'+encodeURIComponent(work.id));
  });
  C.action('ide-validate',()=>{
    const {p,proposalTask,effort}=work;
    if (!p||p.merged||!proposalTask||p.from!==effort(proposalTask)||p.to===p.from||
        !Number.isInteger(p.to)||p.to<1||p.to>60) return C.toast('対象や工数を確認してください。');
    p.checks=true;
    record('計画の検証が完了しました。');
  });
  C.action('ide-approve',()=>{
    const {p,checked}=work;
    if (!p||!checked||p.merged||p.reviews>=2) return;
    p.reviews++;
    record('レビューを承認しました。');
  });
  C.action('ide-merge',()=>{
    const {p,plan,project,allowed}=work;
    if (!allowed) return;
    plan.effort[p.task]=p.to;
    plan.revision=p.rev;
    project.revision=p.rev;
    p.merged=true;
    ui.closed=true;
    record('工数の変更を反映しました。');
  });
})();
