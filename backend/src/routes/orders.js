import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

// Status state machine
const TRANSITIONS = {
  PENDING:   ['APPROVED', 'CANCELLED'],
  APPROVED:  ['RECEIVED', 'CANCELLED'],
  RECEIVED:  [],
  CANCELLED: [],
};

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT po.*, s.company_name AS supplier_name, s.status AS supplier_status
        FROM purchase_orders po
        JOIN suppliers s ON s.id = po.supplier_id
       ORDER BY po.order_date DESC, po.id DESC
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [[order]] = await pool.query(
      `SELECT po.*, s.company_name AS supplier_name
         FROM purchase_orders po
         JOIN suppliers s ON s.id = po.supplier_id
        WHERE po.id = ?`, [req.params.id]
    );
    if (!order) return res.status(404).json({ error: 'Purchase order not found' });
    const [items] = await pool.query(
      'SELECT * FROM po_items WHERE purchase_order_id = ? ORDER BY id', [req.params.id]
    );
    res.json({ ...order, items });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { po_number, supplier_id, order_date, items } = req.body;
    if (!po_number || !supplier_id || !order_date)
      return res.status(400).json({ error: 'po_number, supplier_id, order_date required' });
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ error: 'At least one line item is required' });

    const total = items.reduce(
      (s, i) => s + Number(i.quantity) * Number(i.contract_unit_price), 0
    );

    await conn.beginTransaction();
    const [r] = await conn.query(
      `INSERT INTO purchase_orders (po_number, supplier_id, order_date, total_cost, status)
       VALUES (?, ?, ?, ?, 'PENDING')`,
      [po_number, supplier_id, order_date, total.toFixed(2)]
    );
    const poId = r.insertId;
    const values = items.map(i => [poId, i.item_description, Number(i.quantity), Number(i.contract_unit_price)]);
    await conn.query(
      `INSERT INTO po_items (purchase_order_id, item_description, quantity, contract_unit_price) VALUES ?`,
      [values]
    );
    await conn.commit();
    res.status(201).json({ id: poId, total_cost: total });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
});

// State-machine transition
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status: next } = req.body;
    if (!next || !TRANSITIONS[next] === undefined && !Object.keys(TRANSITIONS).includes(next))
      return res.status(400).json({ error: 'Invalid target status' });
    if (!Object.keys(TRANSITIONS).includes(next))
      return res.status(400).json({ error: 'Invalid target status' });

    const [[order]] = await pool.query('SELECT status FROM purchase_orders WHERE id = ?', [req.params.id]);
    if (!order) return res.status(404).json({ error: 'Purchase order not found' });

    const allowed = TRANSITIONS[order.status] || [];
    if (!allowed.includes(next)) {
      return res.status(409).json({
        error: `Illegal transition ${order.status} → ${next}`,
        allowed_next: allowed,
      });
    }
    await pool.query('UPDATE purchase_orders SET status = ? WHERE id = ?', [next, req.params.id]);
    res.json({ id: Number(req.params.id), from: order.status, to: next });
  } catch (e) { next(e); }
});

export default router;
