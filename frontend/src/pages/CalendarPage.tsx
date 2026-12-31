import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { StatusState } from '../components/StatusState';
import type { AttendancePolicy, CalendarDay } from '../types';

function currentMonth(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()).slice(0, 7);
}

export function CalendarPage() {
  const { token, user } = useAuth();
  const [month, setMonth] = useState(currentMonth);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [policy, setPolicy] = useState<AttendancePolicy | null>(null);
  const [dayDate, setDayDate] = useState('');
  const [dayType, setDayType] = useState<CalendarDay['dayType']>('HOLIDAY');
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canEditPolicy = user?.role === 'ADMIN';

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [calendarDays, attendancePolicy] = await Promise.all([
        api.calendarMonth(token, month),
        api.attendancePolicy(token),
      ]);
      setDays(calendarDays);
      setPolicy(attendancePolicy);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Calendar could not be loaded');
    } finally {
      setLoading(false);
    }
  }, [month, token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveDay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !dayDate) return;
    setSaving(true);
    setError('');
    try {
      await api.setCalendarDay(token, dayDate, dayType, label);
      setLabel('');
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Calendar change could not be saved');
    } finally {
      setSaving(false);
    }
  }

  async function removeDay(date: string) {
    if (!token) return;
    setError('');
    try {
      await api.removeCalendarDay(token, date);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Calendar override could not be removed');
    }
  }

  async function savePolicy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !policy) return;
    setSaving(true);
    setError('');
    try {
      const updated = await api.updateAttendancePolicy(token, {
        workStart: policy.workStart.slice(0, 5),
        workEnd: policy.workEnd.slice(0, 5),
        weeklyTargetHours: policy.weeklyTargetHours,
        lateThresholdMinutes: policy.lateThresholdMinutes,
        overtimeReviewHours: policy.overtimeReviewHours,
      });
      setPolicy(updated);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Attendance policy could not be saved');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <StatusState loading />;
  if (error && !policy) return <StatusState message={error} onRetry={() => void load()} />;

  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div><p className="eyebrow">Working days & holidays</p><h1>Office calendar</h1>
          <p className="muted">Saturdays and Sundays are off by default. Mark working Saturdays explicitly.</p></div>
        <label className="search-label">Month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="panel">
        <h2>Calendar overrides · {month}</h2>
        <form className="calendar-form" onSubmit={(event) => void saveDay(event)}>
          <label>Date<input type="date" required value={dayDate} onChange={(event) => setDayDate(event.target.value)} /></label>
          <label>Type<select value={dayType} onChange={(event) => setDayType(event.target.value as CalendarDay['dayType'])}>
            <option value="HOLIDAY">Holiday</option><option value="OFF_DAY">Off day</option><option value="WORKING_SATURDAY">Working Saturday</option>
          </select></label>
          <label>Label<input maxLength={160} value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Optional" /></label>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save override'}</button>
        </form>
        {days.length === 0 ? <p className="muted">No calendar overrides for this month.</p> : (
          <ul className="calendar-list">{days.map((day) => <li key={day.date}>
            <div><strong>{day.date}</strong><span>{day.dayType.replace('_', ' ')}{day.label ? ` · ${day.label}` : ''}</span></div>
            <button type="button" className="button button-secondary" onClick={() => void removeDay(day.date)}>Remove</button>
          </li>)}</ul>
        )}
      </section>
      {policy && <section className="panel">
        <h2>Attendance policy</h2>
        <p className="muted">Timezone: {policy.timezone}. Regular attendance is automatically closed at work end.</p>
        <form className="policy-form" onSubmit={(event) => void savePolicy(event)}>
          <label>Work starts<input type="time" required disabled={!canEditPolicy} value={policy.workStart.slice(0, 5)} onChange={(event) => setPolicy({ ...policy, workStart: event.target.value })} /></label>
          <label>Work ends<input type="time" required disabled={!canEditPolicy} value={policy.workEnd.slice(0, 5)} onChange={(event) => setPolicy({ ...policy, workEnd: event.target.value })} /></label>
          <label>Weekly target (hours)<input type="number" min={1} required disabled={!canEditPolicy} value={policy.weeklyTargetHours} onChange={(event) => setPolicy({ ...policy, weeklyTargetHours: Number(event.target.value) })} /></label>
          <label>Late threshold (minutes)<input type="number" min={0} required disabled={!canEditPolicy} value={policy.lateThresholdMinutes} onChange={(event) => setPolicy({ ...policy, lateThresholdMinutes: Number(event.target.value) })} /></label>
          <label>Overtime review window (hours)<input type="number" min={1} required disabled={!canEditPolicy} value={policy.overtimeReviewHours} onChange={(event) => setPolicy({ ...policy, overtimeReviewHours: Number(event.target.value) })} /></label>
          {canEditPolicy && <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save policy'}</button>}
        </form>
      </section>}
    </div>
  );
}
