const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// POST /api/orders/new — Vapi webhook hits this when call ends
router.post('/new', async (req, res) => {
  try {
    const body = req.body;

    // Always log the raw payload — visible in Render.com logs for debugging
    console.log('📞 Vapi webhook received:', JSON.stringify(body, null, 2));

    let customerPhone = 'Unknown';
    let items = [];
    let deliveryLocation = 'Not specified';
    let totalAmount = 0;

    // ── Extract customer phone (try all known Vapi payload shapes) ──────────
    customerPhone =
      body?.message?.call?.customer?.number ||
      body?.call?.customer?.number ||
      body?.customer?.number ||
      body?.message?.customer?.number ||
      'Unknown';

    // ── Extract structured order data ────────────────────────────────────────
    // Shape 1: Vapi structuredData inside message.analysis (most common)
    if (body?.message?.analysis?.structuredData) {
      const d = body.message.analysis.structuredData;
      items = d.items || [];
      deliveryLocation = d.deliveryLocation || 'Not specified';
      totalAmount = d.totalAmount || 0;
    }
    // Shape 2: structuredData at top level
    else if (body?.analysis?.structuredData) {
      const d = body.analysis.structuredData;
      items = d.items || [];
      deliveryLocation = d.deliveryLocation || 'Not specified';
      totalAmount = d.totalAmount || 0;
    }
    // Shape 3: order object directly in body (custom tool call result)
    else if (body?.order) {
      items = body.order.items || [];
      deliveryLocation = body.order.deliveryLocation || 'Not specified';
      totalAmount = body.order.totalAmount || 0;
    }
    // Shape 4: items directly at top of body
    else if (body?.items) {
      items = body.items;
      deliveryLocation = body.deliveryLocation || 'Not specified';
      totalAmount = body.totalAmount || 0;
    }

    // Calculate total if missing
    if ((!totalAmount || totalAmount === 0) && items.length > 0) {
      totalAmount = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    }

    // If no items found, still respond 200 to Vapi (don't let it retry)
    // but skip saving to DB
    if (!items || items.length === 0) {
      console.warn('⚠️ No order items found in Vapi payload. Not saving to DB.');
      return res.status(200).json({ success: false, message: 'No items in payload — order not saved' });
    }

    const order = new Order({
      customerPhone,
      items,
      deliveryLocation,
      totalAmount,
      status: 'Pending',
    });

    await order.save();
    console.log(`✅ Order saved! ID: ${order._id} | Phone: ${customerPhone} | Total: ₹${totalAmount}`);
    res.status(201).json({ success: true, message: 'Order saved', orderId: order._id });

  } catch (err) {
    console.error('❌ Webhook error:', err.message);
    // Return 200 so Vapi doesn't retry — log error in Render
    res.status(200).json({ success: false, message: 'Error saving order', error: err.message });
  }
});


// POST /api/orders/manual — For testing: manually create an order
router.post('/manual', async (req, res) => {
  try {
    const { customerPhone, items, deliveryLocation, totalAmount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item' });
    }

    const calculatedTotal = totalAmount || items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const order = new Order({
      customerPhone: customerPhone || 'Test Customer',
      items,
      deliveryLocation: deliveryLocation || 'Table 1',
      totalAmount: calculatedTotal,
      status: 'Pending',
    });

    await order.save();
    res.status(201).json({ success: true, message: 'Manual order created', order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create order', error: err.message });
  }
});

// PATCH /api/orders/patch-phone — After voice call, update most recent order's phone with registered user's number
router.patch('/patch-phone', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone required' });

    // Find most recent order created in last 3 minutes with Unknown phone
    const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000);
    let order = await Order.findOne({
      customerPhone: 'Unknown',
      createdAt: { $gte: threeMinutesAgo },
    }).sort({ createdAt: -1 });

    // Fallback: just the most recent order if phone is still Unknown
    if (!order) {
      const latest = await Order.findOne({ customerPhone: 'Unknown' }).sort({ createdAt: -1 });
      if (latest) order = latest;
    }

    if (!order) return res.json({ success: false, message: 'No order found to update' });

    order.customerPhone = phone;
    await order.save();
    console.log(`📞 Patched phone ${phone} onto order ${order._id}`);
    return res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/all — Dashboard fetches all orders (newest first)
router.get('/all', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders', error: err.message });
  }
});

// PATCH /api/orders/:id/status — Owner updates order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Cooking', 'Delivered'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, message: `Order status updated to ${status}`, order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update order status', error: err.message });
  }
});

// DELETE /api/orders/:id — Delete an order
router.delete('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete order', error: err.message });
  }
});

module.exports = router;
