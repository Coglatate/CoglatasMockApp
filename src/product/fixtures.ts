import { HttpBackend, HttpErrorResponse, HttpEvent, HttpRequest, HttpResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { Observable, map, timer } from 'rxjs';
import type { UpdateTaskRequestDto } from '../../vendor/src/app/features/projects/projects.api';
import type { TaskStatus } from '../../vendor/src/app/features/projects/projects.types';
import type {
  TaskCreateApi, TaskCreateOptions, TaskCreateRequestDto, TaskCreateSuccess
} from '../../vendor/src/app/features/projects/task-create.api';
import { MEMBER_WORKSPACE } from '../../vendor/src/app/features/workspaces/workspaces.mock';
import type { WorkspaceCardViewModel } from '../../vendor/src/app/features/workspaces/workspaces.types';

export const projects = [
  { id: '4', title: 'Coglatas Release', status: 'review', endDate: '2026-10-23' },
  { id: '1', title: 'コーポレートサイト リニューアル', status: 'active', endDate: '2026-10-30' },
].map(project => ({
  ...project, workspaceId: '1', updatedAt: '2026-10-18T09:30:00+09:00', startDate: '2026-10-01'
}));

export const workspace: WorkspaceCardViewModel = {
  ...MEMBER_WORKSPACE, id: '1', displayName: '株式会社サンプル', capabilities: ['openWorkspace', 'openProjects'],
  activeProjectCount: projects.length, needsAttentionCount: 1, lastUpdatedLabel: '10月18日 09:30',
  needsAttentionItems: [{
    id: 'review', kind: 'ReviewRequired', label: 'API 認可レビュー',
    targetRoute: '/projects/4/tasks/CG-204', occurredAtLabel: '09:30'
  }]
};

const policy = { webEnabled: false, projectFilesEnabled: false };
const assignees = [
  { userId: 'yamada', displayName: '山田 太郎' },
  { userId: 'sato', displayName: '佐藤 美咲' },
  { userId: 'suzuki', displayName: '鈴木 健太' }
];
const page = (items: unknown[]) => ({ items, totalCount: items.length, page: 1, hasMore: false });
const field = (value?: string | null) => ({ value, source: value ? 'taskSpecific' : 'notSet' });
const item = (id: string, text: string, isCompleted = false) => ({ id, text, isCompleted, version: 1 });
const author = { displayName: '山田 太郎' };
const comment = (id: string, bodyPlainText: string, isImportant: boolean) => ({
  id, bodyPlainText, isImportant, author, version: 1
});

function task(id: string, projectId: string, title: string, status: TaskStatus,
              workflowStageName: string, description: string, assignee: string, due: string) {
  return {
    id, projectId, title, status, workflowStageName, description,
    workspaceId: workspace.id, primaryAssignee: { displayName: assignee },
    priority: 2, version: 1, plannedStartDate: '2026-10-12', plannedEndDate: due,
    progressPercent: status === 'review' ? 80 : 40,
    brief: { goal: field(), deliverable: field(), constraints: field() },
    checklist: [item('1', '関連する仕様を確認する', true), item('2', '確認結果をチームに共有する')],
    comments: [comment('1', '確認結果はこちらに追記してください。', false)],
    watching: false
  };
}

function seed() {
  return [
    task('CG-204', '4', 'API 認可レビュー', 'review', 'レビュー', 'アクセス権限の確認結果をまとめ、リリース前に共有します。', '高橋 亮', '2026-10-18'),
    task('CG-205', '4', 'RLS 検証', 'inProgress', '検証', '組織ごとにデータが分離されていることを確認します。', '鈴木 健太', '2026-10-21'),
    task('CG-201', '1', 'トップページのコーディング', 'inProgress', '実装', 'デザインに合わせてトップページを実装します。', '高橋 直樹', '2026-10-30'),
    task('WEB-19', '1', 'ヘッダーのビジュアル調整', 'review', 'レビュー', 'スマートフォンでの表示を確認します。', '佐藤 美咲', '2026-10-20')
  ];
}

type Task = ReturnType<typeof task>;

function patchTask(current: Task, body: UpdateTaskRequestDto): Task {
  if (body.expectedVersion !== current.version) throw new HttpErrorResponse({ status: 409 });
  return {
    ...current,
    title: body.title, description: body.description, priority: body.priority,
    plannedStartDate: body.plannedStartDate ?? '', plannedEndDate: body.plannedEndDate ?? '',
    progressPercent: body.progressPercent, version: current.version + 1,
    brief: { goal: field(body.goal), deliverable: field(body.deliverable), constraints: field(body.constraints) }
  };
}

// A fresh instance is created for every story. HttpClient has no network fallback.
export class FixtureBackend implements HttpBackend, Pick<TaskCreateApi, 'getOptions' | 'createTask'> {
  readonly tasks = signal(seed());

  constructor(readonly readOnly: boolean) {}

  handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    return timer(25).pipe(map(() => new HttpResponse({ body: this.response(req) })));
  }

  // The product wire API requires UUIDs. Supply its typed results directly so
  // the real page and facade can work with the same short IDs as the list.
  getOptions(projectId: string): Observable<TaskCreateOptions> {
    return timer(25).pipe(map(() => {
      const project = projects.find(p => p.id === projectId);
      if (!project) throw new HttpErrorResponse({ status: 404 });
      return {
        requestId: 'demo-options', projectId, projectTitle: project.title, workspaceId: workspace.id,
        canCreateTask: !this.readOnly, canManageProject: false, assignees,
        milestones: [{ id: 'release', title: project.id === '4' ? 'v1.0 リリース' : 'サイト公開' }],
        projectScope: { policy, version: 1, canSetTaskOverride: false }
      };
    }));
  }

  createTask(projectId: string, workspaceId: string, body: TaskCreateRequestDto,
             _key: string, onDispatch?: () => void): Observable<TaskCreateSuccess> {
    return timer(25).pipe(map(() => {
      if (this.readOnly || workspaceId !== workspace.id || !projects.some(p => p.id === projectId)) {
        throw new HttpErrorResponse({ status: 403 });
      }
      onDispatch?.();
      const id = 'TS-' + (100 + this.tasks().length);
      const assignee = assignees.find(a => a.userId === body.primaryAssigneeUserId);
      const created = {
        ...task(id, projectId, body.title, 'notStarted', '未着手', body.description ?? '',
          assignee?.displayName ?? '未割り当て', body.dueDate ?? ''),
        plannedStartDate: body.startDate ?? '', priority: body.priority, milestoneId: body.milestoneId ?? null,
        brief: { goal: field(body.goal), deliverable: field(body.deliverable), constraints: field(body.constraints) },
        progressPercent: 0, checklist: [], comments: []
      };
      this.tasks.update(tasks => [created, ...tasks]);
      return {
        requestId: 'demo-create-' + id, warnings: [],
        data: {
          taskId: id, workspaceId, projectId, title: created.title, priority: created.priority,
          milestoneId: created.milestoneId, primaryAssigneeUserId: assignee?.userId ?? null,
          version: 1, status: 0, workflowStageId: 'todo',
          sourceScopeMode: body.sourceScopeMode, taskOverridePolicy: null
        }
      };
    }));
  }

  private response({ url, method, body }: HttpRequest<unknown>): unknown {
    const [, api, collection, id, section, childId] = url.split('?')[0].split('/');
    if (api !== 'api') throw new HttpErrorResponse({ status: 404 });
    if (this.readOnly && method !== 'GET') throw new HttpErrorResponse({ status: 403 });
    if (collection === 'projects' && method === 'GET') {
      if (!id) return page(projects);
      if (section === 'tasks') return page(this.tasks().filter(t => t.projectId === id));
      if (section === 'execution-scope') return { policy, version: 1, canManage: false };
      if (!section) return projects.find(p => p.id === id);
    }

    const t = this.tasks().find(t => t.id === id);
    if (collection !== 'tasks' || !t) throw new HttpErrorResponse({ status: 404 });
    if (method === 'GET') {
      const canEdit = !this.readOnly;
      switch (section) {
        case undefined: return {
          task: { ...t, uiPermissions: { canEdit } },
          permissions: {
            canCreateChecklistItem: canEdit, canUpdateChecklistItems: canEdit,
            canCreateComment: canEdit, canChangeWatch: canEdit
          },
          checklist: t.checklist, comments: page(t.comments),
          watchState: { isWatching: t.watching, version: 1 }
        };
        case 'activity': return page([{ id: '1', activityType: 'note', author, body: t.description }]);
        case 'mention-candidates': return [];
        case 'execution-scope': return {
          effectivePolicy: policy, origin: 'ProjectDefault', projectDefaultVersion: 1,
          taskOverridePolicy: null, taskOverrideVersion: null, canManage: false, sourceInventory: []
        };
        case 'research-plan': return { version: 1, currentRevision: null, canManage: false };
      }
    }

    let updated: Task;
    if (method === 'PATCH' && !section) {
      updated = patchTask(t, body as UpdateTaskRequestDto);
    } else if (method === 'POST' && section === 'comments') {
      const { bodyPlainText, isImportant } = body as ReturnType<typeof comment>;
      updated = { ...t, comments: [...t.comments, comment(String(t.comments.length + 1), bodyPlainText, isImportant)] };
    } else if (section === 'checklist' && method === 'POST') {
      updated = { ...t, checklist: [...t.checklist, item(String(t.checklist.length + 1), (body as {text: string}).text)] };
    } else if (section === 'checklist' && childId && method === 'PATCH') {
      const { text, isCompleted } = body as ReturnType<typeof item>;
      updated = { ...t, checklist: t.checklist.map(i => i.id === childId
        ? { ...i, text, isCompleted, version: i.version + 1 } : i) };
    } else if (section === 'watch' && (method === 'PUT' || method === 'DELETE')) {
      updated = { ...t, watching: method === 'PUT' };
    } else {
      throw new HttpErrorResponse({ status: 404 });
    }
    this.tasks.update(tasks => tasks.map(entry => entry.id === id ? updated : entry));
    return updated;
  }
}
