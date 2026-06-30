# OpenSpec Proposal: IronPulse Gym POS & Expense Tracker

## 1. Project Overview
IronPulse is a lightweight Point of Sale (POS) and financial tracking application designed for gym owners. Built entirely in Python, it handles member registration, tracks payments against configurable monthly fees, logs operational expenses, and visualizes financial health. The interface is designed to support both English and Japanese localization out of the box to ensure all stakeholders can cleanly navigate the financial data.

## 2. Technical Stack & UI Theme
* **Backend:** Python + FastAPI (running on Uvicorn).
* **Frontend:** Streamlit.
* **UI/UX Theme:** High-contrast **Orange and Black** via Streamlit custom CSS injection (`st.markdown`). 
    * *Primary background:* Deep black/dark gray.
    * *Accents/Buttons:* Vibrant orange.
    * *Branding:* Custom logo integration in the Streamlit sidebar.
* **Localization (i18n):** Native support for English and Japanese text strings across all dashboard views and data labels.

## 3. Core Functional Requirements

### 3.1 Global Settings & Configuration
* **Gym Configuration Panel:** A dedicated Streamlit view to define the global **Monthly Gym Fee**. 
* **Language Toggle:** A persistent sidebar toggle to switch the UI between English and Japanese.

### 3.2 Member Management (Players)
* **Registration Form:** * `id` (Card Reader Integration): An editable text input field, keeping focus to seamlessly accept input from physical card scanners (RFID/Barcode). Includes a small, inline "Auto-generate" button (with an icon) to create a unique ID for members who do not use physical cards.
    * `name`: Full name of the member.
    * `body_measurements`: Optional JSON (e.g., `{ "weight_kg": 75, "height_cm": 180 }`).
    * `paid`: Amount paid upfront.
    * `remaining`: Outstanding balance (Auto-calculated based on the global Monthly Fee vs. Amount Paid).

### 3.3 Expense Management
* **Dynamic Categories:** Users can select existing categories from a `st.selectbox` or instantly create new ones using a dynamic text input flow.
* **Expense Logging:** Track `category_id`, `amount`, `description`, and `date`.

### 3.4 Financial Analytics Dashboard
* **Visual Charts:** Using Streamlit's native charting (or Altair/Plotly integration) to show Income vs. Expenses over time.
* **KPI Metrics:** Use `st.metric` for quick top-level stats (Total Revenue, Total Expenses, Net Profit).

---

## 4. Proposed Data Architecture

### Settings Schema (`app_settings`)
| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `key` | String | e.g., `default_monthly_fee`, `default_language` |
| `value` | String/Numeric | e.g., `50.00`, `en` or `ja` |

### Member Schema (`members`)
| Field Name | Data Type | Constraints |
| :--- | :--- | :--- |
| `id` | String | Primary Key (Scanned from card OR frontend auto-generated) |
| `name` | String | Required |
| `body_measurements` | JSON | Optional |
| `paid` | Float | Required (Min: 0) |
| `remaining` | Float | Required |

### Expense Category Schema (`expense_categories`)
| Field Name | Data Type | Constraints |
| :--- | :--- | :--- |
| `id` | String / UUID | Primary Key |
| `name` | String | Required, Unique |

### Expense Transaction Schema (`expenses`)
| Field Name | Data Type | Constraints |
| :--- | :--- | :--- |
| `id` | String / UUID | Primary Key |
| `category_id` | String / UUID | Foreign Key -> `expense_categories.id` |
| `amount` | Float | Required (Min: >0) |
| `description` | String | Optional |
| `date` | Date | Required |

---

## 5. Deployment Commands for Gemini CLI
You can feed this document into your CLI and use the following prompts to start generating the codebase iteratively:

1. `"Read the IronPulse OpenSpec. Generate the SQLAlchemy models and Pydantic schemas for the backend. Note that the Member ID is a string provided by the frontend."`
2. `"Generate the FastAPI CRUD endpoints for managing Members and Expenses based on the IronPulse spec."`
3. `"Build the Streamlit frontend layout. Include the sidebar with a language toggle (English/Japanese), custom CSS for the Orange and Black theme, and placeholders for the Dashboard, Members, and Expenses views."`
4. `"Implement the Member Registration form in Streamlit. Ensure the 'id' field is an editable text box for card scanners, and place a small 'Auto-generate' icon button next to it using Streamlit columns."