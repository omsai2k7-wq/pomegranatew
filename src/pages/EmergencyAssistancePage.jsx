import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { EmergencySosForm } from '../components/EmergencySosForm.jsx';
import { Emergency112Notice, MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { REQUEST_STATUSES } from '../utils/constants.js';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';
import { HeartbeatPulse } from '../components/background/index.jsx';

export function EmergencyAssistancePage() {
  const { store } = useStore();

  // Strictly anonymized public Community Emergency Board:
  // ONLY Request ID, blood group, city, urgency, units, status.
  const publicBoardRows = useMemo(
    () =>
      (store.bloodRequests || []).map((r) => ({
        id: r.id,
        bloodGroup: r.bloodGroup,
        city: r.city,
        urgency: r.urgency,
        unitsRequired: r.unitsRequired,
        status: r.status,
      })),
    [store.bloodRequests]
  );

  return (
    <div>
      <section className="page-banner bgfx-host">
        <HeartbeatPulse />
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Calm Emergency Coordination</span>
            <h1>Emergency Blood Assistance</h1>
            <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
              Submit a calm, tracked Emergency SOS request or monitor the anonymized Community
              Emergency Board. Need rare blood like Bombay (hh)? Visit our{' '}
              <Link to="/rare-network">Rare Blood Network</Link>.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <Emergency112Notice />

          <EmergencySosForm isEmergencySos />

          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Public Community Emergency Board (Anonymized)</h2>
                <p className="card__subtitle">
                  Displays only Request ID, blood group, city, urgency, units, and status. Phone
                  numbers, names, and private clinical notes are never shown publicly.
                </p>
              </div>
              <span className="badge badge--fulfilled">
                <Shield size={13} /> Privacy Enforced
              </span>
            </div>

            <DataTable
              rows={publicBoardRows}
              searchKeys={['id', 'bloodGroup', 'city', 'status']}
              searchPlaceholder="Search ID, blood group, city…"
              filterOptions={{
                label: 'Statuses',
                key: 'status',
                options: REQUEST_STATUSES,
              }}
              columns={[
                { key: 'id', label: 'Request ID', sortable: true, render: (r) => <span className="mono">{r.id}</span> },
                { key: 'bloodGroup', label: 'Blood Group', sortable: true, render: (r) => <BloodGroupBadge bloodGroup={r.bloodGroup} /> },
                { key: 'city', label: 'City', sortable: true },
                { key: 'urgency', label: 'Urgency', sortable: true, render: (r) => <UrgencyBadge urgency={r.urgency} /> },
                { key: 'unitsRequired', label: 'Units', sortable: true },
                { key: 'status', label: 'Status', sortable: true, render: (r) => <RequestStatusBadge status={r.status} /> },
              ]}
            />
          </div>

          <MedicalDisclaimer />
        </div>
      </section>
    </div>
  );
}
