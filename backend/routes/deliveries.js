// deliveries.js

const express = require('express');
const router = express.Router();

// Mock database for delivery records
let deliveries = [];

// Create a new delivery
router.post('/deliveries', (req, res) => {
    const delivery = {
        id: deliveries.length + 1,
        status: 'pending',
        ...req.body
    };
    deliveries.push(delivery);
    res.status(201).json(delivery);
});

// Get all deliveries
router.get('/deliveries', (req, res) => {
    res.json(deliveries);
});

// Update delivery status
router.put('/deliveries/:id/status', (req, res) => {
    const { id } = req.params;
    const delivery = deliveries.find(d => d.id === parseInt(id));
    if (!delivery) return res.status(404).send('Delivery not found.');
    delivery.status = req.body.status;
    res.json(delivery);
});

// Consolidate deliveries
router.post('/deliveries/consolidate', (req, res) => {
    const consolidated = req.body.deliveries.map(id => deliveries.find(d => d.id === id));
    res.json(consolidated);
});

module.exports = router;