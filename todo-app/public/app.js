'use strict';

const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descriptionInput = document.getElementById('task-description');
const submitButton = document.getElementById('submit-button');
const cancelButton = document.getElementById('cancel-button');
const list = document.getElementById('task-list');
const emptyNote = document.getElementById('empty');
const message = document.getElementById('message');

const emptyText = document.getElementById('empty-text');
const progressLabel = document.getElementById('progress-label');
const progressPercent = document.getElementById('progress-percent');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const chips = document.querySelectorAll('.chip');
const themeToggle = document.getElementById('theme-toggle');

let editingId = null;
let filter = 'all';
let allTasks = [];

document.getElementById('today').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long', month: 'long', day: 'numeric',
});

const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  document.documentElement.dataset.theme = 'dark';
}
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
});

chips.forEach((chip) => chip.addEventListener('click', () => {
  filter = chip.dataset.filter;
  render();
}));

function showMessage(text) {
  message.textContent = text || '';
  message.hidden = !text;
}

async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options);
  if (response.status === 204) {
    return null;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data.error && data.error.message) || `Request failed (${response.status})`);
  }
  return data;
}

function button(label, className, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  if (className) {
    element.className = className;
  }
  element.addEventListener('click', onClick);
  return element;
}

// Run an action, then refresh the list; failures are shown to the user.
async function run(action) {
  try {
    showMessage('');
    await action();
    await refresh();
  } catch (err) {
    showMessage(err.message);
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  submitButton.textContent = 'Add task';
  cancelButton.hidden = true;
}

function startEdit(task) {
  editingId = task.id;
  titleInput.value = task.title;
  descriptionInput.value = task.description;
  submitButton.textContent = 'Save changes';
  cancelButton.hidden = false;
  titleInput.focus();
}

function renderTask(task) {
  const item = document.createElement('li');
  if (task.status === 'completed') {
    item.classList.add('completed');
  }

  const body = document.createElement('div');
  body.className = 'body';

  const title = document.createElement('div');
  title.className = 'title';
  title.textContent = task.title;
  body.appendChild(title);

  if (task.description) {
    const description = document.createElement('p');
    description.className = 'description';
    description.textContent = task.description;
    body.appendChild(description);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = `Created ${new Date(task.createdAt).toLocaleString()}`;
  body.appendChild(meta);

  const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
  const check = button('✓', 'check', () =>
    run(() => api('PATCH', `/api/tasks/${task.id}/status`, { status: nextStatus })),
  );
  check.setAttribute('aria-label', task.status === 'completed' ? 'Mark as pending' : 'Mark as completed');
  item.appendChild(check);
  item.appendChild(body);

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.appendChild(button('Edit', 'act', () => startEdit(task)));
  actions.appendChild(
    button('Delete', 'act danger', () =>
      run(async () => {
        await api('DELETE', `/api/tasks/${task.id}`);
        if (editingId === task.id) {
          resetForm();
        }
      }),
    ),
  );
  item.appendChild(actions);
  return item;
}

function render() {
  const done = allTasks.filter((t) => t.status === 'completed').length;
  const total = allTasks.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  progressLabel.textContent = `${done} of ${total} done`;
  progressPercent.textContent = `${percent}%`;
  progressBar.setAttribute('aria-valuenow', String(percent));
  progressFill.style.width = `${percent}%`;

  document.getElementById('count-all').textContent = total;
  document.getElementById('count-pending').textContent = total - done;
  document.getElementById('count-completed').textContent = done;
  chips.forEach((chip) => chip.classList.toggle('active', chip.dataset.filter === filter));

  const visible = filter === 'all' ? allTasks : allTasks.filter((t) => t.status === filter);
  list.replaceChildren(...visible.map(renderTask));
  emptyNote.hidden = visible.length > 0;
  emptyText.textContent = total === 0 ? 'No tasks yet.' : 'Nothing here.';
}

async function refresh() {
  allTasks = await api('GET', '/api/tasks');
  render();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const payload = { title: titleInput.value, description: descriptionInput.value };
  run(async () => {
    if (editingId) {
      await api('PUT', `/api/tasks/${editingId}`, payload);
    } else {
      await api('POST', '/api/tasks', payload);
    }
    resetForm();
  });
});

cancelButton.addEventListener('click', resetForm);

refresh().catch((err) => showMessage(err.message));
