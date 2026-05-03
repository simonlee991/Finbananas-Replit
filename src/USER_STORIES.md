# FinBananas User Stories - Complete App Walkthrough

## Table of Contents
1. [Unauthenticated User Journey](#unauthenticated-user-journey)
2. [Authenticated User Journey](#authenticated-user-journey)
3. [Admin User Journey](#admin-user-journey)
4. [Page-by-Page Breakdown](#page-by-page-breakdown)

---

## Unauthenticated User Journey

### Story 1: Discover & Learn (Public Pages)
**As a** new visitor who hasn't signed up yet  
**I want to** explore the app and learn about financial planning  
**So that** I can decide if FinBananas is right for me

**Flow:**
1. Land on **Home** page with marketing content and CTA to sign up
2. Browse **Articles** (Financial Planning, Investing, Budgeting, Retirement, Debt Management) to learn best practices
3. Read individual **Article** pages with full content and estimated read time
4. View **About Us** to understand the company mission
5. Check **Privacy Policy** and **Terms of Service** for data/legal details
6. Click "Sign In" to authenticate (redirected to login page)

**Success Criteria:**
- User understands the app's value proposition
- User feels confident about data privacy
- User can sign up/login from any page

---

### Story 2: Financial Calculators (No Auth Required)
**As a** potential user  
**I want to** use free calculators to explore my financial scenarios  
**So that** I can see concrete numbers before committing to the app

**Flow:**
1. Start on **Calculator** page (no login required)
2. Choose from available calculators:
   - Mortgage Calculator
   - Personal Loan Calculator
   - Compound Interest Calculator
   - FIRE Calculator
   - Rental Yield Calculator
   - Debt Payoff Calculator
   - Car Loan Calculator
3. Input parameters and see instant results
4. Optionally sign in to save scenarios (redirects to login)

**Success Criteria:**
- Calculators work without authentication
- Results are accurate and immediately visible
- Sign-in CTA appears when trying to save

---

## Authenticated User Journey

### Story 3: Onboarding & Profile Setup
**As a** newly registered user  
**I want to** set up my financial profile  
**So that** the app can provide personalized insights

**Flow:**
1. After signup, redirected to **Dashboard**
2. Directed to **Settings** page to configure:
   - Base currency preference (SGD, USD, EUR, etc.)
   - FIRE target amount (Financial Independence goal)
   - Newsletter preferences (biweekly/monthly)
   - Personal interests and risk tolerance
3. Return to Dashboard to see personalized welcome

**Success Criteria:**
- Settings persist and affect all financial calculations
- Base currency conversions work across all pages
- User preferences applied immediately

---

### Story 4: Track Income & Expenses
**As a** regular user  
**I want to** record all my financial transactions  
**So that** I can see where my money comes from and goes

**Flow:**
1. Navigate to **Transactions** page
2. Create new transaction:
   - Type: Income or Expense
   - Category: Salary, Groceries, Entertainment, etc.
   - Amount and Currency
   - Date and optional description
   - Recurring settings (weekly/biweekly/monthly/yearly)
3. View transaction list filtered by:
   - Date range
   - Category
   - Type (Income/Expense)
4. Edit or delete existing transactions
5. See running balance and monthly trends

**Success Criteria:**
- All transactions convert to base currency
- Recurring transactions are tracked
- Monthly cash flow is calculated accurately
- Data persists across sessions

---

### Story 5: Build & Monitor Asset Portfolio
**As a** wealth-building user  
**I want to** track all my financial assets  
**So that** I can see my total wealth and plan investments

**Flow:**
1. Navigate to **Net Worth** page
2. View tabs: Assets, Liabilities, or Combined Overview
3. Add Assets:
   - Cash, Savings, Investments, Retirement, Real Estate, Vehicles, Crypto, Other
   - Current value and expected growth rate
4. Add Liabilities:
   - Mortgages, Car Loans, Student Loans, Credit Cards, Personal Loans, Other
   - Balance, interest rate, minimum payments
5. See dashboard summary:
   - Total assets in base currency
   - Total liabilities
   - Net worth (Assets - Liabilities)
   - 15-year net worth projection chart
6. Edit/delete individual items
7. Monitor growth trajectory over time

**Success Criteria:**
- All values normalize to base currency
- Net worth calculation is accurate
- Projection factors in savings rate and asset growth
- Historical data visible in charts

---

### Story 6: Invest in Stocks & ETFs
**As a** investor  
**I want to** manage my stock portfolio and track live prices  
**So that** I can monitor my investments and make informed decisions

**Flow:**

#### Part A: Discover & Add Stocks
1. Navigate to **Investments** (Stocks) page
2. View **Market Indices** (Top, HSI, Nifty, STI, Kospi, etc.) with live prices
3. Use **Stock Search** bar to find stocks by ticker or name
4. Click on any stock to open **Stock Detail Panel**
5. In detail panel:
   - View interactive price chart (1D, 1W, 1M, 3M, 1Y options)
   - See key stats: Price, Change %, Volume, Market Cap, P/E Ratio
   - Read AI-generated company summary
   - View external financial links
   - Click "Add to My Stocks" button
6. **Add to My Stocks Modal** opens:
   - Enter quantity (shares)
   - Enter average cost per share (optional)
   - Create or update holding
   - Success message confirms addition
   - Auto-closes and returns to portfolio

#### Part B: Monitor Portfolio
1. **My Stocks List** shows:
   - All holdings with current price and daily change %
   - Total portfolio value in base currency
   - Unrealized profit/loss per stock
   - Total portfolio P&L
2. Click on any stock to view/edit:
   - Quantity
   - Average cost
   - Current valuation
3. Delete holdings from portfolio
4. See live price updates

#### Part C: Favorites
1. Click heart icon on any stock to add to **Favorites**
2. View **Favorites List** for quick access
3. Manage favorite stocks for quick monitoring

**Success Criteria:**
- Live stock prices update in real-time
- All values in user's base currency
- Calculations (P&L, percentages) are accurate
- Indices cannot be added to portfolio (index flag prevents it)
- Add-to-portfolio success shows confirmation

---

### Story 7: Financial Insights & Recommendations
**As a** planning-focused user  
**I want to** get personalized financial advice  
**So that** I can make better decisions about my money

**Flow:**
1. Navigate to **Advisor** page
2. Chat interface with AI financial advisor
3. Ask questions about:
   - Budgeting strategies
   - Investment recommendations
   - Debt payoff planning
   - Retirement planning
   - Tax optimization
   - Product recommendations
4. Advisor uses:
   - User's financial data (transactions, assets, holdings)
   - Real-time market data
   - Financial knowledge base
5. View conversation history
6. Advisor suggests relevant **Products** when applicable

**Success Criteria:**
- Advisor has context of user's financial profile
- Responses are personalized and actionable
- Conversation history persists
- Product recommendations link to Products page

---

### Story 8: Explore & Apply for Financial Products
**As a** user seeking new financial products  
**I want to** discover and apply for loans, credit cards, and insurance  
**So that** I can find competitive options for my needs

**Flow:**
1. Navigate to **Products** page
2. Browse featured and all available products filtered by:
   - Category: Personal Loans, Credit Cards, Insurance, Home Loans, Trading Platforms
   - Provider (Bank/Institution)
3. View product card with:
   - Provider logo
   - Product name and description
   - Key features and highlights
   - Interest rate or fee information
   - "Apply Now" button
   - WhatsApp enquiry option (if available)
4. Click "Apply Now" to go to provider's application
5. Click WhatsApp icon to message provider directly
6. Bookmark favorites for later reference

**Success Criteria:**
- Products are categorized clearly
- Links to applications/WhatsApp work correctly
- Product information is up-to-date
- Users can quickly find relevant products

---

### Story 9: View Dashboard Summary
**As a** busy user  
**I want to** see my financial health at a glance  
**So that** I can quickly assess my situation

**Flow:**
1. Open **Dashboard** page (main landing page after login)
2. View widgets:
   - **Net Worth Summary**: Total assets, liabilities, net worth with trend
   - **Monthly Cash Flow**: Income vs Expenses breakdown
   - **Expense Breakdown**: Pie chart of expense categories
   - **Recent Transactions**: List of 5-10 latest transactions
   - **My Stocks**: Portfolio value and top holdings
   - **Financial Goals**: Progress toward FIRE target
3. Click on any widget to drill down:
   - Click net worth → detailed **Net Worth** page
   - Click expenses → **Transactions** page filtered by category
   - Click stocks → full **Investments** page
4. See 15-year **Net Worth Projection** chart
5. Pull-to-refresh on mobile to update data

**Success Criteria:**
- Dashboard loads quickly with all data
- Real-time market data reflects latest prices
- Charts are interactive and informative
- Navigation to detail pages is seamless

---

## Admin User Journey

### Story 10: Configure App Settings & Access Control
**As a** admin user  
**I want to** manage app configuration and user access  
**So that** I can ensure the app operates smoothly for all users

**Flow:**
1. Navigate to **Admin Config** page (admin-only)
2. Access admin panels:
   - **Page Access Manager**: Control which pages are public vs member-only
   - **Article Manager**: Create, edit, publish articles
   - **Financial Product Manager**: Add, update, or remove financial products
   - **User Export**: Download user data in bulk
3. Update page access:
   - Mark pages as public or members-only
   - Control access per role
4. Manage articles:
   - Create new articles with title, slug, content, category, cover image
   - Publish/unpublish articles
   - View published date and read time
5. Manage products:
   - Add new financial products with details
   - Update provider information
   - Toggle product active status
   - Manage featured status
6. Export user reports for analytics or compliance

**Success Criteria:**
- Page access changes take effect immediately
- Articles publish and display correctly
- Products appear on Products page when active
- User exports contain all necessary data

---

### Story 11: Monitor & Manage Financial Products
**As a** admin  
**I want to** keep the financial products catalog current  
**So that** users always see relevant and accurate offerings

**Flow:**
1. Access **Admin Config** → **Financial Product Manager**
2. View all products in a data table
3. Create new product:
   - Name, category, provider
   - Description, key features, interest rates
   - Logo URL, apply URL, WhatsApp number
   - Mark as featured or active
4. Edit existing product:
   - Update any field
   - Deactivate if no longer offered
5. Delete obsolete products
6. Monitor product usage (via exports/reports)

**Success Criteria:**
- Products immediately visible/invisible on Products page
- All product fields are editable
- Featured products appear first

---

## Page-by-Page Breakdown

### 1. **Home** (Public)
- Welcome message and app overview
- Feature highlights
- Call-to-action buttons (Sign Up, Sign In, Try Calculator)
- Newsletter signup option
- Links to Articles, About Us, etc.
- **Accessible to:** Everyone

---

### 2. **Dashboard** (Authenticated)
- Net worth summary with trend indicator
- Monthly cash flow (Income - Expenses)
- Expense category breakdown (pie chart)
- Recent 5-10 transactions
- My stocks portfolio overview
- 15-year net worth projection
- Pull-to-refresh on mobile
- **Accessible to:** Authenticated users only
- **Key actions:** Navigate to detail pages, view trends

---

### 3. **Transactions** (Authenticated)
- Searchable/filterable list of all transactions
- Filters: Date range, category, type (income/expense)
- Transaction list with amount, category, date, description
- Add new transaction button
- Edit/delete transaction actions
- Monthly summary statistics
- **Accessible to:** Authenticated users (own data only)
- **Key actions:** CRUD operations on transactions

---

### 4. **Net Worth** (Authenticated)
- Tabs: Assets, Liabilities, Combined Overview
- Asset list by type (Cash, Savings, Investments, etc.)
- Liability list by type (Mortgages, Loans, Credit Cards, etc.)
- Add/edit/delete modals for each item
- Summary stats: Total assets, total liabilities, net worth
- 15-year projection chart with growth assumptions
- **Accessible to:** Authenticated users only
- **Key actions:** Add/manage assets and liabilities, view projections

---

### 5. **Investments / Stocks** (Authenticated)
- Market indices grid (Top, HSI, Nifty, STI, etc.) with live prices
- Stock search bar (by ticker or name)
- My Stocks list (portfolio holdings with prices and P&L)
- Favorites list (bookmarked stocks for quick access)
- Stock detail panel (opens on click):
  - Interactive price chart with timeframe options
  - Key financial stats and metrics
  - AI-generated company summary
  - External financial links
  - "Add to My Stocks" button
- Add to My Stocks modal:
  - Input quantity and average cost
  - Create or update holding
  - Success confirmation
- **Accessible to:** Authenticated users only
- **Key actions:** Search stocks, view charts, manage portfolio, add holdings

---

### 6. **Products** (Public or Members-only - configurable)
- Filterable product grid by category
- Product cards showing:
  - Provider logo
  - Product name and description
  - Key features
  - Interest rate/fee info
  - Apply Now button
  - WhatsApp enquiry option
- Featured products highlighted
- Active/inactive product visibility
- **Accessible to:** Public (if enabled) or members only
- **Key actions:** Browse products, apply, contact providers

---

### 7. **Calculator** (Public)
- Tabbed interface for multiple calculators:
  - Mortgage Calculator
  - Personal Loan Calculator
  - Compound Interest Calculator
  - FIRE Calculator (Financial Independence goal projection)
  - Rental Yield Calculator
  - Debt Payoff Calculator
  - Car Loan Calculator
- Input parameters for each calculator
- Real-time result calculations
- Optional save (requires login)
- **Accessible to:** Everyone (no login required)
- **Key actions:** Calculate financial scenarios

---

### 8. **Advisor** (Authenticated)
- Chat interface with AI financial advisor
- Message input box
- Conversation history
- Advisor responses based on:
  - User's financial data
  - Market data
  - Financial knowledge
- Product recommendations (with links to Products page)
- Multi-turn conversation support
- **Accessible to:** Authenticated users only
- **Key actions:** Ask questions, get personalized advice

---

### 9. **Articles** (Public)
- Grid/list of published articles
- Filters by category (Financial Planning, Investing, Budgeting, etc.)
- Article cards showing:
  - Cover image
  - Title
  - Excerpt
  - Category
  - Read time (minutes)
  - Author/date
- Click article to read full content
- Search functionality
- **Accessible to:** Everyone
- **Key actions:** Browse and read articles

---

### 10. **Article View** (Public)
- Full article content with markdown support
- Cover image
- Title, category, read time
- Publication date
- Author information
- Related articles suggestions
- Back button to Articles list
- **Accessible to:** Everyone (published articles only)
- **Key actions:** Read content, navigate between articles

---

### 11. **Settings** (Authenticated)
- User profile section
- Base currency selection (SGD, USD, EUR, etc.) — affects all calculations
- FIRE target amount setting
- Newsletter preferences:
  - Toggle newsletter enabled
  - Choose frequency (biweekly/monthly)
- Save changes button
- Success/error notifications
- **Accessible to:** Authenticated users only
- **Key actions:** Configure preferences

---

### 12. **About Us** (Public)
- Company mission and vision
- Team information
- Company history and values
- Contact information
- Social media links
- **Accessible to:** Everyone
- **Key actions:** Learn about company

---

### 13. **Privacy Policy** (Public)
- Data collection practices
- User rights
- Cookie policy
- Third-party integrations disclosure
- Contact for privacy concerns
- **Accessible to:** Everyone
- **Key actions:** Review privacy

---

### 14. **Terms of Service** (Public)
- Usage terms and conditions
- User responsibilities
- Liability limitations
- Dispute resolution
- Changes to terms notification
- **Accessible to:** Everyone
- **Key actions:** Review terms

---

### 15. **Admin Config** (Admin-only)
- **Page Access Manager**: Configure public vs member-only pages
- **Article Manager**: Create/edit/publish articles
- **Financial Product Manager**: Manage product catalog
- **User Export**: Download user data
- Admin-only UI with restricted access
- **Accessible to:** Admin users only
- **Key actions:** Manage app configuration

---

## Common Features Across All Pages

1. **Navigation**
   - Desktop: Sidebar with all navigation links
   - Mobile: Bottom tab bar for main sections + top bar for sub-pages
   - Back button for sub-views on mobile

2. **Authentication**
   - Sign In/Sign Out buttons on every page
   - Auto-redirect to login for protected pages
   - Session persistence

3. **Multi-currency Support**
   - All financial values display in user's base currency
   - Real-time exchange rate conversions
   - Cached rates with fallback data

4. **Real-time Data**
   - Live stock prices
   - Updated exchange rates
   - Live transaction list
   - Real-time portfolio values

5. **Responsive Design**
   - Desktop: Full sidebar + main content
   - Mobile: Bottom tab bar + slide-in panels for detail views
   - Tablet: Hybrid layout

6. **Dark Mode** (if enabled)
   - Color scheme adapts to system preference
   - Consistent theming across all pages

7. **Error Handling**
   - User-friendly error messages
   - Retry mechanisms
   - Fallback data display

8. **Loading States**
   - Skeleton screens while data loads
   - Disabled buttons during submission
   - Spinning indicators for async operations

---

## User Flow Summary

```
Unauthenticated → Home → Articles → About/Privacy → Sign In
                ↓
            Calculator (optional)
                ↓
            Sign Up & Setup
                ↓
         Authenticated User
         /       |       \
    Dashboard  Transactions  Net Worth
    /  |  \        |            |
Stocks Products Advisor    Settings
    \   |   /
    Articles & Advisor
```

---

## Key Metrics Tracked

- **Financial Health**: Net Worth, Monthly Cash Flow, Savings Rate
- **Portfolio Performance**: Stock holdings, P&L, Allocation
- **Goal Progress**: FIRE target progress, 15-year projection
- **Transaction History**: Income/expense tracking, category breakdown
- **Market Data**: Live indices, stock prices, exchange rates
- **User Engagement**: Article reads, calculator usage, advisor interactions

---

**End of User Stories Document**