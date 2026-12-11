# CoglatasMockApp

An interactive, static demonstration of Coglatas using Angular 22 and Storybook 11. Viewers only need a web browser and a deployed URL. No .NET backend, database, application authentication, or local development server is required. All sample organizations and records are fictional, with a demo date of October 18, 2026.

The repository documentation, Storybook navigation, and development tooling use English. Japanese text is retained in the mock and product UI, including the corresponding test fixtures and assertions.

## Browser demo

The Storybook landing page opens **Demo / Interactive Demo / Start from Home**. Select the Coglatas brand in the upper-left corner to open the standalone presentation in a new tab.

| Entry point | Relative URL | What to explore |
| --- | --- | --- |
| Storybook | `./` | Browse stories, change viewport sizes, and explore the interactive demo. |
| Standalone presentation | `./demo.html#/home` | Navigate the mock application without the Storybook sidebar. |
| Product Angular workflow | `./?path=/story/product-workflow--workspaces` | Navigate from a workspace to a project, then create, edit and save a task. |
| Task creation in the portable demo | `./demo.html#/projects/4/tasks/new` | Preview a card, create a task and open its board. |
| Product Angular task creation | `./?path=/story/product-workflow--create-task` | Try the product form, validation, task brief and return to the task list. |
| Read-only access | `./?path=/story/product-workflow--read-only` | Inspect the same task with read-only permissions. |
| Plan changes | `./?path=/story/demo--release` | Change effort, inspect the semantic diff, validate, review, and apply the proposal. |
| From conversation to task | `./?path=/story/demo--conversation` | Reply to a thread, inspect a task, and associate a file. |

### Story categories

