import { cocktails } from '../../src/cocktails.js';

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const { cocktails: cocktailData, name } = body;

    if (!cocktailData || typeof cocktailData !== 'object' || Object.keys(cocktailData).length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid order data' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Customer name is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const orderId = generateOrderId();
    const order = {
      id: orderId,
      name: name.trim(),
      cocktails: cocktailData, // Now stores {cocktailId: quantity}
      status: 'pending',
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    await env.ORDERS.put(orderId, JSON.stringify(order));

    return new Response(JSON.stringify({ orderId, message: 'Order created successfully' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to create order' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function onRequestGet({ request, env }) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || authHeader !== `Bearer ${env.ADMIN_PASSWORD}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const ordersList = await env.ORDERS.list();
    const orders = await Promise.all(
      ordersList.keys.map(async (key) => {
        const orderData = await env.ORDERS.get(key.name);
        const order = JSON.parse(orderData);
        
        const cocktailDetails = [];
        
        // Handle both old format (array) and new format (object with quantities)
        if (Array.isArray(order.cocktails)) {
          // Old format compatibility
          order.cocktails.forEach(id => {
            const cocktail = cocktails.find(c => c.id === id);
            cocktailDetails.push({
              ...(cocktail || { id, name: 'Unknown Cocktail', ingredients: [] }),
              quantity: 1
            });
          });
        } else {
          // New format with quantities
          Object.entries(order.cocktails).forEach(([id, quantity]) => {
            const cocktail = cocktails.find(c => c.id === id);
            cocktailDetails.push({
              ...(cocktail || { id, name: 'Unknown Cocktail', ingredients: [] }),
              quantity
            });
          });
        }
        
        return {
          ...order,
          cocktailDetails,
        };
      })
    );

    orders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    return new Response(JSON.stringify(orders), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to fetch orders' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

function generateOrderId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}