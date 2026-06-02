import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge.jsx';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(n) || 0);

const NEXT = {
  PENDING:   ['APPROVED', 'CANCELLED'],
  APPROVED:  ['RECEIVED', 'CANCELLED'],
  RECEIVED:  [],
  CANCELLED: [],
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [err, setErr]       = useState('');

  const load = () => api.listOrders().then(setOrders).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);

  const transition = async (id, to) => {
    try { await api.transitionOrder(id, to); load(); }
    catch (e) { alert(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Global Tracking Ledger</h1>
          <p className="text-sm text-slate-500">Chronological view of every purchase order.</p>
        </div>
        <Link to="/orders/new"
              className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium">
          + New Purchase Order
        </Link>
      </div>

      {err && <div className="text-rose-600 text-sm">{err}</div>}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left  px-5 py-2 font-medium">PO #</th>
              <th className="text-left  px-5 py-2 font-medium">Supplier</th>
              <th className="text-left  px-5 py-2 font-medium">Order Date</th>
              <th className="text-right px-5 py-2 font-medium">Total</th>
              <th className="text-left  px-5 py-2 font-medium">Status</th>
              <th className="text-right px-5 py-2 font-medium">Transition</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} className="border-t border-slate-100">
                <td className="px-5 py-2 font-mono text-slate-800">{o.po_number}</td>
                <td className="px-5 py-2 text-slate-800">{o.supplier_name}</td>
                <td className="px-5 py-2 text-slate-600">{new Date(o.order_date).toLocaleDateString()}</td>
                <td className="px-5 py-2 text-right font-semibold">{fmt(o.total_cost)}</td>
                <td className="px-5 py-2"><StatusBadge status={o.status} /></td>
                <td className="px-5 py-2 text-right space-x-2">
                  {NEXT[o.status].length === 0
                    ? <span className="text-xs text-slate-400">terminal</span>
                    : NEXT[o.status].map(next => (
                        <button key={next} onClick={() => transition(o.id, next)}
                                className="text-xs px-2 py-1 rounded border border-slate-300 hover:bg-slate-100">
                          → {next}
                        </button>
                      ))
                  }
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                No purchase orders yet. <Link to="/orders/new" className="text-blue-700 hover:underline">Create one</Link>.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
