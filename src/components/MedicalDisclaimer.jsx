import React from 'react';
import { ShieldAlert, PhoneCall } from 'lucide-react';
import { EMERGENCY_CALL_NOTICE, MEDICAL_DISCLAIMER } from '../utils/constants.js';

export function MedicalDisclaimer({ compact = false, className = '' }) {
  return (
    <div className={`alert alert--info ${className}`} role="note">
      <ShieldAlert size={18} className="alert__icon" color="#78172B" />
      <div style={{ fontSize: compact ? '0.8rem' : '0.875rem' }}>
        <strong>Medical & Coordination Notice:</strong> {MEDICAL_DISCLAIMER}
      </div>
    </div>
  );
}

export function Emergency112Notice({ className = '' }) {
  return (
    <div className={`alert alert--danger ${className}`} role="alert">
      <PhoneCall size={18} className="alert__icon" color="#B51F36" />
      <div>
        <strong>Emergency Medical Services:</strong> {EMERGENCY_CALL_NOTICE}
      </div>
    </div>
  );
}
