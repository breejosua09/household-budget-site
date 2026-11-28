// Router and live in-memory state controller for HearthBudget.

import { createInitialState } from './data.js';
import {
  renderBills,
  renderBudgets,
  renderDashboard,
  renderGoals,
  renderTransactions,
} from './views.js';

const state = createInitialState();
let nextTxSeq = state.transactions.length + 1;
let cleanupView = null;
let lastRoute = null;

const appEl = document.getElementById('app');

const ROUTES = {
  '#/': { title: 'Dashboard', render: renderDashboard },
  '#/transactions': { title: 'Transactions', render: renderTransactions },
  '#/budgets': { title: 'Budgets', render: renderBudgets },
  '#/goals': { title: 'Goals', render: renderGoals },
  '#/bills': { title: 'Bills', render: renderBills },
};

function currentRoute() {
  const raw = location.hash || '#/';
  const path = raw.split('?')[0];
  return ROUTES[path] ? path : '#/';
}

const actions = {
  addTransaction({ date, description, categoryId, amount }) {
    state.transactions.push({
      id: `tx-${Date.now()}-${nextTxSeq}`,
      seq: nextTxSeq,
      date,
      description,
      categoryId,
      amount: Math.round(amount * 100) / 100,
    });
    nextTxSeq += 1;
    renderCurrentView(false);
  },

  deleteTransaction(txId) {
    const idx = state.transactions.findIndex((t) => t.id === txId);
    if (idx !== -1) {
      state.transactions.splice(idx, 1);
      renderCurrentView(false);
    }
  },

  updateCategoryLimit(catId, monthlyLimit) {
    const cat = state.categories.find((c) => c.id === catId);
    if (cat) {
      cat.monthlyLimit = Math.round(monthlyLimit * 100) / 100;
      renderCurrentView(false);
    }
  },

  addGoalContribution(goalId, amount) {
    const goal = state.goals.find((g) => g.id === goalId);
    if (goal) {
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      renderCurrentView(false);
    }
  },

  toggleBillPaid(billId) {
    const bill = state.bills.find((b) => b.id === billId);
    if (bill) {
      bill.paid = !bill.paid;
      renderCurrentView(false);
    }
  },
};

function updateNav(route) {
  document.querySelectorAll('.site-nav a[data-route]').forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function renderCurrentView(scrollTop = true) {
  window.__shotReady = false;
  if (typeof cleanupView === 'function') {
    cleanupView();
    cleanupView = null;
  }

  const route = currentRoute();
  const entry = ROUTES[route];
  document.title = `${entry.title} | HearthBudget`;
  updateNav(route);

  const { html, afterRender } = entry.render(state, actions);
  appEl.innerHTML = html;

  if (typeof afterRender === 'function') {
    cleanupView = afterRender(appEl) || null;
  }

  if (scrollTop) {
    window.scrollTo(0, 0);
  }
  window.__shotReady = true;
}

window.addEventListener('hashchange', () => {
  const route = currentRoute();
  const changed = route !== lastRoute;
  lastRoute = route;
  renderCurrentView(changed);
});

lastRoute = currentRoute();
renderCurrentView(true);
