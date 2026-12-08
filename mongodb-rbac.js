/*
MongoDB RBAC Assignment | MongoDB 8.0.38 | mongosh 2.14.3
Local standalone: 127.0.0.1:27017

STAGED SCRIPT: set PHASE to ONE phase, then run with mongosh --file.
Run bootstrap before enabling authorization. Enable authorization in mongod.conf
and restart MongoDB before all remaining phases. Never store passwords here.
*/
const PHASE = "verify";
const adminDB = db.getSiblingDB("admin");
const shopDB = db.getSiblingDB("shopdb");

if (PHASE === "bootstrap") {
  // Run once from localhost while authorization is disabled.
  if (shopDB.products.countDocuments() === 0) shopDB.products.insertMany([
    { productId: 101, name: "Laptop", price: 65000, stock: 10 },
    { productId: 102, name: "Mouse", price: 800, stock: 50 },
    { productId: 103, name: "Keyboard", price: 1500, stock: 25 }
  ]);
  if (shopDB.orders.countDocuments() === 0) shopDB.orders.insertMany([
    { orderId: 1001, customer: "Rahul", productId: 101, quantity: 1, status: "placed" },
    { orderId: 1002, customer: "Amit", productId: 102, quantity: 2, status: "shipped" },
    { orderId: 1003, customer: "Priya", productId: 103, quantity: 1, status: "delivered" }
  ]);
  adminDB.createUser({
    user: "superAdmin", pwd: passwordPrompt(),
    roles: [
      { role: "userAdminAnyDatabase", db: "admin" },
      { role: "readWriteAnyDatabase", db: "admin" }
    ]
  });
  print("Bootstrap complete. Enable authorization in mongod.conf and restart MongoDB.");
}
else if (PHASE === "setupUsersAndRole") {
  // Run as superAdmin after authorization is enabled.
  shopDB.createUser({ user: "shopApp", pwd: passwordPrompt(), roles: [{ role: "readWrite", db: "shopdb" }] });
  shopDB.createUser({ user: "analyst", pwd: passwordPrompt(), roles: [{ role: "read", db: "shopdb" }] });
  shopDB.createUser({ user: "shopOwner", pwd: passwordPrompt(), roles: [{ role: "dbOwner", db: "shopdb" }] });
  shopDB.createRole({
    role: "orderSupport",
    privileges: [{ resource: { db: "shopdb", collection: "orders" }, actions: ["find", "update"] }],
    roles: []
  });
  shopDB.createUser({ user: "support1", pwd: passwordPrompt(), roles: [{ role: "orderSupport", db: "shopdb" }] });
  print("Application users and custom role created.");
}
else if (PHASE === "testShopApp") {
  // Connect as shopApp: mongosh --username shopApp --authenticationDatabase shopdb shopdb
  printjson(db.runCommand({ connectionStatus: 1 }));
  printjson(shopDB.products.find().toArray());
  printjson(shopDB.products.insertOne({ productId: 104, name: "Monitor", price: 12000, stock: 8 }));
  print(shopDB.products.createIndex({ productId: 1 }));
  // Expected Unauthorized as shopApp:
  // shopDB.createUser({ user: "unauthorizedUser", pwd: passwordPrompt(), roles: [{ role: "read", db: "shopdb" }] });
  // shopDB.getSiblingDB("reportsdb").getCollection("reports").find().toArray();
}
else if (PHASE === "testAnalyst") {
  // Connect as analyst: mongosh --username analyst --authenticationDatabase shopdb shopdb
  printjson(db.runCommand({ connectionStatus: 1 }));
  printjson(shopDB.products.find().toArray());
  // Expected Unauthorized:
  // shopDB.products.insertOne({ productId: 105, name: "Headphones", price: 2500, stock: 15 });
}
else if (PHASE === "testShopOwner") {
  // Connect as shopOwner: mongosh --username shopOwner --authenticationDatabase shopdb shopdb
  printjson(db.runCommand({ connectionStatus: 1 }));
  printjson(shopDB.products.find().toArray());
  printjson(shopDB.products.updateOne({ productId: 101 }, { $set: { stock: 20 } }));
  // User-management test performed successfully:
  // shopDB.createUser({ user: "ownerTestUser", pwd: passwordPrompt(), roles: [{ role: "read", db: "shopdb" }] });
  // Expected Unauthorized:
  // shopDB.getSiblingDB("reportsdb").getCollection("reports").find().toArray();
}
else if (PHASE === "testSupport") {
  // Connect as support1: mongosh --username support1 --authenticationDatabase shopdb shopdb
  printjson(db.runCommand({ connectionStatus: 1 }));
  printjson(shopDB.orders.find().toArray());
  printjson(shopDB.orders.updateOne({ orderId: 1001 }, { $set: { status: "processing" } }));
  // Expected Unauthorized:
  // shopDB.products.find().toArray();
  // shopDB.orders.insertOne({ orderId: 1004, customer: "Neha", productId: 102, quantity: 1, status: "placed" });
}
else if (PHASE === "grantAnalystReportsRead") {
  // Run as superAdmin. analyst continues authenticating against shopdb.
  shopDB.grantRolesToUser("analyst", [{ role: "read", db: "reportsdb" }]);
  printjson(shopDB.getUser("analyst", { showPrivileges: true }));
}
else if (PHASE === "rotateShopAppPassword") {
  // Run as superAdmin. Only the password is changed; roles remain unchanged.
  shopDB.updateUser("shopApp", { pwd: passwordPrompt() });
  print("shopApp password updated.");
}
else if (PHASE === "cleanup") {
  // Run as superAdmin after testing.
  shopDB.dropUser("support1");
  shopDB.dropRole("orderSupport");
  if (shopDB.getUser("ownerTestUser") !== null) shopDB.dropUser("ownerTestUser");
  printjson(shopDB.getUsers());
  printjson(shopDB.getRole("orderSupport")); // Expected null
}
else if (PHASE === "verify") {
  // Run as superAdmin.
  print("Users in shopdb:"); printjson(shopDB.getUsers());
  print("superAdmin in admin:"); printjson(adminDB.getUser("superAdmin"));
  print("orderSupport after cleanup (expected null):"); printjson(shopDB.getRole("orderSupport"));
}
else throw new Error("Unknown PHASE. Check the PHASE value at the top of this file.");
