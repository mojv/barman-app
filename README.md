# Barman - Open Bar Cocktail Ordering App

A simple cocktail ordering application designed for open bar events, built with Vue.js and Cloudflare Workers.

## Features

- **Customer Interface**: 
  - Name input required on first visit
  - Browse and search cocktails by name, category, or ingredients
  - Select multiple drinks with quantity controls
  - Shopping cart icon with item count (fixed position)
  - Submit orders with customer name
- **Admin Interface**: 
  - Password-protected access
  - View all orders with customer names
  - See detailed cocktail recipes and ingredients
  - Filter orders by status (all/pending/completed)
  - Mark orders as completed
- **Real-time Updates**: Orders are stored in Cloudflare KV storage
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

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

Run the Vue.js frontend with Cloudflare Workers:
```bash
npm run dev:worker
```

This will start both Vite dev server and Wrangler in development mode.

### Deployment

1. Build the frontend (both main app and admin panel):
   ```bash
   npm run build
   ```

2. Copy functions to dist folder:
   ```bash
   cp -r functions dist/
   ```

3. Deploy to Cloudflare Pages:
   ```bash
   wrangler pages deploy dist
   ```

   On first deployment, you'll be prompted to:
   - Create a new project (if it doesn't exist)
   - Enter the production branch name (e.g., `main`)

4. Set environment variables in Cloudflare Dashboard:
   - Go to https://dash.cloudflare.com
   - Navigate to "Workers & Pages"
   - Find your "barman-worker" project
   - Go to Settings → Environment variables
   - Add `ADMIN_PASSWORD` with your desired password

### Access URLs

After deployment, your app will be available at:
- Customer interface: `https://[deployment-id].barman-worker.pages.dev/`
- Admin panel: `https://[deployment-id].barman-worker.pages.dev/admin.html`

You can also set up a custom domain in the Cloudflare Pages settings.

## Usage

### Customer Interface
- Navigate to your Cloudflare Pages URL
- Search for cocktails or browse the full list
- Click on cocktails to add them to your order
- Submit the order when ready

### Admin Interface
- Navigate to `/admin`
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