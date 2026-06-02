import { Routes, Route } from 'react-router-dom';
import Layout       from './components/Layout.jsx';
import Dashboard    from './pages/Dashboard.jsx';
import Suppliers    from './pages/Suppliers.jsx';
import Orders       from './pages/Orders.jsx';
import NewOrder     from './pages/NewOrder.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index            element={<Dashboard />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="orders"    element={<Orders />} />
        <Route path="orders/new" element={<NewOrder />} />
      </Route>
    </Routes>
  );
}
