import { HttpClient } from '@angular/common/http';
import { provideLocationMocks } from '@angular/common/testing';
import { Component, Injectable, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet, provideRouter } from '@angular/router';
import { EMPTY } from 'rxjs';

import { AuthSessionFacade } from '../../vendor/src/app/core/auth/auth-session.facade';
import { I18nService, type TranslationKey } from '../../vendor/src/app/core/i18n/i18n.service';
import { RealtimeFacade } from '../../vendor/src/app/core/realtime/realtime.facade';
import { ActiveWorkspaceFacade } from '../../vendor/src/app/core/workspace/active-workspace.facade';
import { WorkspaceSelectionFacade } from '../../vendor/src/app/core/workspace/workspace-selection.facade';
import { FilesFacade } from '../../vendor/src/app/features/files/files.facade';
import { MyTasksFacade } from '../../vendor/src/app/features/projects/my-tasks.facade';
import { ProjectCreateFacade } from '../../vendor/src/app/features/projects/project-create.facade';
import { ProjectsFacade } from '../../vendor/src/app/features/projects/projects.facade';
import { ProjectsOverviewPageComponent } from '../../vendor/src/app/features/projects/projects-overview-page/projects-overview-page.component';
import { TaskCreateApi } from '../../vendor/src/app/features/projects/task-create.api';
import { TaskCreatePageComponent } from '../../vendor/src/app/features/projects/task-create-page/task-create-page.component';
import { TaskDetailPageComponent } from '../../vendor/src/app/features/projects/task-detail-page/task-detail-page.component';
import { TaskStatusBadgeComponent } from '../../vendor/src/app/features/projects/task-status-badge/task-status-badge.component';
import { WorkspaceDashboardPageComponent } from '../../vendor/src/app/features/workspaces/workspace-dashboard-page/workspace-dashboard-page.component';
import { WorkspacesFacade } from '../../vendor/src/app/features/workspaces/workspaces.facade';
import { ContinueWorkingFacade } from '../../vendor/src/app/shared/continue-working/continue-working.facade';
import { ContinueWorkingHistoryService } from '../../vendor/src/app/shared/continue-working/continue-working-history.service';
import { FixtureBackend, projects, workspace } from './fixtures';

@Injectable()
class DemoI18n extends I18nService {
  override translate(key: TranslationKey, params = {}): string {
    if (key === 'projects.copy.liveAPIData') return 'デモデータ';
    return super.translate(key, params);
  }
}

// Keep the project-to-task links independent of the licensed project grid.
@Component({
  selector: 'mock-task-list',
  imports: [RouterLink, TaskStatusBadgeComponent],
  template: `
    <section>
      <a routerLink="/projects">プロジェクト一覧へ</a>
      <div class="heading">
        <h1>{{ project?.title || 'すべてのタスク' }}</h1>
        @if (project && !readOnly) {
          <a class="create" [routerLink]="['/projects', project.id, 'tasks', 'new']" data-testid="create-task">タスクを作成</a>
        }
      </div>
      @for (task of tasks(); track task.id) {
        <a class="task" [routerLink]="['/projects', task.projectId, 'tasks', task.id]" data-testid="open-task">
          <span>{{ task.id }}</span><strong>{{ task.title }}</strong>
          <span>{{ task.primaryAssignee.displayName }}</span>
          <time>{{ task.plannedEndDate }}</time>
          <app-task-status-badge [status]="task.status" [label]="task.workflowStageName" />
        </a>
      }
    </section>
  `,
  styles: `
    section { padding: 1.5rem; }
    a { color: var(--coglatas-color-action-primary); }
    .heading { display:flex; flex-wrap:wrap; gap:.75rem; align-items:center; justify-content:space-between; margin:1rem 0; }
    .heading h1 { margin:0; }
    .create { padding:.65rem 1rem; border-radius:.5rem; text-decoration:none; background:var(--coglatas-color-bg-selected); font-weight:700; }
    .create:hover { text-decoration:underline; }
    .task { display:grid; grid-template-columns: 5rem minmax(0, 1fr) 7rem 7rem 6rem; align-items:center; gap:1rem;
      padding:1rem; border-bottom:1px solid var(--coglatas-color-border-default); color:inherit; text-decoration:none; }
    .task:hover, .task:focus-visible { background:var(--coglatas-color-bg-hover); }
    strong { overflow-wrap:anywhere; }
    time, span { color:var(--coglatas-color-text-secondary); }
    @media (max-width: 760px) {
      .task { grid-template-columns: 1fr 1fr; gap:.5rem; }
      strong { grid-column: 1 / -1; grid-row: 1; }
    }
  `
})
class TaskList {
  private readonly data = inject(FixtureBackend);
  readonly readOnly = this.data.readOnly;
  readonly projectId = inject(ActivatedRoute).snapshot.paramMap.get('projectId');
  readonly project = projects.find(p => p.id === this.projectId);
  readonly tasks = computed(() => this.data.tasks().filter(t => !this.projectId || t.projectId === this.projectId));
}

