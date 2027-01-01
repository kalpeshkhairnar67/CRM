import type { AttendanceHistory, AttendancePolicy, AttendanceReview, AttendanceSummary, AttendanceTeamMember, AttendanceWorkMode, AuthResponse, CalendarDay, ChatMessage, CollectionLink, CollectionSubmission, ComplaintRecord, ConversationSummary, CreatedCollectionLink, DailyReport, DashboardData, DirectoryUser, EmployeeProfile, EmployeeProfileContactPayload, EmployeeProfileUpdatePayload, FeedRecord, FinanceAccount, FinanceSummary, FinanceTransaction, HiringCandidate, HrFile, LeaveBalance, LeavePolicy, LeaveRequestRecord, LeaveStatus, LeaveType, NotificationItem, OnboardingRecord, PerformanceRecord, ProjectFile, ProjectRecord, PublicCollectionForm, SetupPayload, TaskComment, TaskRecord, UnreadCounts, UserCreatePayload, UserProfile, UserUpdatePayload } from '../types';
import { retryUnauthorized } from './retry';

export type ApiError = Error & { status?: number };

const apiBaseUrl = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api').replace(/\/$/, '');
const webSocketEndpoint = new URL(apiBaseUrl, window.location.origin);
export const webSocketUrl = `${webSocketEndpoint.protocol === 'https:' ? 'wss:' : 'ws:'}//${webSocketEndpoint.host}/ws`;
let refreshInFlight: Promise<AuthResponse> | null = null;
const REQUEST_TIMEOUT_MS = 30000;

async function request<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const response = await send(path, token, init);
  const authenticatedResponse = await retryUnauthorized(
    response,
    Boolean(token),
    (refreshedToken) => send(path, refreshedToken, init),
    refreshSession,
    () => window.dispatchEvent(new Event('sargcrm:session-expired')),
  );
  return parseResponse<T>(authenticatedResponse);
}

