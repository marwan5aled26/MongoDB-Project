// command run first:  mongosh --file create_indexes.js
db = db.getSiblingDB("onlineStoreDB");

// drop collections if exist
["customers", "categories", "products", "orders"].forEach(function (name) {
  db.getCollection(name).drop();
});

// customers
db.createCollection("customers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "createdAt"],
      properties: {
        name: { bsonType: "string" },
        email: { bsonType: "string" },
        phone: { bsonType: "string" },
        address: {
          bsonType: "object",
          properties: {
            city: { bsonType: "string" },
            street: { bsonType: "string" }
          }
        },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

// categories
db.createCollection("categories", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name"],
      properties: {
        name: { bsonType: "string" },
        description: { bsonType: "string" }
      }
    }
  }
});

// products
db.createCollection("products", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "categoryId", "price", "stock"],
      properties: {
        name: { bsonType: "string" },
        categoryId: { bsonType: "string" },
        price: { bsonType: "number", minimum: 0 },
        stock: { bsonType: "number", minimum: 0 }
      }
    }
  }
});

// orders
db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["customerId", "orderDate", "status", "items"],
      properties: {
        customerId: { bsonType: "string" },
        orderDate: { bsonType: "date" },
        status: { enum: ["Pending", "Shipped", "Delivered", "Cancelled"] },
        cancelledAt: { bsonType: "date" },
        items: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["productId", "unitPrice", "quantity"],
            properties: {
              productId: { bsonType: "string" },
              unitPrice: { bsonType: "number", minimum: 0 },
              quantity: { bsonType: "number", minimum: 1 }
            }
          }
        }
      }
    }
  }
});

// indexes
db.customers.createIndex({ email: 1 }, { unique: true });
db.products.createIndex({ categoryId: 1, price: 1 });
db.orders.createIndex({ customerId: 1, orderDate: 1 });

// check
print("Collections: " + db.getCollectionNames().join(", "));
print("customers indexes: " + db.customers.getIndexes().map(function (i) { return i.name; }).join(", "));
print("products indexes:  " + db.products.getIndexes().map(function (i) { return i.name; }).join(", "));
print("orders indexes:    " + db.orders.getIndexes().map(function (i) { return i.name; }).join(", "));