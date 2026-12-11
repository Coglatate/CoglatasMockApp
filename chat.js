// Local-only messaging. Unsent drafts belong to a conversation and a thread.
(() => {
  'use strict';
  const C = window.C;
  const { esc, avatar, icon } = C;
  const people = C.people.slice(0, 6);
  const [me, sato, suzuki, takahashi, ito, tanaka] = people;
  const post = (author, time, text, extra) => ({ author, time, text, ...extra });

  function seed() {
    const rooms = [];
    function create(id, name, team, author, text, unread = 0) {
      const room = { id, name, team, unread, messages: [post(author, '09:12', text)] };
      rooms.push(room);
      return room;
    }
    const corporate = 'コーポレートサイトPJ', product = 'プロダクト開発';
    create('general', '一般', corporate, sato, '今週の進捗をこちらのチャンネルで共有してください。');
    const design = create('design', 'デザイン', corporate, sato,
      'おはようございます！\nトップページのデザイン案を更新しました。\n先日のフィードバックを反映した最新版です。ご確認をお願いします。', 3);
    Object.assign(design.messages[0], { file: '1', likes: 5, pinned: true });
    design.messages.push(
      post(suzuki, '09:18', 'ありがとうございます！全体的にとても良いと思います。\n特にヒーローセクションのメッセージ性が魅力的です。\n@山田 太郎 技術的な実装観点で気になる点はありますか？', { likes: 3 }),
      post(me, '09:24', '確認しました。実装面で大きな問題はありません。\nいくつかのレスポンシブ対応の調整は、こちらで対応します。\n全体的にこの方向性で進めてよいと思います！',
        { likes: 4, pinned: true, replies: [post(sato, '09:26', 'ありがとうございます。モバイル版の余白を調整しておきます。'), post(suzuki, '09:28', 'ブレークポイントは前回の仕様で進めましょう。')] }),
      post(takahashi, '10:03', '以下のタスクを作成しました。来週の実装に向けて準備を進めます。',
        { task: 'CG-201', likes: 2, replies: [post(me, '10:04', 'レビューを担当します。')] })
    );
    create('dev', '開発', corporate, suzuki, 'トップページの実装スケジュールを更新しました。', 1).messages[0].task = 'CG-201';
    create('content', 'コンテンツ', corporate, ito, 'サイト掲載用の原稿をまとめました。');
    create('review', 'レビュー', corporate, me, '今週のレビュー対象を共有します。').messages[0].file = '1';
    create('product', '一般', product, takahashi, '次のリリースに向けて準備を進めます。');
    create('planning', '機能企画', product, sato, '新規機能について、ご意見をお願いします。');
    create('api', '開発', 'Coglatas Release', suzuki, 'API 認可レビューの確認をお願いします。').messages[0].task = 'CG-204';
    create('release', 'リリース', 'Coglatas Release', me, 'v1.0 のリリースに向けて各チームの進捗を共有してください。', 2)
      .messages[0].replies = [post(suzuki, '09:28', 'フロントエンドは対応完了です。'), post(takahashi, '09:42', 'API のテストが完了しました。')];
    create('operations', '運用', product, tanaka, '今週の運用担当を確認してください。');
    create('business', '一般', '経営企画', ito, '事業企画の定例会は水曜日の予定です。');
    create('strategy', '事業戦略', '経営企画', me, '次期計画の資料を共有します。');
    const dm = create('sato', sato, '', sato, 'おはようございます！\nトップページのデザイン案を更新しました。\nお時間のあるときに、ご確認をお願いできますか？', 2);
    Object.assign(dm.messages[0], { likes: 1, pinned: true });
    dm.messages.push(
      post(me, '09:15', 'ありがとうございます、確認します！\nヒーローセクションの方向性も良さそうですね。\nモバイル版のレイアウトもありますか？'),
      post(sato, '09:17', 'はい、モバイル版も用意しています。\nこのFigmaファイル内にまとめています！', { file: '1' }),
      post(me, '09:21', '確認しました。今日の15時までにレビューします。\n気になった点はファイルにコメントを残しますね。'),
      post(sato, '09:24', 'ありがとうございます！よろしくお願いします。')
    );
    create('suzuki', suzuki, '', suzuki, '企画書のレビューをお願いします。', 1).messages[0].file = '2';
    create('takahashi', takahashi, '', takahashi, '来週のミーティングは14時からでいかがでしょうか？');
    create('ito', ito, '', ito, 'こちらで進めておきます。');
    create('tanaka', tanaka, '', tanaka, '承知しました。');
    create('ui', 'UIレビュー', '', sato, '更新版を確認しました。', 3).members = people.slice(0, 4);
    create('marketing', 'マーケティング', '', suzuki, '次回の打ち合わせについて相談です。').members = people;
    create('launch', 'リリース準備', '', takahashi, 'チェックリストを共有します。').members = people.slice(0, 5);
    return { rooms };
  }

  const rooms = () => (C.state.chat ??= seed()).rooms;
  C.unreadCount = () => rooms().reduce((sum, room) => sum + room.unread, 0);
  const local = new WeakMap();
  let room, dm, route, thread, ui;
  const url = (r = room) => `${r.team ? 'team' : 'dm'}/${r.id}`;
  const peopleIn = r => r.members || (r.team ? people : [me, r.name]);
  const link = (path, body, cls = '') => `<a class="${cls}" href="#/${esc(path)}">${body}</a>`;
  const btn = (action, body, cls = '', value = '', label = '') =>
    `<button type="button" data-action="chat-${action}" data-value="${esc(String(value))}" class="${cls}"
     ${label ? `title="${label}" aria-label="${label}"` : ''}>${body}</button>`;
  const tool = (action, glyph, label, value) => btn(action, icon(glyph, 17), 'icon-btn', value, label);
  const on = (key, fn) => C.action('chat-' + key, el => fn(el.dataset.value, el));
  const count = n => n ? `<span class="chat-count">${n}</span>` : '';
  const empty = text => `<p class="chat-empty">${text}</p>`;
  const face = (r, size) => r.members ? `<span class="chat-symbol">${icon('users', size / 2)}</span>` :
    `<span class="chat-face">${avatar(r.name, size)}</span>`;
  const context = () => `${room.id}/${thread || ''}`;
  const draft = () => ui.drafts[context()] ??= { text: '' };
  const tabLink = (key, label) => link(url() + (key ? '/' + key : ''), label,
    'chat-tab' + (route === key || (!key && route === 'thread') ? ' is-active' : ''));
  const snippets = r => [r.team, r.name, ...r.messages.map(m => m.text)].join(' ').toLowerCase();
  const preview = m => m?.text || (m?.file ? 'ファイルを共有しました' : m?.task ? 'タスクを共有しました' : '会話を始めましょう');

  function directory() {
    const list = rooms().filter(r => dm ? !r.team : r.team);
    const filters = ['すべて', '未読 ' + (dm ? list.filter(r => r.unread).length : list.reduce((sum,r) => sum + r.unread, 0))];
    if (dm) filters.push('グループ');
    const visible = list.filter(r => (!ui.filter || (ui.filter === 1 ? r.unread : r.members))
      && snippets(r).includes(ui.query.toLowerCase()));
    const groups = dm ? ['個人', 'グループDM'] : [...new Set(visible.map(r => r.team))];
    const section = name => {
      const entries = visible.filter(r => dm ? !!r.members === (name === 'グループDM') : r.team === name);
      if (!entries.length) return '';
      if (dm) return `<section><div class="chat-overline">${name}${name === 'グループDM' ? tool('create-group','plus','グループDMを開始') : ''}</div>
        ${entries.map(r => {
          const last = r.messages.at(-1);
          return link(url(r), `${face(r, 34)}<span class="chat-grow">
            <span class="chat-flex"><strong>${esc(r.name)}${r.members ? `（${r.members.length}）` : ''}</strong><small>${last?.time || ''}</small></span>
            <span class="chat-flex"><span class="chat-truncate">${esc(preview(last))}</span>${count(r.unread)}</span>
            </span>`, 'chat-contact' + (room === r ? ' is-active' : ''));
        }).join('')}</section>`;
      const marker = name === 'コーポレートサイトPJ' ? 'Co' : name === 'プロダクト開発' ? 'Pr' : name === '経営企画' ? 'Biz' : Array.from(name)[0];
      return `<details ${ui.closed.has(name) && !ui.query ? '' : 'open'} data-chat-team="${esc(name)}">
        <summary><b>${esc(marker)}</b><strong>${esc(name)}</strong>${icon('chevron-down', 14)}</summary>
        ${entries.map(r => link(url(r), `${icon(r.star ? 'star' : 'hash', 16)}<span class="chat-truncate">${esc(r.name)}</span>${count(r.unread)}`,
          'chat-channel' + (room === r ? ' is-active' : ''))).join('')}
        ${btn('create', icon('plus') + 'チャンネルを追加', 'chat-channel chat-add', name)}
      </details>`;
    };
    return `<div class="chat-filters">${filters.map((text, i) =>
      btn('filter', text, ui.filter === i ? 'is-active' : '', i)).join('')}</div>
      ${dm ? '' : '<div class="chat-overline">よく使うチーム</div>'}
      ${groups.map(section).join('') || empty('該当する会話はありません')}`;
  }

  function navigator() {
    return `<aside class="chat-nav" aria-label="会話一覧">
      <div class="chat-flex"><h2>${dm ? 'DM' : 'チーム'}</h2><div class="chat-row">${tool('read-all','check','すべて既読にする')}${btn('back', icon('x'), 'icon-btn chat-mobile-back', '', '会話に戻る')}</div></div>
      <label class="chat-search">${icon('search')}<input type="search" id="chat-filter" value="${esc(ui.query)}"
        aria-label="会話を検索" placeholder="${dm ? '名前・メッセージ' : 'チーム・チャンネル'}を検索…"></label>
      ${btn('create',icon('plus',18) + (dm ? '新しいDM' : 'チームを作成 / 参加'), 'btn primary')}
      <div id="chat-directory">${directory()}</div></aside>`;
  }

  function attachment(kind, id, compact = false) {
    const file = kind === 'file';
    const item = C.state[file ? 'files' : 'tasks'].find(x => x.id === id);
    if (!item) return '';
    const ext = file ? item.name.split('.').at(-1).toUpperCase().slice(0, 3) : '';
    return link(file ? 'files/' + id : C.taskPath(item), `<span class="chat-type chat-${['FIG','PDF','PPT'].includes(ext) ? ext : file ? 'DOC' : 'task'}">
      ${file ? esc(ext) : icon('check')}</span>
      <span class="chat-grow"><strong>${esc(item.name || item.title)}</strong>
      <small>${file ? esc(item.size || '共有ファイル') : esc(`${id} · ${item.status}`)}</small></span>
      ${compact ? '' : `<span class="btn">${file ? 'プレビュー' : 'タスクを開く'}</span>`}`,
      compact ? 'chat-asset compact' : 'chat-asset');
  }
  const attached = data => (data?.file ? attachment('file', data.file) : '') +
    (data?.task ? attachment('task', data.task) : '');
  function shared(kind, compact = false) {
    const ids = new Set(room.messages.flatMap(m => [m, ...(m.replies || [])]).map(m => m[kind]).filter(Boolean));
    if (['sato', 'design'].includes(room.id)) {
      for (const id of kind === 'file' ? ['1','12','7'] : ['CG-201']) ids.add(id);
    }
    return [...ids].map(id => attachment(kind, id, compact)).join('') ||
      empty(kind === 'file' ? '共有ファイルはありません' : '共有タスクはありません');
  }

  function details() {
    const pins = room.messages.map((m, i) => m.pinned ? btn('jump',
      `${avatar(m.author, 27)}<span class="chat-grow"><strong>${esc(m.author)}</strong>
       <span class="chat-truncate">${esc(preview(m))}</span></span>`, 'chat-pin', i + 1) : '').join('');
    const members = peopleIn(room);
    const projectIds = {
      'コーポレートサイトPJ': ['1'], 'プロダクト開発': ['2'], '経営企画': ['3'], 'Coglatas Release': ['4']
    };
    const related = room.id === 'sato' ? ['1', '2'] :
      (Object.hasOwn(projectIds, room.team) ? projectIds[room.team] : []);
    return `<div class="chat-info">
      ${dm && !room.members ? `<div class="chat-profile">${face(room,60)}<h3>${esc(room.name)}</h3>
        <small>${room.id === 'sato' ? 'デザイナー / プロダクト開発' : 'ワークスペースメンバー'}</small><span>オンライン</span></div>` :
        `<div><div class="chat-flex"><span class="chat-symbol">${icon(dm ? 'users' : 'hash')}</span>
         <div class="chat-grow"><h3>${esc(room.name)}</h3><small>${esc(room.team || 'グループDM')}</small></div></div>
         <p>${dm ? 'グループ内でメッセージや資料を共有します。' : esc(room.name) + 'に関する議論・共有のチャンネルです。'}</p>
         ${btn('members', `メンバー（${members.length}）`, 'chat-subtitle')}
         <div class="chat-faces">${members.map(name => avatar(name, 28)).join('')}</div></div>`}
      ${related.length ?
        `<div><h4>${dm ? '共通のプロジェクト' : '関連プロジェクト'}</h4>
          ${C.state.projects.filter(p => related.includes(p.id)).map(p =>
            link('projects/' + p.id, icon('briefcase',15) + esc(p.name), 'chat-project')).join('')}</div>` : ''}
      ${pins ? `<div><h4>${icon('pin',15)} ピン留めメッセージ</h4>${pins}</div>` : ''}
      <div><h4>共有ファイル</h4>${shared('file',true)}</div>
      ${link(url() + '/files',icon('file') + '共有ファイルをすべて表示','btn')}
    </div>`;
  }

  function rightRail() {
    return `<aside class="chat-right">
      <div class="chat-calls">
        ${btn('call',icon('video') + (dm ? 'ビデオ通話' : '会議を開始'), 'btn primary', 'video')}
        ${btn('call',icon('phone') + '音声通話', 'btn', 'audio')}
      </div>
      <div class="chat-card"><div class="chat-rail-tabs">
        ${dm ? `<strong class="chat-grow">連絡先の詳細</strong>${tool('settings','ellipsis','会話の設定')}` :
          ['詳細','スレッド','ファイル','タスク'].map((t, i) =>
            btn('rail', t, 'chat-tab' + (i === ui.rail ? ' is-active' : ''), i)).join('')}
      </div><div class="chat-scroll">${dm || !ui.rail ? details() : ui.rail === 1 ?
        `<div class="chat-info">${threadList()}</div>` :
        `<div class="chat-info">${shared(ui.rail === 2 ? 'file' : 'task', true)}</div>`}
      </div></div></aside>`;
  }

  function header() {
    return `<div class="chat-title">
      ${btn('list',icon('list',22),'icon-btn chat-mobile-nav','','会話一覧')}
      ${dm ? face(room, 40) : `<span class="chat-symbol">${icon('hash',18)}</span>`}
      <div class="chat-grow"><h1 class="chat-truncate">${esc(room.team ? room.team + ' › ' + room.name : room.name)}</h1>
        <small class="chat-truncate">${dm && !room.members ? 'オンライン' + (room.id === 'sato' ? ' · デザイン / プロダクト開発' : '') :
          `メンバー ${peopleIn(room).length}人 · ${esc(room.name)}に関する議論・共有`}</small></div>
      ${!dm ? btn('star',icon('star',19),'icon-btn' + (room.star ? ' is-starred' : ''), '', 'お気に入り') : ''}
      ${btn('details',icon('info',18),'icon-btn chat-mobile-info','','詳細を表示')}
    </div>
    <div class="chat-tabs">
      ${tabLink('', 'メッセージ') + tabLink('files', dm ? '共有ファイル' : 'ファイル') +
        tabLink('tasks', dm ? '共有タスク' : 'タスク') + (dm ? '' : tabLink('wiki', 'Wiki'))}
      <span class="chat-grow"></span>
      ${dm ? '' : btn('members',people.slice(0,3).map(name => avatar(name, 24)).join('') + '+3','chat-people','','メンバー一覧')}
      ${tool('search','search','会話内を検索') + tool('settings','ellipsis','会話の設定')}
    </div>`;
  }

  function message(m, i, reply = false) {
    const mine = m.author === me || m.mine;
    const author = mine ? C.state.name : m.author;
    const n = m.replies?.length;
    return `<article class="chat-msg ${mine ? 'is-mine' : ''} ${reply ? 'chat-reply' : ''}" ${reply ? '' : `id="chat-post-${i}"`}>
      ${avatar(author, dm ? 32 : 36)}
      <div class="chat-msg-body"><div class="chat-author"><strong>${esc(author)}</strong> <time>${esc(m.time)}</time></div>
        <div class="chat-bubble"><div class="chat-text">${esc(m.text)}</div>${attached(m)}</div>
        ${reply ? '' : `<div class="chat-row">
          ${btn('like','いいね ' + ((m.likes || 0) + Number(!!m.liked) || ''), 'chat-like' + (m.liked ? ' is-active' : ''), i)}
          ${link(url() + '/thread/' + i, n ? `${n}件の返信 →` : '返信', 'chat-thread-link')}
          ${btn('pin',icon('pin',13), 'chat-pin-toggle' + (m.pinned ? ' is-active' : ''), i, m.pinned ? 'ピン留めを外す' : 'ピン留め')}
        </div>`}
      </div>
    </article>`;
  }

  function composer() {
    const d = draft();
    return `<div class="chat-compose">
      ${d.file || d.task ? `<div class="chat-row">${attached(d)}${tool('clear','x','添付を外す')}</div>` : ''}
      <textarea id="chat-input" rows="1" maxlength="5000" aria-label="メッセージ"
        placeholder="${thread ? 'スレッドに返信…' : (dm ? '' : '# ') + esc(room.name) + ' にメッセージを送信…'}">${esc(d.text)}</textarea>
      <div class="chat-row">
        ${tool('attach','paperclip','ファイルを添付','file') + tool('attach','square-check','タスクを添付','task')
          + tool('mention','at-sign','メンバーをメンション') + tool('emoji','smile','絵文字')}
        <span class="chat-grow"></span><small>Ctrl / ⌘ + Enter で送信</small>
        ${btn('send',icon('send',18),'btn primary','','送信')}
      </div>
    </div>`;
  }

  function threadList() {
    return room.messages.map((m, i) => link(url() + '/thread/' + (i + 1),
      `<strong>${esc(m.author)} · ${m.replies?.length || 0} 件の返信</strong>
       <span class="chat-truncate">${esc(preview(m))}</span>`, 'chat-thread-item')).join('') || empty('メッセージがありません');
  }
  function center() {
    if (route === 'files' || route === 'tasks') return `<div class="chat-scroll chat-shared">${shared(route.slice(0,-1))}</div>`;
    if (route === 'wiki') return `<div class="chat-scroll chat-wiki"><h3>${esc(room.name)}の Wiki</h3>
      <div class="chat-text">${esc(room.wiki || 'チームの資料や決定事項をここに記録できます。')}</div>
      ${btn('wiki',icon('pencil') + '編集', 'btn')}</div>`;
    if (thread) {
      const m = room.messages[thread - 1];
      return `<div class="chat-flex chat-thread-title"><strong>スレッド</strong>
        ${tool('expand','maximize-2','スレッドの表示を切り替え') + link(url(), icon('arrow-left') + ' 会話に戻る','btn')}</div>
        <div class="chat-tabs chat-thread-tabs">${ui.tabs.map(i => link(url() + '/thread/' + i,
          esc(Array.from(preview(room.messages[i - 1])).slice(0,14).join('')), 'chat-tab' + (thread === i ? ' is-active' : ''))).join('')}
          ${tool('close-tab','x','このタブを閉じる')}
        </div><div class="chat-scroll chat-log">${message(m,thread,true)}
          <div class="chat-date">${m.replies?.length || 0}件の返信</div>
          ${(m.replies || []).map((r,i) => message(r,i,true)).join('')}</div>${composer()}`;
    }
    return `<div class="chat-scroll chat-log"><div class="chat-date">今日</div>
      ${room.messages.map((m,i) => message(m,i + 1)).join('') || empty('最初のメッセージを送りましょう')}</div>${composer()}`;
  }

  C.pages.dm = C.pages.team = parts => {
    dm = parts[0] === 'dm';
    const list = rooms().filter(r => dm ? !r.team : r.team);
    room = list.find(r => r.id === parts[1]) || list.find(r => r.id === (dm ? 'sato' : 'design'));
    route = parts[2] || '';
    thread = route === 'thread' && room.messages[Number(parts[3]) - 1] ? Number(parts[3]) : 0;
    if (!local.has(C.state.chat)) local.set(C.state.chat, { drafts: {}, tabs: [], closed: new Set() });
    ui = local.get(C.state.chat);
    if (ui.room !== room) Object.assign(ui, { room, query: '', filter: 0, tabs: [], rail: 0, expanded: false });
    if (thread && !ui.tabs.includes(thread)) ui.tabs.push(thread);
    return `<div class="chat-shell">
      <div class="chat-layout ${dm ? 'is-dm' : ''} ${thread && ui.expanded ? 'is-expanded' : ''}">
        ${navigator()}<section class="chat-main">${header()}${center()}</section>${rightRail()}
      </div></div>`;
  };

  const get = id => document.getElementById('chat-' + id);
  const popup = (title, body) => C.modal(title, `<div class="chat-popup">${body}</div>`);
  const update = () => { C.save(); C.closeModal(); C.render(); };
  function editMessage(action, i) {
    const scroll = document.querySelector('.chat-log').scrollTop;
    const m = room.messages[i - 1];
    m[action] = !m[action];
    update();
    document.querySelector('.chat-log').scrollTop = scroll;
  }
  on('like', i => editMessage('liked', i));
  on('pin', i => editMessage('pinned', i));
  on('star', () => { room.star = !room.star; update(); C.toast(room.star ? 'お気に入りに追加しました' : 'お気に入りから外しました'); });
  on('rail', i => { ui.rail = Number(i); C.render(); });
  on('list', () => document.querySelector('.chat-layout').classList.add('show-list'));
  on('back', () => document.querySelector('.chat-layout').classList.remove('show-list'));
  on('details', () => popup('詳細', document.querySelector('.chat-calls').outerHTML + details()));
  on('filter', i => { ui.filter = Number(i); get('directory').innerHTML = directory(); });
  on('members', () => popup('メンバー', peopleIn(room).map(n =>
    `<div class="chat-row">${avatar(n)} ${esc(n)}</div>`).join('')));
  on('settings', () => popup('会話の設定',
    btn('read', icon('check') + (room.unread ? '既読にする' : '未読にする'), 'btn') +
    btn('mute', icon(room.mute ? 'volume-x' : 'volume-2') + (room.mute ? '通知を再開' : '通知をミュート'), 'btn') +
    btn('members', icon('users') + 'メンバー一覧', 'btn') +
    '<h4>スレッドを開く</h4>' + threadList()));
  on('read', () => { room.unread = room.unread ? 0 : 1; update(); });
  on('mute', () => { room.mute = !room.mute; update(); C.toast(room.mute ? '通知をミュートしました' : '通知を再開しました'); });
  on('read-all', () => {
    rooms().filter(r => dm ? !r.team : r.team).forEach(r => r.unread = 0);
    ui.filter = 0; update(); C.toast('すべて既読にしました');
  });
  on('search', () => popup('会話内を検索',
    `<input autofocus type="search" class="field" id="chat-search" placeholder="メッセージ・発言者を検索">
      ${room.messages.map((m,i) => btn('jump', `<strong>${esc(m.author)} · ${m.time}</strong>
        <span class="chat-truncate">${esc(preview(m))}</span>`, 'chat-thread-item', i + 1)).join('')}
      <p id="chat-no-results" ${room.messages.length ? 'hidden' : ''}>該当するメッセージはありません。</p>`));
  on('jump', i => {
    C.closeModal();
    const scroll = () => {
      const el = get('post-' + i);
      el?.scrollIntoView({ block: 'center' });
      if (C.state.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches) el?.animate([{ background: 'var(--raised)' }, { background: 'transparent' }], 1200);
    };
    if (route) {
      window.addEventListener('hashchange', () => requestAnimationFrame(scroll), { once: true });
      C.go(url());
    } else scroll();
  });
  on('expand', () => { ui.expanded = !ui.expanded; C.render(); });
  on('close-tab', () => {
    ui.tabs = ui.tabs.filter(i => i !== thread);
    C.go(url() + (ui.tabs.length ? '/thread/' + ui.tabs.at(-1) : ''));
  });
  on('wiki', () => popup('Wiki を編集', `<textarea id="chat-wiki" class="field" rows="8" maxlength="4000">${esc(room.wiki || '')}</textarea>` +
    btn('save-wiki','保存','btn primary')));
  on('save-wiki', () => { room.wiki = get('wiki').value.trim(); update(); });

  function choices(list, key, label) {
    return list.map(v => btn(key, label(v), 'btn', v.id || v)).join('');
  }
  C.startDM = () => popup('新しいDM', choices(rooms().filter(r => !r.team && !r.members), 'open',
    r => face(r, 26) + esc(r.name)) + btn('create-group',icon('plus') + '新しいグループDM','btn primary'));
  on('open', id => { C.closeModal(); C.go('dm/' + id); });
  on('create', type => !type && dm ? C.startDM() : createRoom(type, false));
  on('create-group', () => createRoom('', true));
  function createRoom(type, group) {
    const title = group ? 'グループDM' : type ? 'チャンネル' : 'チーム';
    const members = people.slice(1).map(n =>
      `<label class="chat-row"><input type="checkbox" name="chat-invite" value="${esc(n)}">${avatar(n,24)}${esc(n)}</label>`).join('');
    popup(`${title}を作成`, `<input class="field" id="chat-name" autofocus maxlength="40" placeholder="${title}名">
      ${group ? '<strong>メンバーを選択</strong>' + members : ''}
      <small id="chat-error" role="alert"></small>${btn(group ? 'save-group' : 'save-room', '作成', 'btn primary', type)}
      ${!type && !group ? '<h4>参加中のチーム</h4>' + rooms().filter(r => r.team && r.name === '一般')
        .map(r => link(url(r), icon('hash') + esc(r.team), 'btn')).join('') : ''}`);
  }
  on('save-room', type => saveRoom(type, false));
  on('save-group', () => saveRoom('', true));
  function saveRoom(type, group) {
    const name = get('name').value.trim();
    const fail = message => { get('error').textContent = message; };
    if (!name) return fail('名前を入力してください。');
    const item = { id: 'room-' + Date.now(), messages: [], unread: 0, team: type || name, name: type || group ? name : '一般' };
    if (group) {
      item.team = '';
      item.members = [me, ...Array.from(document.querySelectorAll('input[name="chat-invite"]:checked'), el => el.value)];
      if (item.members.length < 3) return fail('メンバーを2人以上選択してください。');
    }
    if (rooms().some(r => r.team === item.team && r.name === item.name)) return fail('この名前はすでに使われています。');
    rooms().push(item); C.save(); C.closeModal(); C.go(url(item));
  }
  on('call', type => popup(type === 'video' ? 'ビデオ通話' : '音声通話',
    `<div class="chat-profile">${avatar(dm ? room.name : me,70)}<h3>${esc(room.name)}</h3>
      <small>デモ通話中 · カメラ・マイクは使用しません</small></div>
      <div class="chat-call">
        ${btn('switch',icon('mic'),'btn','mic','マイク')}
        ${btn('switch',icon(type === 'video' ? 'video' : 'video-off'),type === 'video' ? 'btn' : 'btn is-off','video','カメラ')}
        ${btn('hangup',icon('phone-off') + '終了','btn')}
      </div>`));
  on('switch', (glyph,el) => {
    const off = el.classList.toggle('is-off');
    el.innerHTML = icon(glyph + (off ? '-off' : ''));
    el.setAttribute('aria-pressed', String(!off));
  });
  on('hangup', () => { C.closeModal(); C.toast('デモ通話を終了しました'); });

  function focusComposer() {
    C.closeModal(); C.render();
    get('input').focus();
    const log = document.querySelector('.chat-log');
    log.scrollTop = log.scrollHeight;
  }
  on('attach', kind => popup(kind === 'file' ? 'ファイルを添付' : 'タスクを添付',
    choices(C.state[kind + 's'], 'insert-' + kind, v => icon(kind === 'file' ? 'file' : 'square-check') + esc(v.title || v.name))));
  on('insert-file', id => { draft().file = id; focusComposer(); });
  on('insert-task', id => { draft().task = id; focusComposer(); });
  on('clear', () => { delete draft().file; delete draft().task; focusComposer(); });
  on('mention', () => popup('メンション', choices(peopleIn(room).slice(1), 'mention-name', name => avatar(name,26) + esc(name))));
  on('emoji', () => popup('絵文字', `<div class="chat-row">${choices(['👍','🎉','🙌','😊','🙏'], 'insert', v => v)}</div>`));
  const insert = text => {
    C.closeModal();
    const field = get('input');
    field.setRangeText(text, field.selectionStart, field.selectionEnd, 'end');
    draft().text = field.value;
    field.focus();
  };
  on('mention-name', name => insert('@' + name + ' '));
  on('insert', insert);
  function send() {
    const d = draft();
    d.text = get('input').value.trim();
    if (!d.text && !d.file && !d.task) { get('input').focus(); return; }
    const list = thread ? (room.messages[thread - 1].replies ??= []) : room.messages;
    list.push(post(C.state.name, new Date().toTimeString().slice(0,5), d.text, { ...d, mine: true }));
    room.unread = 0;
    delete ui.drafts[context()];
    C.save(); focusComposer();
  }
  on('send', send);
  document.addEventListener('keydown', event => {
    if (event.target.matches?.('.chat-tabs a') && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      event.preventDefault();
      const tabs = [...event.target.parentElement.querySelectorAll('a')];
      const move = event.key === 'ArrowRight' ? 1 : -1;
      const i = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
        (tabs.indexOf(event.target) + move + tabs.length) % tabs.length;
      tabs[i].focus();
    }
    if (event.target.id === 'chat-input' && event.key === 'Enter' && !event.isComposing && (event.ctrlKey || event.metaKey)) {
      event.preventDefault(); send();
    }
  });
  document.addEventListener('toggle', ({target}) => {
    const name = target.dataset?.chatTeam;
    if (name && target.isConnected) ui.closed[target.open ? 'delete' : 'add'](name);
  }, true);
  document.addEventListener('click', event => {
    if (event.target.closest('.chat-nav a')) document.querySelector('.chat-layout')?.classList.remove('show-list');
  });
  document.addEventListener('input', ({target}) => {
    if (target.id === 'chat-input') draft().text = target.value;
    if (target.id === 'chat-filter') {
      ui.query = target.value;
      get('directory').innerHTML = directory();
    }
    if (target.id === 'chat-search') {
      let found = false;
      for (const el of document.querySelectorAll('.chat-popup .chat-thread-item')) {
        el.hidden = !el.textContent.toLowerCase().includes(target.value.toLowerCase());
        if (!el.hidden) found = true;
      }
      get('no-results').hidden = found;
    }
  });
})();
