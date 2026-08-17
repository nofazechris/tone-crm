/**
 * Spala backend client for Tone CRM.
 * Base URL comes from NEXT_PUBLIC_SPALA_BASE_URL.
 * Types + ApiClient generated from the published Spala project, extended with
 * localStorage token persistence and a shared singleton (`api`).
 */

// ---------------------------------------------------------------------------
// Model types
// ---------------------------------------------------------------------------

export interface Notes {
  id?: number;
  content: string;
  created_at?: string;
  owner_id?: string;
  parent_id?: string;
  parent_type?: 'deal' | 'project' | 'company' | 'contact' | 'task';
  title?: string;
  updated_at?: string;
}

export interface Tasks {
  id?: number;
  checklist?: Record<string, unknown> | unknown[];
  completed_at?: string;
  contact_id?: string | number;
  created_at?: string;
  deal_id?: string | number;
  description?: string;
  due_date?: string;
  owner_id?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  project_id?: string | number;
  status?: 'todo' | 'in_progress' | 'done';
  title: string;
  updated_at?: string;
}

export interface PipelineStages {
  id?: number;
  color?: string;
  created_at?: string;
  name: string;
  owner_id?: string;
  position: number;
  type: 'open' | 'won' | 'lost';
}

export interface Contacts {
  id?: number;
  avatar_url?: string;
  company_id?: string | number;
  created_at?: string;
  email?: string;
  job_title?: string;
  last_activity?: string;
  name: string;
  owner_id?: string;
  phone?: string;
  status?: 'lead' | 'active' | 'inactive' | 'archived';
  updated_at?: string;
}

export interface Comments {
  id?: number;
  content: string;
  created_at?: string;
  owner_id?: string;
  parent_id?: string;
  parent_type?: 'deal' | 'task' | 'project';
}

export interface Files {
  id?: number;
  created_at?: string;
  name: string;
  owner_id?: string;
  parent_id?: string;
  parent_type?: 'deal' | 'project' | 'company' | 'contact' | 'task';
  size?: number;
  type?: string;
  url: string;
}

export interface Notifications {
  id?: number;
  created_at?: string;
  message?: string;
  owner_id?: string;
  parent_id?: string;
  parent_type?: string;
  read?: boolean;
  title: string;
  type: 'task_assigned' | 'meeting_reminder' | 'comment_mention' | 'deal_updated' | 'deal_won' | 'deal_lost' | 'project_updated';
}

/** Slack/email notification settings for the current user. Read shape:
 *  the Slack webhook URL is a backend secret and is never returned — the API
 *  exposes `slack_configured` instead. */
export interface IntegrationSettings {
  slack_enabled?: boolean;
  slack_configured?: boolean;
  email_enabled?: boolean;
  notify_email?: string;
  on_deal_won?: boolean;
  on_deal_lost?: boolean;
}

/** Write shape. Omit `slack_webhook_url` to keep the stored secret unchanged;
 *  send a non-empty value to replace it. */
export interface UpdateIntegrationsInput {
  slack_enabled?: boolean;
  slack_webhook_url?: string;
  email_enabled?: boolean;
  notify_email?: string;
  on_deal_won?: boolean;
  on_deal_lost?: boolean;
}

export interface Projects {
  id?: number;
  budget?: number;
  company_id?: string | number;
  created_at?: string;
  description?: string;
  end_date?: string;
  name: string;
  owner_id?: string;
  progress?: number;
  start_date?: string;
  status?: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  updated_at?: string;
}

export interface Activities {
  id?: number;
  created_at?: string;
  description?: string;
  owner_id?: string;
  parent_id?: string;
  parent_type?: 'deal' | 'contact' | 'company' | 'project' | 'task' | 'meeting';
  type: 'deal_created' | 'deal_won' | 'deal_lost' | 'deal_updated' | 'task_completed' | 'meeting_scheduled' | 'comment_added' | 'project_updated' | 'contact_created' | 'note_added';
}

