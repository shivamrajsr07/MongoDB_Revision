# 🍃 MongoDB RBAC | Role-Based Access Control

\<p align="center">
&#x20; \<img src="[https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=25&pause=1000&color=47A248&center=true&vCenter=true&width=750&lines=MongoDB+Role-Based+Access+Control;Authentication+%7C+Authorization+%7C+Security;Least+Privilege+in+Practice](https://readme-typing-svg.demolab.com?font=Fira+Code\&weight=600\&size=25\&pause=1000\&color=47A248\&center=true\&vCenter=true\&width=750\&lines=MongoDB+Role-Based+Access+Control;Authentication+%7C+Authorization+%7C+Security;Least+Privilege+in+Practice)" alt="Animated MongoDB RBAC heading" />
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/MongoDB-8.0.38-47A248?style=for-the-badge&logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-8.0.38-47A248?style=for-the-badge\&logo=mongodb\&logoColor=white)" />
&#x20; \<img src="[https://img.shields.io/badge/macOS-Local%20Deployment-000000?style=for-the-badge&logo=apple&logoColor=white](https://img.shields.io/badge/macOS-Local%20Deployment-000000?style=for-the-badge\&logo=apple\&logoColor=white)" />
&#x20; \<img src="[https://img.shields.io/badge/mongosh-2.14.3-4B9E4B?style=for-the-badge](https://img.shields.io/badge/mongosh-2.14.3-4B9E4B?style=for-the-badge)" />
&#x20; \<img src="[https://img.shields.io/badge/Status-Completed-success?style=for-the-badge](https://img.shields.io/badge/Status-Completed-success?style=for-the-badge)" />
\</p>

\<p align="center">
&#x20; \<b>A hands-on MongoDB security implementation covering authentication, authorization, built-in roles, custom roles, privilege testing, and user lifecycle management.\</b>
\</p>

---

## 📌 Project Overview

This project demonstrates how to secure a MongoDB standalone deployment using **Role-Based Access Control (RBAC)**.

The implementation uses a local MongoDB Community Server on macOS and a sample e-commerce database named `shopdb`.

The objective is to ensure that each user can perform only the operations permitted by their assigned roles.

### 🎯 Key Objectives

- Configure MongoDB authentication and authorization.
- Create administrative and database-specific users.
- Implement built-in MongoDB roles.
- Create a custom collection-level role.
- Test permitted and restricted operations.
- Grant additional database access.
- Rotate user credentials securely.
- Remove temporary users and custom roles after testing.

## 🛠️ Technology Stack

| Technology               | Version / Configuration            |
| ------------------------ | ---------------------------------- |
| MongoDB Community Server | 8.0.38                             |
| MongoDB Shell            | mongosh 2.14.3                     |
| Operating System         | macOS                              |
| Deployment               | Local standalone                   |
| Database                 | `shopdb`                           |
| Configuration            | `mongod.conf`                      |
| Authentication           | SCRAM-based MongoDB authentication |
| Authorization            | MongoDB RBAC                       |

---

## 🏗️ Architecture

```mermaid
flowchart TD
    A["MongoDB Client / mongosh"] --> B["MongoDB Server"]
    B --> C{"Authentication Enabled?"}
    C -->|No valid credentials| D["Access Denied"]
    C -->|Valid credentials| E["User Authentication"]
    E --> F["Role and Privilege Evaluation"]
    F --> G{"Operation Authorized?"}
    G -->|Yes| H["Allow Database Operation"]
    G -->|No| I["Unauthorized Error"]
    H --> J["shopdb"]
    J --> K["products Collection"]
    J --> L["orders Collection"]
```

### 🔄 Implementation Workflow

```mermaid
flowchart TD
    A["Install MongoDB"] --> B["Start Local Service"]
    B --> C["Create Sample Databases"]
    C --> D["Create superAdmin"]
    D --> E["Enable Authorization"]
    E --> F["Restart MongoDB"]
    F --> G["Create Database Users"]
    G --> H["Create Custom Role"]
    H --> I["Test Permissions"]
    I --> J["Grant Additional Access"]
    J --> K["Rotate Password"]
    K --> L["Cleanup and Verification"]
```

---

## 📂 Database Structure

The assignment uses the following database and collections:

```text
MongoDB Server
│
├── admin
│   └── superAdmin
│
├── shopdb
│   ├── products
│   ├── orders
│   │
│   ├── Users
│   │   ├── shopApp
│   │   ├── analyst
│   │   └── shopOwner
│   │
│   └── Custom Role
│       └── orderSupport
│
└── reportsdb
    └── Read access granted to analyst
```

### 📦 Sample Data

**`shopdb.products`**

| Product  | Product ID |  Price | Stock |
| -------- | ---------: | -----: | ----: |
| Laptop   |        101 | 65,000 |    20 |
| Mouse    |        102 |    800 |    50 |
| Keyboard |        103 |  1,500 |    25 |
| Monitor  |        104 | 12,000 |     8 |

