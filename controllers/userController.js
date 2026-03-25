const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const DATA_FILE = "./data.json";

const readData = () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE));
  } catch {
    return [];
  }
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// GET all users
exports.getUsers = (req, res) => {
  let users = readData();
  const { search, sort, order } = req.query;

  if (search) {
    users = users.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (sort) {
    users.sort((a, b) => {
      if (order === "desc") return a[sort] < b[sort] ? 1 : -1;
      return a[sort] > b[sort] ? 1 : -1;
    });
  }

  res.json(users);
};

// GET single user
exports.getUserById = (req, res) => {
  const users = readData();
  const user = users.find((u) => u.id === req.params.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  res.json(user);
};

// CREATE user
exports.createUser = (req, res) => {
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
};

// UPDATE user
exports.updateUser = (req, res) => {
  let users = readData();

  const index = users.findIndex((u) => u.id === req.params.id);

  if (index === -1)
    return res.status(404).json({ message: "User not found" });

  users[index] = { ...users[index], ...req.body };

  writeData(users);

  res.json(users[index]);
};

// DELETE user
exports.deleteUser = (req, res) => {
  let users = readData();

  const filtered = users.filter((u) => u.id !== req.params.id);

  if (users.length === filtered.length)
    return res.status(404).json({ message: "User not found" });

  writeData(filtered);

  res.json({ message: "User deleted successfully" });
};
