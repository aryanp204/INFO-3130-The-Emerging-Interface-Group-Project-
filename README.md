# NOVA Bank — Responsive Online Banking Platform

**Course:** INFO-3130 – The Emerging Interface  
**Assignment:** Group Project – UI Front-End Development  

NOVA Bank is a responsive, accessible Canadian digital banking front-end prototype built with React, TypeScript, Vite, CSS Grid/Flexbox, Recharts, and LocalStorage persistence. It translates finalized desktop (`1440px`) and mobile (`390px`) Figma designs into a unified responsive web application with simulated banking data.

> **Educational Prototype Disclaimer:**  
> NOVA Bank is an academic UI/UX front-end prototype created strictly for educational demonstration. All account balances, transactions, investment figures, cryptocurrency holdings, Interac e-Transfer® flows, and assistant replies are simulated locally in the browser. No real banking APIs, payment networks, external AI services, or live financial institutions are connected. Never enter real banking credentials.

**[Live Demo](https://info-3130-the-emerging-interface-gr.vercel.app/)** · **[Figma Design](https://www.figma.com/design/qFpImWpAouYArKf2RUNaHR/INFO-3130-%E2%80%93-The-Emerging-Interface?node-id=8-82&t=KlsUL1RautNhYmmE-1)** · **[GitHub Repository](https://github.com/aryanp204/INFO-3130-The-Emerging-Interface-Group-Project-)**

## Demo Credentials

- **Email:** `alex.morgan@example.ca`
- **Password:** `Demo1234`

Use these fictional credentials only. No account registration is required.


## Project Objectives

- Convert finalized Figma desktop and mobile designs into a single responsive React + TypeScript web application supporting viewports from `320px` to `1920px+`.
- Implement all six core banking workflows with deterministic local state and integer-cent currency precision.
- Apply **Gestalt design principles** (Proximity, Similarity, Common Region, Figure-Ground, Continuity, Simplicity) across every screen.
- Target **WCAG 2.2 AA** accessibility from the ground up, including keyboard navigation, focus management, screen-reader landmarks, and an interactive Accessible Banking Mode.
- Deliver three working banking usability innovations integrated directly into the user experience.


## Application Features

1. **Sign-In (`/`)**
   - Desktop split-screen layout with dark navy branding panel and CSS-rendered purple NOVA Visa debit card (`•••• 4821`), paired with a single-column mobile layout.
   - Required-field, email-format, and demo-credential validation, show/hide password toggle, simulated Remember Me persistence (`localStorage` vs `sessionStorage`), simulated Forgot Password and Open Account dialogs, and built-in Accessible Banking controls.
2. **Overview Dashboard (`/dashboard`)**
   - Total Available Balance hero card (`$24,850.75 CAD` across 3 deposit accounts, excluding credit card debt) with balance visibility toggle.
   - Quick-action *Move your money* card, four clickable account cards (*Everyday Chequing*, *High-Interest Savings*, *Business Chequing*, *NOVA Rewards Visa*), December spending bar chart (`$1,842.65` vs November), Smart Financial Insights, 5 most recent transactions, upcoming bills, and savings goals progress bars.
3. **Transactions (`/transactions`)**
   - Full transaction history table on desktop and stacked cards on mobile across 36+ seeded Canadian transactions.
   - Account selector (synced with `?account=` URL query parameter), merchant/amount search, date range filter, category filter, income/expense toggle, sorting, empty state, transaction details modal, and real client-side CSV statement download.
4. **Investments (`/investments`)**
   - Simulated portfolio summary (`$18,450.00 CAD`, `+$1,230.00 / +7.14%`), interactive performance area chart (`1M`, `3M`, `6M`, `1Y`, `ALL`) with accessible text summary, 4 investment accounts (*TFSA*, *RRSP*, *Non-Registered*, *Cryptocurrency*), allocation donut chart, 3 fictional crypto holdings (*BTC*, *ETH*, *SOL* totaling `$1,500.00`), and 10 investment transactions.
5. **Transfer Funds (`/transfer`)**
   - Two transfer modes (*Interac e-Transfer* and *Between my accounts*) with a 3-step progress indicator (*Details → Review → Done*).
   - Inline validation, new-recipient creation with explicit verification warning, duplicate-submission prevention, downloadable text receipt, automatic balance & transaction updates, and 10+ initial transfer history records.
6. **NOVA Assist (`/chat`)**
   - Local rule-based virtual banking assistant connected to live simulated account and transaction state (no external AI APIs).
   - Supports account balances, December spending vs November comparison, dining insights, recent transactions, investments, cryptocurrency, transfer instructions, savings goals, accessibility help, support info, and educational financial-advice guardrails.
   - Includes suggested question buttons, Enter-to-send / Shift+Enter newline, reduced-motion-aware typing indicator, conversation persistence, and Clear Chat.


## Three Innovation Features

1. **Smart Financial Insights:** Deterministically computes December spending, month-over-month percentage changes, dining comparisons, upcoming subscription totals, and savings goal progress in plain language across both the Dashboard and NOVA Assist.
2. **Safe Transfer Preview:** Live side-by-side preview panel (*Know before you send.*) that recalculates fees, total debit, and remaining balance in real time, warns on newly added recipients, and requires explicit review before confirming.
3. **Accessible Banking Mode:** Global `Aa` control available from Sign-In and every authenticated view allowing users to toggle **Larger Text**, **High Contrast Colours**, **Reduced Motion**, **Reset to Standard Display**, or **Reset Demo Data**, persisted in `localStorage`.


## Technology Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite
- **Routing:** React Router DOM (`BrowserRouter` with static-host SPA fallbacks)
- **Icons:** Lucide React
- **Charts:** Recharts
- **State & Persistence:** React Context API + `localStorage` / `sessionStorage`
- **Styling:** Modern CSS with CSS Custom Properties (Variables), CSS Grid, and Flexbox
- **Testing & Linting:** Vitest, React Testing Library, ESLint


## Desktop and Mobile Responsiveness

- **Desktop (`>= 1024px`, reference `1440px`):** Fixed `#0F172A` left sidebar (`232px`), sticky white top header with breadcrumb, language indicator, `Aa` control, and user profile pill, multi-column card grids, and full-width semantic data tables.
- **Tablet (`768px–1023px`) & Mobile (`< 768px`, reference `390px`, supported down to `320px`):** Collapses sidebar into a clean white top header (`NOVA / Bank` + `Aa` + sign-out), fixed 5-tab bottom navigation (*Home*, *Activity*, *Invest*, *Transfer*, *Assist*) with bottom content clearance, single-column stacked cards, touch-friendly controls (`>= 44px`), and stacked mobile transaction cards.


## Accessibility Considerations & Evaluation Guide

Designed toward **WCAG 2.2 AA**:
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), single `<h1>` per page, descriptive document titles, and a **Skip to main content** link.
- Native `<button>`, `<label>`, `<table>` with `scope="col"`, `aria-current="page"` / `aria-current="step"`, `aria-live="polite"` regions for transfer confirmations and chat updates, and keyboard-accessible modals with `Escape` closing and focus restoration.
- Contrast targets (`>= 4.5:1` normal text, `>= 3:1` large text), non-colour status indicators (text + icons in `StatusBadge` and signed `+`/`-` currency), and screen-reader chart summaries.

