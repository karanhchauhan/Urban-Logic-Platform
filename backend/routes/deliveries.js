const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

let db;
try { db = require('../config/db'); } catch(e) {}

// Demo data fallback
let demoDeliveries = [
  { id:1, supplier_id:2, supplier_name:'Rajesh Kumar', transporter_id:4, transporter_name:'Vikram Nair', destination:'Bhayander West, Sector 4', item_name:'Electronics', weight_kg:120, priority:'express', status:'in_transit', estimated_arrival:'2026-04-12 14:00:00', created_at:'2026-04-12 08:00:00' },
  { id:2, supplier_id:2, supplier_name:'Rajesh Kumar', transporter_id:null, transporter_name:null, destination:'Mira Road East, MG Road', item_name:'FMCG', weight_kg:80, priority:'standard', status:'delivered', estimated_arrival:'2026-04-11 16:00:00', created_at:'2026-04-11 09:00:00' },
  { id:3, supplier_id:2, supplier_name:'Rajesh Kumar', transporter_id:null, transporter_name:null, destination:'Nalasopara', item_name:'Furniture', weight_kg:340, priority:'standard', status:'pending', estimated_arrival:null, created_at:'2026-04-12 10:00:00' },
  { id:4, supplier_id:3, supplier_name:'Priya Mehta', transporter_id:4, transporter_name:'Vikram Nair', destination:'Vasai West, Link Road', item_name:'Textiles', weight_kg:95, priority:'standard', status:'in_transit', estimated_arrival:'2026-04-12 17:00:00', created_at:'2026-04-12 07:00:00' },
];
let nextId = 5;

// GET all deliveries (admin sees all, others see their own)
router.get('/', authenticate, async (req, res) => {
  const { role, id } = req.user;
  try {
    if (db) {
      let query = `SELECT d.*, 
        su.name as supplier_name, tu.name as transporter_name
        FROM deliveries d
        LEFT JOIN users su ON d.supplier_id = su.id
        LEFT JOIN users tu ON d.transporter_id = tu.id`;
      const params = [];
      if (role === 'supplier') { query += ' WHERE d.supplier_id = ?'; params.push(id); }
      else if (role === 'transporter') { query += ' WHERE d.transporter_id = ?'; params.push(id); }
      else if (role === 'retailer') { query += ' WHERE d.status != "cancelled"'; }
      query += ' ORDER BY d.created_at DESC LIMIT 50';
      const [rows] = await db.execute(query, params);
      return res.json({ success: true, data: rows });
    }
    // Demo fallback
    let data = demoDeliveries;
    if (role === 'supplier') data = data.filter(d => d.supplier_id === id);
    if (role === 'transporter') data = data.filter(d => d.transporter_id === id);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create delivery (supplier only)
router.post('/', authenticate, authorize('supplier', 'admin'), [
  body('destination').notEmpty(),
  body('item_name').notEmpty(),
  body('weight_kg').isNumeric(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { destination, item_name, weight_kg, priority = 'standard', notes = '' } = req.body;
  try {
    if (db) {
      const [result] = await db.execute(
        'INSERT INTO deliveries (supplier_id, destination, item_name, weight_kg, priority, notes) VALUES (?,?,?,?,?,?)',
        [req.user.id, destination, item_name, weight_kg, priority, notes]
      );
      return res.status(201).json({ success: true, data: { id: result.insertId, destination, item_name, weight_kg, priority, status: 'pending' } });
    }
    const newD = { id: nextId++, supplier_id: req.user.id, supplier_name: req.user.name, transporter_id: null, transporter_name: null, destination, item_name, weight_kg: parseFloat(weight_kg), priority, status: 'pending', estimated_arrival: null, created_at: new Date().toISOString() };
    demoDeliveries.unshift(newD);
    res.status(201).json({ success: true, data: newD });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH update delivery status (transporter/admin)
router.patch('/:id/status', authenticate, authorize('transporter', 'admin'), async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['assigned','in_transit','delivered','cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });

  try {
    if (db) {
      const extra = status === 'delivered' ? ', actual_arrival = NOW()' : '';
      await db.execute(`UPDATE deliveries SET status = ?${extra} WHERE id = ?`, [status, req.params.id]);
      return res.json({ success: true, message: 'Status updated' });
    }
    const d = demoDeliveries.find(x => x.id === parseInt(req.params.id));
    if (d) d.status = status;
    res.json({ success: true, message: 'Status updated', data: d });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH assign transporter (admin)
router.patch('/:id/assign', authenticate, authorize('admin'), async (req, res) => {
  const { transporter_id } = req.body;
  try {
    if (db) {
      await db.execute('UPDATE deliveries SET transporter_id = ?, status = "assigned" WHERE id = ?', [transporter_id, req.params.id]);
      return res.json({ success: true, message: 'Transporter assigned' });
    }
    const d = demoDeliveries.find(x => x.id === parseInt(req.params.id));
    if (d) { d.transporter_id = transporter_id; d.status = 'assigned'; }
    res.json({ success: true, message: 'Assigned' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
