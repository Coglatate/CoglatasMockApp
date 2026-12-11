// File Hub v2 · FHV05–FHV10. Only sample metadata is stored in this demo.
(() => {
  'use strict'
  const { icon, esc, action } = C
  const projects = () => C.state.projects
  const project = id => projects().find(p => p.id === id)
  const tasks = () => C.state.tasks
  const file = id => C.state.files.find(f => f.id === id)
  const owners = C.people
  const tagColors = { 'デザイン': 'blue', '重要': 'red', 'レビュー待ち': 'amber', '社外共有': 'green' }
  const extensions = { DOCX:'DOC', XLSX:'XLS', PPTX:'PPT', JPEG:'JPG' }
  const colors = { FIG:'purple', PPT:'orange', PDF:'red', XLS:'green', SVG:'green', PNG:'green', ZIP:'amber', DOC:'primary' }
  const type = f => {
    if (!f.name.includes('.')) return 'FILE'
    const ext = f.name.split('.').pop().toUpperCase()
    return extensions[ext] || ext.slice(0,4)
  }
  const types = {
    'すべて':[], 'ドキュメント':['DOC','TXT'], '画像':['PNG','SVG','JPG','FIG'],
    'PDF':['PDF'], '表計算':['XLS'], 'プレゼン':['PPT']
  }
  const demoLink = id => ({ path:'tasks/'+id, relation:'参考資料', version:'最新版' })
  C.seedFiles = [
    ['トップページ_デザインカンプ_v3.fig',1,1,28.4,'2時間前','UI・デザイン',3,'最新版',['デザイン','重要'],'CG-201'],
    ['新規事業_提案資料.pptx',3,1,12.1,'5時間前','企画',2,'レビュー中',['レビュー待ち'],'BIZ-07'],
    ['ユーザーテスト結果レポート.pdf',2,2,3.4,'昨日','テスト',2,'承認済',[],'UX-028'],
    ['要件定義書_v1.2.docx',2,3,1.8,'昨日','仕様書',2,'最新版',['重要']],
    ['売上データ_2026年10月.xlsx',3,0,2.4,'2日前','企画'],
    ['新規事業_市場調査レポート.pdf',3,2,8.5,'2日前','企画',2,'レビュー中',['レビュー待ち']],
    ['ブランドガイドライン_v1.0.pdf',1,3,5.4,'3日前','UI・デザイン',1,'最新版',['社外共有']],
    ['採用サイト_ワイヤーフレーム.fig',6,1,15.2,'3日前','UI・デザイン',1,'最新版',['デザイン'],'HR-015'],
    ['競合分析_2026秋版.xlsx',3,0,1.1,'4日前','企画'],
    ['プロジェクト定例議事録.docx',5,0,0.9,'4日前','レビュー・承認',1,'下書き',[],'OP-014'],
    ['アプリUIコンポーネント設計.fig',2,1,9.4,'4日前','UI・デザイン',2,'最新版',['デザイン'],'UI-101'],
    ['サイト構成案.pptx',1,2,5.7,'5日前','設計',1,'最新版',[],'WEB-18'],
    ['architecture.png',4,1,3.6,'5日前','設計',3,'最新版',['重要'],'CG-204'],
    ['ロゴとブランド資料.zip',1,3,22.5,'6日前','納品物'],
    ['レスポンシブ確認.pdf',1,1,3.1,'6日前','テスト',2,'承認済'],
    ['リリース計画.docx',4,0,1.6,'6日前','仕様書',2],
    ['コンポーネント図.svg',1,2,0.6,'7日前','UI・デザイン',1,'承認済',['デザイン']],
    ['API仕様書.pdf',4,2,1.6,'7日前','API',2,'レビュー中',['レビュー待ち'],'CG-204']
  ].map(([name,p,owner,mb,time,folder,version=1,status='最新版',tags=[],task],i) => ({
    id:String(i+1), name, project:String(p), owner:owners[owner], size:mb+' MB', time, folder,
    version, status, tags, favorite:i===0 || i===4, shared:[0,2,3,5,6,12].includes(i), links:task?[demoLink(task)]:[]
  }))

  const artifacts = [
    ['compile-manifest.json','d4f7c2e','CO-2041','Compiler','1.2 MB','10/18 20:42'],
    ['simulation-report.zip','a1b9e3d','SIM-1187','Simulation','28.7 MB','10/18 19:31'],
    ['test-summary.pdf','d4f7c2e','TS-4420','Tests','3.1 MB','10/18 18:54'],
    ['profiler-snapshot.json','c8e1a9f','CO-2039','Compiler','0.9 MB','10/18 14:06'],
    ['review-comments.zip','f2a6d91','RV-3310','Review','4.7 MB','10/17 22:12'],
    ['evidence-package.zip','d4f7c2e','EV-7721','Evidence','16.4 MB','10/17 20:05'],
    ['simulation-metrics.json','a1b9e3d','SIM-1187','Simulation','2.0 MB','10/17 16:27'],
    ['build-log.txt','9c3d1aa','CO-2038','Compiler','0.8 MB','10/17 13:14']
  ].map(([name,revision,run,status,size,time],i) => ({name,revision,run,status,size,time,id:'a'+i}))
  const db = () => C.state.fileHub ??= { folders:[], queue:[
    {name:'release-plan.json',progress:82}, {name:'architecture.png',progress:100},
    {name:'attachment.zip',progress:0}, {name:'report-v3.pdf',progress:48}
  ]}
  const reset = route => ({route,filter:'すべて',scope:'all',tag:'',folder:'',query:'',page:1,
    selected:'',tab:0,grid:false,zoom:1,claim:0})
  let ui = reset('')
  const pageSize = 11
  const glyph = f => '<span class="fh-icon" style="--tone:var(--'+(colors[type(f)]||'primary')+')">'+esc(type(f))+'</span>'
  const badge = status => {
    const color = {'承認済':'green','レビュー中':'amber','下書き':'muted',Simulation:'green',Evidence:'purple',Review:'amber'}[status] || 'blue'
    return '<span class="fh-status" style="--tone:var(--'+color+')">'+esc(status)+'</span>'
  }
  const link = (path, label, cls='fh-link') => '<a class="'+cls+'" href="#/'+esc(path)+'">'+label+'</a>'
  const button = (name,label,value='',cls='btn',extra='') =>
    '<button class="'+cls+'" type="button" data-action="fh-'+name+'" data-value="'+esc(String(value))+'" '+extra+'>'+label+'</button>'
  const iconBtn = (name,ico,title,val='',active=false) =>
    button(name,icon(ico),val,'icon-btn'+(active?' fh-active':''),'aria-label="'+title+'" title="'+title+'"')
  const title = (name, subtitle, controls='') =>
    '<div class="fh-head"><div><h1>'+name+'</h1><div class="muted">'+subtitle+'</div></div><div class="fh-controls">'+controls+'</div></div>'
  const facts = rows => '<dl class="fh-facts">'+rows.map(([key,val])=>'<dt>'+key+'</dt><dd>'+val+'</dd>').join('')+'</dl>'
  const tabs = labels => '<div class="fh-tabs">'+labels.map((t,i)=>button('tab',t,i,ui.tab===i?'fh-on':'')).join('')+'</div>'
  const pathName = path => {
    const [kind,id] = path.split('/')
    const task = tasks().find(t=>t.id===id)
    if(kind==='tasks' && task) return id+'　'+task.title
    if(kind==='projects') return project(id)?.name || id
    return path
  }
  const storage = () => `<div class="panel fh-storage">
      <span class="fh-storage-icon">${icon('hard-drive',22)}</span>
      <div><b class="muted">ストレージ使用量</b><div><strong>18.4 GB</strong> <span class="muted"> / 100 GB</span></div><div class="row"><progress max="100" value="18"></progress><small>18%</small></div></div>
      <div class="fh-breakdown">${[['ドキュメント','8.2','primary'],['画像','4.1','green'],['動画','3.8','purple'],['その他','2.3','muted']].map(([k,v,c])=>'<div><small><i style="background:var(--'+c+')"></i>'+k+'</small><b>'+v+' GB</b></div>').join('')}</div>
    </div>`
  const filters = cats => '<div class="panel fh-filter"><div class="row"><b>'+(ui.art?'カテゴリ':'クイックフィルター')+'</b><span class="spacer"></span><small class="muted">'+(ui.art?'Artifact Repository':'Quick filters')+'</small></div><div class="fh-controls">'+
    cats.map(t=>button('type',esc(t),t,'btn'+(ui.filter===t?' primary':''))).join('')+'</div></div>'
  const folders = id => [...new Set([...db().folders.filter(x=>x.project===id).map(x=>x.name),
    ...C.state.files.filter(f=>f.project===id).map(f=>f.folder).filter(n=>n!=='ルート')])]
  const scopeNames = [['all','files','すべてのファイル'],['recent','history','最近使用したファイル'],['shared','users','共有されたファイル'],['star','star','お気に入り']]
  const nav = () => {
    const id = ui.project
    return `<aside class="panel fh-nav">
      <div class="row"><b>${id?'プロジェクトフォルダ':'フォルダ'}</b><span class="spacer"></span>${iconBtn('folder','plus','新規フォルダ')}</div>
      ${id ? link('files',icon('arrow-left')+'すべてのファイル','fh-entry')+
        ['',...folders(id)].map(f=>button('directory',icon('folder')+esc(f||'ルート'),f,'fh-entry'+(ui.folder===f?' fh-active':''))).join('')
        : scopeNames.map(([val,ico,name])=>button('scope',icon(ico)+name,val,'fh-entry'+(ui.scope===val&&!ui.tag?' fh-active':''))).join('')}
      ${link('files/artifacts',icon('box')+'アーティファクト','fh-entry')}
      ${id?'':'<h3>プロジェクトフォルダ</h3>'+projects().map((p,i)=>link('files/project/'+p.id,
        '<span style="color:var(--'+['amber','red','primary','purple','green'][i%5]+')">'+icon('folder',17)+'</span><span class="fh-cut">'+esc(p.short||p.name)+'</span>','fh-entry')).join('')}
      <h3>タグ</h3>${Object.entries(tagColors).map(([key,color])=>button('tag','<i style="background:var(--'+color+')"></i>'+key,key,'fh-entry'+(ui.tag===key?' fh-active':''))).join('')}
    </aside>`
  }
  const matches = () => {
    const q = ui.query.trim().toLowerCase()
    return (ui.art?artifacts:C.state.files).filter((f,i)=>{
      if(ui.art) return (ui.filter==='すべて'||ui.filter===f.status) &&
        [f.name,f.run,f.revision].join(' ').toLowerCase().includes(q)
      const exts = types[ui.filter] || []
      return (!ui.project || f.project===ui.project) && (!ui.folder || ui.folder===f.folder) &&
        (ui.scope==='all' || ui.scope==='recent' && i<6 || ui.scope==='shared' && f.shared || ui.scope==='star' && f.favorite) &&
        (!ui.tag || f.tags.includes(ui.tag)) && (!exts.length || exts.includes(type(f))) &&
        [f.name,f.owner,project(f.project)?.name,...f.tags,...f.links.map(x=>pathName(x.path))].join(' ').toLowerCase().includes(q)
    })
  }
  const active = () => ui.art ? artifacts.find(f=>f.id===ui.selected) : file(ui.selected)
  const listing = () => {
    const all = matches()
    const count = Math.ceil(all.length/pageSize)
    ui.page = Math.max(1,Math.min(ui.page,count))
    const shown = all.slice((ui.page-1)*pageSize,ui.page*pageSize)
    if(!shown.some(f=>f.id===ui.selected)) {ui.selected = shown[0]?.id||''; ui.tab=0}
    if(!all.length) return '<div class="fh-empty">'+icon('folder-open',30)+'<b>ファイルがありません</b>'+
        (ui.project&&ui.folder?button('upload','ここにアップロード'):'')+button('reset','絞り込みを解除')+'</div>'
    const rows = shown.map(f=>{
      const selected = ui.selected===f.id
      const middle = ui.art ? [f.revision,f.run] : [type(f),ui.project?f.links[0]?.path.split('/')[1]||'—':project(f.project)?.short||'—']
      return button('select',`<span class="fh-picked">${icon(selected?'square-check':'square',14)}</span>
        ${glyph(f)}<span class="fh-name"><b class="fh-cut">${esc(f.name)}</b><small class="muted">${esc(f.size)}</small></span>
        <span class="fh-type">${esc(middle[0])}</span><span class="fh-context fh-cut">${esc(middle[1])}</span>
        <span class="fh-date">${esc(f.time)}</span>${badge(f.status)}`,f.id,
        'fh-record'+(selected?' fh-active':''),'aria-pressed="'+selected+'" title="'+esc(f.name)+'"')
    }).join('')
    return `<div class="${ui.grid?'fh-grid':'fh-table'}">
      <div class="fh-labels"><span></span><span>名前</span><span class="fh-type">${ui.art?'Revision':'種類'}</span><span class="fh-context">${ui.art?'Run ID':ui.project?'関連先':'プロジェクト'}</span><span class="fh-date">更新日時</span><span>${ui.art?'種類':'状態'}</span></div>
      ${rows}</div><div class="fh-footer"><span class="muted">全 ${all.length} 件</span><span class="spacer"></span>
      ${count>1?Array.from({length:count},(_,i)=>button('page',i+1,i+1,'icon-btn'+(i+1===ui.page?' fh-active':''))).join(''):''}</div>`
  }
  function sheet(f) {
    const ref = project(f.project)
    if (type(f)==='FIG') return `<div class="fh-sheet fh-design">
      <b>${icon('send',14)} Coglatas</b><div><strong>チームの知をつなぎ<br>プロジェクトを前へ</strong>
      <span>今すぐ開始</span></div><span class="fh-deco"><i></i><i></i><i></i></span></div>`
    if (f.name==='architecture.png') return '<div class="fh-sheet"><b>Project engineering workflow</b><div class="fh-steps"><span>Typed Source</span> → <span>Compile / Validate</span> → <span>Review / Apply</span></div></div>'
    const dot = f.name.lastIndexOf('.')
    const title = dot > 0 ? f.name.slice(0, dot) : f.name
    return `<div class="fh-sheet"><small>${esc(ref?.name || '')}</small><strong>${esc(title)}</strong>
      <div class="fh-lines">${[64,84,51,72].map(n=>'<i style="width:'+n+'%"></i>').join('')}</div></div>`
  }
  const info = f => facts([['ファイル名',esc(f.name)],['種類',type(f)==='FIG'?'Figma デザイン':esc(type(f))],['サイズ',esc(f.size)],
    ['保存先',link('files/project/'+f.project,esc(f.folder))],['作成者',esc(f.owner)],['更新日時',esc(f.time)],['バージョン','v'+f.version+' ・ '+esc(f.status)]])+
    (f.tags.length?'<h3>タグ</h3><div class="fh-controls">'+f.tags.map(t=>'<span class="fh-status" style="--tone:var(--'+tagColors[t]+')">'+esc(t)+'</span>').join('')+'</div>':'')
  const related = f => '<h3>関連付け</h3>'+f.links.map(l=>link(l.path,
    '<b>'+esc(pathName(l.path))+'</b><small class="muted">'+esc(l.relation)+' ・ '+esc(l.version)+'</small>','fh-related')).join('')+
    button('link',icon('link')+'関連付けを作成','','btn','data-id="'+f.id+'"')
  const history = f => '<h3>バージョン履歴</h3>'+facts(Array.from({length:f.version},(_,i)=>[
    'v'+(f.version-i),esc(f.owner)+(i?' ・ '+(7+i)+'日前':' ・ '+esc(f.time))]))
  const detail = f => {
    if(!f) return '<div class="muted fh-empty">ファイルを選択してください</div>'
    if(ui.art) return artifactDetail(f)
    return `<div class="row">${glyph(f)}<b class="fh-wrap">${esc(f.name)}</b><span class="spacer"></span>
      ${iconBtn('star','star',f.favorite?'お気に入りから外す':'お気に入りに追加',f.id,f.favorite)}</div>
      <small class="muted">${esc(type(f))} ・ ${esc(f.size)} ・ ${esc(f.time)}に更新</small>
      ${link('files/'+f.id,sheet(f),'fh-preview')}
      <div class="fh-controls">${link('files/'+f.id,'ファイルを開く','btn primary')}
        ${button('link','関連付け','','btn','data-id="'+f.id+'"')}${button('share','共有',f.id)}</div>
      ${tabs(['詳細','関連付け','履歴'])}
      ${[()=>'<h3>ファイル情報</h3>'+info(f),()=>related(f),()=>history(f)][ui.tab]()}`
  }
  function hub() {
    const p = project(ui.project)
    const subtitle = p ? link('projects/'+p.id,esc(p.name))+' / '+link('files','ファイル') : 'プロジェクトに関連するファイルを一元管理し、検索・共有・共同作業できます。'
    const heading = ui.art?'生成物一覧':p?ui.folder||'ルート':ui.tag||scopeNames.find(x=>x[0]===ui.scope)[2]
    const list = listing()
    const summary = p ? `<div class="fh-project panel"><span class="fh-storage-icon">${icon('folder',22)}</span>
        <div>${link('projects/'+p.id,'<b>'+esc(p.name)+'</b>')}<div class="muted">${C.state.files.filter(f=>f.project===p.id).length} 件のファイル</div></div>
        <span class="spacer"></span><strong>${Number(p.progress)||0}%</strong></div>` : storage()
    return `<div class="fh-main">
      ${ui.art ? title('アーティファクト',link('files','ファイル')+' / ProjectIDE / Artifact Repository',
        link('ide/graph','ProjectIDE','btn')+link('files/report','レポートを開く','btn primary')) :
        title(p?'プロジェクトファイル':'ファイル',subtitle,button('upload',icon('upload')+'アップロード','','btn primary')+
        button('folder',icon('plus')+'新規フォルダ')+link('files/artifacts',icon('box')+'アーティファクト','btn'))}
      ${ui.art?filters(['すべて',...new Set(artifacts.map(x=>x.status))]):
        '<div class="fh-summary">'+summary+filters(Object.keys(types))+'</div>'}
      <div class="fh-content${ui.art?' fh-art':''}">
        ${ui.art?'':nav()}
        <section class="panel fh-center">
          <div class="fh-tools"><b class="fh-cut">${esc(heading)}</b><span class="spacer"></span>
           <label>${icon('search',14)}<input id="fh-query" type="search" placeholder="${ui.art?'Run・Revision を検索':'ファイルを検索…'}" aria-label="ファイル検索" value="${esc(ui.query)}"></label>
           ${iconBtn('mode','list','リスト表示','list',!ui.grid)}${iconBtn('mode','layout-grid','グリッド表示','grid',ui.grid)}</div>
          <div id="fh-results">${list}</div>
        </section>
        <aside class="panel fh-detail" id="fh-details">${detail(active())}</aside>
      </div></div>`
  }

  const artifactDetail = f => `<div class="row">${glyph(f)}<b class="fh-wrap">${esc(f.name)}</b></div>
    <small class="muted">${f.status} ・ ${f.size}</small>
    <h3>基本情報</h3>${facts([['種類',f.status],['更新日時',f.time],['Run ID',f.run],['Revision',f.revision],
      ['Project',link('projects/4','Coglatas Release')]])}
    <h3>Provenance / 生成経路</h3>${facts([['Branch','main'],['Source Revision',f.revision],['Run ID',f.run]])}
    <h3>同じ Revision の生成物</h3>${artifacts.filter(x=>x.revision===f.revision&&x!==f).map(x=>
      button('select',glyph(x)+x.name,x.id,'fh-entry')).join('') || '<p class="muted">他の生成物はありません</p>'}
    ${link('files/report','リリース判定レポート','btn primary')}`
  const claims = [
    ['C-07 / Capacity','Demand 3 / Capacity 2','Conflict','Backend Team の割り当てが 1 人分超過しています。','red'],
    ['C-09 / Evidence','Required observation missing','Unknown','REQ-004 の検証結果が未登録です。','amber'],
    ['C-12 / Schedule','Fixed plan / valid dependencies','Model only','計画上の依存関係は有効です。','blue'],
    ['C-15 / Access','External grant requires approval','Restricted','外部メンバーへの権限付与には承認が必要です。','purple']
  ]
  function report() {
    const claim = claims[ui.claim]
    const findings = claims.map(([key,basis,result,,color],i)=>button('claim',
      '<b>'+key+'</b><span>'+basis+'</span><span class="fh-status" style="--tone:var(--'+color+')">'+result+'</span>',
      i,'fh-claim'+(ui.claim===i?' fh-active':''))).join('')
    return `<div class="fh-main">${title('レポートリーダー',link('files/artifacts','アーティファクト')+' / AR-017 ・ Version 3 ・ RUN-018',
      link('projects/4','元のプロジェクトへ','btn')+link('ide/graph/4','ProjectIDE で開く','btn primary'))}
      <div class="panel">${tabs(['レポート','Evidence','Manifest','Versions'])}</div>
      <div class="fh-reader">
        <article class="panel fh-document"><h2>Release readiness report</h2><p class="muted">Version 3 ・ Source Draft r42 ・ RUN-018</p>
          ${ui.tab===0?`<p class="fh-warning">${icon('circle-alert')} PARTIAL COVERAGE — 未評価の根拠があります</p>
            <h2>概要 / Summary</h2><p>リソース配分に競合があり、REQ-004 には未評価の証拠が残っています。計画モデルのシミュレーション結果を表示しています。</p>`:''}
          ${ui.tab<2?'<h2>検出された問題 / Findings</h2>'+findings:
            ui.tab===2?facts([['Producer','Simulation engine'],['Run ID','RUN-018'],['Source','Draft r42'],['Manifest','MAN-018'],['Requirement','REQ-004']]):
            facts([['Version 3','10/18 19:31 ・ Draft r42 ・ RUN-018'],['Version 2','10/17 18:22 ・ Draft r41 ・ RUN-017'],['Version 1','10/16 12:09 ・ Draft r40 ・ RUN-016']])}
          <h3>参照 Evidence</h3>${link('files/18','API仕様書.pdf')}　${link('tasks/CG-204','CG-204 ・ API 認可レビュー')}
        </article>
        <aside class="panel fh-detail"><h2>Evidence Inspector</h2><b style="color:var(--${claim[4]})">${claim[0]} ・ ${claim[2]}</b>
          <p>${claim[3]}</p><h3>根拠の属性</h3>
          ${facts([['Producer','Simulation engine'],['Input','Draft r42'],['Run','RUN-018'],['Evidence kind','Simulated'],['Completeness','Partial'],['Freshness','Current input']])}
          ${link('ide/reviews/4','レビューを開く','btn primary')}</aside>
      </div></div>`
  }
  const queue = () => '<h2>転送キュー</h2><p class="muted">アップロードとスキャンの進行状況</p>'+db().queue.map(({name,progress},i)=>`
    <div class="fh-transfer"><div class="row">${glyph({name})}<b class="fh-wrap">${esc(name)}</b></div>
    <div class="row"><small>${progress===100?'完了':progress===0?'失敗・再試行が必要':progress>50?'アップロード中':'処理中'}</small><span class="spacer"></span>${progress}%</div>
    <progress max="100" value="${progress}"></progress>
    ${progress===0?button('retry','再試行',i,'fh-link'):''}</div>`).join('')
  function preview(f) {
    return `<div class="fh-main">
      ${title('ファイルプレビュー',link('files','ファイル')+' / '+link('files/project/'+f.project,esc(project(f.project)?.name||''))+' / v'+f.version,
        button('share',icon('share-2')+'共有',f.id)+button('link',icon('link')+'関連付け','','btn primary','data-id="'+f.id+'"'))}
      <div class="panel">${tabs(['プレビュー','メタデータ','バージョン','関連付け'])}</div>
      <div class="fh-reader">
        <article class="panel fh-document"><div class="row">${glyph(f)}<b class="fh-wrap">${esc(f.name)} ・ Version ${f.version}</b></div>
          ${ui.tab===0?`<div class="fh-controls">${button('zoom','表示に合わせる','fit')}${iconBtn('zoom','minus','縮小','-')}
            <b>${Math.round(ui.zoom*100)}%</b>${iconBtn('zoom','plus','拡大','+')}</div>
          <div class="fh-canvas"><div style="width:${ui.zoom*100}%">${sheet(f)}</div></div>
          <p class="muted">サンプルプレビュー ・ ${esc(f.size)} ・ ${esc(f.owner)}</p>${related(f)}`:
          ui.tab===1?info(f):ui.tab===2?history(f):related(f)}
        </article>
        <aside class="panel fh-detail" id="fh-queue">${queue()}</aside>
      </div></div>`
  }
  C.pages.files = parts => {
    const [,section,id] = parts
    const route = parts.join('/')
    if (ui.route !== route) ui = reset(route)
    ui.art = section==='artifacts'
    ui.project = section==='project'?project(id)?.id:''
    if(section==='report') return report()
    if(file(section)) {
      if(!queueTimer) queueTimer=setTimeout(processQueue,1100)
      return preview(file(section))
    }
    return hub()
  }

  function refreshResults() {
    const results = document.querySelector('#fh-results')
    if(!results) return
    results.innerHTML = listing()
    document.querySelector('#fh-details').innerHTML = detail(active())
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='fh-query'){ui.query=e.target.value; ui.page=1; refreshResults()}
  })
  function update(patch) {
    Object.assign(ui,patch)
    C.render()
  }
  action('fh-type',el=>update({filter:el.dataset.value,page:1,tab:0}))
  action('fh-scope',el=>update({scope:el.dataset.value,tag:'',page:1,tab:0}))
  action('fh-directory',el=>update({folder:el.dataset.value,tag:'',page:1,tab:0}))
  action('fh-tag',el=>update({tag:el.dataset.value===ui.tag?'':el.dataset.value,scope:'all',page:1}))
  action('fh-mode',el=>update({grid:el.dataset.value==='grid'}))
  action('fh-tab',el=>update({tab:Number(el.dataset.value)}))
  action('fh-claim',el=>update({claim:Number(el.dataset.value)}))
  action('fh-page',el=>{ui.page=Number(el.dataset.value);refreshResults()})
  action('fh-reset',()=>update(reset(ui.route)))
  action('fh-select',el=>{
    const id = el.dataset.value
    if(ui.selected===id && !ui.art) return C.go('files/'+id)
    if(ui.art && !matches().some(f=>f.id===id)) {
      update({selected:id,filter:'すべて',query:'',page:1})
    } else {
      ui.selected=id
      ui.tab=0
      refreshResults()
    }
    const panel = document.getElementById('fh-details')
    if(panel.getBoundingClientRect().top>window.innerHeight*0.75) panel.scrollIntoView({block:'start'})
  })
  action('fh-star',el=>{
    const f = file(el.dataset.value)
    f.favorite = !f.favorite
    C.save()
    refreshResults()
    C.toast(f.favorite?'お気に入りに追加しました':'お気に入りから外しました')
  })
  action('fh-zoom',el=>{
    const z = el.dataset.value
    update({zoom:z==='fit'?1:Math.max(0.5,Math.min(2,ui.zoom+(z==='+'?0.25:-0.25)))})
  })
  let queueTimer
  function processQueue() {
    clearTimeout(queueTimer)
    queueTimer = null
    const state = db()
    if(!state.queue.some(x=>x.progress>0 && x.progress<100)) return
    state.queue.forEach(x=>{if(x.progress>0) x.progress=Math.min(100,x.progress+16)})
    C.save()
    const panel = document.getElementById('fh-queue')
    if(panel) panel.innerHTML=queue()
    queueTimer = setTimeout(processQueue,650)
  }
  action('fh-retry',el=>{
    db().queue[Number(el.dataset.value)].progress=1
    processQueue()
  })
  const cancel = button('cancel','キャンセル')
  action('fh-cancel',()=>C.closeModal())
  const option = (val,label,selected) => '<option value="'+esc(val)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>'
  const form = (id,body,submit) => `<form id="fh-${id}" class="fh-form">${body}
    <div class="fh-controls">${cancel}<button type="submit" class="btn primary">${submit}</button></div></form>`
  action('fh-share',el=>{
    const f = file(el.dataset.value)
    const path = 'files/'+f.id
    const origin = location.protocol==='file:' ? '' : location.href.split('#')[0]
    C.modal('ファイルの共有',`<div class="fh-form"><b>${esc(f.name)}</b><div class="muted">このデモ内で使える参照です。アクセス権や公開範囲は変更されません。</div>
      <label>ファイルへのリンク<input id="fh-address" class="field" readonly value="${esc(origin+'#/'+path)}"></label>
      <div class="fh-controls">${button('cancel','閉じる')}${button('copy','リンクをコピー','','btn primary')}</div></div>`)
  })
  action('fh-copy',async()=>{
    const input = document.getElementById('fh-address')
    input.select()
    try {
      await navigator.clipboard.writeText(input.value)
      C.closeModal()
      C.toast('リンクをコピーしました')
    } catch { C.toast('選択中のリンクをコピーしてください') }
  })
  action('fh-link',el=>{
    const f = file(el.dataset.id)
    if(!f) return C.toast('ファイルが見つかりません')
    const targets = tasks().filter(t=>t.project===f.project).map(t=>option('tasks/'+t.id,t.id+' ・ '+t.title,t.id===el.dataset.task))
    targets.push(option('projects/'+f.project,project(f.project)?.name||f.project,false))
    C.modal('ファイルを関連付け',form('link',
      `<div class="row">${glyph(f)}<b class="fh-wrap">${esc(f.name)}</b></div>
      <label>関連先を指定<select name="path" class="field">${targets.join('')}</select></label>
      <label>関係の意味<select name="relation" class="field"><option>参考資料</option><option>成果物</option><option>検証の証拠</option></select></label>
      <label>バージョンの扱い<select name="version" class="field"><option value="最新版">最新版を追跡</option><option>v${f.version} に固定</option></select></label>
      <input type="hidden" name="fileId" value="${esc(f.id)}">
      <small class="muted">既存のアクセス権を使用します。ファイルの保存場所は変わりません。</small>`,'関連付けを保存'))
  })
  function folderOptions(id) {
    return [...new Set(['ルート',...folders(id)])].map(f=>option(f,f,id===ui.project && f===ui.folder)).join('')
  }
  function creation(upload) {
    const id = ui.project||projects()[0].id
    const detail = upload?'名前と保存先を使って転送をシミュレーションします。実際のファイルは送信されません。':'プロジェクト内にフォルダを作成します。'
    C.modal(upload?'ファイルをアップロード':'新規フォルダ',form(upload?'upload':'folder',
      `<div class="muted">${detail}</div><label>${upload?'ファイル名':'フォルダ名'}<input class="field" required maxlength="100" name="title" placeholder="${upload?'資料.pdf':'フォルダ名'}" value="${upload?'レビュー資料.pdf':''}"></label>
       <label>プロジェクト<select id="fh-project" class="field" name="project">${projects().map(p=>option(p.id,p.name,p.id===id)).join('')}</select></label>
       ${upload?'<label>保存先<select name="folder" id="fh-destination" class="field">'+folderOptions(id)+'</select></label>':''}`,upload?'アップロード':'作成'))
  }
  action('fh-folder',()=>creation(false))
  action('fh-upload',()=>creation(true))
  document.addEventListener('change',e=>{
    const dest = document.getElementById('fh-destination')
    if(dest && e.target.id==='fh-project') dest.innerHTML=folderOptions(e.target.value)
  })
  document.addEventListener('submit',e=>{
    if(!e.target.matches('form.fh-form')) return
    e.preventDefault()
    const {path,relation,version,fileId,project:pid,title,folder} = Object.fromEntries(new FormData(e.target))
    if(e.target.id==='fh-link') {
      const f = file(fileId)
      f.links = [...f.links.filter(l=>l.path!==path),{path,relation,version}]
      C.save()
      C.closeModal()
      if(document.getElementById('fh-details')) ui.tab=1
      if(document.getElementById('fh-queue')) ui.tab=3
      C.render()
      C.toast('関連付けを保存しました')
      return
    }
    const name = title.trim()
    const titleField = e.target.elements.namedItem('title')
    const error = message => {
      titleField.setCustomValidity(message)
      titleField.reportValidity()
      titleField.oninput = () => titleField.setCustomValidity('')
    }
    if(!name) return error('名前を入力してください')
    if(e.target.id==='fh-folder'){
      if(name==='ルート'||folders(pid).includes(name)) return error('このフォルダ名は使用済みです')
      db().folders.push({project:pid,name})
      const dest = 'files/project/'+pid
      ui = {...reset(dest),folder:name}
      C.save()
      C.go(dest)
      C.toast('フォルダを作成しました')
    } else {
      const newId = String(Math.max(...C.state.files.map(f=>Number(f.id)||0))+1)
      C.state.files.unshift({id:newId,name,project:pid,folder,owner:C.state.name,time:'たった今',
        size:'1.0 MB',version:1,status:'最新版',tags:[],links:[]})
      db().queue.unshift({name,progress:1})
      C.save()
      C.closeModal()
      C.go('files/'+newId)
      processQueue()
    }
  })
})()
