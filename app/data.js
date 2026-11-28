// Seed data for HearthBudget — Alvarez Household (November 2026).

export const CURRENT_MONTH_LABEL = 'November 2026';
export const TODAY_DAY = 28; // 28 November 2026
export const DAYS_IN_MONTH = 30; // November has 30 days

export const seedState = {
  categories: [
    { id: 'groceries', name: 'Groceries', icon: '🛒', monthlyLimit: 850 },
    { id: 'housing', name: 'Housing', icon: '🏠', monthlyLimit: 2300 },
    { id: 'utilities', name: 'Utilities', icon: '💡', monthlyLimit: 360 },
    { id: 'transport', name: 'Transport', icon: '🚗', monthlyLimit: 440 },
    { id: 'dining', name: 'Dining Out', icon: '🍽️', monthlyLimit: 340 },
    { id: 'health', name: 'Health', icon: '🩺', monthlyLimit: 260 },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬', monthlyLimit: 200 },
    { id: 'kids', name: 'Kids', icon: '🎒', monthlyLimit: 550 },
    { id: 'subscriptions', name: 'Subscriptions', icon: '📺', monthlyLimit: 135 },
    { id: 'misc', name: 'Miscellaneous', icon: '📦', monthlyLimit: 250 },
  ],

  transactions: [
    { id: 'tx-01', date: '2026-11-01', description: 'Oakridge Commons — November Rent', categoryId: 'housing', amount: -2150.00 },
    { id: 'tx-02', date: '2026-11-01', description: 'Spotify Family Plan', categoryId: 'subscriptions', amount: -16.99 },
    { id: 'tx-03', date: '2026-11-02', description: "Trader Joe's — Weekly Groceries", categoryId: 'groceries', amount: -164.80 },
    { id: 'tx-04', date: '2026-11-03', description: 'Shell Station — Unleaded Fuel', categoryId: 'transport', amount: -54.60 },
    { id: 'tx-05', date: '2026-11-04', description: 'La Palma Taqueria — Family Dinner', categoryId: 'dining', amount: -62.40 },
    { id: 'tx-06', date: '2026-11-05', description: 'Pacific Crest Home Insurance', categoryId: 'housing', amount: -145.00 },
    { id: 'tx-07', date: '2026-11-05', description: 'Lincoln Elementary — Field Trip & Lunch', categoryId: 'kids', amount: -42.00 },
    { id: 'tx-08', date: '2026-11-06', description: 'Elena Alvarez — Biweekly Paycheck', categoryId: 'income', amount: 2050.00 },
    { id: 'tx-09', date: '2026-11-07', description: 'Walgreens Pharmacy — Prescriptions', categoryId: 'health', amount: -48.50 },
    { id: 'tx-10', date: '2026-11-08', description: 'Costco Wholesale — Bulk Pantry & Produce', categoryId: 'groceries', amount: -218.45 },
    { id: 'tx-11', date: '2026-11-08', description: 'Netflix Standard Plan', categoryId: 'subscriptions', amount: -15.49 },
    { id: 'tx-12', date: '2026-11-09', description: 'Cornerstone Coffee & Pastries', categoryId: 'dining', amount: -24.85 },
    { id: 'tx-13', date: '2026-11-10', description: 'Metro Fiber Internet', categoryId: 'utilities', amount: -79.99 },
    { id: 'tx-14', date: '2026-11-11', description: 'City Transit Monthly Pass', categoryId: 'transport', amount: -88.00 },
    { id: 'tx-15', date: '2026-11-12', description: 'Regal Cinemas — Family Matinee', categoryId: 'entertainment', amount: -56.00 },
    { id: 'tx-16', date: '2026-11-13', description: 'Marco Alvarez — Biweekly Paycheck', categoryId: 'income', amount: 1340.00 },
    { id: 'tx-17', date: '2026-11-13', description: 'Ace Hardware — Furnace Filters & Bulbs', categoryId: 'misc', amount: -46.80 },
    { id: 'tx-18', date: '2026-11-14', description: "Harbor Bistro — Elena's Birthday Dinner", categoryId: 'dining', amount: -168.90 },
    { id: 'tx-19', date: '2026-11-14', description: 'iCloud+ 2TB Family Storage', categoryId: 'subscriptions', amount: -9.99 },
    { id: 'tx-20', date: '2026-11-15', description: 'Aldi — Produce, Dairy & Bread', categoryId: 'groceries', amount: -132.90 },
    { id: 'tx-21', date: '2026-11-15', description: 'Sunshine After-School Care', categoryId: 'kids', amount: -420.00 },
    { id: 'tx-22', date: '2026-11-16', description: 'Chevron — Highway Fuel', categoryId: 'transport', amount: -58.25 },
    { id: 'tx-23', date: '2026-11-17', description: 'Office Depot — School Supplies & Art Kit', categoryId: 'kids', amount: -64.75 },
    { id: 'tx-24', date: '2026-11-18', description: 'Cascade Natural Gas', categoryId: 'utilities', amount: -112.40 },
    { id: 'tx-25', date: '2026-11-19', description: 'Valley Dental — Kids Checkup Copay', categoryId: 'health', amount: -95.00 },
    { id: 'tx-26', date: '2026-11-20', description: 'Elena Alvarez — Biweekly Paycheck', categoryId: 'income', amount: 2050.00 },
    { id: 'tx-27', date: '2026-11-20', description: 'Civic Museum — Weekend Tickets', categoryId: 'entertainment', amount: -48.00 },
    { id: 'tx-28', date: '2026-11-21', description: "Trader Joe's — Thanksgiving Prep", categoryId: 'groceries', amount: -196.35 },
    { id: 'tx-29', date: '2026-11-21', description: 'Local Times Digital Edition', categoryId: 'subscriptions', amount: -12.00 },
    { id: 'tx-30', date: '2026-11-22', description: 'Pizzeria Verde — Friday Takeout', categoryId: 'dining', amount: -58.20 },
    { id: 'tx-31', date: '2026-11-23', description: 'Jiffy Lube — Oil Change & Filter', categoryId: 'transport', amount: -94.50 },
    { id: 'tx-32', date: '2026-11-24', description: 'Community Piano & Guitar Tutoring', categoryId: 'income', amount: 180.00 },
    { id: 'tx-33', date: '2026-11-24', description: 'Youth Soccer Club — Winter Jersey', categoryId: 'kids', amount: -58.00 },
    { id: 'tx-34', date: '2026-11-25', description: 'Pho Saigon — Lunch', categoryId: 'dining', amount: -46.50 },
    { id: 'tx-35', date: '2026-11-25', description: 'Target — Kitchen Towels & Gift Wrap', categoryId: 'misc', amount: -61.30 },
    { id: 'tx-36', date: '2026-11-26', description: 'Shell Station — Fuel Top-Up', categoryId: 'transport', amount: -49.10 },
    { id: 'tx-37', date: '2026-11-27', description: 'Marco Alvarez — Biweekly Paycheck', categoryId: 'income', amount: 1340.00 },
    { id: 'tx-38', date: '2026-11-27', description: 'Safeway — Fresh Milk & Fruit', categoryId: 'groceries', amount: -74.20 },
  ],

  monthlyHistory: [
    { month: 'Jun', label: 'Jun 2026', income: 6780, expenses: 5120 },
    { month: 'Jul', label: 'Jul 2026', income: 6820, expenses: 5490 },
    { month: 'Aug', label: 'Aug 2026', income: 7140, expenses: 5380 },
    { month: 'Sep', label: 'Sep 2026', income: 6780, expenses: 4890 },
    { month: 'Oct', label: 'Oct 2026', income: 6910, expenses: 5065 },
    { month: 'Nov', label: 'Nov 2026', income: 6960, expenses: 4974.21 },
  ],

  previousMonthSpentByCategory: {
    groceries: 845.00,
    housing: 2295.00,
    utilities: 295.00,
    transport: 392.00,
    dining: 248.00,
    health: 195.00,
    entertainment: 138.00,
    kids: 495.00,
    subscriptions: 54.50,
    misc: 107.50,
  },

  goals: [
    {
      id: 'goal-emergency',
      name: 'Emergency Fund',
      target: 15000,
      saved: 10800,
      deadline: 'Aug 2027',
      monthlyContribution: 450,
    },
    {
      id: 'goal-coast',
      name: 'Family Trip to the Coast',
      target: 3600,
      saved: 2450,
      deadline: 'Jul 2027',
      monthlyContribution: 250,
    },
    {
      id: 'goal-washer',
      name: 'New Washing Machine',
      target: 1100,
      saved: 840,
      deadline: 'Mar 2027',
      monthlyContribution: 100,
    },
    {
      id: 'goal-college',
      name: 'Kids Education Fund',
      target: 8000,
      saved: 4200,
      deadline: 'Dec 2028',
      monthlyContribution: 200,
    },
  ],

  bills: [
    { id: 'bill-rent', name: 'Rent — Oakridge Commons', amount: 2150.00, dueDay: 1, autopay: true, paid: true },
    { id: 'bill-insurance', name: 'Home Insurance', amount: 145.00, dueDay: 5, autopay: true, paid: true },
    { id: 'bill-internet', name: 'Metro Fiber Internet', amount: 79.99, dueDay: 10, autopay: true, paid: true },
    { id: 'bill-care', name: 'Sunshine After-School Care', amount: 420.00, dueDay: 15, autopay: false, paid: true },
    { id: 'bill-water', name: 'Water & Sewer', amount: 68.40, dueDay: 24, autopay: false, paid: false },
    { id: 'bill-electric', name: 'Electricity', amount: 138.65, dueDay: 27, autopay: false, paid: false },
    { id: 'bill-phone', name: 'Family Phone Plan', amount: 115.00, dueDay: 29, autopay: true, paid: false },
    { id: 'bill-trash', name: 'Trash & Recycling', amount: 36.00, dueDay: 30, autopay: false, paid: false },
  ],
};

export function createInitialState() {
  return structuredClone(seedState);
}
