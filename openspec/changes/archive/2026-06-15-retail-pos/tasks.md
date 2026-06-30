## 1. Backend Implementation

- [x] 1.1 Add `RetailItem` and `RetailSale` models to `backend/models.py`
- [x] 1.2 Implement CRUD functions for retail items and sales in `backend/crud.py`
- [x] 1.3 Update `get_financial_summary` in `backend/crud.py` to aggregate retail sales into revenue
- [x] 1.4 Add endpoints for item management and sales recording in `backend/main.py`
- [x] 1.5 Update `backend/schemas.py` with `RetailItem` and `RetailSale` Pydantic models

## 2. Frontend Implementation

- [x] 2.1 Add "RETAIL" navigation item to the Sidebar in `frontend/src/App.jsx`
- [x] 2.2 Implement "Retail Manager" view to add/edit/delete sellable items
- [x] 2.3 Implement "Quick Sell" view with a grid of item buttons for instant sales
- [x] 2.4 Connect frontend buttons to the new backend endpoints and implement success notifications

## 3. Verification

- [x] 3.1 Verify that creating a retail item makes it appear in the Quick Sell grid
- [x] 3.2 Verify that clicking an item button records a sale and updates the Dashboard revenue
- [x] 3.3 Ensure retail sales are correctly filtered by month and year on the Dashboard
