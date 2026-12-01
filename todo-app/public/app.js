'use strict';

const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descriptionInput = document.getElementById('task-description');
const submitButton = document.getElementById('submit-button');
const cancelButton = document.getElementById('cancel-button');
const list = document.getElementById('task-list');
const emptyNote = document.getElementById('empty');
const message = document.getElementById('message');

let editingId = null;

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

  const title = document.createElement('div');
  title.className = 'title';
  title.textContent = task.title;
  item.appendChild(title);

  if (task.description) {
    const description = document.createElement('p');
    description.className = 'description';
    description.textContent = task.description;
    item.appendChild(description);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = `${task.status} · created ${new Date(task.createdAt).toLocaleString()}`;
  item.appendChild(meta);

  const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.appendChild(
    button(task.status === 'completed' ? 'Mark pending' : 'Mark completed', '', () =>
      run(() => api('PATCH', `/api/tasks/${task.id}/status`, { status: nextStatus })),
    ),
  );
  actions.appendChild(button('Edit', 'secondary', () => startEdit(task)));
  actions.appendChild(
    button('Delete', 'danger', () =>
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

async function refresh() {
  const tasks = await api('GET', '/api/tasks');
  list.replaceChildren(...tasks.map(renderTask));
  emptyNote.hidden = tasks.length > 0;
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