async function send(path: string, token: string | undefined, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (init.signal) {
    if (init.signal.aborted) controller.abort();
    else init.signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    return await fetch(`${apiBaseUrl}${path}`, { ...init, credentials: 'include', headers, signal: controller.signal });
  } catch (cause) {
    const timedOut = cause instanceof DOMException && cause.name === 'AbortError' && !init.signal?.aborted;
    const error = new Error(timedOut ? 'The server took too long to respond' : 'Cannot connect to server') as ApiError;
    error.status = 0;
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await responseError(response);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function responseError(response: Response): Promise<ApiError> {
  let message = `Request failed with status ${response.status}`;
  try {
    const payload = (await response.json()) as { message?: string; error?: string };
    message = payload.message ?? payload.error ?? message;
  } catch {
    // Keep the HTTP status message for non-JSON responses.
  }
  const error = new Error(message) as ApiError;
  error.status = response.status;
  return error;
}

function refreshSession(): Promise<AuthResponse> {
  if (!refreshInFlight) {
    refreshInFlight = send('/auth/refresh', undefined, { method: 'POST' })
      .then(parseResponse<AuthResponse>)
      .then((result) => {
        window.dispatchEvent(new CustomEvent<AuthResponse>('sargcrm:session-refreshed', { detail: result }));
        return result;
      })
      .finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

export const api = {
  login: (username: string, password: string) =>
    request<AuthResponse>('/auth/login', undefined, { method: 'POST', body: JSON.stringify({ username, password }) }),
  setup: (payload: SetupPayload) =>
    request<AuthResponse>('/setup', undefined, { method: 'POST', body: JSON.stringify(payload) }),
  me: (token: string) => request<{ user: UserProfile }>('/auth/me', token),
  refresh: () => request<AuthResponse>('/auth/refresh', undefined, { method: 'POST' }),
  dashboard: (token: string) => request<DashboardData>('/dashboard', token),
  logout: (token: string) => request<void>('/auth/logout', token, { method: 'POST' }),
  changePassword: (token: string, currentPassword: string, newPassword: string) =>
    request<void>('/auth/password', token, { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  users: (token: string, search = '') =>
    request<UserProfile[]>(`/users${search ? `?search=${encodeURIComponent(search)}` : ''}`, token),
  createUser: (token: string, payload: UserCreatePayload) =>
    request<UserProfile>('/users', token, { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (token: string, userId: string, payload: UserUpdatePayload) =>
    request<UserProfile>(`/users/${encodeURIComponent(userId)}`, token, { method: 'PUT', body: JSON.stringify(payload) }),
  employeeProfile: (token: string, userId: string) =>
    request<EmployeeProfile>(`/profiles/${encodeURIComponent(userId)}`, token),
  updateEmployeeProfileContact: (token: string, userId: string, payload: EmployeeProfileContactPayload) =>
    request<EmployeeProfile>(`/profiles/${encodeURIComponent(userId)}/contact`, token, { method: 'PUT', body: JSON.stringify(payload) }),
  updateEmployeeProfile: (token: string, userId: string, payload: EmployeeProfileUpdatePayload) =>
    request<EmployeeProfile>(`/profiles/${encodeURIComponent(userId)}`, token, { method: 'PUT', body: JSON.stringify(payload) }),
  employeeProfileFiles: (token: string, userId: string) =>
    request<HrFile[]>(`/profiles/${encodeURIComponent(userId)}/files`, token),
  uploadEmployeeProfileFile: (token: string, userId: string, file: File, onProgress?: (percent: number) => void) =>
    uploadHrFile(`/profiles/${encodeURIComponent(userId)}/files`, token, file, onProgress),
  employeeProfileFile: (token: string, fileId: string) =>
    download(`/profiles/files/${encodeURIComponent(fileId)}`, token),
  resetUserPassword: (token: string, userId: string) =>
    request<{ temporaryPassword: string }>(`/users/${encodeURIComponent(userId)}/reset-password`, token, { method: 'POST' }),
  checkIn: (token: string, workMode: AttendanceWorkMode = 'WFO') =>
    request<AttendanceSummary>('/attendance/check-in', token, { method: 'POST', body: JSON.stringify({ workMode }) }),
  checkOut: (token: string) => request<AttendanceSummary>('/attendance/check-out', token, { method: 'POST' }),
  attendanceHistory: (token: string, from: string, to: string) =>
    request<AttendanceHistory[]>(`/attendance/history?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, token),
  attendanceTeam: (token: string, date: string) =>
    request<AttendanceTeamMember[]>(`/attendance/team?date=${encodeURIComponent(date)}`, token),
  attendanceTeamCsv: (token: string, date: string) =>
    download(`/attendance/team/export?date=${encodeURIComponent(date)}`, token, 'text/csv'),
  attendanceSummary: (token: string, weekOf?: string) =>
    request<AttendanceSummary>(`/attendance/summary${weekOf ? `?weekOf=${encodeURIComponent(weekOf)}` : ''}`, token),
  attendanceReviews: (token: string) => request<AttendanceReview[]>('/attendance/reviews', token),
  correctOvertime: (token: string, sessionId: string, correctedCheckOutAt: string, reason: string) =>
    request<AttendanceHistory>(`/attendance/${encodeURIComponent(sessionId)}/correction`, token, {
      method: 'PUT',
      body: JSON.stringify({ correctedCheckOutAt, reason }),
    }),
  attendancePolicy: (token: string) => request<AttendancePolicy>('/attendance/policy', token),
  updateAttendancePolicy: (token: string, policy: Omit<AttendancePolicy, 'timezone'>) =>
    request<AttendancePolicy>('/attendance/policy', token, { method: 'PUT', body: JSON.stringify(policy) }),
  calendarMonth: (token: string, month: string) =>
    request<CalendarDay[]>(`/calendar?month=${encodeURIComponent(month)}`, token),
  setCalendarDay: (token: string, date: string, dayType: CalendarDay['dayType'], label: string) =>
    request<CalendarDay>(`/calendar/${encodeURIComponent(date)}`, token, {
      method: 'PUT',
      body: JSON.stringify({ dayType, label }),
    }),
  removeCalendarDay: (token: string, date: string) =>
    request<void>(`/calendar/${encodeURIComponent(date)}`, token, { method: 'DELETE' }),
  leaveBalances: (token: string, year: number, userId?: string) =>
    request<LeaveBalance[]>(`/leave/balances?year=${year}${userId ? `&userId=${encodeURIComponent(userId)}` : ''}`, token),
  leaveRequests: (token: string) => request<LeaveRequestRecord[]>('/leave/requests', token),
  applyForLeave: (
    token: string,
    payload: { leaveType: LeaveType; startDate: string; endDate: string; reason: string },
    certificate?: File
  ) => {
    const form = new FormData();
    form.append('request', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (certificate) form.append('medicalCertificate', certificate);
    return request<LeaveRequestRecord>('/leave/requests', token, { method: 'POST', body: form });
  },
  decideLeave: (token: string, requestId: string, status: Exclude<LeaveStatus, 'PENDING'>, note: string) =>
    request<LeaveRequestRecord>(`/leave/requests/${encodeURIComponent(requestId)}/decision`, token, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    }),
  leavePolicy: (token: string) => request<LeavePolicy>('/leave/policy', token),
  updateLeavePolicy: (token: string, policy: LeavePolicy) =>
    request<LeavePolicy>('/leave/policy', token, { method: 'PUT', body: JSON.stringify(policy) }),
  leaveAttachment: (token: string, attachmentId: string) =>
    download(`/leave/attachments/${encodeURIComponent(attachmentId)}`, token),
  conversations: (token: string) => request<ConversationSummary[]>('/messages/conversations', token),
  messageDirectory: (token: string) => request<DirectoryUser[]>('/messages/directory', token),
  openConversation: (token: string, recipientId: string) =>
    request<ConversationSummary>('/messages/conversations', token, {
      method: 'POST',
      body: JSON.stringify({ recipientId }),
    }),
  conversationMessages: (token: string, conversationId: string, before?: string, limit?: number) =>
    request<ChatMessage[]>(`/messages/conversations/${encodeURIComponent(conversationId)}`
      + `?${before ? `before=${encodeURIComponent(before)}&` : ''}${limit ? `limit=${limit}` : ''}`, token),
  sendMessage: (token: string, conversationId: string, body: string, attachment?: File) => {
    const form = new FormData();
    form.append('body', body);
    if (attachment) form.append('attachment', attachment);
    return request<ChatMessage>(`/messages/conversations/${encodeURIComponent(conversationId)}`, token, {
      method: 'POST',
      body: form,
    });
  },
  messageAttachment: (token: string, attachmentId: string) =>
    download(`/messages/attachments/${encodeURIComponent(attachmentId)}`, token),
  markMessageRead: (token: string, messageId: string) =>
    request<void>(`/messages/${encodeURIComponent(messageId)}/read`, token, { method: 'PUT' }),
  notifications: (token: string) => request<NotificationItem[]>('/notifications', token),
  unreadCounts: (token: string) => request<UnreadCounts>('/notifications/unread-count', token),
  markNotificationRead: (token: string, id: string) =>
    request<void>(`/notifications/${encodeURIComponent(id)}/read`, token, { method: 'PUT' }),
  markAllNotificationsRead: (token: string) =>
    request<void>('/notifications/read-all', token, { method: 'PUT' }),
  feed: (token: string) => request<FeedRecord[]>('/feed', token),
  createFeed: (
    token: string,
    payload: { title: string; startsAt: string; place: string; description: string }
  ) => request<FeedRecord>('/feed', token, { method: 'POST', body: JSON.stringify(payload) }),
  deleteFeed: (token: string, id: string) =>
    request<void>(`/feed/${encodeURIComponent(id)}`, token, { method: 'DELETE' }),
  projects: (token: string) => request<ProjectRecord[]>('/projects', token),
  createProject: (token: string, payload: {
    name: string; client: string; projectManagerId?: string; teamLeaderId?: string;
    startDate: string; endDate?: string; description: string; requirements: string;
    memberIds: string[]; modules: string[];
  }) => request<ProjectRecord>('/projects', token, { method: 'POST', body: JSON.stringify(payload) }),
  updateProjectStatus: (token: string, projectId: string, status: ProjectRecord['status']) =>
    request<ProjectRecord>(`/projects/${encodeURIComponent(projectId)}/status`, token, {
      method: 'PUT', body: JSON.stringify({ status }),
    }),
  updateProjectModuleStatus: (
    token: string,
    projectId: string,
    moduleId: string,
    status: ProjectRecord['modules'][number]['status']
  ) => request<ProjectRecord['modules'][number]>(
    `/projects/${encodeURIComponent(projectId)}/modules/${encodeURIComponent(moduleId)}/status`,
    token,
    { method: 'PUT', body: JSON.stringify({ status }) },
  ),
  projectTasks: (token: string, projectId?: string) =>
    request<TaskRecord[]>(`/tasks${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`, token),
  createTask: (token: string, payload: {
    projectId: string; assigneeId: string; title: string; priority: string;
    dueDate?: string; description?: string;
  }) => request<TaskRecord>('/tasks', token, { method: 'POST', body: JSON.stringify(payload) }),
  updateTaskStatus: (token: string, taskId: string, status: TaskRecord['status']) =>
    request<TaskRecord>(`/tasks/${encodeURIComponent(taskId)}/status`, token, {
      method: 'PUT', body: JSON.stringify({ status }),
    }),
  taskComments: (token: string, taskId: string) =>
    request<TaskComment[]>(`/tasks/${encodeURIComponent(taskId)}/comments`, token),
  addTaskComment: (token: string, taskId: string, body: string) =>
    request<TaskComment>(`/tasks/${encodeURIComponent(taskId)}/comments`, token, {
      method: 'POST', body: JSON.stringify({ body }),
    }),
  dailyReports: (token: string, projectId?: string) =>
    request<DailyReport[]>(`/daily-reports${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`, token),
  createDailyReport: (token: string, payload: {
    projectId: string; reportDate: string; workDone: string; hours: number; blockers: string; nextPlan: string;
  }) => request<DailyReport>('/daily-reports', token, { method: 'POST', body: JSON.stringify(payload) }),
  projectFiles: (token: string, projectId: string) =>
    request<ProjectFile[]>(`/projects/${encodeURIComponent(projectId)}/files`, token),
  uploadProjectFile: (token: string, projectId: string, file: File, onProgress?: (percent: number) => void) =>
    uploadFile(`/projects/${encodeURIComponent(projectId)}/files`, token, file, onProgress),
  taskFiles: (token: string, taskId: string) =>
    request<ProjectFile[]>(`/tasks/${encodeURIComponent(taskId)}/files`, token),
  uploadTaskFile: (token: string, taskId: string, file: File, onProgress?: (percent: number) => void) =>
    uploadFile(`/tasks/${encodeURIComponent(taskId)}/files`, token, file, onProgress),
  reportFiles: (token: string, reportId: string) =>
    request<ProjectFile[]>(`/daily-reports/${encodeURIComponent(reportId)}/files`, token),
  uploadReportFile: (token: string, reportId: string, file: File, onProgress?: (percent: number) => void) =>
    uploadFile(`/daily-reports/${encodeURIComponent(reportId)}/files`, token, file, onProgress),
  projectFile: (token: string, fileId: string) =>
    download(`/files/${encodeURIComponent(fileId)}`, token),
  complaints: (token: string) => request<ComplaintRecord[]>('/complaints', token),
  submitComplaint: (token: string, payload: {
    category: string; subject: string; description: string; urgency: ComplaintRecord['urgency']; anonymous: boolean;
  }) => request<ComplaintRecord>('/complaints', token, { method: 'POST', body: JSON.stringify(payload) }),
  decideComplaint: (
    token: string,
    complaintId: string,
    status: ComplaintRecord['status'],
    resolution: string
  ) => request<ComplaintRecord>(`/complaints/${encodeURIComponent(complaintId)}/decision`, token, {
    method: 'PUT', body: JSON.stringify({ status, resolution }),
  }),
  performance: (token: string) => request<PerformanceRecord[]>('/performance', token),
  addPerformanceReview: (token: string, userId: string, rating: number, review: string) =>
    request<PerformanceRecord>(`/performance/${encodeURIComponent(userId)}/reviews`, token, {
      method: 'POST', body: JSON.stringify({ rating, review }),
    }),
  hiringCandidates: (token: string) => request<HiringCandidate[]>('/hiring/candidates', token),
  createHiringCandidate: (token: string, payload: {
    fullName: string; email: string; phone: string; jobTitle: string; experienceYears: number; skills: string; source: string;
  }) => request<HiringCandidate>('/hiring/candidates', token, { method: 'POST', body: JSON.stringify(payload) }),
  updateHiringStatus: (token: string, candidateId: string, status: HiringCandidate['status']) =>
    request<HiringCandidate>(`/hiring/candidates/${encodeURIComponent(candidateId)}/status`, token, {
      method: 'PUT', body: JSON.stringify({ status }),
    }),
  candidateFiles: (token: string, candidateId: string) =>
    request<HrFile[]>(`/hiring/candidates/${encodeURIComponent(candidateId)}/files`, token),
  uploadCandidateFile: (token: string, candidateId: string, file: File) =>
    uploadHrFile(`/hiring/candidates/${encodeURIComponent(candidateId)}/files`, token, file),
  onboardings: (token: string) => request<OnboardingRecord[]>('/onboarding', token),
  createOnboarding: (token: string, payload: { userId: string; startDate: string; checklist: string[] }) =>
    request<OnboardingRecord>('/onboarding', token, { method: 'POST', body: JSON.stringify(payload) }),
  updateOnboardingItem: (token: string, onboardingId: string, itemId: string, completed: boolean) =>
    request<OnboardingRecord>(`/onboarding/${encodeURIComponent(onboardingId)}/items/${encodeURIComponent(itemId)}`, token, {
      method: 'PUT', body: JSON.stringify({ completed }),
    }),
  uploadOnboardingFile: (token: string, onboardingId: string, file: File) =>
    uploadHrFile(`/onboarding/${encodeURIComponent(onboardingId)}/files`, token, file),
  hrFile: (token: string, fileId: string) => download(`/hr/files/${encodeURIComponent(fileId)}`, token),
  financeAccounts: (token: string) => request<FinanceAccount[]>('/finance/accounts', token),
  createFinanceAccount: (token: string, payload: {
    companyName: string; accountNumber: string; upiId: string; openingBalance: number;
  }) => request<FinanceAccount>('/finance/accounts', token, { method: 'POST', body: JSON.stringify(payload) }),
  financeTransactions: (token: string, accountId: string) =>
    request<FinanceTransaction[]>(`/finance/accounts/${encodeURIComponent(accountId)}/transactions`, token),
  addFinanceTransaction: (token: string, accountId: string, payload: {
    transactionType: FinanceTransaction['transactionType']; category: string; description: string;
    counterparty: string; amount: number; paymentMode: string; transactionDate: string;
  }) => request<FinanceTransaction>(`/finance/accounts/${encodeURIComponent(accountId)}/transactions`, token, {
    method: 'POST', body: JSON.stringify(payload),
  }),
  financeSummary: (token: string, from: string, to: string) =>
    request<FinanceSummary>(`/finance/summary?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, token),
  collectionLinks: (token: string) => request<CollectionLink[]>('/collection/links', token),
  createCollectionLink: (token: string, payload: {
    title: string; category: CollectionLink['category']; expiresInHours: number; executiveName: string;
  }) => request<CreatedCollectionLink>('/collection/links', token, {
    method: 'POST', body: JSON.stringify(payload),
  }),
  revokeCollectionLink: (token: string, linkId: string) =>
    request<void>(`/collection/links/${encodeURIComponent(linkId)}`, token, { method: 'DELETE' }),
  collectionSubmissions: (token: string) => request<CollectionSubmission[]>('/collection/submissions', token),
  collectionFile: (token: string, fileId: string) => download(`/collection/files/${encodeURIComponent(fileId)}`, token),
  publicCollectionForm: (token: string) =>
    request<PublicCollectionForm>(`/public/collection/${encodeURIComponent(token)}`),
  submitCollection: (token: string, payload: {
    customerName: string; email: string; phone: string; place: string; company: string;
    purpose: string; budget: string; timeline: string; details: string; extraFields: Record<string, string>;
  }, photo?: File) => {
    const form = new FormData();
    form.append('submission', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (photo) form.append('photo', photo);
    return request<CollectionSubmission>(`/public/collection/${encodeURIComponent(token)}`, undefined, {
      method: 'POST', body: form,
    });
  },
};

function requestUpload<T>(path: string, token: string, form: FormData, onProgress?: (percent: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${apiBaseUrl}${path}`);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.timeout = REQUEST_TIMEOUT_MS * 4;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve((xhr.status === 204 ? undefined : JSON.parse(xhr.responseText)) as T);
        } catch {
          reject(new Error('Unexpected server response'));
        }
        return;
      }
      let message = `Request failed with status ${xhr.status}`;
      try {
        const payload = JSON.parse(xhr.responseText) as { message?: string; error?: string };
        message = payload.message ?? payload.error ?? message;
      } catch {
        // Keep the HTTP status message for non-JSON responses.
      }
      const error = new Error(message) as ApiError;
      error.status = xhr.status;
      reject(error);
    };
    xhr.onerror = () => {
      const error = new Error('Cannot connect to server') as ApiError;
      error.status = 0;
      reject(error);
    };
    xhr.ontimeout = () => {
      const error = new Error('The server took too long to respond') as ApiError;
      error.status = 0;
      reject(error);
    };
    xhr.send(form);
  });
}

function uploadFile(path: string, token: string, file: File, onProgress?: (percent: number) => void): Promise<ProjectFile> {
  const form = new FormData();
  form.append('file', file);
  return requestUpload<ProjectFile>(path, token, form, onProgress);
}

function uploadHrFile(path: string, token: string, file: File, onProgress?: (percent: number) => void): Promise<HrFile> {
  const form = new FormData();
  form.append('file', file);
  return requestUpload<HrFile>(path, token, form, onProgress);
}

async function download(path: string, token: string, accept = 'application/octet-stream'): Promise<Blob> {
  const init: RequestInit = { headers: { Accept: accept } };
  const response = await send(path, token, init);
  const authenticatedResponse = await retryUnauthorized(
    response,
    true,
    (refreshedToken) => send(path, refreshedToken, init),
    refreshSession,
    () => window.dispatchEvent(new Event('sargcrm:session-expired')),
  );
  if (!authenticatedResponse.ok) throw await responseError(authenticatedResponse);
  return authenticatedResponse.blob();
}
