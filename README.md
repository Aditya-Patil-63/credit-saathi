# Credit Saathi

**Plan your payments. Build better credit habits.**

SURE Financial – Full Stack Intern Assignment  
Developed by Aditya Patil  
B.Tech Information Technology, SVKM's NMIMS, MPSTME, Shirpur

[**Live Application**](https://credit-saathi-gules.vercel.app/) | [**View Assignment PDF**](https://github.com/Aditya-Patil-63/credit-saathi/blob/main/Assignment/Aditya_Patil_Credit_Saathi_SURE_Financial.pdf)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [How Credit Saathi Supports Better Credit Habits](#how-credit-saathi-supports-better-credit-habits)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Payment Simulation Example](#payment-simulation-example)
- [Demo Profiles](#demo-profiles)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Calculation Logic](#calculation-logic)
- [API Documentation](#api-documentation)
- [Privacy and Accessibility](#privacy-and-accessibility)
- [Installation and Local Setup](#installation-and-local-setup)
- [Testing and Validation](#testing-and-validation)
- [Proposed Success Measurement](#proposed-success-measurement)
- [Future Enhancements](#future-enhancements)
- [Project Structure](#project-structure)
- [Author](#author)

---

## Project Overview

Credit Saathi is a responsive, mobile-friendly **Payment Safety Check** web application built to help users answer one practical question before paying a credit card bill:

> **"If I pay my credit card today, will I still have enough for my next EMI?"**

The app lets users test different credit card payment amounts, see the resulting estimated card utilisation, and immediately spot any potential EMI shortfall before committing cash.

**Important scope note:** Credit Saathi is a read-only planning and educational tool. It does **not** transfer money, predict credit scores, or guarantee credit-score improvement.

---

## Problem Statement

When borrowers focus only on lowering their credit card balance, they can accidentally leave themselves short on cash for an upcoming or overdue EMI (monthly loan instalment).

Consider Riya's fictional scenario:

- She has **₹18,000** in cash available after essential expenses.
- She tries paying **₹15,000** toward her credit card to bring her utilisation down to 30%.
- Only **₹3,000** remains for her upcoming **₹8,000** EMI, creating a **₹5,000 shortfall**.

Credit Saathi makes this cash-flow trade-off visible before the payment is made.

---

## How Credit Saathi Supports Better Credit Habits

| User Problem | Application Feature | Intended Benefit |
|---|---|---|
| Risk of missed EMI payments | Real-time EMI coverage and shortfall detection, plus overdue EMI prioritisation | Helps users check whether essential loan obligations remain funded before paying down card balances |
| High credit utilisation | Live utilisation calculation and comparison against a 30% illustrative benchmark | Helps users understand how partial or full payments affect their reported balance ratio |
| Limited credit knowledge | Plain-language explanations, **Before this card payment** guidance, and a beginner lesson for users with no credit history | Supports clearer, more informed repayment planning without jargon |

General credit education context: [CIBIL FAQs](https://www.cibil.com/contact-us-faq).

*Note: A 30% utilisation figure is used only as an illustrative benchmark, not a guaranteed credit-score threshold or scoring rule.*

---

## Key Features

- **Payment Safety Check:** Calculates how a simulated card payment affects both EMI readiness and card utilisation.
- **Interactive payment slider:** Adjust payment amounts in ₹500 steps between ₹0 and the smaller of available cash and card balance.
- **Exact payment amount input:** Type a specific rupee amount, synced with the slider and validated against available cash and card balance.
- **Real-time credit utilisation calculation:** Displays estimated post-payment utilisation percentage as the payment changes.
- **EMI shortfall detection:** Highlights outcomes with text and colour (`EMI shortfall`, `EMI covered, no cash left`, `Cash left after EMI`, or `Cash remaining` when no EMI is due).
- **Manual financial entry:** Enter four personal figures with inline, field-specific validation and automatic focus on the first invalid field.
- **Three fictional demo profiles:** Switch between **Riya**, **Arjun**, and **Meera** under **Try a demo** without losing entered manual figures.
- **Overdue EMI simulation:** In Arjun's demo, record his ₹4,000 overdue EMI as paid via a confirmation dialog (deducting cash once, preventing duplicates) and restore defaults with **Reset demo**.
- **Beginner credit guidance:** Displays a plain-language lesson on payment due dates when no credit history exists (Meera).
- **Responsive mobile-friendly interface:** Single-column layout on mobile (showing the payment amount, slider, and result right after **Check my payment**) and a two-column workspace on desktop.
- **Optional local profile storage:** Save, load, or delete one manual profile locally through an Express + SQLite API when running in local development mode.

---

## How It Works

1. **Step 1: Enter financial details.**  
   Provide the four required rupee amounts:
   - **Credit card limit** (must be greater than ₹0)
   - **Outstanding card balance** (₹0 or greater)
   - **Cash available after essential expenses** (₹0 or greater)
   - **EMI due** (monthly loan instalment; enter ₹0 if none)
2. **Step 2: Simulate a card payment.**  
   Use the slider or type an exact amount up to the smaller of your card balance and available cash.
3. **Step 3: Understand the EMI outcome and estimated utilisation.**  
   Review the EMI outcome first, the estimated card utilisation percentage, a plain-language explanation, and the **Before this card payment** summary based on the original profile.

---

## Payment Simulation Example

Starting figures for **Riya** (fictional demo profile):

- Credit card limit: **₹50,000**
- Outstanding balance: **₹30,000**
- Available cash: **₹18,000**
- Upcoming EMI: **₹8,000**

| Particulars | Scenario A | Scenario B | Scenario C |
|---|---:|---:|---:|
| Card payment | ₹15,000 | ₹10,000 | ₹8,000 |
| Remaining card balance | ₹15,000 | ₹20,000 | ₹22,000 |
| Credit utilisation | 30% | 40% | 44% |
| Cash available for EMI | ₹3,000 | ₹8,000 | ₹10,000 |
| EMI outcome | ₹5,000 short | ₹0 left | ₹2,000 left |

**Trade-off summary:** Scenario A reaches the 30% illustrative utilisation benchmark but leaves Riya ₹5,000 short for her EMI, so Credit Saathi does not recommend it. Scenario B covers the EMI exactly with no buffer. Scenario C keeps utilisation higher at 44% while covering the EMI and preserving ₹2,000 in cash.

*30% utilisation is an illustrative benchmark only and does not guarantee a credit-score change.*

---

## Demo Profiles

All three profiles below are fictional demonstration profiles:

| Profile | Financial Situation | Application Response |
|---|---|---|
| **Riya** | High card utilisation (60%: ₹30,000 balance on a ₹50,000 limit), ₹18,000 available cash, and an ₹8,000 upcoming EMI | Flags the ₹8,000 upcoming EMI first, shows why paying ₹15,000 to reach 30% creates a ₹5,000 shortfall, and lets users explore safer payment amounts |
| **Arjun** | ₹40,000 card limit, ₹12,000 balance (30% utilisation), ₹16,000 available cash, and an overdue EMI of ₹4,000 | Highlights the overdue EMI as first priority, provides a **Record EMI as paid** confirmation dialog (reducing cash to ₹12,000 while keeping the card balance unchanged), recalculates the view, and includes **Reset demo** |
| **Meera** | ₹12,000 available cash and no established credit history (no card or EMI data) | Hides the payment calculator, shows her cash summary and **No established credit history**, and displays a beginner lesson on payment due dates without inventing a score |

---

## Technology Stack

| Technology | Purpose |
|---|---|
| **React** (`^19.3.1`) | Component-based UI and interactive state management |
| **TypeScript** (`~7.1.2`) | Static typing for profiles, calculations, validation, and API handlers |
| **Vite** (`^8.4.5`) | Local dev server, `/api` proxy, and production frontend build |
| **CSS** | Responsive layout, accessible status styling, and mobile-first design |
| **Node.js** | Runtime for the local backend server using built-in `node:sqlite` (`DatabaseSync`) |
| **Express.js** (`^5.3.0`) | Local REST API server bound to `127.0.0.1` |
| **SQLite** | Optional local single-profile persistence storing amounts as integer paise |
| **Vercel** | Hosting for the public demo frontend |
| **Git and GitHub** | Version control, commit history, and assignment PDF hosting |

---

## System Architecture

Credit Saathi supports two clearly separated modes:

```mermaid
flowchart TB
  subgraph Public["Public Deployment (VITE_PUBLIC_DEMO=true)"]
    P1["React + TypeScript Frontend (Vercel)"] --> P2["Browser-Based Payment Calculator"]
    P2 --> P3["Financial Results & Guidance"]
  end

  subgraph Local["Local Development (Default)"]
    L1["React + TypeScript Frontend (Vite :5173)"] --> L2["Express REST API (Node.js 127.0.0.1:3001)"]
    L2 --> L3["SQLite Database (data/credit-saathi.db)"]
  end
```

- **Public demo mode (`VITE_PUBLIC_DEMO=true`):** Opens directly on the manual entry form, hides all storage controls and messages, runs all calculations purely in the browser, and makes **no** `/api/profile` requests.
- **Local development mode:** Proxies `/api` requests from Vite (`http://localhost:5173`) to the local Express server (`http://127.0.0.1:3001`) for optional SQLite persistence.

---

## Calculation Logic

```text
Remaining Card Balance =
Outstanding Card Balance - Simulated Payment

Credit Utilisation (%) =
(Remaining Card Balance / Credit Card Limit) × 100

Cash After EMI =
Available Cash - Simulated Payment - Unpaid EMI
```

**Cash outcome states:**

- **Positive (`> ₹0`):** Displays **Cash left after EMI** (or **Cash remaining** when no EMI is due).
- **Zero (`= ₹0`):** Displays **EMI covered, no cash left** and explains that it is **Exactly enough for your EMI.**
- **Negative (`< ₹0`):** Displays **EMI shortfall** along with the positive shortfall amount.

The **Before this card payment** section always evaluates the original profile (`payment = ₹0`) and checks whether reaching the 30% illustrative utilisation benchmark would cause an EMI shortfall.

---

## API Documentation

These endpoints are available **only in local development** (bound to `127.0.0.1:3001`) and are **not** deployed publicly.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/profile` | Retrieve the saved local profile in rupees (returns `404` if none exists) |
| `PUT` | `/api/profile` | Validate and save or replace the four manual-entry amounts (stored as integer paise) |
| `DELETE` | `/api/profile` | Delete the saved local profile (returns `404` if none exists) |

**Payload fields (in rupees):** `creditCardLimit`, `outstandingCardBalance`, `cashAfterEssentials`, `unpaidEmiDue`. Slider values and demo profiles are never sent or saved.

---

## Privacy and Accessibility

- **No login required** for the public demo.
- **No bank account credentials required.**
- **Browser-based calculations** for all payment simulations.
- **Public demo figures are cleared on refresh** and kept only in memory during the session.
- **Public demo does not call `/api/profile`** and hides all local storage controls.
- **Optional SQLite storage** is available only in local development; the database file and its WAL/SHM/journal files are ignored by Git.
- **Mobile-friendly interface** with clear text labels alongside colour coding, inline field errors, focus management on invalid form submission, and keyboard-accessible controls.

---

## Installation and Local Setup

### Prerequisites

- **Node.js** (v24 or later recommended for built-in `node:sqlite` and `--experimental-strip-types`)
- **npm**
- **Git**

### Steps

```bash
git clone https://github.com/Aditya-Patil-63/credit-saathi.git
cd credit-saathi
npm ci
```

Start the local backend and frontend in two separate terminals:

```bash
# Terminal 1: Start the local Express + SQLite API
npm run server
```

```bash
# Terminal 2: Start the Vite development server
npm run dev -- --port 5173
```

- **Local frontend URL:** `http://localhost:5173`
- **Local backend URL:** `http://127.0.0.1:3001`

### Environment Variables

See `.env.example` for placeholder values. To run in public demo mode locally (manual entry by default, storage controls hidden, no `/api/profile` requests):

```bash
# PowerShell
$env:VITE_PUBLIC_DEMO="true"
npm run build
```

```bash
# macOS / Linux
VITE_PUBLIC_DEMO=true npm run build
```

---

## Testing and Validation

### Boundary-Value Examples

Using a fictional profile with `₹20,000` card limit, `₹8,000` card balance, `₹7,500` available cash, and `₹4,000` EMI due:

| Available Cash | EMI | Card Payment | Expected Outcome |
|---:|---:|---:|---|
| ₹7,500 | ₹4,000 | ₹3,500 | Exactly enough for EMI (`₹0` left, `22.5%` utilisation) |
| ₹7,500 | ₹4,000 | ₹3,750 | ₹250 shortfall (`21.3%` utilisation) |

### Checks Performed

- **Input validation:** Rejects blank fields (never treated as zero), zero/negative card limits, negative amounts, and typed payments exceeding available cash or card balance.
- **Responsive layout:** Verified two-column desktop view and single-column mobile view.
- **Mobile preview at 360px:** Verified that the payment amount, slider, and result appear above the four profile cards, with **Edit details** accessible and refreshing clearing entered figures.
- **Public mode network check:** Verified zero `/api/profile` requests when `VITE_PUBLIC_DEMO=true`.
- **Build verification:** `npm run build`
- **Lint verification:** `npm run lint`

---

## Proposed Success Measurement

The table below outlines a **proposed usability study** for future evaluation. No real-user study has been completed yet.

| Dimension | Proposed Evaluation Focus |
|---|---|
| **Payment awareness** | Whether users can identify an EMI shortfall before selecting a card payment |
| **Credit understanding** | Whether users understand that lower utilisation does not guarantee a score change |
| **Ease of use** | Task completion rate when entering four figures and testing a payment amount on mobile |
| **Repayment planning** | Whether users report clearer confidence in choosing a safe payment amount |

---

## Future Enhancements

These items are **proposed future enhancements** and are not implemented in the current version:

| Phase | Proposed Enhancement |
|---|---|
| Phase 1 | Payment due-date reminders |
| Phase 2 | Multiple credit cards and EMIs |
| Phase 3 | Monthly repayment planner |
| Phase 4 | Credit report integration with user consent |

---

## Project Structure

```text
credit-saathi/
├── Assignment/
│   ├── .gitkeep
│   └── Aditya_Patil_Credit_Saathi_SURE_Financial.pdf
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── server/
│   ├── db.ts
│   ├── index.ts
│   └── validation.ts
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── DemoProfile.tsx
│   │   ├── ManualEntryForm.tsx
│   │   ├── NextSteps.tsx
│   │   ├── PaymentSimulator.tsx
│   │   └── ProfileSelector.tsx
│   ├── data/
│   │   └── demoProfiles.ts
│   ├── utils/
│   │   ├── creditPlan.ts
│   │   ├── demoEmiAction.ts
│   │   ├── manualProfileValidation.ts
│   │   ├── paymentCalculations.ts
│   │   └── profileApi.ts
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.server.json
└── vite.config.ts
```

---

## Author

**Aditya Patil**  
B.Tech Information Technology  
SVKM's NMIMS, MPSTME, Shirpur  

GitHub: [https://github.com/Aditya-Patil-63](https://github.com/Aditya-Patil-63)