**`shopdb.orders`**

| Order ID | Customer | Product ID | Quantity | Status     |
| -------- | -------- | ---------: | -------: | ---------- |
| 1001     | Rahul    |        101 |        1 | processing |
| 1002     | Amit     |        102 |        2 | shipped    |
| 1003     | Priya    |        103 |        1 | delivered  |

---

## 🔐 User and Role Configuration

MongoDB users are created in an authentication database. Their assigned roles determine what they can access.

| User         | Authentication DB | Assigned Role                                  | Purpose                           |
| ------------ | ----------------- | ---------------------------------------------- | --------------------------------- |
| `superAdmin` | `admin`           | `userAdminAnyDatabase`, `readWriteAnyDatabase` | Administration                    |
| `shopApp`    | `shopdb`          | `readWrite`                                    | Application operations            |
| `analyst`    | `shopdb`          | `read` on `shopdb` and `reportsdb`             | Read-only analysis                |
| `shopOwner`  | `shopdb`          | `dbOwner`                                      | Database ownership and management |
| `support1`   | `shopdb`          | `orderSupport`                                 | Temporary order support access    |

> **Cleanup:** `support1` and the custom role `orderSupport` were removed after testing. The temporary `ownerTestUser` was also removed.

### 🧩 Custom Role: `orderSupport`

A custom role was created with narrowly scoped privileges:

| Resource             | Allowed Actions      |
| -------------------- | -------------------- |
| Database: `shopdb`   | Collection: `orders` |
| Collection: `orders` | `find`, `update`     |

This allowed `support1` to read and update orders without granting access to products or permission to insert new orders.

---

## 📊 Permissions Matrix

**Legend:**
✅ Allowed by role
❌ Denied by role
🧪 Directly tested
⚪ Not directly tested

| Operation             | superAdmin | shopApp   | analyst   | shopOwner | support1\* |
| --------------------- | ---------- | --------- | --------- | --------- | ---------- |
| Read products         | ✅          | 🧪        | 🧪        | 🧪        | 🧪 Denied  |
| Insert products       | ✅          | 🧪        | 🧪 Denied | ✅         | ❌          |
| Update products       | ✅          | ✅         | ❌         | 🧪        | ❌          |
| Create product index  | ✅          | 🧪        | ❌         | ✅         | ❌          |
| Create database users | ✅          | 🧪 Denied | ❌         | 🧪        | ❌          |
| Read reportsdb        | ✅          | 🧪 Denied | ⚪ Granted | 🧪 Denied | ❌          |
| Insert into reportsdb | ✅          | ❌         | 🧪 Denied | ❌         | ❌          |
| Read orders           | ✅          | ✅         | ✅         | ✅         | 🧪         |
| Update orders         | ✅          | ✅         | ❌         | ✅         | 🧪         |
| Insert orders         | ✅          | ✅         | ❌         | ✅         | 🧪 Denied  |

\<sub>\*support1 represents its temporary permissions before cleanup. Some entries describe role-derived expectations rather than directly captured test results. The successful read test against reportsdb was not captured.\</sub>

---

## 🧪 Security Testing and Results

### 1. Authentication and Authorization

After enabling authorization in `mongod.conf`, an unauthenticated query was rejected:

```javascript
db.products.find()
```

Expected observed result:

```text
MongoServerError[Unauthorized]
Command find requires authentication
```

### 2. Application User: `shopApp`

- Successfully read product documents.
- Inserted a new product named `Monitor`.
- Created an ascending index on `productId`.
- Could not create database users.
- Could not access `reportsdb`.
- Successfully logged in after password rotation.

### 3. Analyst User: `analyst`

- Successfully read products.
- Could not insert documents.
- Received the additional `read` role on `reportsdb`.
- Could not insert into `reportsdb`.
- A successful read query against `reportsdb` was not captured.

### 4. Database Owner: `shopOwner`

- Successfully read products.
- Updated Laptop stock from 10 to 20.
- Successfully created a temporary database user.
- Could not read from `reportsdb`.

### 5. Custom Role: `orderSupport`

- Successfully read orders.
- Updated order `1001` to `processing`.
- Could not read products.
- Could not insert into orders.

\<details> \<summary>\<b>🔍 View important MongoDB commands\</b>\</summary>

**Check server connection**

```javascript
db.runCommand({ ping: 1 })
```

**Check authenticated user**

```javascript
db.runCommand({ connectionStatus: 1 })
```

**List users**

```javascript
db.getUsers()
```

**Inspect role privileges**

```javascript
db.getRole("orderSupport", { showPrivileges: true })
```

**Grant a role**

```javascript
db.getSiblingDB("shopdb").grantRolesToUser(
  "analyst",
  [{ role: "read", db: "reportsdb" }]
)
```

**Rotate a password**

```javascript
db.getSiblingDB("shopdb").updateUser(
  "shopApp",
  { pwd: passwordPrompt() }
)
```

