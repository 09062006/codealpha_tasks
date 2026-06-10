const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const session = require("express-session");

const app = express();

mongoose.connect("mongodb://127.0.0.1:27017/ecommerce");

app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: false,
  })
);

const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");

app.get("/", async (req, res) => {
  const products = await Product.find();

  res.render("home", {
    products,
    user: req.session.user,
  });
});

app.get("/product/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);

  res.render("details", {
    product,
    user: req.session.user,
  });
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.post("/register", async (req, res) => {
  await User.create(req.body);
  res.redirect("/login");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const user = await User.findOne({
    email: req.body.email,
    password: req.body.password,
  });

  if (!user) {
    return res.send("Invalid Email or Password");
  }

  req.session.user = user;

  res.redirect("/");
});

app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

app.get("/add-to-cart/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!req.session.cart) {
    req.session.cart = [];
  }

  req.session.cart.push(product);

  res.redirect("/cart");
});

app.get("/cart", (req, res) => {
  const cart = req.session.cart || [];

  let total = 0;

  cart.forEach((item) => {
    total += item.price;
  });

  res.render("cart", {
    cart,
    total,
    user: req.session.user,
  });
});

app.get("/remove/:index", (req, res) => {
  req.session.cart.splice(req.params.index, 1);

  res.redirect("/cart");
});

app.get("/checkout", async (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  await Order.create({
    user: req.session.user.email,
    items: req.session.cart,
  });

  req.session.cart = [];

  res.render("success");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
  console.log("Open Browser:");
  console.log("http://localhost:5000");
});