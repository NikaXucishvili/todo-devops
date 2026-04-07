const list = document.getElementById('todo-list');
const input = document.getElementById('todo-input');
const button = document.getElementById('add-btn');

async function fetchTodos() {
  const res = await fetch('/todos');
  const todos = await res.json();
  list.innerHTML = '';
  todos.forEach(todo => {
    const li = document.createElement('li');
    li.textContent = `${todo.title} [${todo.done ? '✓' : ' '}]`;
    li.onclick = async () => {
      await fetch(`/todos/${todo.id}`, { method: 'PUT' });
      fetchTodos();
    };
    list.appendChild(li);
  });
}

button.onclick = async () => {
  await fetch('/todos', { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: input.value })
  });
  input.value = '';
  fetchTodos();
};

fetchTodos();