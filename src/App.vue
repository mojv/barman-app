App-<template>
  <div id="app">
    <!-- Name Input Modal -->
    <div v-if="!userName" class="modal-overlay">
      <div class="modal">
        <h2>Welcome! Please enter your name</h2>
        <input 
          v-model="tempUserName"
          type="text"
          placeholder="Enter your name..."
          class="name-input"
          @keyup.enter="setUserName"
          autofocus
        >
        <button 
          @click="setUserName" 
          class="name-submit-btn"
          :disabled="!tempUserName.trim()"
        >
          Continue
        </button>
      </div>
    </div>

    <header>
      <h1>Open Bar - Cocktail Orders</h1>
      <p v-if="userName" class="user-greeting">Ordering for: {{ userName }}</p>
      <div 
        v-if="totalItems > 0" 
        class="cart-icon"
        @click="scrollToOrder"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 22C9.55228 22 10 21.5523 10 21C10 20.4477 9.55228 20 9 20C8.44772 20 8 20.4477 8 21C8 21.5523 8.44772 22 9 22Z" fill="currentColor"/>
          <path d="M20 22C20.5523 22 21 21.5523 21 21C21 20.4477 20.5523 20 20 20C19.4477 20 19 20.4477 19 21C19 21.5523 19.4477 22 20 22Z" fill="currentColor"/>
          <path d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38755 15.5583C8.75318 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3268 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="cart-count">{{ totalItems }}</span>
      </div>
    </header>
    
    <main>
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
          :class="{ selected: isSelected(cocktail.id) }"
        >
          <div class="cocktail-image" @click="addCocktail(cocktail.id)">
            <img 
              :src="getCocktailImage(cocktail.id)" 
              :alt="cocktail.name"
              @error="(e) => handleImageError(e, cocktail.id)"
            >
          </div>
          <h3 @click="addCocktail(cocktail.id)">{{ cocktail.name }}</h3>
          <p class="category" @click="addCocktail(cocktail.id)">{{ cocktail.category }}</p>
          <div v-if="getQuantity(cocktail.id) > 0" class="quantity-controls">
            <button @click.stop="decrementCocktail(cocktail.id)" class="qty-btn">-</button>
            <span class="qty-display">{{ getQuantity(cocktail.id) }}</span>
            <button @click.stop="incrementCocktail(cocktail.id)" class="qty-btn">+</button>
          </div>
        </div>
      </div>

      <div v-if="Object.keys(selectedCocktails).length > 0" class="order-section">
        <h2>Your Order</h2>
        <ul class="order-list">
          <li v-for="(quantity, id) in selectedCocktails" :key="id">
            <div class="order-item">
              <span class="item-name">{{ getCocktailName(id) }}</span>
              <div class="item-controls">
                <button @click="decrementCocktail(id)" class="qty-btn small">-</button>
                <input 
                  type="number" 
                  :value="quantity" 
                  @input="updateQuantity(id, $event.target.value)"
                  class="qty-input"
                  min="1"
                >
                <button @click="incrementCocktail(id)" class="qty-btn small">+</button>
                <button @click="removeCocktail(id)" class="remove-btn">Remove</button>
              </div>
            </div>
          </li>
        </ul>
        <button @click="submitOrder" class="submit-btn" :disabled="submitting">
          {{ submitting ? 'Submitting...' : 'Submit Order' }}
        </button>
      </div>
    </main>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { cocktails } from './cocktails.js'

