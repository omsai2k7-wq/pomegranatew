import React from 'react';
import { Building2, Hospital, Users, Compass } from 'lucide-react';
import { PomegranatePhoto } from './PomegranatePhoto.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { requestService } from '../services/index.js';

export function BackupAssistancePanel({
  city = 'Bengaluru',
  bloodGroup = '',
  requestId = null,
  onExpandRadius = null,
  showEmptyHeading = true,
}) {
  const { store, currentUser, addToast } = useStore();

  const cityBanks = (store.bloodBanks || []).filter(
    (b) => !city || city === 'All' || b.city.toLowerCase() === city.toLowerCase()
  );
  const banksToShow = cityBanks.length > 0 ? cityBanks : (store.bloodBanks || []).slice(0, 3);

  const cityHospitals = (store.hospitals || []).filter(
    (h) => !city || city === 'All' || h.city.toLowerCase() === city.toLowerCase()
  );
  const hospitalsToShow = cityHospitals.length > 0 ? cityHospitals : (store.hospitals || []).slice(0, 3);

  const getPublishedStockForBank = (bankId) => {
    const published = (store.bloodInventory || []).filter(
      (i) => i.bloodBankId === bankId && i.publishedByDesk && i.unitsAvailable > 0
    );
    if (!bloodGroup || bloodGroup === 'All') return published;
    return published.filter((i) => i.bloodGroup === bloodGroup);
  };

  const handleTriggerBackup = async (actionType, label) => {
    if (!requestId) {
      addToast(
        label,
        currentUser
          ? 'Open or create a tracked request to dispatch live volunteer & blood bank alerts.'
          : 'Sign in as a Patient or Hospital to dispatch tracked volunteer & blood bank alerts.',
        'info'
      );
      return;
    }
    try {
      await requestService.requestBackupAssistance(requestId, actionType);
      addToast(label, `Backup notification logged for ${requestId}.`, 'success');
    } catch (err) {
      addToast('Backup action blocked', err.message, 'warning');
    }
  };

  return (
    <div className="card card--soft" style={{ marginTop: '1rem' }}>
      {showEmptyHeading && (
        <div className="alert alert--warning" style={{ marginBottom: '1rem' }}>
          <PomegranatePhoto variant="spot" alt="" />
          <div>
            <strong>No Ready Donor Found for Current Filters</strong>
            <div style={{ marginTop: 2 }}>
              Use backup pathways below: expand your discovery radius, notify community volunteers,
              or coordinate directly with nearby licensed blood banks and hospitals.
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.25rem' }}>
        {onExpandRadius && (
          <button type="button" className="btn btn--secondary btn--sm" onClick={onExpandRadius}>
            <Compass size={15} /> Expand Search Radius
          </button>
        )}
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => handleTriggerBackup('notify_volunteers', 'Volunteers Notified')}
        >
          <Users size={15} /> Notify More Volunteers
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => handleTriggerBackup('blood_bank_assistance', 'Backup Assistance Requested')}
        >
          <Building2 size={15} /> Request Blood Bank Assistance
        </button>
      </div>

      <div className="grid-2">
        <div className="card" style={{ padding: '1rem' }}>
          <div className="card__header" style={{ marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={18} color="#B51F36" />
              <strong>Nearby Blood Banks</strong>
            </div>
            <a
              href="https://eraktkosh.mohfw.gov.in/BLDAHIMS/bloodbank/stockAvailability.cnt"
              target="_blank"
              rel="noopener noreferrer"
              className="badge badge--neutral"
            >
              Live Stock on e-RaktKosh ↗
            </a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {banksToShow.slice(0, 3).map((bank) => {
              const inv = getPublishedStockForBank(bank.id);
              return (
                <div
                  key={bank.id}
                  style={{
                    paddingBottom: '0.65rem',
                    borderBottom: '1px solid var(--color-border)',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{bank.name}</div>
                  <div className="text-muted">
                    {bank.area}, {bank.city} · {bank.open24x7 ? '24x7 Desk' : 'Day Hours'} ·{' '}
                    <a href={`tel:${bank.phone.replace(/[^\d+]/g, '')}`}>{bank.phone}</a>
                  </div>
                  {inv.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      {inv.map((item) => (
                        <span key={item.id} className="badge badge--fulfilled" style={{ marginRight: 6 }}>
                          {item.bloodGroup}: {item.unitsAvailable} units
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card" style={{ padding: '1rem' }}>
          <div className="card__header" style={{ marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Hospital size={18} color="#477A55" />
              <strong>Nearby Hospital Coordination Desks</strong>
            </div>
            <span className="badge badge--fulfilled">Partner Centres</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {hospitalsToShow.slice(0, 3).map((h) => (
              <div
                key={h.id}
                style={{
                  paddingBottom: '0.65rem',
                  borderBottom: '1px solid var(--color-border)',
                  fontSize: '0.85rem',
                }}
              >
                <div style={{ fontWeight: 700 }}>{h.name}</div>
                <div className="text-muted">
                  {h.area}, {h.city} ·{' '}
                  <a href={`tel:${h.phone.replace(/[^\d+]/g, '')}`}>{h.phone}</a>
                </div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  {h.address}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