### Accessibility Evaluation Log (`axe-core` WCAG 2.2 AA)
The project’s recorded automated accessibility evaluations used `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) in headless Google Chrome against the built application on all six routes at both Desktop (`1440×900`) and Mobile (`390×844`). The following table preserves the development evaluation log.

| Page Evaluated | Initial Issue Detected | Severity | Explanation | Fix Implemented | Final Verification |
| --- | --- | --- | --- | --- | --- |
| `/` (Sign-In) | None (`0` violations on initial desktop & mobile `axe-core` scan) | — | Form labels, contrast, landmarks, and heading hierarchy passed initial scan. | Added `Aa — Open accessible banking settings` label alignment on mobile `Aa` trigger for WCAG 2.5.3 consistency. | `0` `axe-core` violations (`1440×900` & `390×844`) |
| `/dashboard` | `aria-hidden-focus` & `label-content-name-mismatch` | Serious | Recharts `<BarChart>` injected focusable SVG wrappers inside an `aria-hidden="true"` container; header language/accessibility buttons and account cards had `aria-label` strings that did not include all visible label text. | Set `accessibilityLayer={false}` on `<BarChart>` while preserving the `sr-only` spending breakdown; updated header buttons and `AccountCard` to keep visible text in the accessible name. | `0` `axe-core` violations (`1440×900` & `390×844`) |
| `/transactions` | `label-content-name-mismatch` | Serious | Header `EN · CA` and `Aa Accessible` buttons used overriding `aria-label` values that omitted the visible text. | Replaced overriding `aria-label` attributes with `sr-only` context suffixes so visible text matches the accessible name. | `0` `axe-core` violations (`1440×900` & `390×844`) |
| `/investments` | `aria-hidden-focus` & `label-content-name-mismatch` | Serious | `<AreaChart>` and `<PieChart>` rendered focusable elements inside `aria-hidden` chart wrappers; header buttons had label-in-name mismatches. | Added `accessibilityLayer={false}` to charts, replaced `aria-hidden` on `.inv-donut-wrap` with `role="img"` and a descriptive `aria-label`, and aligned header button labels. | `0` `axe-core` violations (`1440×900` & `390×844`) |
| `/transfer` | `label-content-name-mismatch` | Serious | Header `EN · CA` and `Aa Accessible` buttons had overriding `aria-label` attributes. | Aligned button accessible names with visible text via `Header.tsx`. | `0` `axe-core` violations (`1440×900` & `390×844`) |
| `/chat` | `label-content-name-mismatch` | Serious | Header buttons and the `Clear chat` button (`aria-label="Clear conversation history"`) omitted the visible `"Clear chat"` text in their accessible names. | Removed overriding `aria-label` on `Clear chat` and aligned header button names. | `0` `axe-core` violations (`1440×900` & `390×844`) |

> **Manual Verification Note:** The recorded final axe-core results report zero detected violations across 12 page/viewport runs. This does not establish full WCAG 2.2 AA compliance. Keyboard-only navigation, focus order, screen-reader announcements and other manual checks remain important. For Lighthouse testing of protected routes, sign in first and preserve the browser session; a report displaying the sign-in page does not verify an authenticated page.


## Project Structure

```text
├── public/
│   ├── 404.html               # GitHub Pages SPA refresh redirect
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── accessibility/     # AccessibilityPanel (Aa mode & Demo Reset)
│   │   ├── common/            # Button, Modal, ProgressBar, StatusBadge, EmptyState, ProtectedRoute
│   │   ├── dashboard/         # BalanceCard, AccountCard
│   │   └── layout/            # AppLayout, Sidebar, Header, MobileNavigation
│   ├── context/               # AccessibilityContext, AuthContext, BankingContext
│   ├── data/                  # Seeded Canadian accounts, transactions, investments, recipients, transfers, goals
│   ├── pages/                 # SignIn, Dashboard, Transactions, Investments, TransferFunds, ChatAssistant
│   ├── services/              # chatService, transferService, storageService
│   ├── styles/                # tokens.css (design variables & a11y modes), global.css
│   ├── test/                  # Vitest unit and integration tests
│   ├── types/                 # TypeScript interfaces (integer-cent money models)
│   └── utils/                 # formatters (CAD, CSV, masking), calculations (spending, insights, filters)
├── eslint.config.js
├── vercel.json                # Vercel SPA rewrite configuration
├── vite.config.ts
└── package.json
```


## Installation & Available Scripts

Prerequisites: Node.js compatible with the project’s Vite version, npm, and Git.

Clone the repository:

```bash
git clone https://github.com/aryanp204/INFO-3130-The-Emerging-Interface-Group-Project-.git
cd INFO-3130-The-Emerging-Interface-Group-Project-
```

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run automated unit & integration tests
npm test

# 4. Run linter
npm run lint

# 5. Build for production
npm run build

# 6. Preview production build locally
npm run preview
```


