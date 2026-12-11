import assert from 'node:assert/strict';

// Start on home with a fresh browser context. The target may be a Page or a
// Storybook Frame. Only UI controls and the browser's reload action change state.
export async function exercise(page) {
  const find = selector => page.locator(selector);
  const action = name => find(`[data-action="${name}"]`);
  const button = name => page.getByRole('button', {name, exact: true});
  const link = name => page.getByRole('link', {name, exact: true});
  const visible = selector => find(selector).waitFor({state: 'visible'});
  const rail = async name => {
    const menu = find('#bar .burger');
    if (await menu.isVisible()) await menu.click();
    await find('#rail').getByRole('link', {name, exact: true}).click();
  };
  const feedback = async () => {
    await rail('フィードバック');
    await find('#view a[href="#/aq/feedback/1"]').click();
    await visible('.ws-average');
  };

  await visible('#view .home');
  await rail('チーム');
  await link('2件の返信 →').click();
  await visible('.chat-thread-title');
  const reply = '作業内容を確認しました。<sample>';
  await find('#chat-input').fill(reply);
  await action('chat-send').click();
  await page.getByText(reply, {exact:true}).waitFor();
  await link('会話に戻る').click();
  await link('3件の返信 →').waitFor();
  await find('.chat-log a[href="#/projects/1/tasks/CG-201"]').click();
  await button('状態を更新').click();
  await button('レビュー').click();
  await find('.wk-details').getByText('レビュー', {exact:true}).waitFor();

  // Attach another file from the same project, open it and follow its backlink.
  await button('関連付け').click();
  await button('レスポンシブ確認.pdf').click();
  assert.equal(await find('#fh-link [name=path]').inputValue(), 'tasks/CG-201');
  await find('#fh-link [name=relation]').selectOption('成果物');
  await button('関連付けを保存').click();
  await find('#view a[href="#/files/15"]').click();
  await visible('.fh-document');
  const related = find('.fh-related[href="#/tasks/CG-201"]');
  assert.match(await related.innerText(), /成果物/);
  await related.click();
  await find('.wk-breadcrumb a[href="#/projects/1"]').click();
  await link('ボード').click();
  await visible('[data-drop="2"] [data-card="CG-201"]');
  const card = find('[data-card="CG-201"]');
  if (await find('.wk-board').evaluate(board => board.scrollWidth <= board.clientWidth)) {
    await card.dragTo(find('[data-drop="4"]'));
  } else {
    await card.getByRole('button').click();
    await button('完了').click();
  }
  await visible('[data-drop="4"] [data-card="CG-201"]');
  await link('概要').click();
  await find('.wk-kpi').getByText('75%').waitFor();

  // Change the seeded 4-day proposal. A new duration invalidates earlier approvals.
  await rail('プロジェクト');
  await find('.wk-prow a[href="#/projects/4"]').click();
  await link('ProjectIDE で開く').click();
  await find('.ide-node-card[data-value="CG-204"]').click();
  await find('#ide-effort').fill('6');
  await action('ide-save').click();
  assert.equal(await find('.ide-change.ide-bad').innerText(), '− 3d');
  assert.equal(await find('.ide-change.ide-good').innerText(), '+ 6d');
  await link('Merge Gate →').click();
  const blocked = button('Merge（無効）');
  assert.ok(await blocked.isDisabled());
  await action('ide-validate').click();
  await action('ide-approve').click();
  assert.ok(await blocked.isDisabled());
  await action('ide-approve').click();
  await action('ide-merge').click();
  await page.getByText('変更を反映しました', {exact:true}).waitFor();
  await link('Graph に戻る').click();
  await find('.ide-node-card[data-value="CG-204"]').click();
  await link('タスク詳細を開く →').click();
  await find('.wk-facts').getByText('6日', {exact:true}).waitFor();

  // New data must be discoverable from elsewhere in the shell.
  await rail('プロジェクト');
  await button('プロジェクト作成').click();
  await find('#wk-form input[name=name]').fill('新規デモ企画');
  await button('プロジェクトを作成').click();
  const create = link('タスク作成');
  const task = '登壇資料の確認';
  await create.click();
  const form = find('#wk-create-task');
  const name = form.locator('input[name=title]');
  await name.fill('未保存');
  await link('キャンセル').click();
  await create.click();
  assert.equal(await name.inputValue(), '');
  await name.fill('   ');
  await button('タスクを作成').click();
  assert.equal(await name.evaluate(input => input.validity.patternMismatch), true);
  await name.fill(task);
  await form.locator('[name=priority]').selectOption('高');
  await form.locator('[name=status]').selectOption('進行中');
  await form.locator('[name=owner]').selectOption('佐藤 美咲');
  assert.ok((await find('#wk-preview').innerText()).includes(task));
  await find('#wk-preview').getByText('佐藤 美咲').waitFor();
  await button('タスクを作成').click();
  await find('.wk-facts').getByText('新規デモ企画').waitFor();
  await find('.wk-facts').getByText('佐藤 美咲').waitFor();
  await link('ボードで確認').click();
  await find('[data-drop="1"]').getByText(task, {exact:true}).click();
  await button('完了にする').click();
  await rail('ホーム');
  await visible('#view .home');
  // Quick-create still opens as a dialog without leaving the dashboard.
  await button('タスク作成').click();
  await visible('#dialog #wk-form input[name=title]');
  await button('キャンセル').click();
  await button('検索').click();
  await find('#find').fill(task);
  await find('#find').press('Enter');
  await page.getByRole('heading', {name:task, exact:true}).waitFor();
  await button('再開する').waitFor();

  // Simulated uploads allow names without extensions.
  await link('新規デモ企画').click();
  await find('.wk-tabs').getByRole('link', {name:'ファイル'}).click();
  await find('.fh-head [data-action=fh-upload]').click();
  const filename = 'デモ用の議事録';
  await find('#fh-upload input[name=title]').fill(filename);
  await find('#fh-upload [type=submit]').click();
  assert.equal(await find('.fh-document .fh-sheet strong').innerText(), filename);

  await feedback();
  const average = find('.ws-average');
  assert.match(await average.innerText(), /4\.3 .*有効回答 3 件/);
  await link('フィードバックを回答').click();
  await find('#ws-answer input[value="5"]').check();
  const comment = '画面遷移の実演が分かりやすかったです。';
  await find('#ws-answer textarea').fill(comment);
  await button('回答を保存').click();
  await page.getByText(comment, {exact:true}).waitFor();
  assert.match(await average.innerText(), /4\.5 .*有効回答 4 件/);

  // Reload only the app document, even when hosted inside Storybook.
  await Promise.all([
    page.waitForNavigation({waitUntil:'load'}),
    page.evaluate(() => location.reload())
  ]);
  await visible('#view');
  if (!await average.isVisible()) await feedback();
  await page.getByText(comment, {exact:true}).waitFor();
  assert.match(await average.innerText(), /有効回答 4 件/);
  const menu = find('#bar .burger');
  if (await menu.isVisible()) await menu.click();
  await find('#rail [data-action="help"]').click();
  await action('reset').click();
  await action('confirm-reset').click();
  await visible('#view .home');
  await feedback();
  assert.match(await average.innerText(), /4\.3 .*有効回答 3 件/);
  assert.equal(await page.getByText(comment, {exact:true}).count(), 0);
  await rail('ホーム');
  await visible('#view .home');
}
