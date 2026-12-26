// command:  mongosh --file queries.js

const dbStore = db.getSiblingDB("onlineStoreDB");

// Query 1: Find all products in a selected category
const selectedCategory = "CAT01";
print("--- Products in category " + selectedCategory + " ---");
printjson(dbStore.products.find({ categoryId: selectedCategory }).toArray());

// Query 2: Find orders placed by a specific customer
const selectedCustomer = "C001";
print("--- Orders for customer " + selectedCustomer + " ---");
printjson(
  dbStore.orders.find({
    customerId: selectedCustomer
  }).toArray()
);

// Query 3: Find orders within a specified date range
const startDate = new Date("2026-05-01");
const endDate = new Date("2026-06-02");
print("--- Orders between " + startDate.toDateString()
  + " and " + endDate.toDateString() + " ---");
printjson(
  dbStore.orders.find({
    orderDate: {
      $gte: startDate,
      $lt: endDate
    }
  }).sort({ orderDate: 1 }).toArray()
);

// Query 4: Update the stock quantity of a product
const productId = "P001";
const newStock = 45;
print("--- Update stock for " + productId + " ---");
printjson(dbStore.products.updateOne({ _id: productId }, { $set: { stock: newStock } }));
printjson(dbStore.products.findOne({ _id: productId }));

// Query 5: Cancel an order (only if it is still Pending or Shipped)
const cancelOrderId = "O005";
print("--- Cancel order " + cancelOrderId + " ---");
printjson(dbStore.orders.updateOne(
  { _id: cancelOrderId, status: { $in: ["Pending", "Shipped"] } },
  { $set: { status: "Cancelled", cancelledAt: new Date() } }
));
printjson(dbStore.orders.findOne({ _id: cancelOrderId }));

// Query 6: Find products whose price is within a given range
const minPrice = 500;
const maxPrice = 2000;
print("--- Products priced between " + minPrice + " and " + maxPrice + " ---");
printjson(dbStore.products.find({ price: { $gte: minPrice, $lte: maxPrice } }).sort({ price: 1 }).toArray());
