// command:  mongosh --file insert_data.js

// ===== Part 1: customers, categories, products
const dbStore = db.getSiblingDB("onlineStoreDB");

// allow re-running this file (indexes and validators stay) to prevent error
dbStore.products.deleteMany({});
dbStore.categories.deleteMany({});
dbStore.customers.deleteMany({});

// categories first, because products reference them
dbStore.categories.insertMany([
  { _id: "CAT01", name: "Electronics", description: "Phones, laptops and accessories" },
  { _id: "CAT02", name: "Books", description: "Technical and general books" },
  { _id: "CAT03", name: "Clothing", description: "Men and women clothing" },
  { _id: "CAT04", name: "Home & Kitchen", description: "Home appliances and kitchen tools" }
]);

dbStore.customers.insertMany([
  { _id: "C001", name: "Ahmed Hassan", email: "ahmed.hassan@example.com", phone: "01011111111", address: { city: "Cairo", street: "12 Tahrir St" }, createdAt: new Date("2026-01-10") },
  { _id: "C002", name: "Sara Mohamed", email: "sara.mohamed@example.com", phone: "01022222222", address: { city: "Giza", street: "5 Pyramids Rd" }, createdAt: new Date("2026-01-22") },
  { _id: "C003", name: "Omar Khaled", email: "omar.khaled@example.com", phone: "01033333333", address: { city: "Alexandria", street: "30 Corniche St" }, createdAt: new Date("2026-02-03") },
  { _id: "C004", name: "Mona Ali", email: "mona.ali@example.com", phone: "01044444444", address: { city: "Cairo", street: "8 Maadi Degla" }, createdAt: new Date("2026-02-14") },
  { _id: "C005", name: "Youssef Adel", email: "youssef.adel@example.com", phone: "01055555555", address: { city: "Mansoura", street: "17 El Gomhoreya St" }, createdAt: new Date("2026-03-01") },
  { _id: "C006", name: "Hana Samir", email: "hana.samir@example.com", phone: "01066666666", address: { city: "Giza", street: "21 Dokki St" }, createdAt: new Date("2026-03-18") },
  { _id: "C007", name: "Karim Nabil", email: "karim.nabil@example.com", phone: "01077777777", address: { city: "Tanta", street: "9 El Bahr St" }, createdAt: new Date("2026-04-05") },
  { _id: "C008", name: "Laila Fathy", email: "laila.fathy@example.com", phone: "01088888888", address: { city: "Cairo", street: "44 Nasr City" }, createdAt: new Date("2026-04-20") }
]);

dbStore.products.insertMany([
  { _id: "P001", name: "OnePlus 9rt", categoryId: "CAT01", price: 12000, stock: 30 },
  { _id: "P002", name: "HP Victus 16", categoryId: "CAT01", price: 28000, stock: 12 },
  { _id: "P003", name: "Wireless Earbuds", categoryId: "CAT01", price: 1500, stock: 80 },
  { _id: "P004", name: "Principles of Economics", categoryId: "CAT02", price: 450, stock: 50 },
  { _id: "P005", name: "Dune", categoryId: "CAT02", price: 600, stock: 40 },
  { _id: "P006", name: "Basic Top", categoryId: "CAT03", price: 250, stock: 120 },
  { _id: "P007", name: "Denim Jacket", categoryId: "CAT03", price: 1100, stock: 35 },
  { _id: "P008", name: "Air Fryer", categoryId: "CAT04", price: 3200, stock: 25 },
  { _id: "P009", name: "Blender", categoryId: "CAT04", price: 1800, stock: 20 },
  { _id: "P010", name: "Non-stick Pan Set", categoryId: "CAT04", price: 950, stock: 45 }
]);

// check: every product must point to an existing category
const catIds = dbStore.categories.distinct("_id");
const badProducts = dbStore.products.find({ categoryId: { $nin: catIds } }).toArray();
print("Products with invalid category: " + badProducts.length);

print("Part 1 done: " + dbStore.customers.countDocuments() + " customers, "
  + dbStore.categories.countDocuments() + " categories, "
  + dbStore.products.countDocuments() + " products");


// ===== Part 2: Orders  =====

// Clear previous orders to allow re-running
dbStore.orders.deleteMany({});

