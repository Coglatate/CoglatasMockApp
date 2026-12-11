// Workspace Hub, account, inbox and the local presentation feedback journey.
(() => {
  'use strict';
  const { esc, icon, avatar, badge, title, action, linkList } = C;
  const $ = name => document.getElementById('ws-' + name);
  const link = (path, label, glyph, primary = false) =>
    `<a class="btn${primary ? ' primary' : ''}" href="#/${esc(path)}">${glyph ? icon(glyph) : ''}${esc(label)}</a>`;
  const btn = (name, label, glyph, primary = false, id = '') =>
    `<button type="button" class="btn${primary ? ' primary' : ''}" data-action="ws-${name}" data-id="${esc(id)}">${glyph ? icon(glyph) : ''}${esc(label)}</button>`;
  const panel = (name, body, extra = '') =>
    `<section class="panel ws-box"><div class="row ws-head"><h2>${esc(name)}</h2><span class="spacer"></span>${extra}</div>${body}</section>`;
  const tabs = (base, options, active) => `<nav class="panel ws-tabs">${options.map(([id, label]) =>
    `<a href="#/${base}${id ? '/' + id : ''}" ${id === active ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</nav>`;
  const apply = (message, path) => {
    C.save(); C.closeModal();
    if (path) C.go(path); else C.render();
    if (message) C.toast(message);
  };
  const browse = (t, i) => `<a class="ws-space row ${i === selected ? 'is-current' : ''}" href="#/workspaces/${i+1}">
      <span class="ws-initial">${esc(Array.from(t.name)[0])}</span><strong>${esc(t.name)}</strong>
      <span>${esc(t.role)}</span><span>${t.projects.length} 件</span>
      ${badge(t.role === 'Viewer' ? 'Read-only' : 'Active',t.role === 'Viewer' ? 'amber' : 'blue')}</a>`;

  let selected = 0;
  const current = () => C.state.workspaces[selected];
  const workspacePath = () => 'workspaces/' + (selected + 1);
  const colleagues = () => selected >= 3 ? [C.state.name] : [C.state.name,...C.people.slice(1)];
  function members() {
    return colleagues().map((name,i) => `<div class="ws-record row">${avatar(name,32)}<b>${esc(name)}</b>
      <span class="spacer"></span>${badge(i ? i < 3 ? 'Editor' : 'Member' : current().role,'blue')}
      ${i && i < 6 ? link('dm/' + ['','sato','suzuki','takahashi','ito','tanaka'][i], 'DM','message-circle') : ''}</div>`).join('');
  }
  function invites() {
    const items = current().invites;
    return items.map((label,i) => `<div class="ws-record row">${icon('mail')}<strong>${esc(label)}</strong><span class="spacer"></span>
      ${badge('保留中','amber')}${btn('revoke','取り消す','x',false,i)}</div>`).join('') || C.empty('保留中の招待はありません');
  }
  function projectGroups(projects) {
    const groups = [...new Set(projects.map(p => p.group))];
    return groups.map((name,i) => `<details class="ws-group" ${i < 3 ? 'open' : ''}>
      <summary>${esc(name)}</summary>${linkList(projects.filter(p => p.group === name)
        .map(p => ['projects/' + p.id, p.name, 'briefcase', p.status + ' · ' + p.progress + '%']))}</details>`).join('')
      || C.empty('このワークスペースにはまだプロジェクトがありません。');
  }
  C.pages.workspaces = parts => {
    const list = C.state.workspaces;
    selected = list[Number(parts[1]) - 1] ? Number(parts[1]) - 1 : 0;
    const w = current(), path = workspacePath(), view = parts[2] || '';
    const projects = w.projects.map(C.project).filter(Boolean);
    const count = (w.invites ??= selected === 0 ? ['デザイン担当','開発担当'] : []).length;
    const inviteAction = w.role === 'Viewer' ? badge('閲覧のみ','amber') : btn('invite','招待を作成','user-plus',true);
    const selection = `<div class="ws-record row"><span class="ws-initial">${esc(Array.from(w.name)[0])}</span>
      <span><strong>${esc(w.name)}</strong><small>${esc(w.role)} · ${projects.length} プロジェクト</small></span></div>
      <div class="ws-buttons">${w.role!=='Viewer'?'<button class="btn" data-action="new-project">プロジェクト作成</button>':''}${link(path+'/groups','プロジェクト一覧','folder',true)}${link(path+'/members','メンバー','users')}
      ${link('account','設定','settings')}</div>`;
    const activity = selected ? linkList(projects.map(p => ['projects/' + p.id,p.name,'briefcase',p.status])) || C.empty('最近の作業はありません') :
      linkList(C.state.notices.map(n => [n.path,n.title,n.icon,n.time + ' · ' + n.body]));
    const main = view === 'groups' ? panel('グループとプロジェクト',projectGroups(projects)) :
      view === 'members' ? panel('メンバー', members(), inviteAction) :
      view === 'invites' ? panel('招待の管理', invites(), inviteAction) :
      view === 'activity' ? panel('最近の作業と通知',activity) :
      panel('参加しているワークスペース', list.map(browse).join(''),badge(list.length+' 件','blue'));
    return `<div class="page ws-page">
      ${title('ワークスペース','参加しているワークスペースを選んで、グループやプロジェクトを確認できます。',
        link(path+'/invites','招待を確認','mail') + btn('new','ワークスペース作成','plus',true))}
      ${C.stats([
        ['参加ワークスペース',list.length,'building','blue',path],
        ['進行中のプロジェクト',projects.filter(p => p.status === '進行中').length,'briefcase','blue',path+'/groups'],
        ['グループ',new Set(projects.map(p => p.group)).size,'users','purple',path+'/groups'],
        ['保留中の招待',count,'clock','amber',path+'/invites']
      ])}
      ${tabs(path,[['','ワークスペース'],['groups','グループ'],['members','メンバー'],['activity','最近の作業'],['invites','招待 '+count]],view)}
      <div class="ws-grid">
        ${main}
        ${view ? panel('選択中のワークスペース',selection) : panel('グループとプロジェクト',projectGroups(projects),link(path+'/groups','すべて表示','arrow-right'))}
        ${view ? '' : panel('最近の作業と通知',activity,link(path+'/activity','すべて表示','arrow-right')) + panel('選択中のワークスペース',selection)}
      </div>
    </div>`;
  };
  function promptName(create) {
    C.modal(create ? 'ワークスペース作成' : '招待を作成', `<div class="ws-fields">
      <label>${create ? 'ワークスペース名' : '招待のラベル'}<input class="field" id="ws-new" placeholder="${create ? '例　企画チーム' : '例　企画担当'}" maxlength="48" autofocus></label>
      <small>${create ? '空のワークスペースをこのブラウザ内に作成します。' : 'デモ用の招待です。外部への連絡は行いません。'}</small>
      <div class="actions">${btn(create ? 'create' : 'add','作成','check',true)}</div></div>`);
  }
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.key !== 'Enter') return;
    if (event.target.id === 'ws-new' || event.target.id === 'ws-name') {
      event.preventDefault();
      event.target.closest('.ws-fields').querySelector('.btn.primary')?.click();
    }
  });
  action('ws-new', () => promptName(true));
  action('ws-invite', () => promptName(false));
  function value(input, duplicate = false) {
    const v = input.value.trim();
    input.setCustomValidity(!v ? '入力してください。' : duplicate ? '同じ名前が使われています。' : '');
    return input.reportValidity() ? v : '';
  }
  action('ws-create', () => {
    const list = C.state.workspaces;
    const name = value($('new'),list.some(w => w.name === $('new').value.trim()));
    if (!name) return;
    list.push({name, role:'Owner', projects:[], invites:[]});
    apply('ワークスペースを作成しました','workspaces/'+list.length);
  });
  action('ws-add', () => {
    const name = value($('new'));
    if (!name) return;
    current().invites.push(name);
    apply('デモ用の招待を作成しました',workspacePath()+'/invites');
  });
  action('ws-revoke', el => {
    current().invites.splice(Number(el.dataset.id), 1);
    apply('招待を取り消しました');
  });

  C.pages.login = () => `<div class="ws-signin">
    <div class="row"><img src="assets/mark.svg" alt="" width="32">Coglatas</div>
    <div class="ws-signin-grid">
      <section class="panel">
        <h1>ワークスペースにサインイン</h1>
        <p class="muted">デモ用のアカウントで、プロジェクトと会話に戻ります。</p>
        <div class="ws-record row">${avatar(C.state.name,45)}<strong>${esc(C.state.name)}</strong>${badge('デモ','blue')}</div>
        ${link('workspaces','デモアカウントでサインイン','arrow-right',true)}
        <small>認証情報の入力は不要です。変更はこのブラウザに保存されます。</small>
      </section>
      <section class="panel ws-pitch"><h2>Plan. Analyze. Review.</h2>
        <p>計画を共有し、影響を理解し、<br>根拠を確認して進める。</p>
        <div class="row">${icon('network',20)} Typed project model</div>
        <div class="row">${icon('play',20)} Scenario &amp; simulation</div>
        <div class="row">${icon('git-branch',20)} Governed review</div>
      </section>
    </div></div>`;
  C.pages.account = () => {
    const { name, theme, motion } = C.state;
    return `<div class="page ws-page">
      ${title('アカウント・設定','表示名、外観、デモのセッションを管理します。',btn('save','変更を保存','save',true))}
      <div class="ws-settings">
        ${panel('設定メニュー',linkList([
          ['workspaces','ワークスペース','building'],['notifications','通知','bell'],
          ['announcements','お知らせ','megaphone'],['aq/feedback','フィードバック','presentation']
        ]) + C.actionItem('help','デモガイド','circle-help'))}
        <div class="ws-stack">
          ${panel('プロフィール',`<div class="ws-record row">${avatar(name,54)}<div><h2>${esc(name)}</h2><small>株式会社サンプル</small></div></div>
            <div class="ws-fields"><label>表示名<input id="ws-name" class="field" value="${esc(name)}" maxlength="32"></label>
            ${btn('save','変更を保存','check',true)}</div>`)}
          ${panel('外観と操作',`<div class="ws-fields"><label>テーマ<select id="ws-theme" class="field">
            <option value="dark" ${theme === 'dark' ? 'selected' : ''}>ダーク · Approved Dark</option>
            <option value="light" ${theme === 'light' ? 'selected' : ''}>ライト</option></select></label>
            <label class="row"><input type="checkbox" id="ws-motion" ${motion ? 'checked' : ''}>画面遷移のアニメーション</label>
            <small>端末の「視差効果を減らす」設定も反映されます。</small></div>`)}
        </div>
        <div class="ws-stack">
          ${panel('アクティブセッション',`<div class="ws-record row">${icon('monitor',20)} このブラウザ ${badge('デモ中','green')}</div>
            <p>サインアウトするとログイン画面に戻ります。デモの変更は残ります。</p>
            <div class="ws-buttons">${link('login','サインアウト','log-out')}</div>`)}
          ${panel('デモのデータ',`<p>メッセージや回答はこのブラウザだけに保存されます。初期化すると、作成したデータと設定をすべて削除します。</p>
            ${C.actionItem('reset','初期状態に戻す','rotate-ccw')}`)}
        </div>
      </div></div>`;
  };
  action('ws-save', () => {
    const name = value($('name'));
    if (!name) return;
    Object.assign(C.state, {name, theme:$('theme').value, motion:$('motion').checked});
    apply('アカウント設定を保存しました');
  });

  C.pages.notifications = parts => {
    const notices = C.state.notices;
    const count = notices.filter(n => !n.read).length;
    const rows = notices.map((n,i) => parts[1] === 'unread' && n.read ? '' :
      `<div class="ws-record row">
        <button class="choice ws-main" data-action="ws-notice" data-id="${i}">${icon(n.icon,20)}
          <span><b>${esc(n.title)}</b><small>${esc(n.body)} · ${esc(n.time)}</small></span></button>
        ${btn('read', n.read ? '未読に戻す' : '既読にする','check',!n.read,i)}</div>`).join('');
    return `<div class="page ws-page">
      ${title('通知センター','未読の通知 '+count+' 件',link('announcements','お知らせ','megaphone') + btn('read-all','すべて既読にする','check',true))}
      ${tabs('notifications',[['','すべて'],['unread','未読のみ']],parts[1] || '')}
      <div class="ws-grid">${panel('通知',rows || C.empty('未読の通知はありません'))}
        ${panel('要対応',`<div class="attention">${C.attention()}</div>`)}</div></div>`;
  };
  action('ws-notice', el => {
    const n = C.state.notices[el.dataset.id]; n.read = true; apply('',n.path);
  });
  action('ws-read', el => {
    const n = C.state.notices[el.dataset.id]; n.read = !n.read; apply();
  });
  action('ws-read-all', () => { C.state.notices.forEach(n => n.read = true); apply('すべて既読にしました'); });

  C.pages.inbox = parts => {
    const count = C.unreadCount();
    const filter = parts[1] || '';
    const rooms = C.state.chat.rooms.filter(r => !filter || (filter === 'unread' ? r.unread : filter === 'dm' ? !r.team : r.team));
    rooms.sort((a,b) => Number(!!b.unread) - Number(!!a.unread) || (b.messages.at(-1)?.time || '').localeCompare(a.messages.at(-1)?.time || ''));
    const items = rooms.map(r => {
      const m = r.messages.at(-1);
      return `<button class="ws-record row ws-message" data-action="ws-room" data-id="${esc(r.id)}">
        ${avatar(m?.author || r.name,35)}
        <span class="ws-main"><b>${esc(r.team ? r.team+' › '+r.name : r.name)}</b>
          <small class="clip">${esc(m ? m.author+' · '+(m.text || '添付メッセージ') : 'メッセージがありません')}</small></span>
        <small>${esc(m?.time)}</small>${r.unread ? `<b class="alert-count">${r.unread}</b>` : ''}${icon('chevron-right')}</button>`;
    }).join('');
    return `<div class="page ws-page">
      ${title('メッセージ','チーム・DMの未読メッセージ '+count+' 件', btn('read-rooms','すべて既読にする','check') + btn('dm','新しいDM','plus',true))}
      ${tabs('inbox',[['','すべて'],['unread','未読'],['team','チーム'],['dm','DM']],filter)}
      ${panel('最近の会話',items || C.empty('未読の会話はありません'))}</div>`;
  };
  action('ws-dm',() => C.startDM());
  action('ws-room',el => {
    const room = C.state.chat.rooms.find(r => r.id === el.dataset.id);
    room.unread = 0; apply('',(room.team ? 'team/' : 'dm/') + room.id);
  });
  action('ws-read-rooms', () => { C.state.chat.rooms.forEach(r => r.unread = 0); apply('すべての会話を既読にしました'); });

  C.pages.announcements = () => `<div class="page ws-page">
    ${title('お知らせ','ワークスペースの最新情報',link('notifications','通知センター','bell'))}
    ${panel('発表会のフィードバック受付を開始しました',`<p>発表一覧から気になったテーマを開き、感想や質問を記入してください。</p>
      <div class="ws-buttons">${link('aq/feedback','発表一覧を開く','presentation',true)}</div>`,badge('10月18日','blue'))}
    ${panel('リリース計画のレビューについて',`<p>今週のリリースに向けて変更案を共有します。担当の方は計画の差分をご確認ください。</p>
      <div class="ws-buttons">${link('ide/reviews/4','レビュー依頼を開く','git-pull-request')}</div>`,badge('10月17日'))}</div>`;

  // All example presentations and responses are fictional. Totals are derived
  // from the same rows as the individual review list.
  const sessions = [
    ['自分の発表','校内の空き教室を見つけるマップ','プロトタイプ班'],
    ['担当の発表','文化祭の混雑を減らすには','データ分析班'],
    ['招待された発表','地域の記憶を残す音声アーカイブ','メディア班'],
    ['運営中の発表','昼休みの図書室をもっと身近に','図書委員会']
  ];
  const responses = id => [
    {score:5,comment:'実際に使う場面を具体的に想像できました。'},
    {score:4,comment:'次の実証実験で確かめたいことも知りたいです。'},
    {score:Number(id) % 2 ? 4 : 3,comment:'利用する人の意見を聞いてみたいです。'},
    ...C.state.feedback.filter(item => item.id === id)
  ];
  const average = list => (list.reduce((sum,item) => sum + item.score,0) / list.length).toFixed(1);
  const feedbackPath = id => 'aq/feedback/' + id;
  function breakdown(list) {
    return `<div class="ws-average"><b>${average(list)}</b> / 5 · 有効回答 ${list.length} 件</div>
      ${[5,4,3,2,1].map(score => {
        const n = list.filter(r => r.score === score).length;
        return `<div class="row ws-plot"><span>${score} 点</span>${C.meter(n/list.length*100, 'var(--blue)')}<span>${n} 件</span></div>`;
      }).join('')}`;
  }
  function feedbackIndex() {
    return `<div class="ws-grid">${sessions.map(([relation,name,team],i) => {
      const id = String(i+1), rows = responses(id);
      return panel(relation, `<a class="choice" href="#/${feedbackPath(id)}">${icon('presentation',24)}
        <span><strong>${esc(name)}</strong><small>${esc(team)} · ${rows.length}件の回答</small></span>
        <span class="spacer"></span>${icon('chevron-right')}</a>`,badge('平均 '+average(rows),'green'));
    }).join('')}</div>`;
  }
  C.pages.aq = parts => {
    const id = parts[2], session = sessions[Number(id) - 1];
    if (!session || id !== String(Number(id))) {
      const compare = parts[1] === 'manage';
      return `<div class="page ws-page">
        ${title('発表のフィードバック','校内探究発表会 · 架空の発表と回答を使ったデモ',
          compare ? link('aq/feedback','発表一覧へ','arrow-left') : link('aq/manage','イベント内の集計比較','chart-column'))}
        ${compare ? panel('発表ごとの平均点', sessions.map(([,name],i) => {
          const rows = responses(String(i+1));
          return `<a class="ws-record ws-comparison" href="#/${feedbackPath(i+1)}"><strong>${esc(name)}</strong>
            ${C.meter(Number(average(rows))*20,'var(--green)')}<span>${average(rows)} / 5</span><small>${rows.length} 件</small></a>`;
        }).join('')) : feedbackIndex()}
      </div>`;
    }
    const [relation,name,team] = session;
    const rows = responses(id), path = feedbackPath(id), answering = parts[3] === 'answer';
    const intro = title(name,relation+' · '+team,link('aq/feedback','発表一覧へ','arrow-left') +
      (answering ? link(path,'集計結果','chart-column') : link(path+'/answer','フィードバックを回答','pencil',true)));
    if (answering) return `<div class="page ws-page">${intro}
      ${panel('発表へのフィードバック',`<form id="ws-answer" class="ws-fields" data-id="${id}">
        <fieldset><legend>発表は分かりやすかったですか？（必須）</legend>
        <div class="ws-ratings">${[1,2,3,4,5].map(n => `<label><input type="radio" name="score" value="${n}" required>${n}</label>`).join('')}</div>
        <div class="row"><small>分かりにくい</small><span class="spacer"></span><small>分かりやすい</small></div></fieldset>
        <label>印象に残った点や質問（任意）<textarea name="comment" rows="5" class="field" maxlength="500" placeholder="発表者へのコメント"></textarea></label>
        <p>回答はこのブラウザの集計だけに反映されます。個人情報は入力しないでください。</p>
        <div class="actions">${link(path,'キャンセル')}<button class="btn primary" type="submit">${icon('check')}回答を保存</button></div>
      </form>`)}</div>`;
    return `<div class="page ws-page">${intro}<div class="ws-grid">
      ${panel('分かりやすさの集計',breakdown(rows),link('aq/manage','集計比較','chart-column'))}
      ${panel('回答一覧',rows.slice().reverse().map((item,i) => `<article class="ws-record">
         <div class="row">${badge(item.score+' 点','green')}<small>回答 ${rows.length-i}</small></div>
         <p>${esc(item.comment || 'コメントなし')}</p></article>`).join(''))}
      </div></div>`;
  };
  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id !== 'ws-answer') return;
    event.preventDefault();
    const data = new FormData(form), id = form.dataset.id;
    C.state.feedback.push({ id, score:Number(data.get('score')), comment:data.get('comment').trim() });
    apply('回答を集計に反映しました',feedbackPath(id));
  });
})();
