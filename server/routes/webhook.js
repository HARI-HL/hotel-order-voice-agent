const express = require('express');
const router = express.Router();
const MenuItem = require('../models/Menu');
const Order = require('../models/Order');

/**
 * POST /api/webhook
 *
 * Single endpoint that handles ALL Vapi webhook events:
 *  - function-call     → AI is calling getAvailableMenu, return menu text
 *  - end-of-call-report → call ended, extract structured data and save order
 *  - tool-calls        → newer Vapi format for function calls
 *  - all others        → just acknowledge with 200
 */
router.post('/', async (req, res) => {
  const body = req.body;
  const messageType = body?.message?.type || body?.type;

  console.log('\n🔔 Vapi webhook received — type:', messageType);

  // ─────────────────────────────────────────────────────────────────────────
  // CASE 1: AI is calling a function (getAvailableMenu)
  // Vapi sends: { message: { type: "function-call", functionCall: { name, parameters } } }
  // We must respond with: { result: "..." }
  // ─────────────────────────────────────────────────────────────────────────
  if (messageType === 'function-call') {
    const funcName =
      body?.message?.functionCall?.name ||
      body?.functionCall?.name;

    console.log('⚙️  Function call:', funcName);

    if (funcName === 'getAvailableMenu') {
      try {
        const items = await MenuItem.find({ isAvailable: true }).sort({ category: 1, name: 1 });

        if (items.length === 0) {
          return res.json({ result: 'Sorry, no menu items are available right now.' });
        }

        // Build a clean, spoken-friendly menu string
        const menuLines = items.map(item => `${item.name} for ${item.price} rupees`);
        const menuText = menuLines.join(', ');

        console.log('📋 Menu returned to AI:', menuText);
        return res.json({ result: menuText });
      } catch (err) {
        console.error('❌ Error fetching menu for AI:', err.message);
        return res.json({ result: 'Sorry, I could not fetch the menu right now. Please try again.' });
      }
    }

    // Unknown function — acknowledge
    return res.json({ result: 'Function not recognized.' });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CASE 2: Newer Vapi format — tool-calls
  // ─────────────────────────────────────────────────────────────────────────
  if (messageType === 'tool-calls') {
    const toolCalls = body?.message?.toolCallList || body?.toolCallList || [];
    const results = [];

    for (const tool of toolCalls) {
      const toolName = tool?.function?.name;
      let result = 'Unknown tool.';

      if (toolName === 'getAvailableMenu') {
        try {
          const items = await MenuItem.find({ isAvailable: true }).sort({ category: 1, name: 1 });
          if (items.length === 0) {
            result = 'No menu items available right now.';
          } else {
            result = items.map(i => `${i.name} for ${i.price} rupees`).join(', ');
          }
        } catch (err) {
          result = 'Could not fetch menu right now.';
        }
      }

      results.push({ toolCallId: tool.id, result });
      console.log(`📋 Tool [${toolName}] result:`, result);
    }

    return res.json({ results });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CASE 3: End of call — extract order from structured data and save
  // Vapi sends: { message: { type: "end-of-call-report", analysis: { structuredData: {...} } } }
  // ─────────────────────────────────────────────────────────────────────────
  if (messageType === 'end-of-call-report') {
    console.log('📞 End of call report received');

    try {
      // Extract phone number
      const customerPhone =
        body?.message?.call?.customer?.number ||
        body?.call?.customer?.number ||
        body?.message?.customer?.number ||
        'Unknown';

      // Extract structured order data from analysis
      const structuredData =
        body?.message?.analysis?.structuredData ||
        body?.analysis?.structuredData;

      console.log('📊 Structured data:', JSON.stringify(structuredData, null, 2));

      const items = structuredData?.items || [];
      const deliveryLocation = structuredData?.deliveryLocation || 'Not specified';
      let totalAmount = structuredData?.totalAmount || 0;

      if (items.length === 0) {
        console.warn('⚠️  No items in end-of-call-report. Call may have ended without a complete order.');
        return res.status(200).json({ success: false, message: 'No order items found — order not saved' });
      }

      // Calculate total if missing
      if (!totalAmount || totalAmount === 0) {
        totalAmount = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
      }

      const order = new Order({
        customerPhone,
        items,
        deliveryLocation,
        totalAmount,
        status: 'Pending',
      });

      await order.save();
      console.log(`✅ Order saved! ID: ${order._id} | Phone: ${customerPhone} | ₹${totalAmount}`);
      return res.status(200).json({ success: true, orderId: order._id });

    } catch (err) {
      console.error('❌ Error saving order from call:', err.message);
      return res.status(200).json({ success: false, error: err.message });
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CASE 4: Any other event (status-update, transcript, etc.) — just acknowledge
  // ─────────────────────────────────────────────────────────────────────────
  console.log('ℹ️  Unhandled event type:', messageType, '— acknowledging');
  return res.status(200).json({ received: true, type: messageType });
});

module.exports = router;
