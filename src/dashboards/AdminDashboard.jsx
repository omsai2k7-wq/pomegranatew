import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  ClipboardList,
  Database,
  Download,
  FileText,
  RefreshCw,
  RotateCcw,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { demoDataService, requestService, userService } from '../services/index.js';
import { ALLOWED_STATUS_TRANSITIONS, COLLECTION_NAMES, REQUEST_STATUSES } from '../utils/constants.js';
import { downloadCsv } from '../utils/csv.js';
import { formatDateTime } from '../utils/date.js';
import { DataTable } from '../components/DataTable.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { LoadingState } from '../components/EmptyState.jsx';

const AnalyticsCharts = lazy(() =>
  import('../components/AnalyticsCharts.jsx').then((m) => ({ default: m.AnalyticsCharts }))
);
const NetworkMap = lazy(() =>
  import('../components/NetworkMap.jsx').then((m) => ({ default: m.NetworkMap }))
);

export function AdminDashboard() {
  const { store, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('analytics');
  const [confirmMode, setConfirmMode] = useState(null); // 'restore' | 'reset' | { type: 'suspend', user }
  const [articleForm, setArticleForm] = useState({ title: '', category: 'Donation Basics', summary: '', content: '' });
  const [faqForm, setFaqForm] = useState({ category: 'General', question: '', answer: '' });

  const metrics = useMemo(() => {
    const donors = store.donors || [];
    const requests = store.bloodRequests || [];
    const fulfilled = requests.filter((r) => r.status === 'Fulfilled').length;
    return {
      totalDonors: donors.length,
      totalRequests: requests.length,
      recordedDonations: (store.donations || []).length,
      activeVolunteers: (store.volunteers || []).filter((v) => v.available).length,
      completionRate: requests.length ? Math.round((fulfilled / requests.length) * 100) : 0,
    };
  }, [store]);

  const mapPoints = useMemo(
    () => [
      ...(store.bloodBanks || []).map((b) => ({
        id: b.id,
        lat: b.lat,
        lng: b.lng,
        title: b.name,
        subtitle: `Blood Bank · ${b.city}`,
        kind: 'blood_bank',
      })),
      ...(store.hospitals || []).map((h) => ({
        id: h.id,
        lat: h.lat,
        lng: h.lng,
        title: h.name,
        subtitle: `Hospital · ${h.city}`,
        kind: 'hospital',
      })),
    ],
    [store.bloodBanks, store.hospitals]
  );

  const navItems = [
    { id: 'analytics', label: 'Impact Analytics & Map', icon: BarChart3 },
    { id: 'users', label: 'Users & Accounts', icon: Users },
    { id: 'requests', label: 'Requests Governance', icon: ClipboardList },
    { id: 'content', label: 'Articles & FAQs', icon: BookOpen },
    { id: 'datasets', label: 'CSV Export & Data Tools', icon: Database },
    { id: 'logs', label: 'Activity Logs', icon: FileText, badge: store.adminLogs?.length || 0 },
  ];

  const handleToggleUserStatus = async (user) => {
    const next = user.status === 'Active' ? 'Suspended' : 'Active';
    try {
      await userService.updateUserStatus(user.id, next);
      addToast('Account Updated', `${user.email} is now ${next}.`);
    } catch (err) {
      addToast('Action blocked', err.message, 'error');
    } finally {
      setConfirmMode(null);
    }
  };

  const handleRequestStatus = async (reqId, nextStatus) => {
    try {
      await requestService.updateRequestStatus(reqId, nextStatus, 'Updated by Administrator');
      addToast('Status Updated', `${reqId} → ${nextStatus}`);
    } catch (err) {
      addToast('Invalid transition', err.message, 'error');
    }
  };

  const handleExportCsv = async (datasetKey) => {
    try {
      const rows = await userService.exportDatasetRows(datasetKey);
      if (!rows.length) {
        addToast('Empty dataset', `No rows to export for ${datasetKey}.`, 'warning');
        return;
      }
      downloadCsv(`pomegranate-${datasetKey}.csv`, rows);
      addToast('CSV Exported', `Downloaded pomegranate-${datasetKey}.csv (${rows.length} rows).`);
    } catch (err) {
      addToast('Export failed', err.message, 'error');
    }
  };

  const handleAddArticle = async (e) => {
    e.preventDefault();
    if (!articleForm.title.trim() || !articleForm.content.trim()) return;
    await userService.upsertArticle(articleForm);
    setArticleForm({ title: '', category: 'Donation Basics', summary: '', content: '' });
    addToast('Article Saved', 'Awareness Centre updated immediately.');
  };

  const handleAddFaq = async (e) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) return;
    await userService.upsertFaq(faqForm);
    setFaqForm({ category: 'General', question: '', answer: '' });
    addToast('FAQ Added', 'Public FAQs page updated immediately.');
  };

  const handleRestoreOrReset = async () => {
    try {
      if (confirmMode === 'restore') {
        await demoDataService.restoreDemoData();
        addToast('Sample Data Restored', 'Canonical starter records restored & audited.');
      } else if (confirmMode === 'reset') {
        await demoDataService.resetDemoData();
        addToast('Workspace Reset', 'Store reset to clean starter baseline & audited.');
      } else if (confirmMode === 'empty') {
        await demoDataService.clearToEmptyWorkspace();
        addToast('Started Empty Workspace', 'Cleared sample community records while preserving verified facility directories.');
      }
    } catch (err) {
      addToast('Operation failed', err.message, 'error');
    } finally {
      setConfirmMode(null);
    }
  };

  return (
    <DashboardLayout
      title="Platform Admin Governance Hub"
      subtitle="Live Store Analytics · RBAC Moderation · CSV Exports · Seed Lifecycle"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Total Donors</div>
            <div className="kpi-card__value">{metrics.totalDonors}</div>
          </div>
          <div className="kpi-card__icon"><Users size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Total Blood Requests</div>
            <div className="kpi-card__value">{metrics.totalRequests}</div>
          </div>
          <div className="kpi-card__icon"><Activity size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Recorded Donations</div>
            <div className="kpi-card__value">{metrics.recordedDonations}</div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><BarChart3 size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Fulfilment Rate</div>
            <div className="kpi-card__value">{metrics.completionRate}%</div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><ClipboardList size={20} /></div>
        </div>
      </div>

      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Suspense fallback={<LoadingState label="Loading analytics charts…" />}>
            <AnalyticsCharts />
          </Suspense>

          <div className="card">
            <h2 className="card__title" style={{ marginBottom: '0.75rem' }}>
              National Network Map (Licensed Blood Banks &amp; Hospitals)
            </h2>
            <Suspense fallback={<LoadingState label="Loading network map…" />}>
              <NetworkMap points={mapPoints} height={360} />
            </Suspense>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">User Accounts &amp; Role Moderation</h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => handleExportCsv('users')}>
              <Download size={14} /> Export Users CSV
            </button>
          </div>
          <DataTable
            rows={(store.users || []).map(({ passwordHash: _p, ...u }) => u)}
            searchKeys={['id', 'name', 'email', 'role', 'city']}
            filterOptions={{ label: 'Statuses', key: 'status', options: ['Active', 'Suspended'] }}
            columns={[
              { key: 'id', label: 'User ID', sortable: true, render: (u) => <span className="mono">{u.id}</span> },
              { key: 'name', label: 'Name', sortable: true },
              { key: 'email', label: 'Email', sortable: true },
              { key: 'role', label: 'Role', sortable: true },
              { key: 'city', label: 'City', sortable: true },
              {
                key: 'status',
                label: 'Status',
                sortable: true,
                render: (u) => (
                  <span className={`badge ${u.status === 'Active' ? 'badge--fulfilled' : 'badge--expired'}`}>
                    {u.status}
                  </span>
                ),
              },
              {
                key: 'actions',
                label: 'Action',
                render: (u) => (
                  <button
                    type="button"
                    className={`btn btn--sm ${u.status === 'Active' ? 'btn--secondary' : 'btn--success'}`}
                    onClick={() => setConfirmMode({ type: 'suspend', user: u })}
                  >
                    {u.status === 'Active' ? 'Suspend' : 'Activate'}
                  </button>
                ),
              },
            ]}
          />
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">All Emergency Blood Requests</h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => handleExportCsv('bloodRequests')}>
              <Download size={14} /> Export Requests CSV
            </button>
          </div>
          <DataTable
            rows={store.bloodRequests || []}
            searchKeys={['id', 'bloodGroup', 'city', 'hospitalName', 'status']}
            filterOptions={{ label: 'Statuses', key: 'status', options: REQUEST_STATUSES }}
            columns={[
              { key: 'id', label: 'ID', sortable: true, render: (r) => <span className="mono">{r.id}</span> },
              { key: 'bloodGroup', label: 'Group', sortable: true, render: (r) => <BloodGroupBadge bloodGroup={r.bloodGroup} /> },
              { key: 'city', label: 'City', sortable: true },
              { key: 'hospitalName', label: 'Hospital', sortable: true },
              { key: 'urgency', label: 'Urgency', sortable: true, render: (r) => <UrgencyBadge urgency={r.urgency} /> },
              { key: 'status', label: 'Status', sortable: true, render: (r) => <RequestStatusBadge status={r.status} /> },
              {
                key: 'transition',
                label: 'Valid Transition',
                render: (r) => {
                  const nextOpts = ALLOWED_STATUS_TRANSITIONS[r.status] || [];
                  if (!nextOpts.length) return <span className="text-muted">Terminal</span>;
                  return (
                    <select
                      className="form-control"
                      style={{ minHeight: 34, padding: '0.25rem 1.8rem 0.25rem 0.5rem', fontSize: '0.78rem' }}
                      aria-label={`Change status for ${r.id}`}
                      value=""
                      onChange={(e) => e.target.value && handleRequestStatus(r.id, e.target.value)}
                    >
                      <option value="">Move to…</option>
                      {nextOpts.filter((s) => s !== 'Expired').map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  );
                },
              },
            ]}
          />
        </div>
      )}

      {activeTab === 'content' && (
        <div className="grid-2">
          <div className="card">
            <h2 className="card__title">Manage Awareness Articles ({store.awarenessArticles?.length || 0})</h2>
            <form onSubmit={handleAddArticle} style={{ marginTop: '0.75rem' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="art-title">Title</label>
                <input
                  id="art-title"
                  type="text"
                  className="form-control"
                  value={articleForm.title}
                  onChange={(e) => setArticleForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="art-sum">Summary</label>
                <input
                  id="art-sum"
                  type="text"
                  className="form-control"
                  value={articleForm.summary}
                  onChange={(e) => setArticleForm((p) => ({ ...p, summary: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="art-body">Content</label>
                <textarea
                  id="art-body"
                  className="form-control"
                  value={articleForm.content}
                  onChange={(e) => setArticleForm((p) => ({ ...p, content: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn btn--primary btn--sm">Publish Article</button>
            </form>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {(store.awarenessArticles || []).slice(0, 5).map((a) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', borderBottom: '1px solid var(--color-border)', paddingBottom: 4 }}>
                  <span>{a.title}</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => userService.deleteArticle(a.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="card__title">Manage FAQs ({store.faqs?.length || 0})</h2>
            <form onSubmit={handleAddFaq} style={{ marginTop: '0.75rem' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="faq-cat">Category</label>
                <input
                  id="faq-cat"
                  type="text"
                  className="form-control"
                  value={faqForm.category}
                  onChange={(e) => setFaqForm((p) => ({ ...p, category: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="faq-q">Question</label>
                <input
                  id="faq-q"
                  type="text"
                  className="form-control"
                  value={faqForm.question}
                  onChange={(e) => setFaqForm((p) => ({ ...p, question: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="faq-a">Answer</label>
                <textarea
                  id="faq-a"
                  className="form-control"
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm((p) => ({ ...p, answer: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn btn--primary btn--sm">Add FAQ</button>
            </form>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {(store.faqs || []).slice(0, 5).map((f) => (
                <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', borderBottom: '1px solid var(--color-border)', paddingBottom: 4 }}>
                  <span>{f.question}</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => userService.deleteFaq(f.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'datasets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card card--blush">
            <h2 className="card__title">Workspace Data Lifecycle Controls</h2>
            <p className="text-muted">
              Run Pomegranate cleanly without sample people/requests using{' '}
              <strong>Start Empty Workspace</strong>, restore starter records while keeping your
              additions, or reset everything back to the starter baseline. Every action writes an
              audit log entry.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--secondary" onClick={() => setConfirmMode('empty')}>
                Clear Sample Data (Start Empty)
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => setConfirmMode('restore')}>
                <RefreshCw size={16} /> Restore Starter Records
              </button>
              <button type="button" className="btn btn--danger" onClick={() => setConfirmMode('reset')}>
                <RotateCcw size={16} /> Reset to Baseline
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className="card__title" style={{ marginBottom: '0.9rem' }}>
              Export Any Dataset as CSV ({COLLECTION_NAMES.length} Collections)
            </h2>
            <div className="grid-4">
              {COLLECTION_NAMES.map((col) => (
                <div key={col} className="card card--soft" style={{ padding: '0.9rem' }}>
                  <div className="mono" style={{ fontWeight: 700, fontSize: '0.85rem' }}>{col}</div>
                  <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.6rem' }}>
                    {(store[col] || []).length} record(s)
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm btn--block"
                    onClick={() => handleExportCsv(col)}
                  >
                    <Download size={14} /> Export CSV
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">Platform Activity &amp; Audit Logs</h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => handleExportCsv('adminLogs')}>
              <Download size={14} /> Export Logs CSV
            </button>
          </div>
          <DataTable
            rows={store.adminLogs || []}
            searchKeys={['id', 'action', 'actorRole', 'targetType', 'details']}
            columns={[
              { key: 'id', label: 'Log ID', sortable: true, render: (l) => <span className="mono">{l.id}</span> },
              { key: 'action', label: 'Action', sortable: true, render: (l) => <span className="badge badge--neutral">{l.action}</span> },
              { key: 'actorRole', label: 'Role', sortable: true },
              { key: 'targetId', label: 'Target', sortable: true },
              { key: 'details', label: 'Details' },
              { key: 'timestamp', label: 'Time', sortable: true, render: (l) => formatDateTime(l.timestamp) },
            ]}
          />
        </div>
      )}

      <ConfirmDialog
        open={confirmMode === 'restore' || confirmMode === 'reset' || confirmMode === 'empty'}
        title={
          confirmMode === 'empty'
            ? 'Start With an Empty Workspace?'
            : confirmMode === 'reset'
            ? 'Reset Workspace to Baseline?'
            : 'Restore Starter Records?'
        }
        message={
          confirmMode === 'empty'
            ? 'This removes all sample donors, patients, requests, donations, and stories so you can add live data from scratch (verified hospitals, blood banks, FAQs, and articles remain). An audit log entry will be recorded.'
            : confirmMode === 'reset'
            ? 'This will replace all locally modified records with the clean 150-record starter baseline and write an audit log entry.'
            : 'This will restore the 150 canonical starter records while keeping newly registered/created items, and write an audit log entry.'
        }
        confirmLabel={
          confirmMode === 'empty'
            ? 'Confirm Empty Workspace'
            : confirmMode === 'reset'
            ? 'Confirm Full Reset'
            : 'Confirm Restore'
        }
        tone={confirmMode === 'reset' || confirmMode === 'empty' ? 'danger' : 'primary'}
        onCancel={() => setConfirmMode(null)}
        onConfirm={handleRestoreOrReset}
      />

      <ConfirmDialog
        open={Boolean(confirmMode && confirmMode.type === 'suspend')}
        title={
          confirmMode?.user?.status === 'Active'
            ? 'Suspend User Account?'
            : 'Reactivate User Account?'
        }
        message={`Confirm changing account status for ${confirmMode?.user?.email} (${confirmMode?.user?.role}).`}
        confirmLabel="Confirm Status Change"
        tone={confirmMode?.user?.status === 'Active' ? 'danger' : 'primary'}
        onCancel={() => setConfirmMode(null)}
        onConfirm={() => handleToggleUserStatus(confirmMode.user)}
      />
    </DashboardLayout>
  );
}
