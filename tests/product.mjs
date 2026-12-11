import assert from 'node:assert/strict';

// Each entry point mounts the actual Angular pages with an isolated fixture backend.
export async function product(page, base) {
  const get = id => page.getByTestId(id);
  const go = id => page.goto(base + 'iframe.html?id=product-workflow--' + id + '&viewMode=story');

  await go('workspaces');
  await get('open-projects-action').click();
  await get('project-summary-card').first().locator('a').click();
  await get('open-task').first().click();
  const editedTitle = '変更後のレビュー';
  await get('task-title-input').fill(editedTitle);
  await get('task-save-button').click();
  await get('task-save-success').waitFor();
  assert.equal(await get('task-detail-version').innerText(), '2');
  await page.locator('#checklist-text').fill('動作確認');
  await page.locator('#checklist-text').press('Enter');
  await page.getByText('動作確認', { exact: true }).waitFor();
  await get('parent-project-link').click();
  assert((await get('open-task').first().innerText()).includes(editedTitle));

  // Enter the real creation form from the selected project and validate it
  // before committing a task into the same story's in-memory inventory.
  await get('create-task').click();
  await get('task-create-submit').click();
  await get('task-create-error-summary').waitFor();
  assert.equal(await get('task-create-title').getAttribute('aria-invalid'), 'true');
  const title = '発表資料の最終確認';
  await get('task-create-title').fill(title);
  await get('task-create-description').fill('実演用の画面を確認する');
  await get('task-create-priority').selectOption('high');
  await get('task-create-primary-assignee').selectOption({ label: '佐藤 美咲' });
  await get('task-create-start-date').fill('2026-10-19');
  await get('task-create-due-date').fill('2026-10-18');
  await get('task-create-submit').click();
  assert.equal(await get('task-create-due-date').getAttribute('aria-invalid'), 'true');
  await get('task-create-due-date').fill('2026-10-21');
  await get('task-brief-goal-input').fill('発表の準備を整える');
  await get('task-create-submit').click();
  assert.equal(await get('task-title-input').inputValue(), title);
  assert.equal(await get('task-description-input').inputValue(), '実演用の画面を確認する');
  assert.equal(await get('task-assignee-input').inputValue(), '佐藤 美咲');
  assert.equal(await get('task-priority-select').inputValue(), 'high');
  assert.equal(await get('task-due-date-input').inputValue(), '2026-10-21');
  assert.equal(await get('task-brief-goal-input').inputValue(), '発表の準備を整える');
  assert.equal(await get('task-detail-version').innerText(), '1');
  await get('parent-project-link').click();
  const created = get('open-task').filter({ hasText: title });
  await created.waitFor();
  assert.equal(await created.count(), 1);
  assert.equal(await get('open-task').filter({ hasText: editedTitle }).count(), 1);
  await created.click();
  assert.equal(await get('task-title-input').inputValue(), title);

  await go('create-task');
  assert.equal(await get('task-create-title').inputValue(), '');
  await go('projects');
  await get('project-summary-card').first().waitFor();
  await go('task');
  assert.equal(await get('task-title-input').inputValue(), 'API 認可レビュー');
  await go('read-only');
  await get('task-editor-readonly-note').waitFor();
  assert.equal(await get('task-save-button').isDisabled(), true);
  await get('parent-project-link').click();
  await get('open-task').first().waitFor();
  assert.equal(await get('create-task').count(), 0);
  assert.equal(await get('open-task').filter({ hasText: title }).count(), 0);
}
