# MongoDB Project: Online Store & Order Analytics System

## 1. Database Schema and Design Decisions

The database has four collections: **customers**, **categories**, **products**, and **orders**.

**customers**

| Field | Type | Notes |
|---|---|---|
| **_id** | String | e.g. **"C001"** |
| **name** | String | required |
| **email** | String | required, unique index |
| **phone** | String | optional |
| **address** | Object **{ city, street }** | embedded, optional |
| **createdAt** | Date | required |

**categories**

| Field | Type | Notes |
|---|---|---|
| **_id** | String | e.g. **"CAT01"** |
| **name** | String | required |
| **description** | String | optional |

**products**

| Field | Type | Notes |
|---|---|---|
| **_id** | String | e.g. **"P001"** |
| **name** | String | required |
| **categoryId** | String | required, references **categories._id** |
| **price** | Number | current price, >= 0 |
| **stock** | Number | >= 0 |

**orders**

| Field | Type | Notes |
|---|---|---|
| **_id** | String | e.g. **"O1001"** |
| **customerId** | String | required, references **customers._id** |
| **orderDate** | Date | required |
| **status** | String | **Pending**, **Shipped**, **Delivered**, or **Cancelled** |
| **items** | Array of Objects | embedded, at least one item |
| **items[].productId** | String | references **products._id** |
| **items[].unitPrice** | Number | price at the time of purchase |
| **items[].quantity** | Number | >= 1 |
| **cancelledAt** | Date | optional, set when the order is cancelled |

**Design decisions and how each requirement is met**

| # | Requirement | Implementation |
|---|---|---|
| 1 | Customer email is unique | Unique index on **customers.email** |
| 2 | Each order has at least one item | **$jsonSchema** validator on **orders** with **items.minItems: 1** |
| 3 | Order items are embedded in the order | **items** is an array inside the order document |
| 4 | Each order references its customer | **customerId** is required by the validator |
| 5 | Unit price is the price at purchase time | **items[].unitPrice** is stored per item and required |
| 6 | A product cannot belong to a non-existent category | See Assumptions (section 5) |

## 2. Where Embedding Was Used and Why

- **orders.items** (order items inside the order).** Each item belongs to exactly one order, and it is always read and written together with that order. Embedding gives a single read for the whole order and a single atomic write. This is the one-to-many case where children have one parent.
- **customers.address**.** A one-to-one relationship; the address is only used together with the customer.

## 3. Where Referencing Was Used and Why

- **orders.customerId** → **customers**. One customer places many orders. Embedding the customer in each order would duplicate customer data.
- **products.categoryId** → **categories**. One category has many products. Embedding would duplicate category data in every product.
- **orders.items[].productId** → **products**. Many orders contain the same product. The product keeps its own stock and current price, while the item keeps only the reference, quantity, and purchase-time price.

## 4. Purpose and Stages of Each Aggregation Pipeline

### 4.1 Order Summary
- **Purpose:** Show a summary of each non-cancelled order, including the customer name and order total.
- **Stages:**
  - `$match`: Excludes cancelled orders.
  - `$lookup`: Retrieves the customer document using `customerId`.
  - `$unwind`: Extracts the matched customer document.
  - `$project`: Displays the order ID, customer name, order date, items, and calculates `orderTotal` from item quantity and unit price.

### 4.2 Sales per Category
- **Purpose:** Calculate the number of items sold and total sales for each category, excluding cancelled orders.
- **Stages:**
  - `$match`: Excludes cancelled orders.
  - `$unwind`: Separates embedded order items.
  - `$lookup`: Retrieves product information using `items.productId`.
  - `$unwind`: Extracts the matched product document.
  - `$lookup`: Retrieves category information using `product.categoryId`.
  - `$unwind`: Extracts the matched category document.
  - `$group`: Groups items by category and calculates `numberOfItems` and `totalSales`.
  - `$sort`: Sorts categories by total sales in descending order.
  - `$project`: Displays the category name, number of items sold, and total sales.

### 4.3 Top-Selling Products

- **Purpose:** Rank products by the total quantity sold, excluding cancelled orders.
- **Stages:**
  - `$match`: Excludes cancelled orders.
  - `$unwind`: Separates embedded order items.
  - `$group`: Groups items by product ID and calculates the total quantity sold.
  - `$lookup`: Retrieves product information from the products collection.
  - `$unwind`: Extracts the matched product document.
  - `$sort`: Sorts products by total quantity sold in descending order.
  - `$project`: Displays the product ID, product name, and total quantity sold.

### 4.4 Customer Spending

- **Purpose:** Calculate the total amount spent and number of non-cancelled orders per customer.
- **Stages:**
  - `$match`: Excludes cancelled orders.
  - `$project`: Calculates each order's total using `$map`, `$multiply`, and `$sum`.
  - `$group`: Groups orders by customer ID, calculates total spending, and counts orders.
  - `$lookup`: Retrieves customer information from the customers collection.
  - `$unwind`: Extracts the matched customer document.
  - `$sort`: Sorts customers by total spending in descending order.
  - `$project`: Displays the customer ID, customer name, total spending, and number of orders.

## 5. Additional Collections and Assumptions

**Additional collections:** none until now.

**Assumptions:**

- MongoDB has no foreign keys. A product cannot belong to a non-existent category because **insert_data.js** inserts **categories** before **products**, and **categoryId** is required by the **products** validator. The same applies to **customerId** and **productId** in orders.
- Cancelling an order sets **status** to **Cancelled** and stores **cancelledAt**; the order is not deleted.
- **totalAmount** is not stored. It is derived in the aggregations.
