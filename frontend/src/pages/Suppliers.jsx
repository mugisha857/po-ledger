import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge.jsx';

const empty = { company_name: '', contact_person: '', email: '', phone: '', status: 'ACTIVE' };

export default function Suppliers() {
  const [list, setList]   = useState([]);
  const [form, setForm]   = useState(empty);
  const [error, setError] = useState('');

  const load = () => api.listSuppliers().then(setList).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.createSupplier(form);
      setForm(empty);
      load();
    } catch (err) { setError(err.message); }
  };

  const toggle = async (s) => {
    await api.updateSupplier(s.id, { status: s.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' });
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    try { await api.deleteSupplier(id); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Supplier Directory</h1>
          <p className="text-sm text-slate-500">Manage your global vendor master.</p>
        </div>
      </div>

      <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm grid md:grid-cols-6 gap-3">
        <input className="border rounded px-3 py-2 md:col-span-2" placeholder="Company name *"
               value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} required />
        <input className="border rounded px-3 py-2" placeholder="Contact person"
               value={form.contact_person} onChange={e => setForm({ ...form, contact_person: e.target.value })} />
        <input className="border rounded px-3 py-2" placeholder="Email *" type="email"
               value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input className="border rounded px-3 py-2" placeholder="Phone"
               value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <select className="border rounded px-3 py-2"
                value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
          <option>ACTIVE</option><option>INACTIVE</option>
        </select>
        <div className="md:col-span-6 flex justify-end">
          <button className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium">
            Add Supplier
          </button>
        </div>
      </form>

      {error && <div className="text-rose-600 text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-5 py-2 font-medium">Company</th>
              <th className="text-left px-5 py-2 font-medium">Contact</th>
              <th className="text-left px-5 py-2 font-medium">Email</th>
              <th className="text-left px-5 py-2 font-medium">Phone</th>
              <th className="text-left px-5 py-2 font-medium">Status</th>
              <th className="text-right px-5 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map(s => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="px-5 py-2 font-medium text-slate-800">{s.company_name}</td>
                <td className="px-5 py-2 text-slate-600">{s.contact_person || '—'}</td>
                <td className="px-5 py-2 text-slate-600">{s.email}</td>
                <td className="px-5 py-2 text-slate-600">{s.phone || '—'}</td>
                <td className="px-5 py-2"><StatusBadge status={s.status} /></td>
                <td className="px-5 py-2 text-right space-x-2">
                  <button onClick={() => toggle(s)} className="text-blue-700 hover:underline">Toggle</button>
                  <button onClick={() => remove(s.id)} className="text-rose-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-6 text-center text-slate-500">No suppliers yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
