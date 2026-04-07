const express = require('express');
const app = express();              // Create the app first

app.use(express.json());            // JSON middleware
app.use(express.static('public'));  // Serve frontend from public folder

let todos = [];
let nextId = 1;

// Get all todos
app.get('/todos', (req, res) => {
    res.json(todos);
});

// Add a todo
app.post('/todos', (req, res) => {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const todo = { id: nextId++, title, done: false };
    todos.push(todo);
    res.status(201).json(todo);
});

// Update a todo
app.put('/todos/:id', (req, res) => {
    const todo = todos.find(t => t.id === parseInt(req.params.id));
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    todo.done = !todo.done;
    res.json(todo);
});

// Delete a todo
app.delete('/todos/:id', (req, res) => {
    const index = todos.findIndex(t => t.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });
    todos.splice(index, 1);
    res.json({ message: 'Deleted successfully' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Todo API running on port ${PORT}`);
});