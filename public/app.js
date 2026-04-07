const list = document.getElementById('todo-list');
const input = document.getElementById('todo-input');
const button = document.getElementById('add-btn');
const counter = document.getElementById('counter');
const prioritySelect = document.getElementById('priority-select');

let draggedItem = null;

async function fetchTodos() {
  const res = await fetch('/todos');
  const todos = await res.json();
  list.innerHTML = '';

  todos.forEach(todo => {
    const li = document.createElement('li');
    li.textContent = todo.title;
    li.className = `${todo.done ? 'done' : ''} ${todo.priority || 'Medium'}`;
    li.draggable = true;
    li.dataset.id = todo.id;

    // Drag events
    li.addEventListener('dragstart', () => {
      draggedItem = li;
      li.classList.add('dragging');
    });

    li.addEventListener('dragend', async () => {
      draggedItem = null;
      li.classList.remove('dragging');

      // Send new order to backend
      const orderedIds = [...list.querySelectorAll('li')].map(item => parseInt(item.dataset.id));
      await fetch('/todos/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds })
      });
    });

    li.addEventListener('dragover', (e) => {
      e.preventDefault();
      const afterElement = getDragAfterElement(list, e.clientY);
      if (afterElement == null) list.appendChild(draggedItem);
      else list.insertBefore(draggedItem, afterElement);
    });

    // Toggle done on click
    li.onclick = async (e) => {
      if (e.target.classList.contains('del-btn')) return; // ignore click on delete button
      await fetch(`/todos/${todo.id}`, { method: 'PUT' });
      fetchTodos();
    };

    // Delete button
    const del = document.createElement('span');
    del.textContent = '✖';
    del.className = 'del-btn';
    del.onclick = async (e) => {
      e.stopPropagation();
      await fetch(`/todos/${todo.id}`, { method: 'DELETE' });
      fetchTodos();
    };

    li.appendChild(del);
    list.appendChild(li);
  });

  // Update counter
  counter.textContent = `${todos.length} task${todos.length !== 1 ? 's' : ''}`;
}

// Drag helper
function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
    else return closest;
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Add new todo
button.onclick = async () => {
  if (!input.value) return;
  const priority = prioritySelect.value;
  await fetch('/todos', { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: input.value, priority })
  });
  input.value = '';
  fetchTodos();
};

// Press Enter to add task
input.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') button.click();
});

fetchTodos();