## LocalStorage Persistence

All simulated financial state is stored locally under `nova_bank_v1_*` keys in `localStorage` (and session auth in `sessionStorage` if *Remember me* is unchecked):
- `nova_bank_v1_accounts`, `nova_bank_v1_transactions`, `nova_bank_v1_recipients`, `nova_bank_v1_transfers`
- `nova_bank_v1_chat_messages`, `nova_bank_v1_a11y_prefs`, `nova_bank_v1_balance_visible`
- Corrupted or invalid JSON is safely ignored and falls back to initial seeded data. Use **Accessible banking (`Aa`) → Reset Demo Data** to restore original demo balances at any time.


## Deployment Instructions

### Vercel
1. Push this repository to GitHub.
2. Import the project in Vercel (`Framework Preset: Vite`, Build Command: `npm run build`, Output Directory: `dist`).
3. `vercel.json` is included so refreshing `/dashboard`, `/transactions`, `/investments`, `/transfer`, or `/chat` resolves cleanly to `index.html`.

### GitHub Pages
1. If deploying to a project subpath (`https://<username>.github.io/<repo>/`), build with `npx vite build --base=/<repo>/`.
2. `public/404.html` and the restore script in `index.html` handle direct navigation and browser refresh on nested routes.


## Project Links & Team

- **Figma Design Link:** [INFO-3130 – The Emerging Interface (Figma)](https://www.figma.com/design/qFpImWpAouYArKf2RUNaHR/INFO-3130-%E2%80%93-The-Emerging-Interface?node-id=8-82&t=KlsUL1RautNhYmmE-1)
- **Live Website:** [NOVA Bank on Vercel](https://info-3130-the-emerging-interface-gr.vercel.app/)
- **Source Code:** [GitHub repository](https://github.com/aryanp204/INFO-3130-The-Emerging-Interface-Group-Project-)
- **Team Members:**
  - `[Member 1 Name — Student ID]`
  - `[Member 2 Name — Student ID]`
  - `[Member 3 Name — Student ID]`
  - Add additional group members if applicable.
