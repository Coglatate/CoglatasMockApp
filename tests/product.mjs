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

  await go('projects');
  await get('project-summary-card').first().waitFor();
  await go('task');
  assert.equal(await get('task-title-input').inputValue(), 'API 認可レビュー');
  await go('read-only');
  await get('task-editor-readonly-note').waitFor();
  assert.equal(await get('task-save-button').isDisabled(), true);
}
