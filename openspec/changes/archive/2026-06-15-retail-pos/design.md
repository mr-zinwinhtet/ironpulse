## Context

Gyms sell small items (water, protein, etc.) and need a fast way to log these transactions without a full-blown store/inventory system. This design focuses on a "Quick Sell" UI and basic price management.

## Goals / Non-Goals

**Goals:**
- Manage a simple list of items and prices per gym.
- Provide a "One-Click" selling interface for owners.
- Aggregate retail revenue into the Dashboard's financial stats.
- Maintain transactional history for retail sales.

**Non-Goals:**
- Inventory/Stock tracking (Quantity tracking is out of scope).
- Supplier management.
- Multi-item carts (One click = One sale for now).

## Decisions

- **Database:** Two new tables: `retail_items` (configuration) and `retail_sales` (transactions).
- **Backend Architecture:**
    - `POST /retail/items`: Add a new item.
    - `GET /retail/items`: Fetch all items for the gym.
    - `POST /retail/sales`: Record a sale (takes `item_id`, captures `item_name` and `price` at time of sale).
- **Frontend UI:**
    - Sidebar: "RETAIL"
    - Top section: List of categories or search bar (if needed).
    - Grid: Action buttons for each item (e.g., "[Purified Water] - 500 MMK").
- **Financial Integration:** Update `get_financial_summary` in `crud.py` to sum `retail_sales` and add it to `total_revenue`.

## Risks / Trade-offs

- [Risk] Item Deletion → [Mitigation] `retail_sales` stores a snapshot of `item_name` and `amount` so historical data remains accurate even if the item is deleted or its price changes later.
- [Risk] UI clutter → [Mitigation] Use a grid or simple list to keep action buttons prominent.
