export async function onRequestPut({ params, request, env }) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || authHeader !== `Bearer ${env.ADMIN_PASSWORD}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const orderId = params.id;
    const orderData = await env.ORDERS.get(orderId);
    
    if (!orderData) {
      return new Response(JSON.stringify({ error: 'Order not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const order = JSON.parse(orderData);
    order.status = 'completed';
    order.completedAt = new Date().toISOString();

    await env.ORDERS.put(orderId, JSON.stringify(order));

    return new Response(JSON.stringify({ message: 'Order completed successfully' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to complete order' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}