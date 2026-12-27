'use strict';

const STORAGE_KEY = 'civicfix.reports.v1';
const CATEGORIES = ['Roads & sidewalks', 'Lighting', 'Waste & cleanliness', 'Parks & trees', 'Water & drainage', 'Other'];
const STATUSES = ['open', 'in-progress', 'resolved'];
const form = document.querySelector('#report-form');
const list = document.querySelector('#report-list');
const emptyState = document.querySelector('#empty-state');
const notice = document.querySelector('#notice');
let reports = loadReports();

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
}

function isReport(value) {
  return value && typeof value.id === 'string' && typeof value.title === 'string' &&
    CATEGORIES.includes(value.category) && typeof value.location === 'string' &&
    typeof value.description === 'string' && ['normal', 'high'].includes(value.priority) &&
    STATUSES.includes(value.status) && typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt));
}

function loadReports() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every(isReport)) throw new Error('Stored report data has an unexpected format.');
    return parsed;
  } catch (error) {
    showNotice(`Saved reports could not be loaded: ${error.message} Your existing browser data was left unchanged.`);
    return [];
  }
}

function saveReports() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    notice.hidden = true;
    return true;
  } catch (error) {
    showNotice(`Could not save this change in your browser: ${error.message}`);
    return false;
  }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function render() {
  const active = reports.filter(report => report.status !== 'resolved').length;
  document.querySelector('#total-count').textContent = String(reports.length);
  document.querySelector('#active-count').textContent = String(active);
  document.querySelector('#resolved-count').textContent = String(reports.length - active);

  const query = document.querySelector('#search').value.trim().toLocaleLowerCase();
  const statusFilter = document.querySelector('#status-filter').value;
  const categoryFilter = document.querySelector('#category-filter').value;
  const visible = reports.filter(report => {
    const searchable = `${report.title} ${report.category} ${report.location} ${report.description}`.toLocaleLowerCase();
    return (!query || searchable.includes(query)) &&
      (statusFilter === 'all' || report.status === statusFilter) &&
      (categoryFilter === 'all' || report.category === categoryFilter);
  }).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  list.replaceChildren(...visible.map(createReportCard));
  emptyState.hidden = visible.length > 0;
}

function createReportCard(report) {
  const card = makeElement('article', 'report-card');
  const top = makeElement('div', 'report-top');
  const content = makeElement('div');
  content.append(makeElement('h3', 'report-title', report.title));
  const meta = makeElement('div', 'report-meta');
  meta.append(makeElement('span', 'report-category', report.category), makeElement('span', '', report.location), makeElement('span', '', formatDate(report.createdAt)));
  content.append(meta);
  top.append(content, makeElement('span', `priority ${report.priority}`, report.priority));

  const bottom = makeElement('div', 'report-bottom');
  const status = makeElement('label', 'visually-hidden', `Status for ${report.title}`);
  const select = document.createElement('select');
  select.className = 'status-control';
  select.setAttribute('aria-label', `Status for ${report.title}`);
  for (const [value, label] of [['open', 'Open'], ['in-progress', 'In progress'], ['resolved', 'Resolved']]) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    option.selected = report.status === value;
    select.append(option);
  }
  select.addEventListener('change', () => updateReport(report.id, { status: select.value }));
  status.append(select);
  const statusText = makeElement('span', `status-pill ${report.status}`, select.options[select.selectedIndex].textContent);
  select.addEventListener('change', () => { statusText.textContent = select.options[select.selectedIndex].textContent; statusText.className = `status-pill ${select.value}`; });
  const remove = makeElement('button', 'delete-button', 'Remove');
  remove.type = 'button';
  remove.setAttribute('aria-label', `Remove report: ${report.title}`);
  remove.addEventListener('click', () => removeReport(report.id));
  bottom.append(status, statusText, remove);
  card.append(top);
  if (report.description) card.append(makeElement('p', 'report-description', report.description));
  card.append(bottom);
  return card;
}

function updateReport(id, changes) {
  const previous = reports;
  reports = reports.map(report => report.id === id ? { ...report, ...changes } : report);
  if (!saveReports()) reports = previous;
  render();
}

function removeReport(id) {
  const previous = reports;
  reports = reports.filter(report => report.id !== id);
  if (!saveReports()) reports = previous;
  render();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const report = {
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: String(data.get('title')).trim(),
    category: String(data.get('category')),
    location: String(data.get('location')).trim(),
    description: String(data.get('description')).trim(),
    priority: String(data.get('priority')),
    status: 'open',
    createdAt: new Date().toISOString()
  };
  if (!report.title || !report.location || !CATEGORIES.includes(report.category)) {
    showNotice('Please enter a title, location, and valid category.');
    return;
  }
  reports = [report, ...reports];
  if (!saveReports()) {
    reports = reports.filter(item => item.id !== report.id);
    return;
  }
  form.reset();
  render();
  document.querySelector('#title').focus();
});

for (const selector of ['#search', '#status-filter', '#category-filter']) {
  document.querySelector(selector).addEventListener('input', render);
  document.querySelector(selector).addEventListener('change', render);
}

document.querySelector('#export-button').addEventListener('click', () => {
  try {
    const content = JSON.stringify({ exportedAt: new Date().toISOString(), reports }, null, 2);
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `civicfix-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    showNotice(`Could not export a backup: ${error.message}`);
  }
});

render();