- **Demo (6 stories)** The full application and the standalone presentation persist changes in the browser's localStorage. The other five stories provide isolated entry points for sign-in, conversations, plan changes, presentation feedback and task creation.
- **Product / Workflow (5 stories)** Builds the workspace dashboard, project portfolio, task creation and task detail Angular components and styles from a [pinned Coglatas revision](https://github.com/Coglatate/Coglatas/tree/393669485fa9c90855882c250579aecb3c927219/frontend/src/app). Navigation and the intermediate project task list are demo-specific. An in-memory HttpBackend handles reads and edits. A typed TaskCreateApi adapter accepts the short demo IDs and shares the same in-memory task list. Switching stories resets the fixture.
- **Penpot (41 stories)** Provides individual screen entry points based on the Approved Dark designs. These stories load the same HTML, CSS, and JavaScript mock used by the full demo inside an Angular component. Isolated stories do not read or overwrite the full demo's persisted state, and reset when reopened.

Product and Penpot stories use separate data stores. Story counts include alternate entry points and presentation states; they are not counts of distinct product components.

### Presentation controls

- **Search:** Use the top search bar or Ctrl+K / Cmd+K. Search for task IDs, project names, file names, and conversation text.
- **Reset:** Open Help and select the option to reset the demo to its initial state. The same reset is available in Settings.
- **Mobile:** Use the menu in the upper-left corner to navigate. Wide boards and Gantt views can be scrolled horizontally.
- **Persistence:** Changes are stored in browser localStorage. When opening the HTML directly from disk, storage availability and scope depend on the browser.

## Suggested demo journeys

The English descriptions below refer to the corresponding Japanese controls in the mock UI.

| Starting point | Actions and expected results |
| --- | --- |
| Home / Teams / Design | Open the thread with two replies, post a reply, return to the conversation, and preview the attached design file. |
| Teams / Design / Homepage implementation task | Update the task state and checklist, associate a file from the same project, and inspect the updated parent project board. |
| Home / Projects / Coglatas Release | Switch between the overview, task list, board, and Gantt view. Drag a card or use its state-change control. |
| Project / Create task | Enter a title, pick an assignee and set the initial state. Check the preview, create the task, then open the board from the task detail page. The home and calendar shortcuts still use a quick-create dialog. |
| Product / Workflow / Create a Project Task | Try an empty title or a due date before the start date. Correct the input, submit the task, then open its parent project and find the new task in the list. |
| Coglatas Release / Open in Project IDE | Select CG-204 in Graph, change its effort from three to four days in Inspector, and save the proposal. On narrow screens, open the details panel to access Inspector. |
| Semantic Diff / Merge Gate | Validate, approve the review, and merge the proposal. Inspect the new effort in the task detail view. |
| Feedback / My presentation | Submit a response and inspect the updated response count, average score, and comments. |
| Reports / Audit and Verification Center | Select an event and navigate to its associated screen or CSV preview. |

## Scope and limitations

- No production authentication or network communication is performed by the mock application. Invitations, meetings, transfers, approvals, validation, and execution are UI simulations. Files contain sample metadata and simplified previews.
- Project summaries include tasks outside the interactive fixture subset. Changes to the interactive tasks update the displayed summaries. Workspace and role labels in the portable mock do not implement access control.
- Project IDE supports one effort-change proposal per project at a time and displays an execution order for up to two representative tasks. Approvals are simulated on the same device.
- Use fictional input only. There is no synchronization between browsers or devices. The public demo is not a production service.

## Design and implementation sources

The portable mock prioritizes the supplied CoglatasUI Approved Dark Penpot designs, including G04, W09, PV13, TK03, IDE18-22, VC10-12, team and direct messaging, FHV05-10, and AD08. Home cover images use the supplied WebP asset. This is not a reproduction of every Penpot frame or an exhaustive list of implemented product features.

The [Coglatas Angular routes](https://github.com/Coglatate/Coglatas/blob/main/frontend/src/app/app.routes.ts), [project features](https://github.com/Coglatate/Coglatas/tree/main/frontend/src/app/features/projects), [messaging features](https://github.com/Coglatate/Coglatas/tree/main/frontend/src/app/features/messaging), and [presentation feedback](https://github.com/Coglatate/Coglatas/blob/main/frontend/src/app/features/aq/aq-feedback.ts) provide references for hierarchy, navigation, and interactions. The portable mock uses a subset of Lucide icons; see the [license](assets/LUCIDE-LICENSE.txt).

## GitHub Pages deployment

This repository includes a [GitHub Actions workflow](.github/workflows/storybook.yml) that builds, tests, and deploys the static site.

### One-time repository setup

1. Open [Settings > Pages](https://github.com/Coglatate/CoglatasMockApp/settings/pages).
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Ensure the workflow is present on the default branch, `main`. Restrict the `github-pages` deployment environment to the default branch where appropriate.
4. Push or merge changes into `main`, or manually run **Static Storybook** from the Actions tab using `main`.
5. Confirm that the verification and deployment jobs succeed. The deployment environment reports the actual published URL.

With the default GitHub Pages domain and project path, the expected URLs after successful deployment are:

- Storybook: https://coglatate.github.io/CoglatasMockApp/
- Standalone presentation: https://coglatate.github.io/CoglatasMockApp/demo.html#/home

Pull requests run the complete verification suite but do not upload a Pages artifact or deploy the site. Only a successful push or manual workflow run on `main` can publish the verified `storybook-static/` output. No `gh-pages` branch, custom secrets, or server infrastructure is required.

The default Pages site for this public repository is publicly accessible. Do not publish confidential designs, production records, credentials, or other restricted material. Browser storage is local to each viewer and is not a security boundary.

## Build and verification

Development requires Git, Node.js 24.15 or later in the 24.x series, and npm. The first build fetches the pinned Coglatas source revision. The deployed application does not require access to GitHub APIs or Coglatas APIs at runtime.

```sh
npm ci
npm test
npm run build-storybook
node tests/smoke.mjs storybook-static/demo.html
npx playwright install chromium
npm run test:browser
```

On Linux CI runners, install Chromium with its system dependencies using `npx playwright install --with-deps chromium`.

- **Static hosting:** Serve the complete `storybook-static/` directory over HTTPS with its directory structure intact. Hosting under a project subdirectory is supported. The GitHub source viewer is not a web host.
- **Local development:** Run `npm run storybook`. Restart it after modifying the root HTML, CSS, or JavaScript to regenerate the embedded demo.
- **Offline presentation:** Open `storybook-static/demo.html` directly in a browser. For the portable demo only, the root `index.html` also works, or run `node build.mjs` to generate a single HTML file. The complete Storybook requires HTTP(S) delivery.
- **Browser tests:** Playwright serves the build directly to Chromium through request interception and fails on unexpected API requests, external requests, WebSocket connections, or page errors. Tests cover desktop and mobile interactions, story navigation, storage isolation, product task creation, validation and editing, read-only access, and English Storybook metadata. Set `CHROMIUM_PATH` to use an installed Chromium executable.

The pinned upstream source is prepared in `vendor/`. To update it, review the revision and dependencies in `scripts/prepare.mjs`, then rebuild and rerun the browser tests. Upstream source and generated outputs are excluded from Git. Product code remains subject to the [Coglatas license](https://github.com/Coglatate/Coglatas/blob/393669485fa9c90855882c250579aecb3c927219/LICENSE). Eleven icons required by the product components are generated from Lucide SVG assets.
