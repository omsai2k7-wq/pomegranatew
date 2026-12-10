import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Printer } from 'lucide-react';
import { PomegranateMark } from './BrandLogo.jsx';
import { PomegranatePhoto } from './PomegranatePhoto.jsx';
import { formatDateShort } from '../utils/date.js';

export function DigitalDonorIdCard({ donor }) {
  const qrWrapRef = useRef(null);
  if (!donor) return null;

  const qrPayload = `POMEGRANATE|ID:${donor.id}|GROUP:${donor.bloodGroup}|CITY:${donor.city}|REG:${String(donor.registeredAt || '').slice(0, 10)}`;

  const handleDownloadSvg = () => {
    const svgEl = qrWrapRef.current?.querySelector('svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pomegranate-donor-${donor.id}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="donor-id-card printable-donor-id">
        <div className="donor-id-card__band">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <PomegranateMark size={30} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.06em' }}>
                POMEGRANATE
              </div>
              <div style={{ fontSize: '0.68rem', opacity: 0.9 }}>
                Digital Donor Identification Card
              </div>
            </div>
          </div>
          <span className="badge" style={{ background: '#FFF9F5', color: '#78172B', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
            {donor.bloodGroup}
          </span>
        </div>

        <div className="donor-id-card__body">
          <div style={{ flex: '1 1 200px', minWidth: 0 }}>
            <div className="mono text-muted" style={{ fontSize: '0.78rem' }}>{donor.id}</div>
            <h3 style={{ margin: '0.15rem 0 0.5rem' }}>{donor.name}</h3>
            <div style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div><strong>City:</strong> {donor.area}, {donor.city}</div>
              <div><strong>Registered:</strong> {formatDateShort(donor.registeredAt)}</div>
              <div>
                <strong>Status:</strong>{' '}
                {donor.available ? 'Available for alerts' : 'Currently unavailable'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <PomegranatePhoto variant="watermark" alt="" />
            <div className="donor-id-card__qr" ref={qrWrapRef}>
            <QRCodeSVG
              value={qrPayload}
              size={104}
              bgColor="#FFFFFF"
              fgColor="#252329"
              level="M"
              title={`QR verification code for ${donor.id}`}
            />
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '0.65rem 1.25rem',
            background: '#F8E6E8',
            color: '#78172B',
            fontSize: '0.76rem',
            fontWeight: 700,
            borderTop: '1px solid var(--color-blush-strong)',
          }}
        >
          Identification tool, not a medical certificate. Final blood typing & screening happen at licensed centres.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.9rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--secondary btn--sm" onClick={handleDownloadSvg}>
          <Download size={15} /> Download QR Badge
        </button>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => window.print()}>
          <Printer size={15} /> Print Donor Card
        </button>
      </div>
    </div>
  );
}