**Remove a user and custom role**

```javascript
db.dropUser("support1")
db.dropRole("orderSupport")
```

\</details>

---

## 🛡️ Important Security Concepts

### 1. What is `authSource`?

`authSource` identifies the database where MongoDB should authenticate a user.

For example:

```bash
mongosh --username superAdmin --authenticationDatabase admin admin
```

The administrative user is stored in `admin`, whereas application users are stored in `shopdb`.

A user's authentication database does not have to be the same database on which that user has permissions.

### 2. Why should applications not use `root`?

An application should not use an all-powerful administrative account. If its credentials are exposed, an attacker could gain broad access to the MongoDB deployment.

Instead, use a dedicated account with only the privileges needed by the application.

### 3. Field-Level Access Limitations

MongoDB RBAC primarily controls access to resources and operations. Standard roles do not provide general field-level authorization within a document.

For example, ordinary roles cannot generally allow a user to read `name` while hiding `salary` in the same document.

Field-level visibility should be handled through application logic, data modelling, or carefully designed views.

---

## ⚙️ MongoDB Configuration

**Configuration file:**

```text
/opt/homebrew/etc/mongod.conf
```

Authorization was enabled with:

```yaml
security:
  authorization: enabled
```

The local server was bound to:

```yaml
net:
  bindIp: 127.0.0.1,::1
```

MongoDB was restarted using:

```bash
brew services restart mongodb-community@8.0
```

---

## ▶️ Running the JavaScript Submission

The companion file `mongodb-rbac.js` contains the MongoDB commands organized into phases.

### Available phases

| Phase                     | Purpose                                  |
| ------------------------- | ---------------------------------------- |
| `bootstrap`               | Create the initial administrative user   |
| `setupUsersAndRole`       | Create application users and custom role |
| `testShopApp`             | Test application-user permissions        |
| `testAnalyst`             | Test analyst permissions                 |
| `testShopOwner`           | Test database-owner permissions          |
| `testSupport`             | Test custom-role permissions             |
| `grantAnalystReportsRead` | Grant analyst read access to reportsdb   |
| `rotateShopAppPassword`   | Change the application password          |
| `cleanup`                 | Remove temporary users and role          |
| `verify`                  | Inspect final configuration              |

### Example execution

Connect using the administrative account:

```bash
mongosh --username superAdmin \
  --authenticationDatabase admin \
  admin \
  --file mongodb-rbac.js
```

Before running the file, set the intended `PHASE` value at the top of the script.

> ⚠️ **Important:** `bootstrap` is intended for the initial setup before authorization is enabled. Do not rerun bootstrap or user-creation phases on an already configured instance without understanding their effects. Run cleanup only when you intend to delete the temporary test accounts and custom role.

The script uses `passwordPrompt()` so passwords are not stored as plaintext in the submitted JavaScript file.

---

## 📁 Project Files

```text
mongodb-rbac/
│
├── README.md
│
├── mongodb-rbac.js
│
├── permissions-matrix.md
│
└── docs/
    └── MongoDB-RBAC-Report.pdf
```

---

## 🎓 What I Learned

Through this implementation, I gained hands-on experience with:

- MongoDB installation and local service management.
- Authentication databases and `authSource`.
- MongoDB authorization configuration.
- Built-in roles and privilege inheritance.
- Custom roles with collection-level privileges.
- Testing allowed and denied database operations.
- Granting and revoking user roles.
- Password rotation using `passwordPrompt()`.
- Secure cleanup and verification of database users.

## ✅ Final Status

\<p align="center">   \<img src="[https://img.shields.io/badge/Installation-Completed-success?style=flat-square](https://img.shields.io/badge/Installation-Completed-success?style=flat-square)" />   \<img src="[https://img.shields.io/badge/Authentication-Verified-success?style=flat-square](https://img.shields.io/badge/Authentication-Verified-success?style=flat-square)" />   \<img src="[https://img.shields.io/badge/RBAC-Implemented-success?style=flat-square](https://img.shields.io/badge/RBAC-Implemented-success?style=flat-square)" />   \<img src="[https://img.shields.io/badge/Testing-Completed-success?style=flat-square](https://img.shields.io/badge/Testing-Completed-success?style=flat-square)" />   \<img src="[https://img.shields.io/badge/Cleanup-Completed-success?style=flat-square](https://img.shields.io/badge/Cleanup-Completed-success?style=flat-square)" /> \</p>

**Final result:** MongoDB authentication and authorization were enabled, database-specific users and roles were configured, custom collection-level permissions were tested, credentials were rotated, and temporary test accounts were removed.

---

\<p align="center">
&#x20; \<b>Built with 🍃 MongoDB and a security-first mindset.\</b>
&#x20; \<br/>
&#x20; \<sub>MongoDB RBAC Practical Implementation | macOS | MongoDB 8.0.38\</sub>
\</p>
