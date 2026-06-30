## Why

Gym owners often sell small items like water, protein powder, and shakers. Currently, they have no easy way to track these sales as income. This proposal adds a lightweight Retail POS feature for quick sales tracking without full inventory management.

## What Changes

- Add a "Retail" view to the gym owner's sidebar.
- Implement a management interface to define retail items and their prices.
- Add a "Quick Sell" interface for recording transactions with one click.
- Integrate retail sales revenue into the Dashboard's total revenue and analytics.

## Capabilities

### New Capabilities
- `retail-item-management`: Ability for gym owners to create, edit, and delete items for sale.
- `retail-quick-sell`: A streamlined interface for recording sales transactions instantly.

### Modified Capabilities
- `financial-analytics`: Update financial summaries to include revenue from retail sales.

## Impact

- **Database:** New `retail_items` and `retail_sales` tables.
- **Backend:** New CRUD operations and endpoints for items and sales.
- **Frontend:** New "RETAIL" view in `App.jsx` and updates to the Dashboard components to show integrated revenue.