export default {
  name: 'App',
  setup() {
    const searchQuery = ref('')
    const selectedCocktails = ref({}) // {cocktailId: quantity}
    const submitting = ref(false)
    const failedImages = ref(new Set())
    const userName = ref('')
    const tempUserName = ref('')

    const filteredCocktails = computed(() => {
      if (!searchQuery.value) return cocktails
      
      const query = searchQuery.value.toLowerCase()
      return cocktails.filter(cocktail => 
        cocktail.name.toLowerCase().includes(query) ||
        cocktail.category.toLowerCase().includes(query) ||
        cocktail.ingredients.some(ing => ing.toLowerCase().includes(query))
      )
    })

    const totalItems = computed(() => {
      return Object.values(selectedCocktails.value).reduce((sum, qty) => sum + qty, 0)
    })

    const isSelected = (id) => id in selectedCocktails.value

    const addCocktail = (id) => {
      if (selectedCocktails.value[id]) {
        selectedCocktails.value[id]++
      } else {
        selectedCocktails.value[id] = 1
      }
    }

    const incrementCocktail = (id) => {
      if (selectedCocktails.value[id]) {
        selectedCocktails.value[id]++
      }
    }

    const decrementCocktail = (id) => {
      if (selectedCocktails.value[id] > 1) {
        selectedCocktails.value[id]--
      } else {
        delete selectedCocktails.value[id]
      }
    }

    const removeCocktail = (id) => {
      delete selectedCocktails.value[id]
    }

    const getQuantity = (id) => {
      return selectedCocktails.value[id] || 0
    }

    const updateQuantity = (id, value) => {
      const qty = parseInt(value)
      if (qty > 0) {
        selectedCocktails.value[id] = qty
      } else {
        delete selectedCocktails.value[id]
      }
    }

    const getCocktailName = (id) => {
      const cocktail = cocktails.find(c => c.id === id)
      return cocktail ? cocktail.name : ''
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

    const setUserName = () => {
      if (tempUserName.value.trim()) {
        userName.value = tempUserName.value.trim()
      }
    }

    const scrollToOrder = () => {
      const orderSection = document.querySelector('.order-section')
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    const submitOrder = async () => {
      if (Object.keys(selectedCocktails.value).length === 0) return
      
      submitting.value = true
      try {
        const apiUrl = import.meta.env.DEV ? 'http://localhost:8788/api/orders' : '/api/orders'
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: userName.value,
            cocktails: selectedCocktails.value
          })
        })
        
        if (response.ok) {
          alert('Order submitted successfully!')
          selectedCocktails.value = {}
        } else {
          alert('Failed to submit order. Please try again.')
        }
      } catch (error) {
        alert('Error submitting order: ' + error.message)
      } finally {
        submitting.value = false
      }
    }

    return {
      searchQuery,
      selectedCocktails,
      filteredCocktails,
      submitting,
      failedImages,
      userName,
      tempUserName,
      totalItems,
      isSelected,
      addCocktail,
      incrementCocktail,
      decrementCocktail,
      getQuantity,
      updateQuantity,
      removeCocktail,
      getCocktailName,
      getCocktailImage,
      handleImageError,
      setUserName,
      scrollToOrder,
      submitOrder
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

#app {
  max-width: 1200px;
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
  margin-bottom: 40px;
}

.cocktail-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
  overflow: visible;
  position: relative;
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
  width: auto;
  height: 100%;
  object-fit: contain;
  max-width: 100%;
  margin: 0 auto;
  display: block;
}

.cocktail-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.cocktail-card.selected {
  border-color: #4CAF50;
  background-color: #e8f5e9;
}

.cocktail-card h3 {
  margin-bottom: 8px;
  color: #2c3e50;
}

.category {
  color: #666;
  font-size: 14px;
  text-transform: capitalize;
}

.order-section {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.order-section h2 {
  margin-bottom: 20px;
  color: #2c3e50;
}

.order-list {
  list-style: none;
  margin-bottom: 20px;
}

.order-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.remove-btn {
  background: #f44336;
  color: white;
  border: none;
  padding: 5px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.remove-btn:hover {
  background: #d32f2f;
}

.submit-btn {
  background: #4CAF50;
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  width: 100%;
  transition: background 0.3s;
}

.submit-btn:hover:not(:disabled) {
  background: #45a049;
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.quantity-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
}

.qty-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #4CAF50;
  background: white;
  color: #4CAF50;
  border-radius: 50%;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.qty-btn:hover {
  background: #4CAF50;
  color: white;
}

.qty-btn.small {
  width: 24px;
  height: 24px;
  font-size: 14px;
}

.qty-display {
  font-weight: bold;
  color: #4CAF50;
  min-width: 30px;
  text-align: center;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  flex-wrap: wrap;
  gap: 10px;
}

.item-name {
  flex: 1;
  text-align: left;
  min-width: 150px;
}

.item-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .order-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .item-name {
    margin-bottom: 8px;
    font-weight: 500;
  }
  
  .item-controls {
    justify-content: space-between;
  }
  
  .cart-icon {
    bottom: 20px;
    top: auto;
    right: 20px;
  }
  
  .order-section {
    padding: 20px;
  }
  
  .cocktail-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 15px;
  }
  
  h1 {
    font-size: 1.8em;
  }
  
  .modal {
    padding: 20px;
  }
}

.qty-input {
  width: 50px;
  padding: 4px;
  text-align: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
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
  padding: 40px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  max-width: 400px;
  width: 90%;
  text-align: center;
}

.modal h2 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 1.8em;
}

.name-input {
  width: 100%;
  padding: 12px 20px;
  font-size: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  margin-bottom: 20px;
  transition: border-color 0.3s;
}

.name-input:focus {
  outline: none;
  border-color: #4CAF50;
}

.name-submit-btn {
  background: #4CAF50;
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  width: 100%;
  transition: background 0.3s;
}

.name-submit-btn:hover:not(:disabled) {
  background: #45a049;
}

.name-submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.user-greeting {
  color: #666;
  font-size: 1.1em;
  margin-top: 10px;
}

.cart-icon {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #4CAF50;
  color: white;
  padding: 12px 16px;
  border-radius: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.3s;
  z-index: 999;
  height: 41px;
}

.cart-icon:hover {
  background: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.cart-icon svg {
  width: 24px;
  height: 24px;
}

.cart-count {
  background: white;
  color: #4CAF50;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: bold;
  min-width: 24px;
  text-align: center;
}
</style>