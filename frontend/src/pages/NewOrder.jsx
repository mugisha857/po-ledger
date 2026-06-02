import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(n) || 0);
const emptyItem = () => ({ item_description: '', quantity: 1, contract_unit_price: 0 });

function Stepper({ step }) {
  const steps = ['Header', 'Line Items', 'Review'];
  return (
    <ol className="flex items-center gap-3 mb-6">
      {steps.map((label, i) => {
        const n = i + 1, active = n === step, done = n < step;
        return (
          <li key={label} className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-full grid place-items-center text-xs font-semibold
              ${active ? 'bg-slate-900 text-white' : done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
              {n}
            </span>
            <span className={`text-sm ${active ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>{label}</span>
            {n < steps.length && <span className="w-8 h-px bg-slate-300" />}
          </li>
        );
      })}
    </ol>
  );
}

export default function NewOrder() {
  const nav = useNavigate();
  const [step, setStep]         = useState(1);
  const [suppliers, setSuppliers] = useState([]);
  const [header, setHeader] = useState({
    po_number: `PO-${Date.now().toString().slice(-6)}`,
    supplier_id: '',
    order_date: new Date().toISOString().slice(0, 10),
  });
  const [items, setItems] = useState([emptyItem()]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { api.listSuppliers('ACTIVE').then(setSuppliers).catch(e => setError(e.message)); }, []);

  const total = useMemo(
    () => items.reduce((s, i) => s + Number(i.quantity || 0) * Number(i.contract_unit_price || 0), 0),
    [items]
  );

  const updateItem = (idx, patch) =>
    setItems(items.map((it, i) => i === idx ? { ...it, ...patch } : it));
  const addRow    = () => setItems([...items, emptyItem()]);
  const removeRow = (i) => setItems(items.length > 1 ? items.filter((_, x) => x !== i) : items);

  const submit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const payload = { ...header, supplier_id: Number(header.supplier_id), items };
      await api.createOrder(payload);
      nav('/orders');
    } catch (e) { setError(e.message); }
    finally     { setSubmitting(false); }
  };

  const canNext1 = header.po_number && header.supplier_id && header.order_date;
  const canNext2 = items.every(i => i.item_description && Number(i.quantity) > 0 && Number(i.contract_unit_price) >= 0);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">New Purchase Order</h1>
      <p className="text-sm text-slate-500 mb-6">Multi-step PO workflow.</p>

      <Stepper step={step} />

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
        {error && <div className="text-rose-600 text-sm">{error}</div>}

        {step === 1 && (
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">PO Number</span>
              <input className="mt-1 w-full border rounded px-3 py-2"
                value={header.po_number}
                onChange={e => setHeader({ ...header, po_number: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Order Date</span>
              <input type="date" className="mt-1 w-full border rounded px-3 py-2"
                value={header.order_date}
                onChange={e => setHeader({ ...header, order_date: e.target.value })} />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-medium text-slate-600">Supplier (active only)</span>
              <select className="mt-1 w-full border rounded px-3 py-2"
                      value={header.supplier_id}
                      onChange={e => setHeader({ ...header, supplier_id: e.target.value })}>
                <option value="">— Select supplier —</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.company_name}</option>)}
              </select>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
              <div className="col-span-6">Description</div>
              <div className="col-span-2 text-right">Qty</div>
              <div className="col-span-2 text-right">Unit Price</div>
              <div className="col-span-2 text-right">Line Total</div>
            </div>
            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input className="col-span-6 border rounded px-3 py-2"
                       placeholder="Item description"
                       value={it.item_description}
                       onChange={e => updateItem(i, { item_description: e.target.value })} />
                <input type="number" min="1" className="col-span-2 border rounded px-3 py-2 text-right"
                       value={it.quantity}
                       onChange={e => updateItem(i, { quantity: e.target.value })} />
                <input type="number" min="0" step="0.01" className="col-span-2 border rounded px-3 py-2 text-right"
                       value={it.contract_unit_price}
                       onChange={e => updateItem(i, { contract_unit_price: e.target.value })} />
                <div className="col-span-1 text-right font-medium text-slate-800">
                  {fmt(Number(it.quantity || 0) * Number(it.contract_unit_price || 0))}
                </div>
                <button onClick={() => removeRow(i)} className="col-span-1 text-rose-600 hover:underline text-sm">✕</button>
              </div>
            ))}
            <button onClick={addRow}
                    className="text-sm text-blue-700 hover:underline">+ Add line item</button>
            <div className="flex justify-end pt-3 border-t border-slate-200">
              <div className="text-right">
                <div className="text-xs text-slate-500">PO TOTAL</div>
                <div className="text-2xl font-semibold text-slate-900">{fmt(total)}</div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div><div className="text-xs text-slate-500">PO Number</div><div className="font-medium">{header.po_number}</div></div>
              <div><div className="text-xs text-slate-500">Order Date</div><div className="font-medium">{header.order_date}</div></div>
              <div><div className="text-xs text-slate-500">Supplier</div>
                <div className="font-medium">{suppliers.find(s => String(s.id) === String(header.supplier_id))?.company_name || '—'}</div>
              </div>
            </div>
            <table className="w-full text-sm border border-slate-200 rounded overflow-hidden">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left  px-3 py-2">Description</th>
                  <th className="text-right px-3 py-2">Qty</th>
                  <th className="text-right px-3 py-2">Unit Price</th>
                  <th className="text-right px-3 py-2">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    <td className="px-3 py-2">{it.item_description}</td>
                    <td className="px-3 py-2 text-right">{it.quantity}</td>
                    <td className="px-3 py-2 text-right">{fmt(it.contract_unit_price)}</td>
                    <td className="px-3 py-2 text-right font-medium">{fmt(it.quantity * it.contract_unit_price)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50">
                  <td colSpan={3} className="px-3 py-2 text-right font-medium">Total</td>
                  <td className="px-3 py-2 text-right text-lg font-semibold">{fmt(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button onClick={() => setStep(Math.max(1, step - 1))}
                  disabled={step === 1}
                  className="px-4 py-2 rounded border border-slate-300 text-sm disabled:opacity-40">
            Back
          </button>

          {step < 3 ? (
            <button onClick={() => setStep(step + 1)}
                    disabled={(step === 1 && !canNext1) || (step === 2 && !canNext2)}
                    className="px-4 py-2 rounded bg-slate-900 text-white text-sm font-medium disabled:opacity-40">
              Next
            </button>
          ) : (
            <button onClick={submit} disabled={submitting}
                    className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium disabled:opacity-40">
              {submitting ? 'Submitting…' : 'Submit PO'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
