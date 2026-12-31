import { ArrowRight, Bell, CalendarDays, ClipboardList, Clock, HandCoins, ListChecks, MessageSquare, MessageSquareWarning, ShieldCheck, TrendingUp, UserPlus, UsersRound, Wallet } from 'lucide-react';
import type { ComponentType } from 'react';
import { useLocation } from 'react-router-dom';
import { EmptyState } from '../components/StatusState';
import { useAuth } from '../auth/AuthContext';
import type { Role } from '../types';

const ALL_ROLES: Role[] = ['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER', 'EMPLOYEE'];
const MANAGER_ROLES: Role[] = ['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER'];

interface ModuleDefinition {
  title: string;
  eyebrow: string;
  description: string;
  icon: ComponentType<{ size?: number | string }>;
  accent: 'blue' | 'violet' | 'green' | 'orange' | 'pink';
  roles: Role[];
  capabilities: string[];
}

const modules: Record<string, ModuleDefinition> = {
  notifications: { title: 'Notifications', eyebrow: 'Stay informed', description: 'Review every update, decision and assignment that concerns your role.', icon: Bell, accent: 'blue', roles: ALL_ROLES, capabilities: ['Read updates for your assigned scope', 'See decision and assignment history', 'Unread items are always separated'] },
  messages: { title: 'Messages', eyebrow: 'Conversations', description: 'General and private conversations between authorised participants.', icon: MessageSquare, accent: 'violet', roles: ALL_ROLES, capabilities: ['General and private threads', 'Only authorised participants', 'Group chats per project scope'] },
  hiring: { title: 'Hiring', eyebrow: 'Talent pipeline', description: 'Job posts, applicants, interviews, stages and full activity history.', icon: UserPlus, accent: 'green', roles: ['ADMIN', 'HR'], capabilities: ['Manage job posts and applicants', 'Track interview stages', 'Full hiring activity history'] },
  onboarding: { title: 'Onboarding', eyebrow: 'New joiners', description: 'Employee profiles, joining dates, documents and checklist ownership.', icon: ClipboardList, accent: 'orange', roles: ['ADMIN', 'HR'], capabilities: ['Profile and joining details', 'Document collection checklist', 'Task ownership for HR'] },
  leave: { title: 'Leave management', eyebrow: 'Time off', description: 'Leave applications, balances, approvals and complete history.', icon: CalendarDays, accent: 'blue', roles: ALL_ROLES, capabilities: ['Apply for leave and see balances', 'Approval workflow by role', 'Complete leave history'] },
  attendance: { title: 'My attendance', eyebrow: 'Your time', description: 'Regular time, overtime, weekly progress and monthly history.', icon: Clock, accent: 'violet', roles: ALL_ROLES, capabilities: ['Check in and check out', 'Regular and overtime tracking', 'Monthly history records'] },
  'attendance-overview': { title: 'Attendance overview', eyebrow: 'Team time', description: 'Team status, previous week, login records and authorised export.', icon: UsersRound, accent: 'green', roles: MANAGER_ROLES, capabilities: ['Team status for today', 'Previous week comparison', 'Authorised data export'] },
  tasks: { title: 'Tasks & reports', eyebrow: 'Delivery', description: 'Scoped tasks, comments, daily reports, blockers and next plans.', icon: ListChecks, accent: 'orange', roles: ALL_ROLES, capabilities: ['Task lists scoped to your role', 'Daily reports with blockers', 'Next-plan tracking'] },
  performance: { title: 'Performance', eyebrow: 'Growth', description: 'Ratings, averages, recognition and complete history.', icon: TrendingUp, accent: 'pink', roles: MANAGER_ROLES, capabilities: ['Ratings and averages', 'Recognition notes', 'Complete review history'] },
  accounts: { title: 'Accounts', eyebrow: 'Finance', description: 'Project value, advances, expenses, balances, profit and audit.', icon: Wallet, accent: 'blue', roles: ['ADMIN'], capabilities: ['Project value and advances', 'Expense and balance tracking', 'Profit and audit overview'] },
  collection: { title: 'Executive collection', eyebrow: 'Public intake', description: 'One-time links, public submissions, photos and received data.', icon: HandCoins, accent: 'violet', roles: ['ADMIN'], capabilities: ['Generate one-time links', 'Review public submissions', 'Photos and received data'] },
  complaints: { title: 'Complaints & feedback', eyebrow: 'Workplace', description: 'Open, review, reply and close workplace feedback.', icon: MessageSquareWarning, accent: 'orange', roles: ALL_ROLES, capabilities: ['Raise and track complaints', 'Review and reply by role', 'Close with resolution notes'] },
};

export function ModulePage() {
  const { user } = useAuth();
  const location = useLocation();
  const key = location.pathname.slice(1);
  const definition = modules[key] ?? modules.notifications;
  const Icon = definition.icon;

  return (
    <div className="page-stack">
      <section className={`module-hero module-${definition.accent}`}>
        <div className="module-hero-icon"><Icon size={20} /></div>
        <p className="hero-eyebrow">{definition.eyebrow}</p>
        <h1>{definition.title}</h1>
        <p>{definition.description}</p>
      </section>
      <div className="module-content-grid">
        <section className="panel">
          <h2>What this module covers</h2>
          <ul className="capability-list">
            {definition.capabilities.map((capability) => (
              <li key={capability}>
                <span className="capability-check"><ShieldCheck size={14} /></span>
                {capability}
                <ArrowRight size={13} />
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2>Records</h2>
          <EmptyState title="No records loaded" message={`Connect the CRM server to load ${definition.title.toLowerCase()} for your ${user?.role.replace('_', ' ') ?? ''} scope. This preview never shows sample records.`} />
        </section>
      </div>
    </div>
  );
}
