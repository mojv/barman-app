<template>
  <div id="admin-app">
    <!-- Delete All Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="cancelDelete">
      <div class="modal delete-modal" @click.stop>
        <h2>Delete All Orders</h2>
        <p class="warning-text">⚠️ This action cannot be undone!</p>
        <p>Type <strong>'delete all'</strong> to confirm:</p>
        <input 
          v-model="deleteConfirmText"
          type="text"
          placeholder="Type 'delete all'"
          class="delete-input"
          @keyup.enter="confirmDeleteAll"
        >
        <div class="modal-buttons">
          <button @click="cancelDelete" class="cancel-btn">Cancel</button>
          <button 
            @click="confirmDeleteAll" 
            class="delete-confirm-btn"
            :disabled="deleteConfirmText !== 'delete all'"
          >
            Delete All Orders
          </button>
        </div>
      </div>
    </div>

    <header>
      <h1>Admin Panel</h1>
      <a href="/" class="customer-link">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M9 22V12H15V22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Customer View
      </a>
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
            v-if="currentView !== 'orders'"
            @click="currentView = 'orders'"
            :class="{ active: currentView === 'orders' }"
            class="view-btn"
          >
            Orders
          </button>
          <button
            v-if="currentView !== 'catalog'"
            @click="currentView = 'catalog'"
            :class="{ active: currentView === 'catalog' }"
            class="view-btn"
          >
            Catalog
          </button>
          
          <template v-if="currentView === 'orders'">
            <div class="separator"></div>
            <button 
              @click="filter = 'all'" 
              :class="{ active: filter === 'all' }"
              class="filter-btn"
            >
              All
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
            <div class="separator"></div>
            <button @click="showDeleteModal = true" class="delete-all-btn">Delete All</button>
          </template>
        </div>

        <!-- Orders View -->
        <template v-if="currentView === 'orders'">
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
                <div class="cocktail-content">
                  <div class="cocktail-image-small">
                    <img 
                      :src="getCocktailImage(cocktail.id)" 
                      :alt="cocktail.name"
                      @error="(e) => handleImageError(e, cocktail.id)"
                    >
                  </div>
                  <div class="cocktail-details">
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
        </template>

        <!-- Catalog View -->
        <template v-if="currentView === 'catalog'">
          <div class="cocktail-reference">
            <div class="search-section">
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Search cocktails..."
                class="search-input"
              >
            </div>
            <div class="cocktail-grid">
              <div 
                v-for="cocktail in filteredCocktails" 
                :key="cocktail.id"
                class="cocktail-card"
              >
                <div class="cocktail-image">
                  <img 
                    :src="getCocktailImage(cocktail.id)" 
                    :alt="cocktail.name"
                    @error="(e) => handleImageError(e, cocktail.id)"
                  >
                </div>
                <h3>{{ cocktail.name }}</h3>
                <p class="category">{{ cocktail.category }}</p>
                <h4>Ingredients:</h4>
                <ul class="ingredients">
                  <li v-for="(ingredient, idx) in cocktail.ingredients" :key="idx">
                    {{ ingredient }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </template>
      </div>
    </main>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { cocktails } from './cocktails.js'

export default {
  name: 'AdminApp',
  setup() {
    const authenticated = ref(false)
    const password = ref('')
    const orders = ref([])
    const loading = ref(false)
    const filter = ref('all')
    const completing = ref({})
    const searchQuery = ref('')
    const failedImages = ref(new Set())
    const currentView = ref('orders') // 'orders' or 'catalog'
    const showDeleteModal = ref(false)
    const deleteConfirmText = ref('')

    const filteredOrders = computed(() => {
      if (filter.value === 'all') return orders.value
      return orders.value.filter(order => order.status === filter.value)
    })

    const filteredCocktails = computed(() => {
      if (!searchQuery.value) return cocktails
      
      const query = searchQuery.value.toLowerCase()
      return cocktails.filter(cocktail => 
        cocktail.name.toLowerCase().includes(query) ||
        cocktail.category.toLowerCase().includes(query) ||
        cocktail.ingredients.some(ing => ing.toLowerCase().includes(query))
      )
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

    const getCocktailImage = (id) => {
      if (failedImages.value.has(id)) {
        return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"%3E%3Crect width="200" height="150" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999" font-family="sans-serif" font-size="14"%3ECocktail%3C/text%3E%3C/svg%3E'
      }
      return `/images/cocktails/${id}.jpg`
    }

    const handleImageError = (e, id) => {
      failedImages.value.add(id)
      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"%3E%3Crect width="200" height="150" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999" font-family="sans-serif" font-size="14"%3ECocktail%3C/text%3E%3C/svg%3E'
    }

    const cancelDelete = () => {
      showDeleteModal.value = false
      deleteConfirmText.value = ''
    }

    const confirmDeleteAll = async () => {
      if (deleteConfirmText.value !== 'delete all') return
      
      const savedPassword = localStorage.getItem('adminPassword')
      
      try {
        const apiUrl = import.meta.env.DEV ? 'http://localhost:8788/api/orders/all' : '/api/orders/all'
        const response = await fetch(apiUrl, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${savedPassword}`
          }
        })
        
        if (response.ok) {
          alert('All orders have been deleted')
          orders.value = []
          cancelDelete()
        } else {
          alert('Failed to delete orders')
        }
      } catch (error) {
        alert('Error deleting orders: ' + error.message)
      }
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
      filteredCocktails,
      completing,
      searchQuery,
      failedImages,
      currentView,
      showDeleteModal,
      deleteConfirmText,
      login,
      fetchOrders,
      completeOrder,
      formatTime,
      getCocktailImage,
      handleImageError,
      cancelDelete,
      confirmDeleteAll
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
  overscroll-behavior: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
}

input, textarea {
  -webkit-user-select: text;
  user-select: text;
}

#admin-app {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

header {
  text-align: center;
  margin-bottom: 30px;
  position: relative;
}

h1 {
  color: #2c3e50;
  font-size: 2.5em;
}

.customer-link {
  position: absolute;
  top: 10px;
  left: 20px;
  background: #4CAF50;
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  transition: all 0.3s;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.customer-link:hover {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.customer-link svg {
  width: 20px;
  height: 20px;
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

.filter-btn, .refresh-btn, .view-btn {
  padding: 10px 20px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.view-btn {
  background: #f0f0f0;
  font-weight: 500;
}

.view-btn.active {
  background: #2c3e50;
  color: white;
  border-color: #2c3e50;
}

.separator {
  width: 1px;
  height: 30px;
  background: #ddd;
  margin: 0 10px;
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

.cocktail-content {
  display: flex;
  gap: 15px;
}

.cocktail-image-small {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #f0f0f0;
}

.cocktail-image-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cocktail-details {
  flex: 1;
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
  
  .customer-link {
    position: fixed;
    top: auto;
    bottom: 20px;
    left: 20px;
    z-index: 998;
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

.cocktail-reference {
  padding: 0;
}

.cocktail-reference h2 {
  color: #2c3e50;
  margin-bottom: 20px;
  text-align: center;
}

.search-section {
  margin-bottom: 30px;
}

.search-input {
  width: 100%;
  padding: 12px 20px;
  font-size: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  transition: border-color 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #4CAF50;
}

.cocktail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.cocktail-reference .cocktail-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 15px;
  transition: all 0.3s;
}

.cocktail-reference .cocktail-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.cocktail-image {
  width: 100%;
  height: 150px;
  margin-bottom: 10px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f0f0f0;
}

.cocktail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cocktail-reference h3 {
  margin-bottom: 8px;
  color: #2c3e50;
}

.cocktail-reference .category {
  color: #666;
  font-size: 14px;
  text-transform: capitalize;
  margin-bottom: 15px;
}

.cocktail-reference h4 {
  color: #4CAF50;
  margin-bottom: 10px;
  font-size: 0.9em;
}

.orders-title {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .cocktail-reference {
    padding: 20px;
  }
  
  .cocktail-grid {
    grid-template-columns: 1fr;
  }
  
  .cocktail-content {
    flex-direction: column;
  }
  
  .cocktail-image-small {
    width: 100%;
    height: 150px;
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  max-width: 400px;
  width: 90%;
}

.delete-modal {
  text-align: center;
}

.delete-modal h2 {
  color: #f44336;
  margin-bottom: 20px;
}

.warning-text {
  color: #f44336;
  font-size: 18px;
  margin-bottom: 15px;
}

.delete-modal p {
  margin-bottom: 15px;
  color: #333;
}

.delete-input {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
}

.delete-input:focus {
  outline: none;
  border-color: #f44336;
}

.modal-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.cancel-btn, .delete-confirm-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn {
  background: #ddd;
  color: #333;
}

.cancel-btn:hover {
  background: #bbb;
}

.delete-confirm-btn {
  background: #f44336;
  color: white;
}

.delete-confirm-btn:hover:not(:disabled) {
  background: #d32f2f;
}

.delete-confirm-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.delete-all-btn {
  background: #f44336;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.delete-all-btn:hover {
  background: #d32f2f;
}
</style>