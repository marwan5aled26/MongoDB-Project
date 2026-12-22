const dbStore = db.getSiblingDB("onlineStoreDB");

// ===== Member 4: Aggregations =====


//pipeline 1: Order Summary:
print("--- Order Summary ---");

printjson(
  dbStore.orders.aggregate([
    {
      $match: { status: { $ne: "Cancelled" } }
    },
    {
      $lookup: {
        from: "customers",
        localField: "customerId",
        foreignField: "_id",
        as: "customer"
      }
    },
    {
      $unwind: "$customer"
    },
    {
      $project: {
        _id: 0,
        orderId: "$_id",
        customerName: "$customer.name",
        orderDate: 1,
        items: 1,
        orderTotal: {
          $sum: {
            $map: {
              input: "$items",
              as: "item",
              in: {
                $multiply: [
                  "$$item.unitPrice",
                  "$$item.quantity"
                ]
              }
            }
          }
        }
      }
    }
  ]).toArray()
);


//pipelin 2: Sales per Category
print("--- Sales per Category ---");
printjson(
  dbStore.orders.aggregate([
    {
      $match: { status: { $ne: "Cancelled" } }
    },
    {
      $unwind: "$items"
    },
    {
      $lookup: {
        from: "products",
        localField: "items.productId",
        foreignField: "_id",
        as: "product"
      }
    },
    {
      $unwind: "$product"
    },
    {
      $lookup: {
        from: "categories",
        localField: "product.categoryId",
        foreignField: "_id",
        as: "category"
      }
    },
    {
      $unwind: "$category"
    },
    {
      $group: {
        _id: "$category.name",
        numberOfItems: { $sum: "$items.quantity" },
        totalSales: { $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] } },
        category: { $first: "$category.name" }
      }
    },
    {
      $sort: { totalSales: -1 }
    },
    {
      $project: {
        _id: 0,
        numberOfItems: 1,
        totalSales: 1,
        category: 1
      }
    }
  ]).toArray()
);


// ===== Member 5: Aggregations =====

// Pipeline 3: Top-Selling Products
print("--- Top-Selling Products ---");

printjson(
  dbStore.orders.aggregate([
    {
      $match: { status: { $ne: "Cancelled" } }
    },
    {
      $unwind: "$items"
    },
    {
      $group: {
        _id: "$items.productId",
        totalQuantitySold: { $sum: "$items.quantity" }
      }
    },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product"
      }
    },
    {
      $unwind: "$product"
    },
    {
      $sort: { totalQuantitySold: -1, _id: 1 }
    },
    {
      $project: {
        _id: 0,
        productId: "$_id",
        productName: "$product.name",
        totalQuantitySold: 1
      }
    }
  ]).toArray()
);


// Pipeline 4: Customer Spending
print("--- Customer Spending ---");

printjson(
  dbStore.orders.aggregate([
    {
      $match: { status: { $ne: "Cancelled" } }
    },
    {
      $project: {
        customerId: 1,
        orderTotal: {
          $sum: {
            $map: {
              input: "$items",
              as: "item",
              in: {
                $multiply: [
                  "$$item.unitPrice",
                  "$$item.quantity"
                ]
              }
            }
          }
        }
      }
    },
    {
      $group: {
        _id: "$customerId",
        totalSpent: { $sum: "$orderTotal" },
        numberOfOrders: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: "customers",
        localField: "_id",
        foreignField: "_id",
        as: "customer"
      }
    },
    {
      $unwind: "$customer"
    },
    {
      $sort: { totalSpent: -1, _id: 1 }
    },
    {
      $project: {
        _id: 0,
        customerId: "$_id",
        customerName: "$customer.name",
        totalSpent: 1,
        numberOfOrders: 1
      }
    }
  ]).toArray()
);

