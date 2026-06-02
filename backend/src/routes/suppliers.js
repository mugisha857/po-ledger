import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();
const STATUSES = ['ACTIVE', 'INACTIVE'];

router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = status && STATUSES.includes(status) ? 'WHERE status = ?' : '';
    const params = where ? [status] : [];
    const [rows] = await pool.query(
      `SELECT * FROM suppliers ${where} ORDER BY company_name ASC`, params
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [[row]] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Supplier not found' });
    res.json(row);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { company_name, contact_person, email, phone, status = 'ACTIVE' } = req.body;
    if (!company_name || !email) return res.status(400).json({ error: 'company_name and email are required' });
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const [result] = await pool.query(
      `INSERT INTO suppliers (company_name, contact_person, email, phone, status)
       VALUES (?, ?, ?, ?, ?)`,
      [company_name, contact_person || null, email, phone || null, status]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { company_name, contact_person, email, phone, status } = req.body;
    if (status && !STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const [result] = await pool.query(
      `UPDATE suppliers
         SET company_name   = COALESCE(?, company_name),
             contact_person = COALESCE(?, contact_person),
             email          = COALESCE(?, email),
             phone          = COALESCE(?, phone),
             status         = COALESCE(?, status)
       WHERE id = ?`,
      [company_name, contact_person, email, phone, status, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ updated: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM suppliers WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ deleted: true });
  } catch (e) { next(e); }
});

export default router;