export interface Users {
  id?: number;
  avatar_url?: string;
  created_at?: string;
  email: string;
  job_title?: string;
  language?: string;
  name: string;
  notification_prefs?: Record<string, unknown>;
  phone?: string;
  role: 'admin' | 'manager' | 'sales_rep';
  status?: 'active' | 'invited' | 'disabled';
  theme?: 'light' | 'dark' | 'system';
  timezone?: string;
  updated_at?: string;
}

export interface Deals {
  id?: number;
  closed_at?: string;
  company_id?: string | number;
  contact_id?: string | number;
  created_at?: string;
  currency?: string;
  expected_close_date?: string;
  lost_reason?: string;
  name: string;
  owner_id?: string;
  position?: number;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  source?: string;
  stage_id: string | number;
  status?: 'open' | 'won' | 'lost';
  tags?: unknown;
  updated_at?: string;
  value?: number;
}

export interface Companies {
  id?: number;
  created_at?: string;
  employees?: number;
  industry?: string;
  last_contacted?: string;
  logo_url?: string;
  name: string;
  owner_id?: string;
  revenue?: number;
  status?: 'prospect' | 'active' | 'customer' | 'churned';
  updated_at?: string;
  website?: string;
}

export interface Meetings {
  id?: number;
  company_id?: string | number;
  contact_id?: string | number;
  created_at?: string;
  deal_id?: string | number;
  description?: string;
  end_time?: string;
  location?: string;
  meeting_link?: string;
  owner_id?: string;
  start_time: string;
  title: string;
  type?: 'meeting' | 'call' | 'deadline' | 'task';
  updated_at?: string;
}

export interface Tags {
  id?: number;
  color?: string;
  created_at?: string;
  name: string;
  owner_id?: string;
}

// Auth responses
export interface AuthResult {
  token: string;
  user: Users;
}

// Aggregation row shapes
export interface PipelineAggRow { stage_id: string | number; total_value: number; deal_count: number }
export interface StatusAggRow { status: string; total_value: number; deal_count: number; avg_value: number }
export interface SourceAggRow { source: string; total_value: number; deal_count: number }
export interface LostReasonAggRow { lost_reason: string; total_value: number; deal_count: number }

export interface SearchResults {
  deals: Deals[];
  contacts: Contacts[];
  companies: Companies[];
  projects: Projects[];
  tasks: Tasks[];
}

