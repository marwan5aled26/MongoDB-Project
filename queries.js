const dbStore = db.getSiblingDB("onlineStoreDB");

// Query 1: Find all products in a selected category
const selectedCategory = "CAT01";
print("--- Products in category " + selectedCategory + " ---");
printjson(dbStore.products.find({ categoryId: selectedCategory }).toArray());

// Query 4: Update the stock quantity of a product
const productId = "P001";
const newStock = 45;
print("--- Update stock for " + productId + " ---");
printjson(dbStore.products.updateOne({ _id: productId }, { $set: { stock: newStock } }));
printjson(dbStore.products.findOne({ _id: productId }));

// Query 6: Find products whose price is within a given range
const minPrice = 500;
const maxPrice = 2000;
print("--- Products priced between " + minPrice + " and " + maxPrice + " ---");
printjson(dbStore.products.find({ price: { $gte: minPrice, $lte: maxPrice } }).sort({ price: 1 }).toArray());