import { NavLink, Outlet } from 'react-router-dom';

const linkBase = 'px-3 py-2 rounded-md text-sm font-medium transition-colors';
const linkCls  = ({ isActive }) =>
  `${linkBase} ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200'}`;

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-slate-900 text-white grid place-items-center font-bold">PO</div>
            <div>
              <div className="font-semibold text-slate-900">PO Ledger</div>
              <div className="text-xs text-slate-500 -mt-0.5">Enterprise Procurement</div>
            </div>
          </div>
          <nav className="flex gap-1">
            <NavLink to="/"          end className={linkCls}>Dashboard</NavLink>
            <NavLink to="/suppliers"     className={linkCls}>Suppliers</NavLink>
            <NavLink to="/orders"        className={linkCls}>Ledger</NavLink>
            <NavLink to="/orders/new"    className={linkCls}>New PO</NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PO Ledger — B2B Procurement Platform
      </footer>
    </div>
  );
}