// Input types
export interface LoginInput { email: string; password: string }
export interface SignupInput { name: string; email: string; password: string }
export interface UpdateMeInput {
  name?: string; job_title?: string; phone?: string; timezone?: string;
  language?: string; theme?: string; avatar_url?: string;
  notification_prefs?: Record<string, unknown>;
}
export interface CreateDealsInput {
  name: string; stage_id: number; company_id?: number; contact_id?: number;
  value?: number; currency?: string; priority?: string; expected_close_date?: string;
  position?: number; source?: string; tags?: unknown;
}
export type UpdateDealsInput = Partial<Omit<CreateDealsInput, 'stage_id'>>;
export interface CreatePipelineStagesInput { name: string; position: number; color?: string }
export interface CreateCompaniesInput {
  name: string; industry?: string; employees?: number; revenue?: number;
  website?: string; status?: string; logo_url?: string;
}
export interface CreateContactsInput {
  name: string; email?: string; phone?: string; job_title?: string;
  company_id?: number; status?: string; avatar_url?: string;
}
export interface CreateTasksInput {
  title: string; description?: string; priority?: string; status?: string;
  due_date?: string; deal_id?: number; contact_id?: number; project_id?: number;
  checklist?: unknown;
}
export interface CreateMeetingsInput {
  title: string; description?: string; type?: string; start_time: string;
  end_time?: string; location?: string; meeting_link?: string;
  contact_id?: number; deal_id?: number; company_id?: number;
}
export interface CreateProjectsInput {
  name: string; description?: string; company_id?: number; progress?: number;
  budget?: number; start_date?: string; end_date?: string; status?: string;
}
export interface CreateNotesInput { title?: string; content: string; parent_type?: string; parent_id?: string }
export interface CreateCommentsInput { content: string; parent_type?: string; parent_id?: string }
export interface CreateTagsInput { name: string; color?: string }

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class SpalaHttpError extends Error {
  constructor(message: string, readonly status: number, readonly body: unknown) {
    super(message);
    this.name = 'SpalaHttpError';
  }
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

const BASE_URL = (process.env.NEXT_PUBLIC_SPALA_BASE_URL ?? '').replace(/\/$/, '');
const TOKEN_KEY = 'spala_crm_token';
const EXPIRES_KEY = 'spala_crm_session_expires';

/** Absolute session lifetime: users are signed out 8 hours after login. */
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export class ApiClient {
  private baseUrl: string;
  private token?: string;
  /**
   * Called when an authenticated request is rejected with 401, so the app can
   * end the session (clear it + redirect to login). Login/signup 401s — which
   * mean "bad credentials" — are excluded and do not trigger this.
   */
  onUnauthorized?: () => void;

  constructor(baseUrl: string = BASE_URL, token?: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.token = token;
  }

  private stores(): Storage[] {
    if (typeof window === 'undefined') return [];
    return [window.localStorage, window.sessionStorage];
  }

  /**
   * Persist a session. `remember` chooses the storage: localStorage survives a
   * browser restart, sessionStorage is cleared when the tab/window closes.
   * `expiresAt` is the absolute logout time (ms since epoch).
   */
  setSession(token: string, remember: boolean, expiresAt: number): void {
    this.token = token;
    if (typeof window === 'undefined') return;
    const primary = remember ? window.localStorage : window.sessionStorage;
    const other = remember ? window.sessionStorage : window.localStorage;
    other.removeItem(TOKEN_KEY);
    other.removeItem(EXPIRES_KEY);
    primary.setItem(TOKEN_KEY, token);
    primary.setItem(EXPIRES_KEY, String(expiresAt));
  }

  clearSession(): void {
    this.token = undefined;
    for (const s of this.stores()) {
      s.removeItem(TOKEN_KEY);
      s.removeItem(EXPIRES_KEY);
    }
  }

  getToken(): string | undefined {
    if (this.token) return this.token;
    for (const s of this.stores()) {
      const t = s.getItem(TOKEN_KEY);
      if (t) { this.token = t; return t; }
    }
    return undefined;
  }

  /** Absolute expiry timestamp (ms) for the active session, or null if none. */
  getSessionExpiry(): number | null {
    for (const s of this.stores()) {
      if (s.getItem(TOKEN_KEY)) {
        const v = s.getItem(EXPIRES_KEY);
        return v ? Number(v) : null;
      }
    }
    return null;
  }

  /** True when the active session is stored in localStorage ("remember me"). */
  private isRemembered(): boolean {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem(TOKEN_KEY) != null;
  }

  /**
   * Reset the absolute expiry window (used by the "Stay signed in" action),
   * keeping the current storage choice. Returns the new expiry timestamp.
   */
  extendSession(durationMs: number = SESSION_DURATION_MS): number {
    const expiresAt = Date.now() + durationMs;
    const token = this.getToken();
    if (token) this.setSession(token, this.isRemembered(), expiresAt);
    return expiresAt;
  }

  private async request<T>(method: string, path: string, body?: unknown, query?: Record<string, string>): Promise<T> {
    if (!this.baseUrl) {
      throw new SpalaHttpError('NEXT_PUBLIC_SPALA_BASE_URL is not set.', 0, null);
    }
    let url = `${this.baseUrl}${path}`;
    if (query) url += `?${new URLSearchParams(query).toString()}`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const payload = text ? JSON.parse(text) : undefined;
    if (!res.ok) {
      // A 401 on any authenticated call means the session is no longer valid.
      // Login/signup 401s mean "bad credentials" and are handled by the form.
      if (res.status === 401 && path !== '/login' && path !== '/signup') {
        this.onUnauthorized?.();
      }
      throw new SpalaHttpError(
        (payload && (payload.error || payload.message)) || `API error ${res.status}`,
        res.status,
        payload,
      );
    }
    return payload as T;
  }

  // Auth
  signup(body: SignupInput) { return this.request<AuthResult>('POST', '/signup', body); }
  login(body: LoginInput) { return this.request<AuthResult>('POST', '/login', body); }
  getMe() { return this.request<Users>('GET', '/me'); }
  updateMe(body: UpdateMeInput) { return this.request<Users>('PATCH', '/me', body); }

  // Pipeline stages
  listPipelineStages() { return this.request<PipelineStages[]>('GET', '/pipeline/stages'); }
  seedPipelineStages() { return this.request<PipelineStages[]>('POST', '/pipeline/stages/seed'); }
  createPipelineStage(body: CreatePipelineStagesInput) { return this.request<PipelineStages>('POST', '/pipeline/stages', body); }
  updatePipelineStage(id: number | string, body: Partial<CreatePipelineStagesInput>) { return this.request<PipelineStages>('PATCH', `/pipeline/stages/${id}`, body); }
  deletePipelineStage(id: number | string) { return this.request<unknown>('DELETE', `/pipeline/stages/${id}`); }

  // Deals
  listDeals() { return this.request<Deals[]>('GET', '/deals'); }
  getDeal(id: number | string) { return this.request<Deals>('GET', `/deals/${id}`); }
  createDeal(body: CreateDealsInput) { return this.request<Deals>('POST', '/deals', body); }
  updateDeal(id: number | string, body: UpdateDealsInput) { return this.request<Deals>('PATCH', `/deals/${id}`, body); }
  deleteDeal(id: number | string) { return this.request<unknown>('DELETE', `/deals/${id}`); }
  moveDeal(id: number | string, body: { stage_id: number; position?: number }) { return this.request<Deals>('POST', `/deals/${id}/move`, body); }
  winDeal(id: number | string, body: { stage_id: number }) { return this.request<Deals>('POST', `/deals/${id}/win`, body); }
  loseDeal(id: number | string, body: { stage_id: number; lost_reason?: string }) { return this.request<Deals>('POST', `/deals/${id}/lose`, body); }

  // Companies
  listCompanies() { return this.request<Companies[]>('GET', '/companies'); }
  getCompany(id: number | string) { return this.request<Companies>('GET', `/companies/${id}`); }
  createCompany(body: CreateCompaniesInput) { return this.request<Companies>('POST', '/companies', body); }
  updateCompany(id: number | string, body: Partial<CreateCompaniesInput>) { return this.request<Companies>('PATCH', `/companies/${id}`, body); }
  deleteCompany(id: number | string) { return this.request<unknown>('DELETE', `/companies/${id}`); }

  // Contacts
  listContacts() { return this.request<Contacts[]>('GET', '/contacts'); }
  getContact(id: number | string) { return this.request<Contacts>('GET', `/contacts/${id}`); }
  createContact(body: CreateContactsInput) { return this.request<Contacts>('POST', '/contacts', body); }
  updateContact(id: number | string, body: Partial<CreateContactsInput>) { return this.request<Contacts>('PATCH', `/contacts/${id}`, body); }
  deleteContact(id: number | string) { return this.request<unknown>('DELETE', `/contacts/${id}`); }

  // Tasks
  listTasks() { return this.request<Tasks[]>('GET', '/tasks'); }
  getTask(id: number | string) { return this.request<Tasks>('GET', `/tasks/${id}`); }
  createTask(body: CreateTasksInput) { return this.request<Tasks>('POST', '/tasks', body); }
  updateTask(id: number | string, body: Partial<CreateTasksInput>) { return this.request<Tasks>('PATCH', `/tasks/${id}`, body); }
  completeTask(id: number | string) { return this.request<Tasks>('POST', `/tasks/${id}/complete`); }
  deleteTask(id: number | string) { return this.request<unknown>('DELETE', `/tasks/${id}`); }

  // Meetings
  listMeetings() { return this.request<Meetings[]>('GET', '/meetings'); }
  getMeeting(id: number | string) { return this.request<Meetings>('GET', `/meetings/${id}`); }
  createMeeting(body: CreateMeetingsInput) { return this.request<Meetings>('POST', '/meetings', body); }
  updateMeeting(id: number | string, body: Partial<CreateMeetingsInput>) { return this.request<Meetings>('PATCH', `/meetings/${id}`, body); }
  deleteMeeting(id: number | string) { return this.request<unknown>('DELETE', `/meetings/${id}`); }

  // Projects
  listProjects() { return this.request<Projects[]>('GET', '/projects'); }
  getProject(id: number | string) { return this.request<Projects>('GET', `/projects/${id}`); }
  createProject(body: CreateProjectsInput) { return this.request<Projects>('POST', '/projects', body); }
  updateProject(id: number | string, body: Partial<CreateProjectsInput>) { return this.request<Projects>('PATCH', `/projects/${id}`, body); }
  deleteProject(id: number | string) { return this.request<unknown>('DELETE', `/projects/${id}`); }

  // Notes / Files / Comments (polymorphic, by parent)
  listNotes(parent_type: string, parent_id: string) { return this.request<Notes[]>('GET', '/notes', undefined, { parent_type, parent_id }); }
  createNote(body: CreateNotesInput) { return this.request<Notes>('POST', '/notes', body); }
  updateNote(id: number | string, body: { title?: string; content?: string }) { return this.request<Notes>('PATCH', `/notes/${id}`, body); }
  deleteNote(id: number | string) { return this.request<unknown>('DELETE', `/notes/${id}`); }
  listFiles(parent_type: string, parent_id: string) { return this.request<Files[]>('GET', '/files', undefined, { parent_type, parent_id }); }
  deleteFile(id: number | string) { return this.request<unknown>('DELETE', `/files/${id}`); }
  listComments(parent_type: string, parent_id: string) { return this.request<Comments[]>('GET', '/comments', undefined, { parent_type, parent_id }); }
  createComment(body: CreateCommentsInput) { return this.request<Comments>('POST', '/comments', body); }
  deleteComment(id: number | string) { return this.request<unknown>('DELETE', `/comments/${id}`); }

  // Activities
  listActivities() { return this.request<Activities[]>('GET', '/activities'); }

  // Notifications
  listNotifications() { return this.request<Notifications[]>('GET', '/notifications'); }
  readNotification(id: number | string) { return this.request<Notifications>('POST', `/notifications/${id}/read`); }
  readAllNotifications() { return this.request<unknown>('POST', '/notifications/read-all'); }
  deleteNotification(id: number | string) { return this.request<unknown>('DELETE', `/notifications/${id}`); }

  // Integrations (Slack + email notification settings)
  // NOTE: the backend for these lands with phase 9 (docs/backend/phase9-*).
  // GET redacts the Slack webhook secret and returns `slack_configured` instead.
  getIntegrations() { return this.request<IntegrationSettings>('GET', '/integrations'); }
  updateIntegrations(body: UpdateIntegrationsInput) { return this.request<IntegrationSettings>('PUT', '/integrations', body); }
  testIntegrations() { return this.request<{ ok: boolean }>('POST', '/integrations/test'); }

  // Tags
  listTags() { return this.request<Tags[]>('GET', '/tags'); }
  createTag(body: CreateTagsInput) { return this.request<Tags>('POST', '/tags', body); }
  deleteTag(id: number | string) { return this.request<unknown>('DELETE', `/tags/${id}`); }

  // Dashboard / reports / search
  dashboardPipeline() { return this.request<PipelineAggRow[]>('GET', '/dashboard/pipeline'); }
  dashboardSummary() { return this.request<StatusAggRow[]>('GET', '/dashboard/summary'); }
  reportLeadSources() { return this.request<SourceAggRow[]>('GET', '/reports/lead-sources'); }
  reportLostReasons() { return this.request<LostReasonAggRow[]>('GET', '/reports/lost-reasons'); }
  reportWonDeals() { return this.request<Deals[]>('GET', '/reports/won-deals'); }
  search(q: string) { return this.request<SearchResults>('GET', '/search', undefined, { q }); }
}

/** Shared singleton client. Token auto-hydrates from localStorage. */
export const api = new ApiClient();
