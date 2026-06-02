import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge.jsx';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(n) || 0);

function Kpi({ label, value, accent='slate' }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`mt-2 text-2xl font-semibold text-${accent}-900`}>{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary]     = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([api.summary(), api.supplierAnalytics()])
      .then(([s, a]) => { setSummary(s); setAnalytics(a); })
      .catch(e => setErr(e.message));
  }, []);

  if (err)      return <div className="text-rose-600">Error: {err}</div>;
  if (!summary) return <div className="text-slate-500">Loading analytics…</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Procurement Overview</h1>
        <p className="text-sm text-slate-500">Real-time supplier and purchase-order intelligence.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi label="Total POs"           value={summary.total_orders} />
        <Kpi label="Total Value"         value={fmt(summary.total_value)} />
        <Kpi label="Active Suppliers"    value={summary.active_suppliers ?? 0} />
        <Kpi label="Pending Approvals"   value={summary.pending} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
          <div className="text-xs text-amber-700 font-medium">PENDING</div>
          <div className="text-xl font-semibold text-amber-900">{summary.pending}</div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
          <div className="text-xs text-blue-700 font-medium">APPROVED</div>
          <div className="text-xl font-semibold text-blue-900">{summary.approved}</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4">
          <div className="text-xs text-emerald-700 font-medium">RECEIVED</div>
          <div className="text-xl font-semibold text-emerald-900">{summary.received}</div>
        </div>
        <div className="bg-rose-50 border border-rose-100 rounded-lg p-4">
          <div className="text-xs text-rose-700 font-medium">CANCELLED</div>
          <div className="text-xl font-semibold text-rose-900">{summary.cancelled}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Supplier Performance</h2>
          <p className="text-xs text-slate-500">Lifetime spend and fulfillment metrics.</p>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-5 py-2 font-medium">Supplier</th>
              <th className="text-left px-5 py-2 font-medium">Status</th>
              <th className="text-right px-5 py-2 font-medium">Orders</th>
              <th className="text-right px-5 py-2 font-medium">Received</th>
              <th className="text-right px-5 py-2 font-medium">Cancelled</th>
              <th className="text-right px-5 py-2 font-medium">Lifetime Spend</th>
            </tr>
          </thead>
          <tbody>
            {analytics.map(s => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="px-5 py-2 font-medium text-slate-800">{s.company_name}</td>
                <td className="px-5 py-2"><StatusBadge status={s.status} /></td>
                <td className="px-5 py-2 text-right">{s.total_orders}</td>
                <td className="px-5 py-2 text-right text-emerald-700">{s.received_orders}</td>
                <td className="px-5 py-2 text-right text-rose-700">{s.cancelled_orders}</td>
                <td className="px-5 py-2 text-right font-semibold">{fmt(s.lifetime_spend)}</td>
              </tr>
            ))}
            {analytics.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-6 text-center text-slate-500">No suppliers yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