@Component({
  selector: 'mock-product-workflow',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <strong>Coglatas</strong>
      <nav aria-label="ナビゲーション">
        <a routerLink="/workspaces" routerLinkActive="active">ワークスペース</a>
        <a routerLink="/projects" routerLinkActive="active">プロジェクト</a>
        <a routerLink="/tasks" routerLinkActive="active">タスク</a>
      </nav>
      <span>{{ readOnly ? 'デモ・閲覧のみ' : 'デモ・一時保存' }}</span>
    </header>
    <main [class.padded]="padded()">
      <router-outlet (activate)="onActivate($event)" />
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; background:var(--coglatas-color-bg-canvas); color:var(--coglatas-color-text-primary); }
    header, nav { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; }
    header { padding: .75rem 1.5rem; border-bottom:1px solid var(--coglatas-color-border-default); background:var(--coglatas-color-bg-shell); }
    header strong { font-size:1.1rem; margin-right:1.5rem; color:var(--coglatas-color-text-heading); }
    span { margin-left:auto; color:var(--coglatas-color-text-secondary); }
    nav a { padding:.5rem .75rem; border-radius:.5rem; color:inherit; text-decoration:none; }
    nav a.active, nav a:hover { color:var(--coglatas-color-action-primary); background:var(--coglatas-color-bg-selected); }
    main { max-width:80rem; margin:auto; }
    main.padded { padding:clamp(1rem, 3vw, 1.5rem); }
    @media(max-width:640px) { header { padding:.75rem; } nav { order:1; width:100%; } nav a { padding:.5rem; } }
  `
})
export class ProductWorkflow {
  readonly readOnly = inject(FixtureBackend).readOnly;

  constructor() {
    document.documentElement.dataset['coglatasTheme'] = 'dark';
    // Load the inventory before the router enters a cold task detail URL.
    inject(ProjectsFacade);
  }

  readonly padded = signal(false);

  onActivate(page: unknown) {
    this.padded.set(page instanceof WorkspaceDashboardPageComponent || page instanceof TaskCreatePageComponent);
    window.scrollTo(0, 0);
  }
}

const noop = () => {};
const release = () => noop;

export function workflowProviders(start: string, readOnly = false) {
  const recent = projects[0];
  return [
    provideRouter([
      { path: '', redirectTo: start, pathMatch: 'full' },
      { path: 'workspaces', component: WorkspaceDashboardPageComponent },
      { path: 'workspaces/:workspaceId/projects', redirectTo: 'projects', pathMatch: 'full' },
      { path: 'projects', component: ProjectsOverviewPageComponent },
      { path: 'projects/:projectId/tasks/new', component: TaskCreatePageComponent },
      { path: 'projects/:projectId/tasks/:taskId', component: TaskDetailPageComponent },
      { path: 'projects/:projectId', component: TaskList },
      { path: 'tasks', component: TaskList }
    ]),
    provideLocationMocks(),
    { provide: FixtureBackend, useFactory: () => new FixtureBackend(readOnly) },
    { provide: TaskCreateApi, useExisting: FixtureBackend },
    { provide: AuthSessionFacade, useValue: {
      session: signal({ isAuthenticated: true, currentTenant: { tenantId: 'demo' }, currentUser: { userId: 'yamada' } })
    } },
    { provide: HttpClient, useFactory: () => new HttpClient(inject(FixtureBackend)) },
    { provide: I18nService, useClass: DemoI18n },
    { provide: RealtimeFacade, useValue: {
      durableEvents$: EMPTY, registerProtectedStateClearer: release, registerSubscription: release, registerCatchUp: release
    } },
    { provide: ActiveWorkspaceFacade, useValue: { activeWorkspace: signal(workspace) } },
    { provide: WorkspaceSelectionFacade, useFactory: () => {
      const router = inject(Router);
      return { selection: signal({ workspaceId: workspace.id, status: 'ready' }),
        selectWorkspace: () => router.navigateByUrl('/projects') };
    } },
    { provide: WorkspacesFacade, useValue: {
      dashboard: signal({ status: 'ready', workspaces: [workspace], pageCapabilities: [] }),
      workspaceCreate: signal({ status: 'idle', fieldErrors: [] })
    } },
    { provide: ProjectCreateFacade, useValue: {
      options: signal({ status: 'idle' }), createState: signal({ status: 'idle', fieldErrors: [] })
    } },
    { provide: MyTasksFacade, useValue: { refreshIfLoaded: noop } },
    { provide: FilesFacade, useValue: {
      pickerStateForTask: signal({ status: 'idle' }), clearPickerFiles: noop, cancelAttachmentDownloads: noop
    } },
    { provide: ContinueWorkingHistoryService, useValue: { touchProject: noop } },
    { provide: ContinueWorkingFacade, useValue: {
      activate: noop, release: noop, view: signal({ status: 'ready', items: [{
        kind: 'project', resourceId: recent.id, route: '/projects/' + recent.id, title: recent.title,
        status: 'needsReview', updatedAtUtc: recent.updatedAt, lastOpenedUtc: recent.updatedAt
      }] })
    } }
  ];
}
