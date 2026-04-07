const express = require('express');
const app = express();              // Create the app first

app.use(express.json());            // JSON middleware
app.use(express.static('public'));  // Serve frontend from public folder

let todos = [];
let nextId = 1;

// Get all todos (sorted by order)
app.get('/todos', (req, res) => {
    const sortedTodos = todos.sort((a, b) => a.order - b.order);
    res.json(sortedTodos);
});

// Add a todo with priority and order
app.post('/todos', (req, res) => {
    const { title, priority } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const todo = { 
        id: nextId++, 
        title, 
        done: false, 
        priority: priority || 'Medium', 
        order: todos.length 
    };
    todos.push(todo);
    res.status(201).json(todo);
});

// Update a todo (toggle done)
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

    // Reassign order values after deletion
    todos.forEach((t, i) => t.order = i);

    res.json({ message: 'Deleted successfully' });
});

// Reorder todos (drag & drop)
app.post('/todos/reorder', (req, res) => {
    const { orderedIds } = req.body; // array of todo IDs in new order
    todos.sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id));

    // Update order property to match new index
    todos.forEach((t, index) => t.order = index);

    res.json({ message: 'Order updated' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Todo API running on port ${PORT}`);
});