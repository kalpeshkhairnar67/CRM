import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { StatusState } from '../components/StatusState';
import type { AttendanceHistory, AttendanceReview, AttendanceSummary, AttendanceTeamMember } from '../types';

function localDateInKolkata(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

function dateTimeLocal(value: string | null): string {
  const date = value ? new Date(value) : new Date();
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return `${localDateInKolkata(date)}T${time}`;
}

function formatIndiaDateTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function AttendancePage({ teamMode = false }: { teamMode?: boolean }) {
  const { token, user } = useAuth();
  const today = localDateInKolkata(new Date());
  const monthStart = `${today.slice(0, 7)}-01`;
  const previousWeekDay = new Date(`${today}T12:00:00Z`);
  previousWeekDay.setUTCDate(previousWeekDay.getUTCDate() - 7);
  const previousWeekDate = previousWeekDay.toISOString().slice(0, 10);
  const [history, setHistory] = useState<AttendanceHistory[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [previousWeekSummary, setPreviousWeekSummary] = useState<AttendanceSummary | null>(null);
  const [rangeFrom, setRangeFrom] = useState(monthStart);
  const [rangeTo, setRangeTo] = useState(today);
  const [team, setTeam] = useState<AttendanceTeamMember[]>([]);
  const [reviews, setReviews] = useState<AttendanceReview[]>([]);
  const [teamDate, setTeamDate] = useState(today);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [checkoutValues, setCheckoutValues] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const isHrAdmin = user?.role === 'ADMIN' || user?.role === 'HR';
  const canSeeTeam = isHrAdmin;

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [personalHistory, summaryData, previousSummary, teamRows, reviewRows] = await Promise.all([
        api.attendanceHistory(token, rangeFrom, rangeTo),
        api.attendanceSummary(token),
        api.attendanceSummary(token, previousWeekDate),
        teamMode && canSeeTeam ? api.attendanceTeam(token, teamDate) : Promise.resolve([]),
        isHrAdmin ? api.attendanceReviews(token) : Promise.resolve([]),
      ]);
      setHistory(personalHistory);
      setSummary(summaryData);
      setPreviousWeekSummary(previousSummary);
      setTeam(teamRows);
      setReviews(reviewRows);
      setCheckoutValues((existing) => {
        const values = { ...existing };
        reviewRows.forEach((review) => {
          values[review.id] ??= dateTimeLocal(review.checkedOutAt);
        });
        return values;
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Attendance records could not be loaded');
    } finally {
      setLoading(false);
    }
  }, [canSeeTeam, isHrAdmin, previousWeekDate, rangeFrom, rangeTo, teamDate, teamMode, token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function correct(review: AttendanceReview) {
    if (!token) return;
    const checkoutAt = checkoutValues[review.id];
    const reason = reasons[review.id]?.trim();
    if (!checkoutAt || !reason) {
      setError('Enter a corrected checkout time and reason before saving.');
      return;
    }
    setBusyId(review.id);
    setError('');
    try {
      await api.correctOvertime(token, review.id, new Date(`${checkoutAt}:00+05:30`).toISOString(), reason);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Correction could not be saved');
    } finally {
      setBusyId('');
    }
  }

  async function exportTeam() {
    if (!token) return;
    setError('');
    try {
      const blob = await api.attendanceTeamCsv(token, teamDate);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `attendance-${teamDate}.csv`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Attendance export could not be downloaded');
    }
  }

  const historyByDate = history.reduce<Record<string, { regular: number; overtime: number }>>((days, item) => {
    const date = localDateInKolkata(new Date(item.startedAt));
    const day = days[date] ?? { regular: 0, overtime: 0 };
    if (item.type === 'REGULAR') day.regular += item.durationSeconds;
    else day.overtime += item.durationSeconds;
    days[date] = day;
    return days;
  }, {});
  const visibleHistory = history.filter((item) => typeFilter === 'ALL' || item.type === typeFilter);
  const monthDays = Array.from({ length: Number(today.slice(8, 10)) }, (_, index) => {
    const date = `${today.slice(0, 8)}${String(index + 1).padStart(2, '0')}`;
    return { date, ...(historyByDate[date] ?? { regular: 0, overtime: 0 }) };
  });

  if (loading) return <StatusState loading />;
  if (error && history.length === 0 && team.length === 0) {
    return <StatusState message={error} onRetry={() => void load()} />;
  }

  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div><p className="eyebrow">Attendance records</p><h1>{teamMode ? 'Attendance overview' : 'My attendance'}</h1>
          <p className="muted">Attendance times are recorded in Asia/Kolkata. Regular hours stop at the scheduled work end.</p></div>
        <button type="button" className="button button-secondary" onClick={() => void load()}>Refresh</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}

      {teamMode && canSeeTeam && <section className="panel">
        <div className="panel-heading"><div><h2>Team status · {teamDate}</h2><p>Choose a day to inspect team attendance.</p></div>
          <div className="team-tools">
            <label className="search-label">Date<input type="date" value={teamDate} onChange={(event) => setTeamDate(event.target.value)} /></label>
            <button type="button" className="button button-secondary" onClick={() => setTeamDate(today)}>Today</button>
            <button type="button" className="button button-secondary" onClick={() => {
              const prior = new Date(`${today}T12:00:00Z`);
              prior.setUTCDate(prior.getUTCDate() - 7);
              setTeamDate(prior.toISOString().slice(0, 10));
            }}>Previous week</button>
            <button type="button" className="button button-secondary" onClick={() => void exportTeam()}>Export CSV</button>
          </div>
        </div>
        {team.length === 0 ? <p className="muted">No active employees were found.</p> : (
          <div className="table-scroll"><table className="data-table">
            <thead><tr><th>Employee</th><th>Role</th><th>Status</th><th>Work mode</th><th>Check-in</th></tr></thead>
            <tbody>{team.map((member) => <tr key={member.userId}>
              <td><strong>{member.displayName}</strong><small>{member.employeeId}</small></td>
              <td>{member.role.replace('_', ' ')}</td>
              <td><span className={`status-pill status-${member.status.toLowerCase()}`}>{member.status || '—'}</span></td>
              <td>{member.workMode ?? '—'}</td>
              <td>{member.startedAt ? new Intl.DateTimeFormat([], { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date(member.startedAt)) : '—'}</td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>}

      <section className="panel">
        <div className="panel-heading"><div><h2>My sessions · {rangeFrom} to {rangeTo}</h2><p>Regular and overtime are tracked separately.</p></div>
          <div className="team-tools">
            <label className="search-label">From<input type="date" value={rangeFrom} onChange={(event) => setRangeFrom(event.target.value)} /></label>
            <label className="search-label">To<input type="date" value={rangeTo} onChange={(event) => setRangeTo(event.target.value)} /></label>
            <label className="search-label">Segment<select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="ALL">All segments</option><option value="REGULAR">Regular</option><option value="OVERTIME">Overtime</option>
            </select></label>
          </div>
        </div>
        {summary && <div className="attendance-summary-cards">
          <div><span>Regular today</span><strong>{formatDuration(summary.regularSecondsToday)}</strong></div>
          <div><span>Regular this week</span><strong>{formatDuration(summary.regularSecondsThisWeek)}</strong></div>
          <div><span>Overtime this week</span><strong>{formatDuration(summary.overtimeSecondsThisWeek)}</strong></div>
          <div><span>Weekly target</span><strong>{formatDuration(summary.weeklyTargetSeconds)}</strong></div>
          <div><span>Remaining regular time</span><strong>{formatDuration(Math.max(0, summary.weeklyTargetSeconds - summary.regularSecondsThisWeek))}</strong></div>
          <div><span>Previous week overtime</span><strong>{formatDuration(previousWeekSummary?.overtimeSecondsThisWeek ?? 0)}</strong></div>
        </div>}
        <h3 className="chart-title">Regular hours by day</h3>
        <div className="monthly-chart" role="img" aria-label="Regular attendance hours by day this month">
          {monthDays.map((day) => <div className="chart-column" key={day.date} title={`${day.date}: ${formatDuration(day.regular)}`}>
            <i style={{ height: `${Math.min(100, day.regular / 324)}%` }} />
            <small>{Number(day.date.slice(8, 10))}</small>
          </div>)}
        </div>
        {visibleHistory.length === 0 ? <p className="muted">No attendance sessions match this filter.</p> : (
          <div className="table-scroll"><table className="data-table">
            <thead><tr><th>Check-in</th><th>Check-out</th><th>Segment</th><th>Work mode</th><th>Duration</th><th>Review</th></tr></thead>
            <tbody>{visibleHistory.map((item) => <tr key={item.id}>
              <td>{formatIndiaDateTime(item.startedAt)}</td>
              <td>{item.checkedOutAt ? formatIndiaDateTime(item.checkedOutAt) : 'Open'}</td>
              <td>{item.type}</td>
              <td>{item.workMode}</td>
              <td>{formatDuration(item.durationSeconds)}</td>
              <td>{item.reviewRequired ? 'Awaiting HR/Admin' : '—'}</td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>

      {isHrAdmin && <section className="panel">
        <h2>Overtime review queue</h2>
        {reviews.length === 0 ? <p className="muted">No overtime sessions require review.</p> : (
          <div className="review-list">{reviews.map((review) => (
            <article className="review-card" key={review.id}>
              <div><strong>{review.displayName}</strong><small>{review.employeeId} · {review.workMode} · Started {formatIndiaDateTime(review.startedAt)}</small>
                <span>Current duration: {review.checkedOutAt ? formatDuration(review.durationSeconds) : 'Open session'}</span></div>
              <label>Correct checkout<input type="datetime-local" value={checkoutValues[review.id] ?? ''} onChange={(event) => setCheckoutValues((values) => ({ ...values, [review.id]: event.target.value }))} /></label>
              <label>Reason<input maxLength={500} value={reasons[review.id] ?? ''} onChange={(event) => setReasons((values) => ({ ...values, [review.id]: event.target.value }))} /></label>
              <button type="button" className="button button-primary" disabled={busyId === review.id} onClick={() => void correct(review)}>
                {busyId === review.id ? 'Saving…' : 'Apply correction'}
              </button>
            </article>
          ))}</div>
        )}
      </section>}
    </div>
  );
}
