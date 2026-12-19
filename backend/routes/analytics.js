const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');

let db;
try { db = require('../config/db'); } catch(e) {}

// GET /api/analytics/dashboard — admin only
router.get('/dashboard', authenticate, authorize('admin'), async (req, res) => {
  try {
    if (db) {
      const [[totals]] = await db.execute(`
        SELECT COUNT(*) as total_deliveries,
          SUM(CASE WHEN status='delivered' THEN 1 ELSE 0 END) as delivered,
          SUM(CASE WHEN status='in_transit' THEN 1 ELSE 0 END) as in_transit,
          SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending
        FROM deliveries`);
      const [weekly] = await db.execute(`
        SELECT snapshot_date, total_deliveries, trips_reduced, fuel_saved_liters, co2_saved_kg, active_vehicles
        FROM analytics_daily ORDER BY snapshot_date DESC LIMIT 7`);
      const [[users]] = await db.execute(`SELECT COUNT(*) as total, role FROM users GROUP BY role`);
      return res.json({ success: true, data: { totals, weekly: weekly.reverse(), users } });
    }
    // Demo response
    res.json({ success: true, data: {
      totals: { total_deliveries: 1847, delivered: 1198, in_transit: 421, pending: 228 },
      weekly: [
        { snapshot_date:'2026-04-05', total_deliveries:142, trips_reduced:38, fuel_saved_liters:115, co2_saved_kg:287, active_vehicles:45 },
        { snapshot_date:'2026-04-06', total_deliveries:158, trips_reduced:42, fuel_saved_liters:128, co2_saved_kg:318, active_vehicles:47 },
        { snapshot_date:'2026-04-07', total_deliveries:131, trips_reduced:35, fuel_saved_liters:104, co2_saved_kg:258, active_vehicles:43 },
        { snapshot_date:'2026-04-08', total_deliveries:175, trips_reduced:48, fuel_saved_liters:142, co2_saved_kg:352, active_vehicles:50 },
        { snapshot_date:'2026-04-09', total_deliveries:189, trips_reduced:52, fuel_saved_liters:155, co2_saved_kg:385, active_vehicles:52 },
        { snapshot_date:'2026-04-10', total_deliveries:201, trips_reduced:56, fuel_saved_liters:168, co2_saved_kg:417, active_vehicles:54 },
        { snapshot_date:'2026-04-11', total_deliveries:167, trips_reduced:44, fuel_saved_liters:133, co2_saved_kg:330, active_vehicles:48 },
      ],
      sustainability: { total_trips_reduced: 412, total_co2_saved_kg: 2847, total_fuel_saved_liters: 1240, efficiency_gain_pct: 34 },
      ai_prediction: { tomorrow_deliveries_change_pct: 14, congestion_risk_zone: 'Bhayander West', recommended_pools: 8, merged_runs: 3 }
    }});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/sustainability
router.get('/sustainability', authenticate, async (req, res) => {
  res.json({ success: true, data: {
    co2_saved_kg: 2847,
    trips_reduced: 412,
    fuel_saved_liters: 1240,
    efficiency_gain_pct: 34,
    vehicles_active: 48,
    load_consolidation_rate: 78
  }});
});

// GET /api/inventory — retailer's own inventory
router.get('/inventory', authenticate, authorize('retailer', 'admin'), async (req, res) => {
  try {
    if (db) {
      const retailerId = req.user.role === 'admin' ? req.query.retailer_id : req.user.id;
      const [rows] = await db.execute('SELECT * FROM inventory WHERE retailer_id = ?', [retailerId]);
      return res.json({ success: true, data: rows });
    }
    res.json({ success: true, data: [
      { id:1, item_name:'Electronics',  current_stock:68,  max_stock:100, reorder_level:20 },
      { id:2, item_name:'FMCG Goods',   current_stock:22,  max_stock:200, reorder_level:40 },
      { id:3, item_name:'Textiles',     current_stock:45,  max_stock:80,  reorder_level:15 },
      { id:4, item_name:'Furniture',    current_stock:12,  max_stock:30,  reorder_level:5  },
      { id:5, item_name:'Stationery',   current_stock:5,   max_stock:50,  reorder_level:10 },
      { id:6, item_name:'Appliances',   current_stock:80,  max_stock:90,  reorder_level:20 },
    ]});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/inventory/replenish
router.post('/inventory/replenish', authenticate, authorize('retailer'), async (req, res) => {
  const { item_name, quantity_needed, urgency = 'normal', supplier_id } = req.body;
  try {
    if (db) {
      await db.execute(
        'INSERT INTO replenishment_requests (retailer_id, supplier_id, item_name, quantity_needed, urgency) VALUES (?,?,?,?,?)',
        [req.user.id, supplier_id || null, item_name, quantity_needed, urgency]
      );
    }
    res.status(201).json({ success: true, message: `Replenishment request for ${item_name} sent successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users — admin only
router.get('/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.execute('SELECT id, name, email, role, zone, phone, is_active, created_at FROM users ORDER BY created_at DESC');
      return res.json({ success: true, data: rows });
    }
    res.json({ success: true, data: [
      { id:1, name:'Admin Authority', email:'admin@miralink.example.test',          role:'admin',       zone:'All Zones',     is_active:1 },
      { id:2, name:'Rajesh Kumar',    email:'supplier@rajeshexports.example.test',      role:'supplier',    zone:'Mira Road',     is_active:1 },
      { id:3, name:'Priya Mehta',     email:'priya@globalfoods.example.test',           role:'supplier',    zone:'Bhayander East',is_active:1 },
      { id:4, name:'Vikram Nair',     email:'transporter@vikramlogistics.example.test', role:'transporter', zone:'Mira Road',     is_active:1 },
      { id:5, name:'Sunita Patel',    email:'sunita@fastmoves.example.test',            role:'transporter', zone:'Bhayander West',is_active:0 },
      { id:6, name:'Amit Shah',       email:'retailer@amitshahprovisions.example.test', role:'retailer',    zone:'Mira Road East',is_active:1 },
    ]});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
