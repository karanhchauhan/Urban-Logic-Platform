// real-time tracking module

const express = require('express');
const router = express.Router();

// Mock data for deliveries
let deliveries = [];

// Track delivery locations
router.post('/track', (req, res) => {
    const { deliveryId, location, status } = req.body;
    deliveries.push({ deliveryId, location, status, timestamp: new Date() });
    res.status(200).json({ message: 'Tracking updated', deliveryId, location, status });
});

// Retrieve tracking history
router.get('/tracking-history/:deliveryId', (req, res) => {
    const { deliveryId } = req.params;
    const history = deliveries.filter(delivery => delivery.deliveryId === deliveryId);
    res.status(200).json(history);
});

// Get live location
router.get('/live-location/:deliveryId', (req, res) => {
    const { deliveryId } = req.params;
    const currentDelivery = deliveries.filter(delivery => delivery.deliveryId === deliveryId).pop();
    if (currentDelivery) {
        res.status(200).json(currentDelivery);
    } else {
        res.status(404).json({ message: 'Delivery not found' });
    }
});

// Show active deliveries
router.get('/active-deliveries', (req, res) => {
    res.status(200).json(deliveries);
});

module.exports = router;

