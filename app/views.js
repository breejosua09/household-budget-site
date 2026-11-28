// Views, money helpers, and canvas chart drawing for HearthBudget.

import { TODAY_DAY } from './data.js';

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

const usdFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(amount) {
  const num = Number(amount) || 0;
  const abs = usdFormatter.format(Math.abs(num));
  return num < 0 ? `-$${abs}` : `$${abs}`;
}

export function formatSignedMoney(amount) {
  const num = Number(amount) || 0;
  const abs = usdFormatter.format(Math.abs(num));
  if (num > 0) return `+$${abs}`;
  if (num < 0) return `-$${abs}`;
  return `$${abs}`;
}

export function formatDateShort(isoDate) {
  const match = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return escapeHtml(isoDate);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  return `${months[monthIdx] ?? match[2]} ${day}`;
}

export function getCategoryInfo(categories, categoryId) {
  if (categoryId === 'income') {
    return { id: 'income', name: 'Income', icon: '💼' };
  }
  const found = categories.find((c) => c.id === categoryId);
  return found ?? { id: categoryId, name: 'Uncategorized', icon: '📌' };
}

export function computeSpentByCategory(transactions) {
  const spent = {};
  for (const tx of transactions) {
    if (tx.amount < 0) {
      spent[tx.categoryId] = (spent[tx.categoryId] ?? 0) + Math.abs(tx.amount);
    }
  }
  return spent;
}

export function computeSummary(state) {
  let totalIncome = 0;
  let totalSpent = 0;
  for (const tx of state.transactions) {
    if (tx.amount > 0) totalIncome += tx.amount;
    else if (tx.amount < 0) totalSpent += Math.abs(tx.amount);
  }
  const leftToSpend = totalIncome - totalSpent;
  const savingsRate = totalIncome > 0 ? (leftToSpend / totalIncome) * 100 : 0;
  const spentByCategory = computeSpentByCategory(state.transactions);
  const totalBudgeted = state.categories.reduce((sum, c) => sum + c.monthlyLimit, 0);

  return {
    totalIncome,
    totalSpent,
    leftToSpend,
    savingsRate,
    spentByCategory,
    totalBudgeted,
  };
}

export function getBudgetStatus(spent, limit) {
  if (limit <= 0) {
    return spent > 0
      ? { pct: 100, tone: 'over', label: 'Over' }
      : { pct: 0, tone: 'ok', label: 'On track' };
  }
  const pct = (spent / limit) * 100;
  if (pct > 100) return { pct, tone: 'over', label: 'Over' };
  if (pct >= 80) return { pct, tone: 'tight', label: 'Tight' };
  return { pct, tone: 'ok', label: 'On track' };
}

export function sortTransactionsChronological(transactions) {
  return transactions
    .map((tx, idx) => ({ tx, idx }))
    .sort((a, b) => {
      const dateCmp = a.tx.date.localeCompare(b.tx.date);
      if (dateCmp !== 0) return dateCmp;
      const orderA = a.tx.seq ?? a.idx;
      const orderB = b.tx.seq ?? b.idx;
      return orderA - orderB;
    })
    .map((entry) => entry.tx);
}

export function getBillAlert(bill) {
  if (bill.paid) return null;
  if (bill.dueDay < TODAY_DAY) {
    const daysLate = TODAY_DAY - bill.dueDay;
    return {
      kind: 'overdue',
      label: daysLate === 1 ? 'Overdue · 1d' : `Overdue · ${daysLate}d`,
    };
  }
  const daysUntil = bill.dueDay - TODAY_DAY;
  if (daysUntil === 0) {
    return { kind: 'soon', label: 'Due today' };
  }
  if (daysUntil <= 5) {
    return { kind: 'soon', label: `Due in ${daysUntil}d` };
  }
  return null;
}

