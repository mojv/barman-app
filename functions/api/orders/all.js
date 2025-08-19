export async function onRequestDelete({ request, env }) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || authHeader !== `Bearer ${env.ADMIN_PASSWORD}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Get all orders
    const ordersList = await env.ORDERS.list();
    
    // Delete each order
    const deletePromises = ordersList.keys.map(key => 
      env.ORDERS.delete(key.name)
    );
    
    await Promise.all(deletePromises);
    
    return new Response(JSON.stringify({ 
      message: 'All orders deleted successfully',
      count: ordersList.keys.length 
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to delete orders' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}