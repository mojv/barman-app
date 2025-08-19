# Barman - Open Bar Cocktail Ordering App

A simple cocktail ordering application designed for open bar events, built with Vue.js and Cloudflare Workers.

## Features

- **Customer Interface**: Browse and search cocktails, select multiple drinks, submit orders
- **Admin Interface**: View all orders, see cocktail recipes, mark orders as completed
- **Real-time Updates**: Orders are stored in Cloudflare KV storage
- **Responsive Design**: Works on desktop and mobile devices

## Setup

### Prerequisites

- Node.js 16+
- Cloudflare account
- Wrangler CLI (`npm install -g wrangler`)

### Installation

1. Navigate to the project directory:
   ```bash
   cd barman-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Login to Cloudflare:
   ```bash
   wrangler login
   ```

4. Create KV namespace:
   ```bash
   wrangler kv namespace create ORDERS
   wrangler kv namespace create ORDERS --preview
   ```

5. Update `wrangler.toml` with your KV namespace IDs from the output above.

### Development

Run the Vue.js frontend:
```bash
npm run dev
```

In another terminal, run the Cloudflare Worker:
```bash
wrangler pages dev
```

### Deployment

1. Build the frontend:
   ```bash
   npm run build
   ```

2. Deploy to Cloudflare Pages:
   ```bash
   wrangler pages deploy dist
   ```

3. Update the `ADMIN_PASSWORD` in `wrangler.toml` before deploying.

4. Deploy the Worker:
   ```bash
   wrangler deploy
   ```

## Usage

### Customer Interface
- Navigate to your Cloudflare Pages URL
- Search for cocktails or browse the full list
- Click on cocktails to add them to your order
- Submit the order when ready

### Admin Interface
- Navigate to `/admin.html`
- Login with the admin password (default: `admin123`)
- View all orders with cocktail recipes
- Mark orders as completed when drinks are prepared

## Configuration

- **Admin Password**: Update `ADMIN_PASSWORD` in `wrangler.toml`
- **Cocktail List**: Modify `src/cocktails.js` to add/remove cocktails

## API Endpoints

- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders (requires auth)
- `PUT /api/orders/:id/complete` - Mark order as completed (requires auth)

## Security Note

Remember to change the default admin password before deploying to production!