const CHART_PALETTE = [
  '#2e6f5e',
  '#c45d3b',
  '#d98218',
  '#3e7cb1',
  '#7c639b',
  '#5a9367',
  '#b55b7a',
  '#8c6d46',
  '#4f97a3',
  '#7a8288',
];

function setupCanvas(canvas, heightPx) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const width = Math.max(260, Math.floor(rect.width));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(heightPx * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${heightPx}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height: heightPx };
}

function drawHistoryChart(canvas, monthlyHistory, liveIncome, liveExpenses) {
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas, 250);

  const series = monthlyHistory.map((item) =>
    item.month === 'Nov'
      ? { ...item, income: liveIncome, expenses: liveExpenses }
      : item,
  );

  const pad = { top: 20, right: 16, bottom: 34, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxRaw = Math.max(
    1000,
    ...series.flatMap((d) => [d.income, d.expenses]),
  );
  const step = maxRaw > 6000 ? 2000 : 1000;
  const maxVal = Math.ceil(maxRaw / step) * step;
  const ticks = 4;

  ctx.clearRect(0, 0, width, height);
  ctx.font = '12px system-ui, -apple-system, sans-serif';

  // Gridlines & y-axis labels
  for (let i = 0; i <= ticks; i += 1) {
    const val = (maxVal / ticks) * i;
    const y = pad.top + plotH - (val / maxVal) * plotH;
    ctx.strokeStyle = i === 0 ? '#cfc6b8' : '#ece6db';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();

    ctx.fillStyle = '#6b6258';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const label = val >= 1000 ? `$${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `$${val}`;
    ctx.fillText(label, pad.left - 8, y);
  }

  // Grouped bars
  const groupW = plotW / series.length;
  const barW = Math.min(24, Math.max(8, (groupW - 14) / 2));
  const gap = Math.min(6, Math.max(2, barW * 0.25));

  series.forEach((d, idx) => {
    const cx = pad.left + groupW * idx + groupW / 2;
    const incH = (d.income / maxVal) * plotH;
    const expH = (d.expenses / maxVal) * plotH;

    // Income bar
    drawRoundedTopBar(ctx, cx - barW - gap / 2, pad.top + plotH - incH, barW, incH, 4, '#2e6f5e');
    // Expense bar
    drawRoundedTopBar(ctx, cx + gap / 2, pad.top + plotH - expH, barW, expH, 4, '#c45d3b');

    ctx.fillStyle = d.month === 'Nov' ? '#26211c' : '#6b6258';
    ctx.font = d.month === 'Nov' ? '600 12px system-ui, -apple-system, sans-serif' : '12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(d.month, cx, pad.top + plotH + 10);
  });
}

function drawRoundedTopBar(ctx, x, y, w, h, radius, color) {
  if (h <= 0) return;
  const r = Math.min(radius, h / 2, w / 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

function drawDoughnutChart(canvas, slices, totalSpent) {
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas, 220);
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const outerR = Math.min(width, height) / 2 - 10;
  const innerR = outerR * 0.58;

  if (totalSpent <= 0 || slices.length === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
    ctx.fillStyle = '#ece6db';
    ctx.fill();
  } else {
    let angle = -Math.PI / 2;
    const gapAngle = slices.length > 1 ? 0.025 : 0;

    slices.forEach((slice) => {
      const span = (slice.value / totalSpent) * Math.PI * 2;
      const start = angle + gapAngle / 2;
      const end = angle + span - gapAngle / 2;
      if (end > start) {
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, start, end);
        ctx.arc(cx, cy, innerR, end, start, true);
        ctx.closePath();
        ctx.fillStyle = slice.color;
        ctx.fill();
      }
      angle += span;
    });
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6b6258';
  ctx.font = '11px system-ui, -apple-system, sans-serif';
  ctx.fillText('Total Spent', cx, cy - 11);

  ctx.fillStyle = '#26211c';
  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(formatMoney(totalSpent), cx, cy + 9);
}

export function renderDashboard(state, actions) {
  const summary = computeSummary(state);
  const { totalIncome, totalSpent, leftToSpend, savingsRate, spentByCategory } = summary;

  const recentSix = sortTransactionsChronological(state.transactions)
    .reverse()
    .slice(0, 6);

  const upcomingBills = [...state.bills]
    .filter((b) => !b.paid)
    .sort((a, b) => a.dueDay - b.dueDay)
    .slice(0, 3);

  const categoryRows = state.categories
    .map((cat) => {
      const spent = spentByCategory[cat.id] ?? 0;
      const status = getBudgetStatus(spent, cat.monthlyLimit);
      const fillPct = Math.min(100, Math.max(0, status.pct));
      return `
        <div class="budget-mini-row">
          <div class="budget-mini-top">
            <span class="cat-label"><span aria-hidden="true">${escapeHtml(cat.icon)}</span> ${escapeHtml(cat.name)}</span>
            <span class="budget-mini-nums">
              <strong>${formatMoney(spent)}</strong>
              <span class="muted">/ ${formatMoney(cat.monthlyLimit)}</span>
              <span class="status-pill status-${status.tone}">${status.label}</span>
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-fill progress-${status.tone}" style="width: ${fillPct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  const categorySlices = state.categories
    .map((cat, idx) => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      value: spentByCategory[cat.id] ?? 0,
      color: CHART_PALETTE[idx % CHART_PALETTE.length],
    }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  const legendHtml = categorySlices.length
    ? categorySlices
        .map((s) => {
          const share = totalSpent > 0 ? ((s.value / totalSpent) * 100).toFixed(1) : '0.0';
          return `
            <li class="legend-item">
              <span class="legend-left">
                <span class="legend-dot" style="background: ${s.color}"></span>
                <span>${escapeHtml(s.icon)} ${escapeHtml(s.name)}</span>
              </span>
              <span class="legend-right">
                <strong>${formatMoney(s.value)}</strong>
                <span class="muted">${share}%</span>
              </span>
            </li>
          `;
        })
        .join('')
    : '<li class="muted">No expenses recorded yet.</li>';

  const recentHtml = recentSix.length
    ? recentSix
        .map((tx) => {
          const cat = getCategoryInfo(state.categories, tx.categoryId);
          const signClass = tx.amount >= 0 ? 'amt-pos' : 'amt-neg';
          return `
            <li class="recent-item">
              <div class="recent-meta">
                <span class="recent-desc">${escapeHtml(tx.description)}</span>
                <span class="recent-sub">${formatDateShort(tx.date)} · ${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</span>
              </div>
              <span class="recent-amt ${signClass}">${formatSignedMoney(tx.amount)}</span>
            </li>
          `;
        })
        .join('')
    : '<li class="muted">No transactions in November yet.</li>';

  const upcomingHtml = upcomingBills.length
    ? upcomingBills
        .map((bill) => {
          const alert = getBillAlert(bill);
          const badge = alert
            ? `<span class="status-pill status-${alert.kind === 'overdue' ? 'over' : 'tight'}">${alert.label}</span>`
            : '<span class="status-pill status-neutral">Upcoming</span>';
          return `
            <div class="coming-card ${alert ? `coming-${alert.kind}` : ''}">
              <div class="coming-top">
                <strong>${escapeHtml(bill.name)}</strong>
                ${badge}
              </div>
              <div class="coming-bottom">
                <span class="muted">Due Nov ${bill.dueDay}${bill.autopay ? ' · Autopay' : ''}</span>
                <span class="coming-amt">${formatMoney(bill.amount)}</span>
              </div>
              <button type="button" class="btn btn-sm btn-secondary js-pay-bill" data-bill-id="${escapeHtml(bill.id)}">
                Mark Paid
              </button>
            </div>
          `;
        })
        .join('')
    : '<p class="muted">All November bills are paid.</p>';

  const html = `
    <div class="page-head">
      <div>
        <h1>Household Dashboard</h1>
        <p class="page-subtitle">Alvarez family cash flow, category pacing, and upcoming bills for November 2026.</p>
      </div>
      <a class="btn btn-primary" href="#/transactions">+ Add Transaction</a>
    </div>

    <section class="summary-grid" aria-label="Monthly summary">
      <article class="stat-card">
        <span class="stat-label">Total Income</span>
        <strong class="stat-value amt-pos">${formatMoney(totalIncome)}</strong>
        <span class="stat-hint">November inflows</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Total Spent</span>
        <strong class="stat-value">${formatMoney(totalSpent)}</strong>
        <span class="stat-hint">Of ${formatMoney(summary.totalBudgeted)} budgeted</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Left to Spend</span>
        <strong class="stat-value ${leftToSpend >= 0 ? 'amt-pos' : 'amt-neg'}">${formatMoney(leftToSpend)}</strong>
        <span class="stat-hint">November net balance</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Savings Rate</span>
        <strong class="stat-value">${savingsRate.toFixed(1)}%</strong>
        <span class="stat-hint">${leftToSpend >= 0 ? 'Share of income saved' : 'Spending exceeds income'}</span>
      </article>
    </section>

    <section class="card coming-strip">
      <div class="card-head">
        <h2>Coming up</h2>
        <a class="text-link" href="#/bills">All bills &rarr;</a>
      </div>
      <div class="coming-grid">
        ${upcomingHtml}
      </div>
    </section>

    <div class="dashboard-charts">
      <section class="card">
        <div class="card-head">
          <h2>Income vs Expenses (Jun–Nov 2026)</h2>
          <div class="chart-key">
            <span><i class="key-swatch swatch-inc"></i>Income</span>
            <span><i class="key-swatch swatch-exp"></i>Expenses</span>
          </div>
        </div>
        <div class="canvas-box">
          <canvas id="history-chart" aria-label="Bar chart of monthly income versus expenses from June to November 2026"></canvas>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>November Spending by Category</h2>
        </div>
        <div class="doughnut-wrap">
          <div class="canvas-box doughnut-box">
            <canvas id="category-chart" aria-label="Doughnut chart of November spending by category"></canvas>
          </div>
          <ul class="doughnut-legend">
            ${legendHtml}
          </ul>
        </div>
      </section>
    </div>

    <div class="dashboard-lower">
      <section class="card">
        <div class="card-head">
          <h2>Budget by category</h2>
          <a class="text-link" href="#/budgets">Edit limits &rarr;</a>
        </div>
        <div class="budget-mini-list">
          ${categoryRows}
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>Recent transactions</h2>
          <a class="text-link" href="#/transactions">View all &rarr;</a>
        </div>
        <ul class="recent-list">
          ${recentHtml}
        </ul>
      </section>
    </div>
  `;

  return {
    html,
    afterRender(root) {
      const historyCanvas = root.querySelector('#history-chart');
      const categoryCanvas = root.querySelector('#category-chart');
      const drawCharts = () => {
        drawHistoryChart(historyCanvas, state.monthlyHistory, totalIncome, totalSpent);
        drawDoughnutChart(categoryCanvas, categorySlices, totalSpent);
      };
      drawCharts();

      const onResize = () => drawCharts();
      window.addEventListener('resize', onResize);

      root.querySelectorAll('.js-pay-bill').forEach((btn) => {
        btn.addEventListener('click', () => {
          actions.toggleBillPaid(btn.dataset.billId);
        });
      });

      return () => window.removeEventListener('resize', onResize);
    },
  };
}

export function renderTransactions(state, actions) {
  const summary = computeSummary(state);
  const chronological = sortTransactionsChronological(state.transactions);

  let running = 0;
  const withRunning = chronological.map((tx) => {
    running += tx.amount;
    return { tx, runningNet: running };
  });

  const newestFirst = [...withRunning].reverse();

  const categoryOptions = [
    ...state.categories.map(
      (c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`,
    ),
    '<option value="income">💼 Income / Paycheck</option>',
  ].join('');

  const rowsHtml = newestFirst.length
    ? newestFirst
        .map(({ tx, runningNet }) => {
          const cat = getCategoryInfo(state.categories, tx.categoryId);
          const signClass = tx.amount >= 0 ? 'amt-pos' : 'amt-neg';
          const runClass = runningNet >= 0 ? 'amt-pos' : 'amt-neg';
          return `
            <tr>
              <td data-label="Date">${formatDateShort(tx.date)}</td>
              <td data-label="Description" class="tx-desc-cell">${escapeHtml(tx.description)}</td>
              <td data-label="Category"><span class="cat-chip">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</span></td>
              <td data-label="Amount" class="num-col ${signClass}">${formatSignedMoney(tx.amount)}</td>
              <td data-label="Running Net" class="num-col ${runClass}">${formatSignedMoney(runningNet)}</td>
              <td class="action-col">
                <button type="button" class="btn btn-sm btn-danger-ghost js-delete-tx" data-tx-id="${escapeHtml(tx.id)}">Delete</button>
              </td>
            </tr>
          `;
        })
        .join('')
    : '<tr><td colspan="6" class="empty-cell">No transactions recorded for November 2026.</td></tr>';

  const count = state.transactions.length;
  const net = summary.leftToSpend;

  const html = `
    <div class="page-head">
      <div>
        <h1>Transactions</h1>
        <p class="page-subtitle">
          <strong>${count} ${count === 1 ? 'transaction' : 'transactions'}</strong> · Net for November:
          <strong class="${net >= 0 ? 'amt-pos' : 'amt-neg'}">${formatSignedMoney(net)}</strong>
          <span class="muted">(Income ${formatMoney(summary.totalIncome)} · Spent ${formatMoney(summary.totalSpent)})</span>
        </p>
      </div>
    </div>

    <section class="card form-card">
      <h2>Add transaction</h2>
      <form id="add-tx-form" class="tx-form">
        <label class="field">
          <span>Date</span>
          <input type="date" name="date" value="2026-11-28" min="2026-11-01" max="2026-11-30" required>
        </label>
        <label class="field field-grow">
          <span>Description</span>
          <input type="text" name="description" placeholder="e.g. Trader Joe's — Groceries" maxlength="120" required>
        </label>
        <label class="field">
          <span>Type</span>
          <select name="type" id="tx-type-select">
            <option value="expense" selected>Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label class="field">
          <span>Category</span>
          <select name="categoryId" id="tx-category-select">
            ${categoryOptions}
          </select>
        </label>
        <label class="field">
          <span>Amount ($)</span>
          <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required>
        </label>
        <div class="field-action">
          <button type="submit" class="btn btn-primary">Add Transaction</button>
        </div>
      </form>
      <p id="tx-form-error" class="form-error" role="alert" hidden></p>
    </section>

    <section class="card">
      <div class="table-wrap">
        <table class="data-table tx-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th class="num-col">Amount</th>
              <th class="num-col">Running Net</th>
              <th class="action-col">Action</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tfoot>
            <tr class="table-total-row">
              <td colspan="3"><strong>Month Running Total (${count} entries)</strong></td>
              <td class="num-col ${net >= 0 ? 'amt-pos' : 'amt-neg'}"><strong>${formatSignedMoney(net)}</strong></td>
              <td class="num-col ${net >= 0 ? 'amt-pos' : 'amt-neg'}"><strong>${formatSignedMoney(net)}</strong></td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  `;

  return {
    html,
    afterRender(root) {
      const form = root.querySelector('#add-tx-form');
      const typeSelect = root.querySelector('#tx-type-select');
      const catSelect = root.querySelector('#tx-category-select');
      const errEl = root.querySelector('#tx-form-error');

      typeSelect.addEventListener('change', () => {
        if (typeSelect.value === 'income') {
          catSelect.value = 'income';
        } else if (catSelect.value === 'income') {
          catSelect.value = 'groceries';
        }
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const date = String(fd.get('date') || '').trim();
        const description = String(fd.get('description') || '').trim();
        const type = String(fd.get('type') || 'expense');
        const categoryId = String(fd.get('categoryId') || 'misc');
        const rawAmount = Number(fd.get('amount'));

        if (!date || !description || !Number.isFinite(rawAmount) || rawAmount <= 0) {
          errEl.textContent = 'Please enter a valid date, description, and positive dollar amount.';
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        const signedAmount = type === 'income' ? Math.abs(rawAmount) : -Math.abs(rawAmount);
        actions.addTransaction({ date, description, categoryId, amount: signedAmount });
      });

      root.querySelectorAll('.js-delete-tx').forEach((btn) => {
        btn.addEventListener('click', () => {
          actions.deleteTransaction(btn.dataset.txId);
        });
      });
    },
  };
}

export function renderBudgets(state, actions) {
  const summary = computeSummary(state);
  const { spentByCategory, totalBudgeted } = summary;
  const totalCategorySpent = state.categories.reduce(
    (sum, cat) => sum + (spentByCategory[cat.id] ?? 0),
    0,
  );
  const totalRemaining = totalBudgeted - totalCategorySpent;

  const rowsHtml = state.categories
    .map((cat) => {
      const spent = spentByCategory[cat.id] ?? 0;
      const remaining = cat.monthlyLimit - spent;
      const status = getBudgetStatus(spent, cat.monthlyLimit);
      const fillPct = Math.min(100, Math.max(0, status.pct));
      const remLabel =
        remaining >= 0
          ? `<span class="amt-pos">${formatMoney(remaining)} left</span>`
          : `<span class="amt-neg">${formatMoney(Math.abs(remaining))} over</span>`;

      return `
        <div class="budget-row-card">
          <div class="budget-row-main">
            <div class="budget-cat-info">
              <span class="cat-emoji" aria-hidden="true">${escapeHtml(cat.icon)}</span>
              <div>
                <strong>${escapeHtml(cat.name)}</strong>
                <div class="muted">${status.pct.toFixed(0)}% of monthly limit</div>
              </div>
            </div>

            <div class="budget-figures">
              <div>
                <span class="fig-label">Spent</span>
                <strong>${formatMoney(spent)}</strong>
              </div>
              <div>
                <span class="fig-label">Remaining</span>
                <strong>${remLabel}</strong>
              </div>
              <div>
                <span class="fig-label">Status</span>
                <span class="status-pill status-${status.tone}">${status.label}</span>
              </div>
            </div>

            <form class="budget-limit-form js-budget-form" data-cat-id="${escapeHtml(cat.id)}">
              <label class="limit-input-wrap">
                <span class="fig-label">Monthly Limit ($)</span>
                <input type="number" name="limit" min="0" step="5" value="${cat.monthlyLimit}" required>
              </label>
              <button type="submit" class="btn btn-sm btn-secondary">Save</button>
            </form>
          </div>
          <div class="progress-track">
            <div class="progress-fill progress-${status.tone}" style="width: ${fillPct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  const html = `
    <div class="page-head">
      <div>
        <h1>Category Budgets</h1>
        <p class="page-subtitle">Adjust monthly spending limits for each household category. Changes update the Dashboard immediately.</p>
      </div>
    </div>

    <section class="summary-grid summary-grid-3">
      <article class="stat-card">
        <span class="stat-label">Total Monthly Budget</span>
        <strong class="stat-value">${formatMoney(totalBudgeted)}</strong>
        <span class="stat-hint">Across ${state.categories.length} categories</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Spent in Categories</span>
        <strong class="stat-value">${formatMoney(totalCategorySpent)}</strong>
        <span class="stat-hint">${totalBudgeted > 0 ? ((totalCategorySpent / totalBudgeted) * 100).toFixed(1) : '0.0'}% used</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Budget Remaining</span>
        <strong class="stat-value ${totalRemaining >= 0 ? 'amt-pos' : 'amt-neg'}">${formatMoney(totalRemaining)}</strong>
        <span class="stat-hint">${totalRemaining >= 0 ? 'Available across categories' : 'Over total category plan'}</span>
      </article>
    </section>

    <section class="budget-list">
      ${rowsHtml}
    </section>
  `;

  return {
    html,
    afterRender(root) {
      root.querySelectorAll('.js-budget-form').forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const catId = form.dataset.catId;
          const val = Number(new FormData(form).get('limit'));
          if (!Number.isFinite(val) || val < 0) return;
          actions.updateCategoryLimit(catId, val);
        });
      });
    },
  };
}

export function renderGoals(state, actions) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const overallPct = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0;

  const cardsHtml = state.goals
    .map((goal) => {
      const pct = goal.target > 0 ? Math.min(100, (goal.saved / goal.target) * 100) : 0;
      const remaining = Math.max(0, goal.target - goal.saved);
      const monthsLeft =
        remaining === 0
          ? 0
          : goal.monthlyContribution > 0
            ? Math.ceil(remaining / goal.monthlyContribution)
            : null;
      const paceText =
        remaining === 0
          ? 'Goal reached!'
          : monthsLeft !== null
            ? `At ${formatMoney(goal.monthlyContribution)}/mo · ${monthsLeft} ${monthsLeft === 1 ? 'month' : 'months'} left`
            : 'Set a monthly contribution';

      return `
        <article class="card goal-card">
          <div class="goal-head">
            <div>
              <h2>${escapeHtml(goal.name)}</h2>
              <span class="muted">Target deadline: ${escapeHtml(goal.deadline)}</span>
            </div>
            <span class="goal-pct-badge ${remaining === 0 ? 'goal-done' : ''}">${pct.toFixed(1)}%</span>
          </div>

          <div class="goal-amounts">
            <strong>${formatMoney(goal.saved)}</strong>
            <span class="muted">saved of ${formatMoney(goal.target)}</span>
          </div>

          <div class="progress-track progress-lg">
            <div class="progress-fill progress-ok" style="width: ${pct.toFixed(1)}%"></div>
          </div>

          <div class="goal-pace">
            <span>${paceText}</span>
            <span class="muted">${remaining === 0 ? 'Complete' : `${formatMoney(remaining)} to go`}</span>
          </div>

          <form class="goal-contrib-form js-goal-form" data-goal-id="${escapeHtml(goal.id)}">
            <label class="sr-only" for="contrib-${escapeHtml(goal.id)}">Contribution amount for ${escapeHtml(goal.name)}</label>
            <input id="contrib-${escapeHtml(goal.id)}" type="number" name="amount" min="1" step="0.01" placeholder="Amount ($)" value="${goal.monthlyContribution}" required>
            <button type="submit" class="btn btn-primary btn-sm">Add contribution</button>
          </form>
        </article>
      `;
    })
    .join('');

  const html = `
    <div class="page-head">
      <div>
        <h1>Savings Goals</h1>
        <p class="page-subtitle">
          Saved <strong>${formatMoney(totalSaved)}</strong> of <strong>${formatMoney(totalTarget)}</strong> total (${overallPct.toFixed(1)}% overall).
        </p>
      </div>
    </div>

    <section class="goals-grid">
      ${cardsHtml}
    </section>
  `;

  return {
    html,
    afterRender(root) {
      root.querySelectorAll('.js-goal-form').forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const goalId = form.dataset.goalId;
          const amount = Number(new FormData(form).get('amount'));
          if (!Number.isFinite(amount) || amount <= 0) return;
          actions.addGoalContribution(goalId, amount);
        });
      });
    },
  };
}

export function renderBills(state, actions) {
  const sortedBills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const totalBills = sortedBills.reduce((s, b) => s + b.amount, 0);
  const unpaidBills = sortedBills.filter((b) => !b.paid);
  const unpaidTotal = unpaidBills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = totalBills - unpaidTotal;

  const rowsHtml = sortedBills
    .map((bill) => {
      const alert = getBillAlert(bill);
      const rowClass = alert ? `bill-row-${alert.kind}` : bill.paid ? 'bill-row-paid' : '';
      let statusBadge = '';
      if (bill.paid) {
        statusBadge = '<span class="status-pill status-ok">Paid</span>';
      } else if (alert?.kind === 'overdue') {
        statusBadge = `<span class="status-pill status-over">${alert.label}</span>`;
      } else if (alert?.kind === 'soon') {
        statusBadge = `<span class="status-pill status-tight">${alert.label}</span>`;
      } else {
        statusBadge = '<span class="status-pill status-neutral">Unpaid</span>';
      }

      const autopayBadge = bill.autopay
        ? '<span class="badge-autopay">Autopay</span>'
        : '<span class="badge-manual">Manual</span>';

      return `
        <tr class="${rowClass}">
          <td data-label="Bill"><strong>${escapeHtml(bill.name)}</strong></td>
          <td data-label="Due Day">Nov ${bill.dueDay}</td>
          <td data-label="Amount" class="num-col"><strong>${formatMoney(bill.amount)}</strong></td>
          <td data-label="Payment">${autopayBadge}</td>
          <td data-label="Status">${statusBadge}</td>
          <td class="action-col">
            <button type="button" class="btn btn-sm ${bill.paid ? 'btn-secondary' : 'btn-primary'} js-toggle-bill" data-bill-id="${escapeHtml(bill.id)}">
              ${bill.paid ? 'Mark Unpaid' : 'Mark Paid'}
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <div class="page-head">
      <div>
        <h1>Recurring Bills</h1>
        <p class="page-subtitle">
          November bills total <strong>${formatMoney(totalBills)}</strong> · Still unpaid:
          <strong class="${unpaidTotal > 0 ? 'amt-neg' : 'amt-pos'}">${formatMoney(unpaidTotal)}</strong>
          <span class="muted">(${unpaidBills.length} unpaid · Today is Nov ${TODAY_DAY}, 2026)</span>
        </p>
      </div>
    </div>

    <section class="summary-grid summary-grid-3">
      <article class="stat-card">
        <span class="stat-label">Total Monthly Bills</span>
        <strong class="stat-value">${formatMoney(totalBills)}</strong>
        <span class="stat-hint">${sortedBills.length} recurring bills</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Paid So Far</span>
        <strong class="stat-value amt-pos">${formatMoney(paidTotal)}</strong>
        <span class="stat-hint">${sortedBills.length - unpaidBills.length} cleared</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Still Unpaid</span>
        <strong class="stat-value ${unpaidTotal > 0 ? 'amt-neg' : 'amt-pos'}">${formatMoney(unpaidTotal)}</strong>
        <span class="stat-hint">${unpaidBills.length} remaining this month</span>
      </article>
    </section>

    <section class="card">
      <div class="table-wrap">
        <table class="data-table bills-table">
          <thead>
            <tr>
              <th>Bill</th>
              <th>Due Day</th>
              <th class="num-col">Amount</th>
              <th>Autopay</th>
              <th>Status</th>
              <th class="action-col">Action</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </section>
  `;

  return {
    html,
    afterRender(root) {
      root.querySelectorAll('.js-toggle-bill').forEach((btn) => {
        btn.addEventListener('click', () => {
          actions.toggleBillPaid(btn.dataset.billId);
        });
      });
    },
  };
}
