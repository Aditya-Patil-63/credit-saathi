# Credit Saathi

Credit Saathi is a local, mobile-friendly **Payment Safety Check** app. It helps people test whether paying a credit card balance today still leaves enough cash for an upcoming or overdue EMI.

> **Disclaimer:** Credit Saathi is a read-only planning demo. It **does not transfer money** and **does not predict a credit score**. Any `30%` utilisation reference is an illustrative benchmark, not a guaranteed score threshold.

## Features

- **Payment Safety Check:** Adjust a simulated card payment slider to see estimated card utilisation (`(balance − payment) / limit × 100`) and remaining cash or EMI shortfall (`available cash − payment − unpaid EMI`), along with a plain-language explanation and a ranked **Your next steps** plan.
- **Three Demo Profiles:**
  - **Riya (default):** `₹50,000` card limit, `₹30,000` balance, `₹18,000` cash after essentials, and an `₹8,000` upcoming EMI.
  - **Arjun:** `₹40,000` card limit, `₹12,000` balance, `₹16,000` cash after essentials, and a `₹4,000` overdue EMI with a demo-only **Record EMI as paid** confirmation and **Reset demo** button.
  - **Meera:** `₹12,000` cash after essentials and no established credit history. The calculator is hidden and a beginner lesson on payment due dates is shown instead.
- **Manual Entry:** Enter your own four rupee amounts to run a temporary simulation in memory without modifying any demo profile.
- **Optional Local SQLite Storage:** From Manual Entry, explicitly save, load, or delete a single local profile via the Express + SQLite backend (`GET`, `PUT`, and `DELETE /api/profile`), bound strictly to `127.0.0.1:3001`. Money is stored as integer paise in `data/credit-saathi.db` (ignored by Git). Slider values and demo profiles are never saved, and the calculator remains usable even if the API is offline.

## Riya’s Demo Example

Starting at Riya’s default simulated card payment of **`₹15,000`**:

- **Estimated card utilisation:** `30%`
- **Cash remaining for her `₹8,000` EMI:** `₹3,000`
- **Result:** **`₹5,000` EMI shortfall** (reaching the `30%` illustrative benchmark right now would leave her short for the EMI, so that payment is not recommended)

## Setup & Run

Run these commands from the project root:

1. Run `npm ci`.
2. In terminal 1, run `npm run server`.
3. In terminal 2, run `npm run dev -- --port 5173`.
4. Open `http://localhost:5173`.

Vite proxies `/api` requests to the local backend at `http://127.0.0.1:3001`.

## Verification

```bash
npm run build
npm run lint
```
