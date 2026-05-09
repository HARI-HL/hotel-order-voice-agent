const express = require('express');
const router = express.Router();
const MenuItem = require('../models/Menu');

// GET /api/menu/available — Used by Vapi tool to fetch live menu
router.get('/available', async (req, res) => {
  try {
    const items = await MenuItem.find({ isAvailable: true }).select('name price category -_id');
    res.json({
      success: true,
      count: items.length,
      menu: items,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch available menu', error: err.message });
  }
});

// GET /api/menu/all — Full menu for dashboard
router.get('/all', async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, menu: items });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch menu', error: err.message });
  }
});

// POST /api/menu/add — Owner adds a new item
router.post('/add', async (req, res) => {
  try {
    const { name, price, category } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    }
    const item = new MenuItem({ name: name.trim(), price: Number(price), category: category?.trim() || 'General' });
    await item.save();
    res.status(201).json({ success: true, message: 'Menu item added', item });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add menu item', error: err.message });
  }
});

// PATCH /api/menu/:id/toggle — Owner toggles item availability
router.patch('/:id/toggle', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    item.isAvailable = !item.isAvailable;
    await item.save();
    res.json({ success: true, message: `Item ${item.isAvailable ? 'enabled' : 'disabled'}`, item });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to toggle item', error: err.message });
  }
});

// DELETE /api/menu/:id — Owner deletes an item
router.delete('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete item', error: err.message });
  }
});

module.exports = router;
