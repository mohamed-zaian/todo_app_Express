import express from "express";
import fs from "fs";
const app = express();

app.use(express.json());

let fileData = fs.readFileSync("todos.json", "utf-8");
let todos = JSON.parse(fileData);

app.use((req, res, next) => {
  console.log(`the method is ${req.method} , the url is ${req.url}`);
  next();
});

function routeMiddleware(req, res, next) 
{
    if (!req.body.createdBy || !req.body.updatedBy)

    {
        next(new Error("createdBy and updatedBy are required"));
    }
    else 
    {
        next();
    }
 
}

app.get("/todo", (req, res) => {
  res.status(200).json(todos);
});

app.get("/todo/:id", (req, res) => {
  let { id } = req.params;
  let todo = todos.find((t) => t.id == id);
  if (!todo) {
    return res.status(404).json({ message: "Todo not found" });
  }
  return res.status(200).json(todo);
});

app.post("/todo", routeMiddleware , (req, res) => {
  let newTodo = { id: todos.length + 1, ...req.body };
  let id = newTodo.id;
  let existingTodo = todos.find((t) => t.id == id);
  if (existingTodo) {
    return res.status(404).json({ message: "Todo already exists" });
  }

  todos.push(newTodo);
  fs.writeFileSync("todos.json", JSON.stringify(todos));
  res.status(201).json({ message: "Todo created successfully" });
});

app.delete("/todo/:id", (req, res) => {
  let { id } = req.params;
  let todoIndex = todos.findIndex((t) => t.id == id);
  if (todoIndex === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }
  todos.splice(todoIndex, 1);
  fs.writeFileSync("todos.json", JSON.stringify(todos));
  res.status(200).json({ message: "Todo deleted successfully" });
});

app.put("/todo/:id", routeMiddleware, (req, res) => {
  let { id } = req.params;
  let todoIndex = todos.findIndex((t) => t.id == id);
  if (todoIndex === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }
  delete req.body.id;
  todos[todoIndex] = { ...todos[todoIndex], ...req.body };
  fs.writeFileSync("todos.json", JSON.stringify(todos));
  res
    .status(200)
    .json({ message: "Todo updated successfully", todo: todos[todoIndex] });
});

app.use((err , req , res , next) => {

    res.status(404).json({ error: err.message });
})

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
