const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');

let db;
try { db = require('../config/db'); } catch(e) {}

// ── Dijkstra's Algorithm ──────────────────────────────────────
// Nodes: delivery stop locations in Mira Bhayandar urban graph
const GRAPH = {
  'Depot (Mira Road)':      { 'Bhayander West':8,  'Mira Road East':5,  'Kashimira':7  },
  'Bhayander West':         { 'Depot (Mira Road)':8,'Bhayander East':4,  'Nalasopara':9 },
  'Bhayander East':         { 'Bhayander West':4,   'Mira Road East':6,  'Vasai West':11 },
  'Mira Road East':         { 'Depot (Mira Road)':5,'Bhayander East':6,  'Kashimira':3  },
  'Kashimira':              { 'Depot (Mira Road)':7,'Mira Road East':3,  'Vasai West':13 },
  'Nalasopara':             { 'Bhayander West':9,   'Vasai West':6,      'Virar':8      },
  'Vasai West':             { 'Bhayander East':11,  'Nalasopara':6,      'Virar':5,  'Kashimira':13 },
  'Virar':                  { 'Nalasopara':8,       'Vasai West':5       },
};

function dijkstra(graph, start, end) {
  const distances = {};
  const prev = {};
  const unvisited = new Set(Object.keys(graph));

  Object.keys(graph).forEach(n => { distances[n] = Infinity; prev[n] = null; });
  distances[start] = 0;

  while (unvisited.size > 0) {
    const current = [...unvisited].reduce((a, b) => distances[a] < distances[b] ? a : b);
    if (current === end || distances[current] === Infinity) break;
    unvisited.delete(current);
    for (const [neighbor, weight] of Object.entries(graph[current] || {})) {
      const alt = distances[current] + weight;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        prev[neighbor] = current;
      }
    }
  }

  const path = [];
  let cur = end;
  while (cur) { path.unshift(cur); cur = prev[cur]; }
  return { path, distance: distances[end] };
}

// TSP nearest-neighbor heuristic for multi-stop optimization
function optimizeMultiStop(stops) {
  const allNodes = ['Depot (Mira Road)', ...stops];
  const visited = new Set(['Depot (Mira Road)']);
  const route = ['Depot (Mira Road)'];
  let totalDist = 0;

  while (visited.size < allNodes.length) {
    const current = route[route.length - 1];
    let nearest = null, nearestDist = Infinity;
    for (const node of allNodes) {
      if (!visited.has(node)) {
        const { distance } = dijkstra(GRAPH, current, node);
        if (distance < nearestDist) { nearest = node; nearestDist = distance; }
      }
    }
    if (nearest) { route.push(nearest); visited.add(nearest); totalDist += nearestDist; }
    else break;
  }
  // Return to depot
  const returnDist = dijkstra(GRAPH, route[route.length - 1], 'Depot (Mira Road)').distance;
  totalDist += returnDist;
  route.push('Depot (Mira Road)');
  return { route, totalDistance: totalDist };
}

// POST /api/routes/optimize
router.post('/optimize', authenticate, authorize('transporter', 'admin'), (req, res) => {
  const { stops = [] } = req.body;
  if (!stops.length) return res.status(400).json({ success: false, message: 'Stops required' });

  // Validate stops exist in graph
  const validStops = stops.filter(s => GRAPH[s]);
  if (!validStops.length) return res.status(400).json({ success: false, message: 'No valid stop names found' });

  // Calculate unoptimized (order as received)
  let unoptDist = 0;
  const unoptRoute = ['Depot (Mira Road)', ...validStops, 'Depot (Mira Road)'];
  for (let i = 0; i < unoptRoute.length - 1; i++) {
    const { distance } = dijkstra(GRAPH, unoptRoute[i], unoptRoute[i+1]);
    unoptDist += distance;
  }

  // Optimized route
  const { route: optRoute, totalDistance: optDist } = optimizeMultiStop(validStops);

  const savedKm = unoptDist - optDist;
  const fuelSaved = (savedKm * 0.08).toFixed(2);         // avg 8L/100km
  const co2Saved = (savedKm * 0.192).toFixed(2);         // avg 192g CO2/km
  const timeSaved = Math.round(savedKm / 25 * 60);       // avg 25 km/h urban

  res.json({
    success: true,
    data: {
      originalRoute: unoptRoute,
      originalDistanceKm: unoptDist,
      optimizedRoute: optRoute,
      optimizedDistanceKm: optDist,
      savedKm: Math.max(0, savedKm),
      fuelSavedLiters: Math.max(0, parseFloat(fuelSaved)),
      co2SavedKg: Math.max(0, parseFloat(co2Saved)),
      timeSavedMinutes: Math.max(0, timeSaved),
      efficiency: unoptDist > 0 ? Math.round((savedKm / unoptDist) * 100) : 0,
      algorithm: 'Dijkstra + Nearest Neighbor TSP'
    }
  });
});

// GET /api/routes/graph — return the urban graph for map rendering
router.get('/graph', authenticate, (req, res) => {
  res.json({ success: true, data: GRAPH });
});

// GET /api/routes/history — transporter's route history
router.get('/history', authenticate, authorize('transporter', 'admin'), async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.execute(
        'SELECT * FROM routes WHERE transporter_id = ? ORDER BY route_date DESC LIMIT 20',
        [req.user.id]
      );
      return res.json({ success: true, data: rows });
    }
    res.json({ success: true, data: [
      { id:1, route_date:'2026-04-11', stops:['Bhayander West','Mira Road East','Nalasopara'], original_distance_km:70, optimized_distance_km:47, fuel_saved_liters:1.84, co2_saved_kg:4.42, trips_consolidated:4 },
      { id:2, route_date:'2026-04-10', stops:['Kashimira','Vasai West'], original_distance_km:45, optimized_distance_km:31, fuel_saved_liters:1.12, co2_saved_kg:2.69, trips_consolidated:3 },
    ]});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
