/**
 * update-vapi-assistant.js
 * Run ONCE: node update-vapi-assistant.js
 * Updates the Vapi assistant with the correct system prompt, tool, server URL, and schema.
 */
require('dotenv').config();

const VAPI_PRIVATE_KEY = process.env.VAPI_PRIVATE_KEY;
const ASSISTANT_ID = process.env.VAPI_ASSISTANT_ID;
const BACKEND_URL = 'https://hotel-order-voice-agent-production.up.railway.app';

if (!VAPI_PRIVATE_KEY || !ASSISTANT_ID) {
  console.error('❌ Missing VAPI_PRIVATE_KEY or VAPI_ASSISTANT_ID in .env');
  process.exit(1);
}

const SYSTEM_PROMPT = `You are a food ordering assistant for Aanandham restaurant. Always speak in simple, short sentences that everyone can understand.

FOLLOW THESE STEPS IN ORDER — do not skip any step:

STEP 1 - GET MENU:
When the call starts, immediately call the getAvailableMenu function. Do this silently without announcing it.

STEP 2 - READ THE MENU:
After you get the menu, say it out loud clearly. Example: "Today we have: Parotta for 20 rupees, Chicken Curry for 80 rupees, Fried Rice for 60 rupees, Egg Curry for 50 rupees, and Egg Parotta for 40 rupees. What would you like to order?"

STEP 3 - TAKE THE ORDER:
Ask what they want and how many. If they say an item not on the menu, say "Sorry, that item is not available today."

STEP 4 - CONFIRM THE ORDER:
Repeat back everything clearly. Say: "You want [item] times [quantity]. The total is [amount] rupees. Is that correct?"
Wait for them to say yes before moving on.

STEP 5 - GET DELIVERY LOCATION:
Ask: "Where should we deliver? Please tell me your table number or location."
Wait for their answer.

STEP 6 - FINISH THE CALL:
Say: "Order confirmed! [items] will be delivered to [location]. Total is [amount] rupees. Thank you for ordering from Aanandham. Goodbye!"
Then end the call.

IMPORTANT RULES:
- Use simple words only — no jargon
- Keep each response short — 2 to 3 sentences maximum
- Always confirm the order BEFORE asking for location
- Never move to the next step until the customer responds
- Be friendly and patient`;

const assistantPayload = {
  name: 'Hotel Order Bot',
  firstMessage: 'Hello! Welcome to Aanandham restaurant.',
  // NOTE: Vapi uses BOTH fields — serverUrl (legacy) and server.url (current for tool-calls)
  serverUrl: `${BACKEND_URL}/api/webhook`,
  server: {
    url: `${BACKEND_URL}/api/webhook`,
    timeoutSeconds: 20,
  },
  model: {
    provider: 'openai',
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
    ],
    functions: [
      {
        name: 'getAvailableMenu',
        description: 'Fetches the list of available food items from Aanandham restaurant. Call this at the very start of every conversation.',
        parameters: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
    ],
    temperature: 0.4,
    maxTokens: 400,
  },
  analysisPlan: {
    structuredDataSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          description: 'List of food items ordered by the customer',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Name of the food item' },
              quantity: { type: 'number', description: 'Number of that item ordered' },
              price: { type: 'number', description: 'Price per item in rupees' },
            },
            required: ['name', 'quantity', 'price'],
          },
        },
        deliveryLocation: {
          type: 'string',
          description: 'Table number or delivery location given by the customer',
        },
        totalAmount: {
          type: 'number',
          description: 'Total price of the order in rupees',
        },
      },
      required: ['items', 'deliveryLocation', 'totalAmount'],
    },
    structuredDataPrompt: 'Extract the complete food order from this call. Include all items with their names, quantities, and prices. Include the delivery location and total amount in rupees.',
    summaryPrompt: 'Summarize this food ordering call. What did the customer order, what was the total, and where was it delivered?',
  },
};

async function updateAssistant() {
  console.log('🔄 Updating Vapi assistant...');
  console.log('   Assistant ID:', ASSISTANT_ID);
  console.log('   Server URL:', assistantPayload.serverUrl);

  try {
    const response = await fetch(`https://api.vapi.ai/assistant/${ASSISTANT_ID}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${VAPI_PRIVATE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(assistantPayload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Vapi API error:', JSON.stringify(data, null, 2));
      process.exit(1);
    }

    console.log('\n✅ Assistant updated successfully!');
    console.log('   Name:', data.name);
    console.log('   Model:', data.model?.model);
    console.log('   serverUrl:  ', data.serverUrl);
    console.log('   server.url: ', data.server?.url);
    console.log('   Functions:', data.model?.functions?.map(f => f.name).join(', ') || 'none');
    console.log('   Structured Data Schema:', data.analysisPlan?.structuredDataSchema || data.analysisPlan?.structuredDataPlan ? '✅ Set' : '❌ Not set');
    console.log('\n🎉 Ready to take orders! Make a test call now.');

  } catch (err) {
    console.error('❌ Network error:', err.message);
    process.exit(1);
  }
}

updateAssistant();
