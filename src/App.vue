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

    <!-- Recipe Modal -->
    <div v-if="selectedRecipe" class="modal-overlay" @click="closeRecipeModal">
      <div class="modal recipe-modal" @click.stop>
        <button class="close-btn" @click="closeRecipeModal">&times;</button>
        <h2>{{ selectedRecipe.name }}</h2>
        <p class="recipe-category">{{ selectedRecipe.category }}</p>
        <h3>Ingredients:</h3>
        <ul class="recipe-ingredients">
          <li v-for="(ingredient, idx) in selectedRecipe.ingredients" :key="idx">
            {{ ingredient }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Install Button -->
    <header>
      <div class="header-icons">
        <button
            v-if="showInstallPrompt"
            @click="installApp"
            class="install-btn"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L12 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M20 21H4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M20 17V21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M4 17V21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
        <a href="/admin" class="admin-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="2"/>
            <path d="M19.4 15C19.2669 15.3016 19.2272 15.6362 19.286 15.9606C19.3448 16.285 19.4995 16.5843 19.73 16.82L19.79 16.88C19.976 17.0657 20.1235 17.2863 20.2241 17.5291C20.3248 17.7719 20.3766 18.0322 20.3766 18.295C20.3766 18.5578 20.3248 18.8181 20.2241 19.0609C20.1235 19.3037 19.976 19.5243 19.79 19.71C19.6043 19.896 19.3837 20.0435 19.1409 20.1441C18.8981 20.2448 18.6378 20.2966 18.375 20.2966C18.1122 20.2966 17.8519 20.2448 17.6091 20.1441C17.3663 20.0435 17.1457 19.896 16.96 19.71L16.9 19.65C16.6643 19.4195 16.365 19.2648 16.0406 19.206C15.7162 19.1472 15.3816 19.1869 15.08 19.32C14.7842 19.4468 14.532 19.6572 14.3543 19.9255C14.1766 20.1938 14.0813 20.5082 14.08 20.83V21C14.08 21.5304 13.8693 22.0391 13.4942 22.4142C13.1191 22.7893 12.6104 23 12.08 23C11.5496 23 11.0409 22.7893 10.6658 22.4142C10.2907 22.0391 10.08 21.5304 10.08 21V20.91C10.0723 20.579 9.96512 20.258 9.77251 19.9887C9.5799 19.7194 9.31074 19.5143 9 19.4C8.69838 19.2669 8.36381 19.2272 8.03941 19.286C7.71502 19.3448 7.41568 19.4995 7.18 19.73L7.12 19.79C6.93425 19.976 6.71368 20.1235 6.47088 20.2241C6.22808 20.3248 5.96783 20.3766 5.705 20.3766C5.44217 20.3766 5.18192 20.3248 4.93912 20.2241C4.69632 20.1235 4.47575 19.976 4.29 19.79C4.10405 19.6043 3.95653 19.3837 3.85588 19.1409C3.75523 18.8981 3.70343 18.6378 3.70343 18.375C3.70343 18.1122 3.75523 17.8519 3.85588 17.6091C3.95653 17.3663 4.10405 17.1457 4.29 16.96L4.35 16.9C4.58054 16.6643 4.73519 16.365 4.794 16.0406C4.85282 15.7162 4.81312 15.3816 4.68 15.08C4.55324 14.7842 4.34276 14.532 4.07447 14.3543C3.80618 14.1766 3.49179 14.0813 3.17 14.08H3C2.46957 14.08 1.96086 13.8693 1.58579 13.4942C1.21071 13.1191 1 12.6104 1 12.08C1 11.5496 1.21071 11.0409 1.58579 10.6658C1.96086 10.2907 2.46957 10.08 3 10.08H3.09C3.42099 10.0723 3.742 9.96512 4.0113 9.77251C4.28059 9.5799 4.48572 9.31074 4.6 9C4.73312 8.69838 4.77282 8.36381 4.714 8.03941C4.65519 7.71502 4.50054 7.41568 4.27 7.18L4.21 7.12C4.02405 6.93425 3.87653 6.71368 3.77588 6.47088C3.67523 6.22808 3.62343 5.96783 3.62343 5.705C3.62343 5.44217 3.67523 5.18192 3.77588 4.93912C3.87653 4.69632 4.02405 4.47575 4.21 4.29C4.39595 4.10405 4.61653 3.95653 4.85932 3.85588C5.10212 3.75523 5.36237 3.70343 5.6252 3.70343C5.88803 3.70343 6.14828 3.75523 6.39108 3.85588C6.63388 3.95653 6.85445 4.10405 7.0402 4.29L7.1002 4.35C7.33588 4.58054 7.63522 4.73519 7.95961 4.794C8.284 4.85282 8.61857 4.81312 8.9202 4.68C9.21601 4.55324 9.46823 4.34276 9.64592 4.07447C9.82361 3.80618 9.91889 3.49179 9.9202 3.17V3C9.9202 2.46957 10.1309 1.96086 10.506 1.58579C10.881 1.21071 11.3897 1 11.9202 1C12.4506 1 12.9593 1.21071 13.3344 1.58579C13.7095 1.96086 13.9202 2.46957 13.9202 3V3.09C13.9279 3.42099 14.0351 3.742 14.2277 4.0113C14.4203 4.28059 14.6895 4.48572 15.0002 4.6C15.3018 4.73312 15.6364 4.77282 15.9608 4.714C16.2852 4.65519 16.5845 4.50054 16.8202 4.27L16.8802 4.21C17.0662 4.02405 17.2867 3.87653 17.5295 3.77588C17.7723 3.67523 18.0326 3.62343 18.2954 3.62343C18.5582 3.62343 18.8185 3.67523 19.0613 3.77588C19.3041 3.87653 19.5246 4.02405 19.7104 4.21C19.8964 4.39595 20.0439 4.61653 20.1445 4.85932C20.2452 5.10212 20.297 5.36237 20.297 5.6252C20.297 5.88803 20.2452 6.14828 20.1445 6.39108C20.0439 6.63388 19.8964 6.85445 19.7104 7.0402L19.6504 7.1002C19.4198 7.33588 19.2652 7.63522 19.2064 7.95961C19.1476 8.284 19.1873 8.61857 19.3204 8.9202C19.4472 9.21601 19.6576 9.46823 19.9259 9.64592C20.1942 9.82361 20.5086 9.91889 20.8304 9.9202H21.0002C21.5306 9.9202 22.0393 10.1309 22.4144 10.506C22.7895 10.881 23.0002 11.3897 23.0002 11.9202C23.0002 12.4506 22.7895 12.9593 22.4144 13.3344C22.0393 13.7095 21.5306 13.9202 21.0002 14.0002V14.08C20.6786 14.0813 20.3642 14.1766 20.0959 14.3543C19.8276 14.532 19.6171 14.7842 19.4904 15.08Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </a>
      </div>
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
          <button @click.stop="showRecipe(cocktail)" class="recipe-btn">View Recipe</button>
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
import { ref, computed, onMounted } from 'vue'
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
    const selectedRecipe = ref(null)
    const showInstallPrompt = ref(false)
    const deferredPrompt = ref(null)
    const showInstallTooltip = ref(false)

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

    const showRecipe = (cocktail) => {
      selectedRecipe.value = cocktail
    }

    const closeRecipeModal = () => {
      selectedRecipe.value = null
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

    const installApp = async () => {
      if (deferredPrompt.value) {
        deferredPrompt.value.prompt()
        const { outcome } = await deferredPrompt.value.userChoice
        if (outcome === 'accepted') {
          deferredPrompt.value = null
          showInstallPrompt.value = false
        }
      }
    }

    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      deferredPrompt.value = e
      showInstallPrompt.value = true
    })

    // Hide button if already installed
    window.addEventListener('appinstalled', () => {
      showInstallPrompt.value = false
      deferredPrompt.value = null
    })


    return {
      searchQuery,
      selectedCocktails,
      filteredCocktails,
      submitting,
      failedImages,
      userName,
      tempUserName,
      selectedRecipe,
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
      showRecipe,
      closeRecipeModal,
      submitOrder,
      showInstallPrompt,
      installApp,
      showInstallTooltip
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

.recipe-btn {
  width: 100%;
  padding: 8px 16px;
  margin: 10px 0;
  background: transparent;
  color: #4CAF50;
  border: 1px solid #4CAF50;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.recipe-btn:hover {
  background: #4CAF50;
  color: white;
}

.recipe-modal {
  max-width: 500px;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  background: none;
  border: none;
  font-size: 28px;
  color: #666;
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.recipe-modal h2 {
  margin-bottom: 10px;
  color: #2c3e50;
  padding-right: 40px;
}

.recipe-category {
  color: #666;
  font-size: 16px;
  text-transform: capitalize;
  margin-bottom: 20px;
}

.recipe-modal h3 {
  color: #4CAF50;
  margin-bottom: 15px;
  font-size: 1.2em;
}

.recipe-ingredients {
  list-style: none;
  padding: 0;
}

.recipe-ingredients li {
  padding: 8px 0;
  border-bottom: 1px solid #eee;
  color: #333;
}

.recipe-ingredients li:last-child {
  border-bottom: none;
}

.recipe-ingredients li::before {
  content: "• ";
  color: #4CAF50;
  font-weight: bold;
  margin-right: 8px;
}

.install-btn {
  background: #4CAF50;
  color: white;
  border: none;
  padding: 8px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s;
}

.install-btn:hover {
  background: #45a049;
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
}

.install-btn svg {
  width: 20px;
  height: 20px;
}

.install-tooltip {
  position: fixed;
  top: 80px;
  right: 20px;
  background: #333;
  color: white;
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 999;
  max-width: 300px;
  font-size: 14px;
  line-height: 1.5;
  animation: slideIn 0.3s ease-out;
}

.install-tooltip p {
  margin: 4px 0;
}

.install-tooltip p:first-child {
  font-weight: 600;
  margin-bottom: 8px;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.admin-link {
  background: #2196F3;
  color: white;
  padding: 8px;
  border-radius: 50%;
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.admin-link:hover {
  background: #1976D2;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.admin-link svg {
  width: 20px;
  height: 20px;
}

.header-icons {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

@media (max-width: 768px) {
  .recipe-modal {
    margin: 20px;
    max-width: calc(100% - 40px);
  }

  .recipe-btn {
    font-size: 12px;
    padding: 6px 12px;
  }
}
</style>