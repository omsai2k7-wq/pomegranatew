import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { useStore } from '../context/StoreContext.jsx';

export function AnalyticsCharts() {
  const { store } = useStore();

  const bloodGroupData = useMemo(() => {
    const map = new Map();
    for (const d of store.donors || []) {
      map.set(d.bloodGroup, (map.get(d.bloodGroup) || 0) + 1);
    }
    return Array.from(map.entries()).map(([bloodGroup, donors]) => ({
      bloodGroup,
      donors,
    }));
  }, [store.donors]);

  const cityData = useMemo(() => {
    const cities = Array.from(
      new Set([
        ...(store.donors || []).map((d) => d.city),
        ...(store.bloodRequests || []).map((r) => r.city),
      ])
    );
    return cities.map((city) => ({
      city,
      Donors: (store.donors || []).filter((d) => d.city === city).length,
      Requests: (store.bloodRequests || []).filter((r) => r.city === city).length,
      Donations: (store.donations || []).filter((dn) => dn.city === city).length,
    }));
  }, [store.donors, store.bloodRequests, store.donations]);

  const monthlyData = useMemo(() => {
    const buckets = new Map();
    const addPoint = (iso, key) => {
      if (!iso) return;
      const ym = String(iso).slice(0, 7);
      const entry = buckets.get(ym) || { month: ym, Donations: 0, Requests: 0 };
      entry[key] += 1;
      buckets.set(ym, entry);
    };
    (store.donations || []).forEach((d) => addPoint(d.date, 'Donations'));
    (store.bloodRequests || []).forEach((r) => addPoint(r.createdAt, 'Requests'));
    return Array.from(buckets.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [store.donations, store.bloodRequests]);

  return (
    <div className="charts-grid">
      <div className="card">
        <div className="card__header">
          <div>
            <h3 className="card__title">Donor Blood Group Distribution</h3>
            <p className="card__subtitle">Computed live from registered store records</p>
          </div>
        </div>
        <div className="chart-box">
          {bloodGroupData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              No donor profiles recorded yet. Register donors to populate distribution analytics.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bloodGroupData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4E3" />
                <XAxis dataKey="bloodGroup" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="donors" name="Donors" fill="#B51F36" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <div>
            <h3 className="card__title">City-Wise Activity & Requests</h3>
            <p className="card__subtitle">Donors, requests, and recorded donations per city</p>
          </div>
        </div>
        <div className="chart-box">
          {cityData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              No city activity recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4E3" />
                <XAxis dataKey="city" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Donors" fill="#477A55" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Requests" fill="#B51F36" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Donations" fill="#78172B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <div className="card__header">
          <div>
            <h3 className="card__title">Monthly Community Activity Trend</h3>
            <p className="card__subtitle">Chronological donations and blood request volume</p>
          </div>
        </div>
        <div className="chart-box">
          {monthlyData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              No monthly requests or donations logged yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 8, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4E3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="Donations" stroke="#477A55" fill="#E9F3EC" strokeWidth={2} />
                <Area type="monotone" dataKey="Requests" stroke="#B51F36" fill="#F8E6E8" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
