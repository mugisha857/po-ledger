import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

router.get('/suppliers', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.id,
             s.company_name,
             s.status,
             COUNT(po.id)                                            AS total_orders,
             COALESCE(SUM(po.total_cost), 0)                         AS lifetime_spend,
             SUM(CASE WHEN po.status='RECEIVED'  THEN 1 ELSE 0 END)  AS received_orders,
             SUM(CASE WHEN po.status='PENDING'   THEN 1 ELSE 0 END)  AS pending_orders,
             SUM(CASE WHEN po.status='CANCELLED' THEN 1 ELSE 0 END)  AS cancelled_orders
        FROM suppliers s
        LEFT JOIN purchase_orders po ON po.supplier_id = s.id
       GROUP BY s.id
       ORDER BY lifetime_spend DESC
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/summary', async (_req, res, next) => {
  try {
    const [[totals]] = await pool.query(`
      SELECT COUNT(*)                                              AS total_orders,
             COALESCE(SUM(total_cost),0)                           AS total_value,
             SUM(CASE WHEN status='PENDING'  THEN 1 ELSE 0 END)    AS pending,
             SUM(CASE WHEN status='APPROVED' THEN 1 ELSE 0 END)    AS approved,
             SUM(CASE WHEN status='RECEIVED' THEN 1 ELSE 0 END)    AS received,
             SUM(CASE WHEN status='CANCELLED' THEN 1 ELSE 0 END)   AS cancelled
        FROM purchase_orders
    `);
    const [[suppliers]] = await pool.query(`
      SELECT SUM(status='ACTIVE')   AS active_suppliers,
             SUM(status='INACTIVE') AS inactive_suppliers
        FROM suppliers
    `);
    res.json({ ...totals, ...suppliers });
  } catch (e) { next(e); }
});

export default router;
