const searchInput = document.querySelector('#search');
const cards = Array.from(document.querySelectorAll('.icon-card'));
const filters = Array.from(document.querySelectorAll('.filter'));
const resultCount = document.querySelector('#result-count');
const emptyState = document.querySelector('#empty-state');
const modal = document.querySelector('#detail');
const frameworkTabs = Array.from(document.querySelectorAll('[data-framework]'));

let activeFilter = 'all';
let activeFramework = 'vanilla';
let currentCard = null;

function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();
  let visible = 0;

  for (const card of cards) {
    const matchesTerm = !term || card.dataset.search.includes(term);
    const matchesFilter = activeFilter === 'all' || card.dataset.variant === activeFilter;
    card.hidden = !(matchesTerm && matchesFilter);
    if (!card.hidden) visible += 1;
  }

  resultCount.textContent = String(visible);
  emptyState.hidden = visible !== 0;
}

searchInput.addEventListener('input', applyFilters);

filters.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach((item) => item.classList.toggle('is-active', item === button));
    applyFilters();
  });
});

function toCamel(id) {
  return id.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
}

function snippet(framework, card) {
  const id = card.dataset.id;
  const component = card.dataset.name;
  const variable = toCamel(id);

  if (framework === 'react') {
    return `import ${component} from '@kechuai/icons-react/${id}';\n\nexport function Example() {\n  return <${component} size={24} color="currentColor" />;\n}`;
  }
  if (framework === 'vue') {
    return `<script setup>\nimport ${component} from '@kechuai/icons-vue/${id}';\n</` + `script>\n\n<template>\n  <${component} :size="24" />\n</template>`;
  }
  if (framework === 'astro') {
    return `---\nimport ${component} from '@kechuai/icons-astro/${id}';\n---\n\n<${component} size={24} />`;
  }
  return `import ${variable} from '@kechuai/icons-vanilla/${id}';\n\ndocument.body.insertAdjacentHTML('beforeend', ${variable});`;
}

function renderCode() {
  if (currentCard) document.querySelector('#detail-code').textContent = snippet(activeFramework, currentCard);
}

function renderVariants() {
  const list = document.querySelector('#variant-list');
  list.replaceChildren();
  if (!currentCard) return;

  const base = currentCard.dataset.base;
  for (const card of cards) {
    if (card.dataset.base !== base) continue;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = `variant-chip${card === currentCard ? ' is-active' : ''}`;
    button.innerHTML = card.querySelector('.icon-preview').innerHTML;

    const label = document.createElement('div');
    label.className = 'variant-label';
    label.textContent = card.dataset.variant === 'base' ? 'base' : card.dataset.variant;
    button.appendChild(label);

    button.addEventListener('click', () => openModal(card));
    list.appendChild(button);
  }
}

function openModal(card) {
  currentCard = card;
  document.querySelector('#detail-preview').innerHTML = card.querySelector('.icon-preview').innerHTML;
  document.querySelector('#detail-title').textContent = card.dataset.id;
  document.querySelector('#detail-subtitle').textContent = card.dataset.title || card.dataset.name;

  const tags = document.querySelector('#detail-tags');
  tags.replaceChildren();
  const values = [card.dataset.base, card.dataset.variant === 'base' ? '基础变体' : card.dataset.variant, card.dataset.viewbox];
  for (const value of values) {
    if (!value) continue;
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = value;
    tags.appendChild(tag);
  }

  renderVariants();
  renderCode();
  modal.hidden = false;
  document.body.classList.add('modal-open');
}

function closeModal() {
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  currentCard = null;
}

cards.forEach((card) => card.addEventListener('click', () => openModal(card)));
document.querySelectorAll('[data-close]').forEach((element) => element.addEventListener('click', closeModal));

frameworkTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeFramework = tab.dataset.framework;
    frameworkTabs.forEach((item) => item.classList.toggle('is-active', item === tab));
    renderCode();
  });
});

document.querySelector('#copy-code').addEventListener('click', async (event) => {
  const text = document.querySelector('#detail-code').textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  const button = event.currentTarget;
  button.textContent = '已复制';
  window.setTimeout(() => {
    button.textContent = '复制';
  }, 1600);
});

document.addEventListener('keydown', (event) => {
  if (event.key === '/' && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape' && !modal.hidden) closeModal();
});
