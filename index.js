const express = require("express");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3000;

app.use(express.json());

const DATA_FILE = "./data.json";

// Helper function to read data
const readData = () => {
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
};

// Helper function to write data
const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

//
//  1. GET /users (with search, sort)
//
app.get("/", (req, res) => {
  res.send("User API is running");
});

app.get("/users", (req, res) => {
  let users = readData();

  const { search, sort, order } = req.query;

  // Search filter
  if (search) {
    users = users.filter((user) =>
      user.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Sorting
  if (sort) {
    users.sort((a, b) => {
      if (order === "desc") {
        return a[sort] < b[sort] ? 1 : -1;
      }
      return a[sort] > b[sort] ? 1 : -1;
    });
  }

  res.json(users);
});

//
// 2. GET /users/:id
//
app.get("/users/:id", (req, res) => {
  const users = readData();
  const user = users.find((u) => u.id === req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

//
// 3. POST /users
//
app.post("/users", (req, res) => {
  const users = readData();

  const newUser = {
    id: uuidv4(),
    name: req.body.name,
    email: req.body.email,
    age: req.body.age,
  };

  users.push(newUser);
  writeData(users);

  res.status(201).json(newUser);
});

//
//  4. PUT /users/:id
//
app.put("/users/:id", (req, res) => {
  let users = readData();

  const index = users.findIndex((u) => u.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users[index] = {
    ...users[index],
    ...req.body,
  };

  writeData(users);

  res.json(users[index]);
});

//
// 5. DELETE /users/:id
//
app.delete("/users/:id", (req, res) => {
  let users = readData();

  const filteredUsers = users.filter((u) => u.id !== req.params.id);

  if (users.length === filteredUsers.length) {
    return res.status(404).json({ message: "User not found" });
  }

  writeData(filteredUsers);

  res.json({ message: "User deleted successfully" });
});

//
//  Start Server
//
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
})