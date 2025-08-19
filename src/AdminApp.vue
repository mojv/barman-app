<template>
  <div id="admin-app">
    <header>
      <h1>Bar Admin - Order Management</h1>
    </header>
    
    <main>
      <div v-if="!authenticated" class="login-section">
        <h2>Admin Login</h2>
        <input 
          v-model="password" 
          type="password" 
          placeholder="Enter admin password"
          @keyup.enter="login"
          class="password-input"
        >
        <button @click="login" class="login-btn">Login</button>
      </div>

      <div v-else class="orders-section">
        <div class="filters">
          <button 
            @click="filter = 'all'" 
            :class="{ active: filter === 'all' }"
            class="filter-btn"
          >
            All Orders
          </button>
          <button 
            @click="filter = 'pending'" 
            :class="{ active: filter === 'pending' }"
            class="filter-btn"
          >
            Pending
          </button>
          <button 
            @click="filter = 'completed'" 
            :class="{ active: filter === 'completed' }"
            class="filter-btn"
          >
            Completed
          </button>
          <button @click="fetchOrders" class="refresh-btn">Refresh</button>
        </div>

        <div v-if="loading" class="loading">Loading orders...</div>
        
        <div v-else-if="filteredOrders.length === 0" class="no-orders">
          No orders found
        </div>

        <div v-else class="orders-grid">
          <div 
            v-for="order in filteredOrders" 
            :key="order.id"
            class="order-card"
            :class="{ completed: order.status === 'completed' }"
          >
            <div class="order-header">
              <h3>Order #{{ order.id.slice(-6) }}</h3>
              <span class="order-time">{{ formatTime(order.createdAt) }}</span>
            </div>
            
            <div class="order-customer" v-if="order.name">
              <strong>Customer:</strong> {{ order.name }}
            </div>
            
            <div class="order-status">
              Status: <span :class="`status-${order.status}`">{{ order.status }}</span>
            </div>

            <div class="cocktails-list">
              <h4>Cocktails:</h4>
              <div v-for="cocktail in order.cocktailDetails" :key="cocktail.id" class="cocktail-item">
                <div class="cocktail-header">
                  <h5>{{ cocktail.name }}</h5>
                  <span class="cocktail-quantity">x{{ cocktail.quantity || 1 }}</span>
                </div>
                <ul class="ingredients">
                  <li v-for="(ingredient, idx) in cocktail.ingredients" :key="idx">
                    {{ ingredient }}
                  </li>
                </ul>
              </div>
            </div>

            <button 
              v-if="order.status === 'pending'"
              @click="completeOrder(order.id)"
              class="complete-btn"
              :disabled="completing[order.id]"
            >
              {{ completing[order.id] ? 'Completing...' : 'Mark as Complete' }}
            </button>

            <div v-else class="completed-time">
              Completed: {{ formatTime(order.completedAt) }}
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'AdminApp',
  setup() {
    const authenticated = ref(false)
    const password = ref('')
    const orders = ref([])
    const loading = ref(false)
    const filter = ref('all')
    const completing = ref({})

    const filteredOrders = computed(() => {
      if (filter.value === 'all') return orders.value
      return orders.value.filter(order => order.status === filter.value)
    })

    const login = () => {
      if (password.value) {
        localStorage.setItem('adminPassword', password.value)
        authenticated.value = true
        fetchOrders()
      }
    }

    const fetchOrders = async () => {
      loading.value = true
      const savedPassword = localStorage.getItem('adminPassword')
      
      try {
        const apiUrl = import.meta.env.DEV ? 'http://localhost:8788/api/orders' : '/api/orders'
        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${savedPassword}`
          }
        })
        
        if (response.ok) {
          orders.value = await response.json()
        } else if (response.status === 401) {
          authenticated.value = false
          localStorage.removeItem('adminPassword')
          alert('Invalid password. Please login again.')
        }
      } catch (error) {
        alert('Error fetching orders: ' + error.message)
      } finally {
        loading.value = false
      }
    }

    const completeOrder = async (orderId) => {
      completing.value[orderId] = true
      const savedPassword = localStorage.getItem('adminPassword')
      
      try {
        const apiUrl = import.meta.env.DEV ? `http://localhost:8788/api/orders/${orderId}/complete` : `/api/orders/${orderId}/complete`
        const response = await fetch(apiUrl, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${savedPassword}`
          }
        })
        
        if (response.ok) {
          await fetchOrders()
        } else {
          alert('Failed to complete order')
        }
      } catch (error) {
        alert('Error completing order: ' + error.message)
      } finally {
        completing.value[orderId] = false
      }
    }

    const formatTime = (timestamp) => {
      if (!timestamp) return ''
      const date = new Date(timestamp)
      return date.toLocaleString()
    }

    onMounted(() => {
      if (localStorage.getItem('adminPassword')) {
        authenticated.value = true
        fetchOrders()
      }
    })

    return {
      authenticated,
      password,
      orders,
      loading,
      filter,
      filteredOrders,
      completing,
      login,
      fetchOrders,
      completeOrder,
      formatTime
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
  color: #333;
}

#admin-app {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

header {
  text-align: center;
  margin-bottom: 30px;
}

h1 {
  color: #2c3e50;
  font-size: 2.5em;
}

.login-section {
  max-width: 400px;
  margin: 0 auto;
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.login-section h2 {
  margin-bottom: 20px;
  text-align: center;
}

.password-input {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  margin-bottom: 15px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.login-btn:hover {
  background: #45a049;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  justify-content: center;
}

.filter-btn, .refresh-btn {
  padding: 10px 20px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.filter-btn.active {
  background: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

.refresh-btn {
  background: #2196F3;
  color: white;
  border-color: #2196F3;
}

.refresh-btn:hover {
  background: #1976D2;
}

.loading, .no-orders {
  text-align: center;
  padding: 40px;
  color: #666;
}

.orders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.order-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.order-card.completed {
  opacity: 0.8;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.order-header h3 {
  color: #2c3e50;
}

.order-time {
  font-size: 14px;
  color: #666;
}

.order-customer {
  margin-bottom: 10px;
  padding: 8px 12px;
  background: #e3f2fd;
  border-radius: 6px;
  color: #1976d2;
  font-size: 15px;
}

.order-status {
  margin-bottom: 15px;
  font-weight: bold;
}

.status-pending {
  color: #FF9800;
}

.status-completed {
  color: #4CAF50;
}

.cocktails-list {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
}

.cocktails-list h4 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.cocktail-item {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.cocktail-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.cocktail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.cocktail-header h5 {
  color: #333;
  margin: 0;
}

.cocktail-quantity {
  background: #4CAF50;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: bold;
}

.ingredients {
  list-style: none;
  padding-left: 15px;
}

.ingredients li {
  font-size: 14px;
  color: #666;
  margin-bottom: 3px;
}

.ingredients li::before {
  content: "• ";
  color: #4CAF50;
  font-weight: bold;
}

.complete-btn {
  width: 100%;
  padding: 12px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.complete-btn:hover:not(:disabled) {
  background: #45a049;
}

.complete-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.completed-time {
  text-align: center;
  color: #666;
  font-size: 14px;
  padding: 10px;
  background: #f0f0f0;
  border-radius: 8px;
}

@media (max-width: 768px) {
  #admin-app {
    padding: 10px;
  }
  
  h1 {
    font-size: 1.8em;
  }
  
  .filters {
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  
  .filter-btn, .refresh-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
  
  .orders-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .order-card {
    padding: 15px;
  }
  
  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .order-header h3 {
    font-size: 1.1em;
  }
  
  .order-time {
    font-size: 12px;
  }
  
  .cocktails-list {
    padding: 12px;
  }
  
  .cocktail-header h5 {
    font-size: 0.95em;
  }
  
  .ingredients {
    padding-left: 10px;
  }
  
  .ingredients li {
    font-size: 12px;
  }
  
  .complete-btn {
    padding: 10px;
    font-size: 14px;
  }
  
  .login-section {
    padding: 20px;
    margin: 0 10px;
  }
  
  .login-section h2 {
    font-size: 1.5em;
  }
}

@media (max-width: 480px) {
  .order-header h3 {
    font-size: 1em;
  }
  
  .cocktail-quantity {
    font-size: 12px;
    padding: 2px 6px;
  }
  
  .order-customer {
    font-size: 14px;
    padding: 6px 10px;
  }
}
</style>