// Insert 15 orders with embedded items
dbStore.orders.insertMany([

  {
    _id: "O001",
    customerId: "C001",
    orderDate: new Date("2026-05-01"),
    status: "Delivered",
    items: [
      { productId: "P001", unitPrice: 12000, quantity: 1 },
      { productId: "P003", unitPrice: 1500, quantity: 2 }
    ]
  },

  {
    _id: "O002",
    customerId: "C002",
    orderDate: new Date("2026-05-03"),
    status: "Delivered",
    items: [
      { productId: "P004", unitPrice: 450, quantity: 2 },
      { productId: "P005", unitPrice: 600, quantity: 1 }
    ]
  },

  {
    _id: "O003",
    customerId: "C003",
    orderDate: new Date("2026-05-05"),
    status: "Shipped",
    items: [
      { productId: "P002", unitPrice: 28000, quantity: 1 }
    ]
  },

  {
    _id: "O004",
    customerId: "C004",
    orderDate: new Date("2026-05-07"),
    status: "Delivered",
    items: [
      { productId: "P006", unitPrice: 250, quantity: 3 },
      { productId: "P007", unitPrice: 1100, quantity: 1 }
    ]
  },

  {
    _id: "O005",
    customerId: "C005",
    orderDate: new Date("2026-05-10"),
    status: "Pending",
    items: [
      { productId: "P008", unitPrice: 3200, quantity: 1 }
    ]
  },

  {
    _id: "O006",
    customerId: "C006",
    orderDate: new Date("2026-05-12"),
    status: "Delivered",
    items: [
      { productId: "P009", unitPrice: 1800, quantity: 2 }
    ]
  },

  {
    _id: "O007",
    customerId: "C007",
    orderDate: new Date("2026-05-15"),
    status: "Cancelled",
    items: [
      { productId: "P010", unitPrice: 950, quantity: 1 }
    ]
  },

  {
    _id: "O008",
    customerId: "C008",
    orderDate: new Date("2026-05-18"),
    status: "Shipped",
    items: [
      { productId: "P001", unitPrice: 12000, quantity: 1 },
      { productId: "P004", unitPrice: 450, quantity: 1 }
    ]
  },

  {
    _id: "O009",
    customerId: "C001",
    orderDate: new Date("2026-06-01"),
    status: "Delivered",
    items: [
      { productId: "P002", unitPrice: 28000, quantity: 1 },
      { productId: "P003", unitPrice: 1500, quantity: 1 }
    ]
  },

  {
    _id: "O010",
    customerId: "C002",
    orderDate: new Date("2026-06-05"),
    status: "Pending",
    items: [
      { productId: "P006", unitPrice: 250, quantity: 2 }
    ]
  },

  {
    _id: "O011",
    customerId: "C003",
    orderDate: new Date("2026-06-10"),
    status: "Delivered",
    items: [
      { productId: "P008", unitPrice: 3200, quantity: 1 },
      { productId: "P009", unitPrice: 1800, quantity: 1 }
    ]
  },

  {
    _id: "O012",
    customerId: "C004",
    orderDate: new Date("2026-06-15"),
    status: "Shipped",
    items: [
      { productId: "P005", unitPrice: 600, quantity: 2 }
    ]
  },

  {
    _id: "O013",
    customerId: "C005",
    orderDate: new Date("2026-06-20"),
    status: "Delivered",
    items: [
      { productId: "P007", unitPrice: 1100, quantity: 1 },
      { productId: "P010", unitPrice: 950, quantity: 2 }
    ]
  },

  {
    _id: "O014",
    customerId: "C006",
    orderDate: new Date("2026-07-01"),
    status: "Pending",
    items: [
      { productId: "P001", unitPrice: 12000, quantity: 1 }
    ]
  },

  {
    _id: "O015",
    customerId: "C007",
    orderDate: new Date("2026-07-05"),
    status: "Delivered",
    items: [
      { productId: "P002", unitPrice: 28000, quantity: 1 },
      { productId: "P005", unitPrice: 600, quantity: 2 }
    ]
  },

  {
    _id: "O016",
    customerId: "C008",
    orderDate: new Date("2026-07-10"),
    status: "Delivered",
    items: [
      { productId: "P003", unitPrice: 1500, quantity: 2 },
      { productId: "P006", unitPrice: 250, quantity: 3 },
      { productId: "P009", unitPrice: 1800, quantity: 1 }
    ]
  },

  {
    _id: "O017",
    customerId: "C001",
    orderDate: new Date("2026-07-15"),
    status: "Shipped",
    items: [
      { productId: "P008", unitPrice: 3200, quantity: 1 },
      { productId: "P010", unitPrice: 950, quantity: 2 },
      { productId: "P001", unitPrice: 12000, quantity: 1 },
      { productId: "P004", unitPrice: 450, quantity: 2 }
    ]
  },

  {
    _id: "O018",
    customerId: "C004",
    orderDate: new Date("2026-07-20"),
    status: "Pending",
    items: [
      { productId: "P004", unitPrice: 450, quantity: 2 },
      { productId: "P009", unitPrice: 1800, quantity: 1 },
      { productId: "P005", unitPrice: 600, quantity: 2 }
    ]
  },

  {
    _id: "O019",
    customerId: "C006",
    orderDate: new Date("2026-07-25"),
    status: "Cancelled",
    items: [
      { productId: "P002", unitPrice: 28000, quantity: 1 },
      { productId: "P003", unitPrice: 1500, quantity: 2 },
      { productId: "P006", unitPrice: 250, quantity: 1 },
      { productId: "P010", unitPrice: 950, quantity: 1 }
    ]
  },

  {
    _id: "O020",
    customerId: "C002",
    orderDate: new Date("2026-07-30"),
    status: "Delivered",
    items: [
      { productId: "P005", unitPrice: 600, quantity: 2 },
      { productId: "P007", unitPrice: 1100, quantity: 1 },
      { productId: "P008", unitPrice: 3200, quantity: 1 }
    ]
  }

]);

// Check orders
print("Part 2 done: " + dbStore.orders.countDocuments() + " orders");

print("Orders with missing customer references: " +
  dbStore.orders.countDocuments({
    customerId: { $nin: dbStore.customers.distinct("_id") }
  }));

print("Total orders: " + dbStore.orders.countDocuments());
