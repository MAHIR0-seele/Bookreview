const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = 'http://localhost:5000';

// ---------- Register ----------
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (users.some((u) => u.username === username)) {
    return res.status(409).json({ message: "User already exists!" });
  }
  users.push({ username, password });
  return res.status(200).send("Customer successfully registred. Now you can login");
});

// ---------- Get all books ----------
public_users.get('/', (req, res) => {
  return res.status(200).send(JSON.stringify({ books }, null, 2));
});

// ---------- Get book by ISBN ----------
public_users.get('/isbn/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).send(JSON.stringify(book, null, 2));
});

// ---------- Get books by author ----------
public_users.get('/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();
  const booksbyauthor = Object.keys(books)
    .filter((isbn) => books[isbn].author.toLowerCase() === author)
    .map((isbn) => ({ isbn, author: books[isbn].author, title: books[isbn].title, reviews: books[isbn].reviews }));
  if (booksbyauthor.length === 0) return res.status(404).json({ message: "No books found for this author" });
  return res.status(200).send(JSON.stringify({ booksbyauthor }, null, 2));
});

// ---------- Get books by title ----------
public_users.get('/title/:title', (req, res) => {
  const title = req.params.title.toLowerCase();
  const booksbytitle = Object.keys(books)
    .filter((isbn) => books[isbn].title.toLowerCase() === title)
    .map((isbn) => ({ isbn, author: books[isbn].author, title: books[isbn].title, reviews: books[isbn].reviews }));
  if (booksbytitle.length === 0) return res.status(404).json({ message: "No books found with this title" });
  return res.status(200).send(JSON.stringify({ booksbytitle }, null, 2));
});

// ---------- Get book review ----------
public_users.get('/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).send(JSON.stringify(book.reviews, null, 2));
});

// =====================================================================
// Axios implementations (Tasks 10-13): promise callbacks and async/await
// =====================================================================

// Task 10: all books — async/await
const getAllBooks = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

// Task 11: by ISBN — Promise callbacks
const getBookByISBN = (isbn) =>
  axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`).then((r) => r.data);

// Task 12: by author — async/await
const getBooksByAuthor = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

// Task 13: by title — Promise callbacks
const getBooksByTitle = (title) =>
  axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`).then((r) => r.data);

public_users.get('/axios/books', async (req, res) => {
  try {
    return res.status(200).json(await getAllBooks());
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books", error: err.message });
  }
});

public_users.get('/axios/isbn/:isbn', (req, res) => {
  getBookByISBN(req.params.isbn)
    .then((data) => res.status(200).json(data))
    .catch((err) => res.status(500).json({ message: "Error fetching book by ISBN", error: err.message }));
});

public_users.get('/axios/author/:author', async (req, res) => {
  try {
    return res.status(200).json(await getBooksByAuthor(req.params.author));
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books by author", error: err.message });
  }
});

public_users.get('/axios/title/:title', (req, res) => {
  getBooksByTitle(req.params.title)
    .then((data) => res.status(200).json(data))
    .catch((err) => res.status(500).json({ message: "Error fetching books by title", error: err.message }));
});

module.exports.general = public_users;
