const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const todosFile = path.join(__dirname, "data", "todos.json");

function readTodos() {
    if (!fs.existsSync(todosFile)) {
        fs.writeFileSync(todosFile, "[]");
    }

    const data = fs.readFileSync(todosFile, "utf8");
    return data ? JSON.parse(data) : [];
}

function writeTodos(todos) {
    fs.writeFileSync(todosFile, JSON.stringify(todos, null, 2));
}

app.get("/", (req, res) => {
    res.send("Todo Backend Running");
});

app.get("/todos", (req, res) => {
    res.json(readTodos());
});

app.get("/todos/:id", (req, res) => {
    const todos = readTodos();

    const todo = todos.find(
        t => t.id === Number(req.params.id)
    );

    if (!todo) {
        return res.status(404).json({
            message: "Todo not found"
        });
    }

    res.json(todo);
});

app.post("/todos", (req, res) => {
    const todos = readTodos();

    const todo = {
        id: Date.now(),
        title: req.body.title,
        completed: false
    };

    todos.push(todo);

    writeTodos(todos);

    res.status(201).json(todo);
});

app.put("/todos/:id", (req, res) => {

    const todos = readTodos();

    const index = todos.findIndex(
        t => t.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Todo not found"
        });
    }

    todos[index] = {
        ...todos[index],
        ...req.body
    };

    writeTodos(todos);

    res.json(todos[index]);

});

app.delete("/todos/:id", (req, res) => {

    const todos = readTodos();

    const updated = todos.filter(
        t => t.id !== Number(req.params.id)
    );

    writeTodos(updated);

    res.json({
        message: "Deleted"
    });

});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});