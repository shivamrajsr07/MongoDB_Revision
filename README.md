
<div align="center">

# 🍃 MongoDB RBAC
### Role-Based Access Control

![Animated Heading](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1000&color=47A248&center=true&vCenter=true&width=750&lines=MongoDB+Role-Based+Access+Control;Authentication+%7C+Authorization;Security+%7C+Least+Privilege)

![MongoDB](https://img.shields.io/badge/MongoDB-8.0.38-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![mongosh](https://img.shields.io/badge/mongosh-2.14.3-4B9E4B?style=for-the-badge)
![macOS](https://img.shields.io/badge/Platform-macOS-111111?style=for-the-badge&logo=apple&logoColor=white)
![RBAC](https://img.shields.io/badge/Security-RBAC-blue?style=for-the-badge)

**A practical implementation of MongoDB authentication, authorization, user management, and role-based access control.**

</div>

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Objectives](#-project-objectives)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Database Structure](#-database-structure)
- [Users and Roles](#-users-and-roles)
- [Permissions Matrix](#-permissions-matrix)
- [Implementation Workflow](#-implementation-workflow)
- [Testing and Verification](#-testing-and-verification)
- [MongoDB Configuration](#-mongodb-configuration)
- [Running the Project](#-running-the-project)
- [Security Concepts](#-security-concepts)
- [Project Structure](#-project-structure)
- [Key Learnings](#-key-learnings)

---

## 📌 Project Overview

This project demonstrates how to secure a MongoDB standalone deployment using **Role-Based Access Control (RBAC)**.

The implementation uses MongoDB Community Server on macOS and an e-commerce database named `shopdb`.

Different users are created for application operations, analytics, database administration, and order support. Each user receives specific permissions through MongoDB roles.

The objective is to ensure that users can perform only the operations permitted by their assigned roles.

### Key Features

- MongoDB authentication and authorization.
- Administrative and database-specific users.
- Built-in MongoDB roles.
- Custom collection-level privileges.
- Access control testing.
- Additional database permissions.
- Secure password rotation.
- User and role cleanup.

---

## 🎯 Project Objectives

| Objective | Implementation |
|---|---|
| Authentication | Created users with database-specific authentication sources |
| Authorization | Enabled authorization through `mongod.conf` |
| User management | Created administrative and application users |
| Built-in roles | Implemented `read`, `readWrite`, and `dbOwner` |
| Custom roles | Created `orderSupport` |
| Permission testing | Verified allowed and restricted operations |
| Role management | Granted additional database access |
| Credential management | Rotated application user password |
| Cleanup | Removed temporary users and custom roles |

---

## 🛠️ Technology Stack

| Component | Version / Configuration |
|---|---|
| MongoDB Community Server | 8.0.38 |
| MongoDB Shell | mongosh 2.14.3 |
| Operating System | macOS |
| Deployment | Local standalone |
| Host | `127.0.0.1`, `::1` |
| Port | `27017` |
| Main Database | `shopdb` |
| Configuration | `mongod.conf` |
| Authorization | MongoDB RBAC |

---

## 🏗️ Architecture

The MongoDB client connects to the database server through `mongosh`. MongoDB authenticates the user and evaluates the assigned roles before allowing or rejecting an operation.

```mermaid
flowchart TD
    A["MongoDB Client / mongosh"] --> B["MongoDB Server"]
    B --> C{"Authentication"}
    C -->|Invalid credentials| D["Access Denied"]
    C -->|Valid credentials| E["Authenticated User"]
    E --> F["Role and Privilege Evaluation"]
    F --> G{"Authorized Operation?"}
    G -->|Yes| H["Operation Allowed"]
    G -->|No| I["Unauthorized Error"]
    H --> J["shopdb"]
    J --> K["products"]
    J --> L["orders"]
    H --> M["reportsdb"]
```

### How It Works

1. The client connects to MongoDB.
2. MongoDB verifies the username and password.
3. MongoDB identifies the user's assigned roles.
4. The requested operation is checked against the user's privileges.
5. MongoDB allows or rejects the operation.

---

## 🗄️ Database Structure

The assignment uses three databases.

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

### Sample Products

**Collection: `shopdb.products`**

| Product | Product ID | Price | Stock |
|---|---:|---:|---:|
| Laptop | 101 | 65,000 | 20 |
| Mouse | 102 | 800 | 50 |
| Keyboard | 103 | 1,500 | 25 |
| Monitor | 104 | 12,000 | 8 |

### Sample Orders

**Collection: `shopdb.orders`**

| Order ID | Customer | Product ID | Quantity | Status |
|---|---|---:|---:|---|
| 1001 | Rahul | 101 | 1 | processing |
| 1002 | Amit | 102 | 2 | shipped |
| 1003 | Priya | 103 | 1 | delivered |

---

## 🔐 Users and Roles

MongoDB users are stored in an authentication database. Their assigned roles determine what operations they can perform.

| User | Authentication DB | Assigned Role | Responsibility |
|---|---|---|---|
| `superAdmin` | `admin` | `userAdminAnyDatabase`, `readWriteAnyDatabase` | Administration |
| `shopApp` | `shopdb` | `readWrite` | Application operations |
| `analyst` | `shopdb` | `read` on `shopdb` and `reportsdb` | Read-only analysis |
| `shopOwner` | `shopdb` | `dbOwner` | Database management |
| `support1`* | `shopdb` | `orderSupport` | Order support |

`support1`, `orderSupport`, and the temporary `ownerTestUser` were removed during cleanup.

### Custom Role: `orderSupport`

The custom role was designed to provide access only to the orders collection.

| Configuration | Value |
|---|---|
| Role name | `orderSupport` |
| Database | `shopdb` |
| Collection | `orders` |
| Allowed actions | `find`, `update` |
| Assigned user | `support1` |

This allowed the support user to read and update orders without granting access to products or permission to insert new orders.

---

## 📊 Permissions Matrix

**Legend**

- `ALLOW`: Permission granted by role.
- `DENY`: Operation not permitted by role.
- `TESTED`: Directly observed during execution.
- `NOT TESTED`: No direct operation result was captured.

### Database: `shopdb`

| Operation | superAdmin | shopApp | analyst | shopOwner | support1* |
|---|---|---|---|---|---|
| Read products | Allow | Tested: Allow | Tested: Allow | Tested: Allow | Tested: Deny |
| Insert products | Allow | Tested: Allow | Tested: Deny | Allow | Deny |
| Update products | Allow | Allow | Deny | Tested: Allow | Deny |
| Create product index | Allow | Tested: Allow | Deny | Allow | Deny |
| Create database users | Allow | Tested: Deny | Deny | Tested: Allow | Deny |
| Read orders | Allow | Allow | Allow | Allow | Tested: Allow |
| Update orders | Allow | Allow | Deny | Allow | Tested: Allow |
| Insert orders | Allow | Allow | Deny | Allow | Tested: Deny |

### Database: `reportsdb`

| Operation | superAdmin | shopApp | analyst | shopOwner | support1* |
|---|---|---|---|---|---|
| Read reports | Allow | Tested: Deny | Granted, read test not captured | Tested: Deny | Deny |
| Insert reports | Allow | Deny | Tested: Deny | Deny | Deny |

<sub>*support1 represents its temporary permissions before cleanup. Role-derived expectations are distinguished from directly observed results.</sub>

---

## 🔄 Implementation Workflow

```mermaid
flowchart TD
    A["Install MongoDB"] --> B["Start Local Service"]
    B --> C["Create Sample Data"]
    C --> D["Create superAdmin"]
    D --> E["Enable Authorization"]
    E --> F["Restart MongoDB"]
    F --> G["Create Application Users"]
    G --> H["Create Custom Role"]
    H --> I["Test Permissions"]
    I --> J["Grant Additional Access"]
    J --> K["Rotate Password"]
    K --> L["Cleanup"]
    L --> M["Final Verification"]
```

### Implementation Stages

| Stage | Work Completed |
|---|---|
| 01 | Installed MongoDB and mongosh |
| 02 | Created sample products and orders |
| 03 | Created `superAdmin` in `admin` |
| 04 | Enabled MongoDB authorization |
| 05 | Created application users |
| 06 | Created custom role `orderSupport` |
| 07 | Tested user permissions |
| 08 | Granted analyst access to `reportsdb` |
| 09 | Rotated `shopApp` password |
| 10 | Removed temporary users and custom role |
| 11 | Verified final configuration |

---

## 🧪 Testing and Verification

### 1. Authentication and Authorization

After enabling authorization, an unauthenticated query was rejected.

```javascript
db.products.find()
```

Observed error:

```text
MongoServerError[Unauthorized]
Command find requires authentication
```

### 2. Application User: `shopApp`

- Successfully read product documents.
- Inserted the `Monitor` product.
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

### Important MongoDB Commands

**Check server connection**

```javascript
db.runCommand({ ping: 1 })
```

**Check authenticated user**

```javascript
db.runCommand({ connectionStatus: 1 })
```

**List database users**

```javascript
db.getUsers()
```

**Inspect custom role privileges**

```javascript
db.getRole("orderSupport", { showPrivileges: true })
```

**Grant read access to analyst**

```javascript
db.getSiblingDB("shopdb").grantRolesToUser(
    "analyst",
    [{ role: "read", db: "reportsdb" }]
)
```

**Rotate application password**

```javascript
db.getSiblingDB("shopdb").updateUser(
    "shopApp",
    { pwd: passwordPrompt() }
)
```

**Remove temporary user and role**

```javascript
db.dropUser("support1")
db.dropRole("orderSupport")
```

---

## ⚙️ MongoDB Configuration

**Configuration file**

```text
/opt/homebrew/etc/mongod.conf
```

Authorization was enabled using:

```yaml
security:
  authorization: enabled
```

The local server was configured to listen on:

```yaml
net:
  bindIp: 127.0.0.1,::1
```

Restart MongoDB using:

```bash
brew services restart mongodb-community@8.0
```

---

## ▶️ Running the Project

The companion file `mongodb-rbac.js` organizes the implementation into separate execution phases.

### Available Phases

| Phase | Purpose |
|---|---|
| `bootstrap` | Create initial administrative user and sample data |
| `setupUsersAndRole` | Create application users and custom role |
| `testShopApp` | Test application permissions |
| `testAnalyst` | Test analyst permissions |
| `testShopOwner` | Test database-owner permissions |
| `testSupport` | Test custom-role permissions |
| `grantAnalystReportsRead` | Grant additional analyst read access |
| `rotateShopAppPassword` | Rotate application password |
| `cleanup` | Remove temporary users and role |
| `verify` | Inspect final configuration |

### Example: Run Verification

Set the phase at the top of `mongodb-rbac.js`:

```javascript
const PHASE = "verify";
```

Execute the script:

```bash
mongosh --username superAdmin \
  --authenticationDatabase admin \
  admin \
  --file mongodb-rbac.js
```

### Important Notes

- Run `bootstrap` only once, before authorization is enabled.
- Enable authorization and restart MongoDB before running the remaining setup phases.
- Run test phases using the corresponding user's credentials.
- Do not repeatedly execute user-creation phases on an already configured instance.
- The `cleanup` phase permanently removes temporary test users and the custom role.
- Passwords are requested through `passwordPrompt()` and are not stored in the JavaScript file.

---

## 🛡️ Security Concepts

### 1. What is `authSource`?

`authSource` identifies the database where MongoDB authenticates a user.

For example:

```bash
mongosh --username superAdmin --authenticationDatabase admin admin
```

`superAdmin` was created in `admin`, while application users were created in `shopdb`.

A user can have roles on other databases without changing its authentication database.

### 2. Why should applications not use `root`?

An application should not connect using an unrestricted administrative account.

If application credentials are exposed, an attacker could gain broad database access.

Instead, applications should use dedicated accounts with only the permissions they require.

### 3. Field-Level Access Limitations

MongoDB RBAC primarily controls resources and operations.

Standard roles do not provide general-purpose field-level authorization within a document.

For example, ordinary roles cannot generally allow a user to read `name` while hiding `salary` in the same document.

Field-level visibility should be handled through application logic, data modelling, or carefully designed views.

### 4. Password Security

The project uses `passwordPrompt()` to request passwords during execution.

Passwords should never be hardcoded into scripts or committed to GitHub.

---

## 📁 Project Structure

```text
mongodb_rbac_submission/
│
├── .gitignore
├── README.md
├── mongodb-rbac.js
└── permissions-matrix.md
```

---

## 🎓 Key Learnings

Through this implementation, I gained practical experience with:

- MongoDB installation and local service management.
- Authentication databases and `authSource`.
- MongoDB authorization configuration.
- Built-in roles and privilege inheritance.
- Custom roles with collection-level privileges.
- Testing allowed and denied database operations.
- Granting additional roles to existing users.
- Password rotation using `passwordPrompt()`.
- Secure cleanup and final configuration verification.

---

## ✅ Final Project Status

![Installation](https://img.shields.io/badge/Installation-Completed-success?style=flat-square)
![Authentication](https://img.shields.io/badge/Authentication-Verified-success?style=flat-square)
![Authorization](https://img.shields.io/badge/Authorization-Enabled-success?style=flat-square)
![RBAC](https://img.shields.io/badge/RBAC-Implemented-success?style=flat-square)
![Cleanup](https://img.shields.io/badge/Cleanup-Completed-success?style=flat-square)

**Final Outcome**

MongoDB authentication and authorization were enabled. Database-specific users and built-in roles were configured, a collection-scoped custom role was created and tested, additional read access was granted, the application password was rotated, and temporary test resources were removed.

---

<div align="center">

**Built with 🍃 MongoDB | Practical Database Security**

*MongoDB RBAC Implementation · macOS · MongoDB Community Server 8.0.38*

</div>
