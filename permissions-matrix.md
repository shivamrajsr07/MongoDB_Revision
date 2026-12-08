# MongoDB RBAC | Access Control Matrix

<p align="center">
  <img src="https://img.shields.io/badge/Database-MongoDB%208.0.38-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Security-RBAC-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/Environment-macOS-black?style=flat-square&logo=apple" />
  <img src="https://img.shields.io/badge/Status-Verified-success?style=flat-square" />
</p>

> **Purpose:** Document the permissions assigned to each MongoDB user and distinguish directly tested operations from role-based expectations.

---

## 01 | Access Control Legend

| Symbol | Classification | Description |
|:---:|---|---|
| `ALLOW` | Permitted | Granted by the assigned role |
| `DENY` | Restricted | Not permitted by the assigned role |
| `TESTED` | Verified | Result directly observed during execution |
| `NOT TESTED` | Unverified | No successful operation result was captured |

---

## 02 | Permission Matrix

### Database: `shopdb`

| Operation | superAdmin | shopApp | analyst | shopOwner | support1* |
|---|:---:|:---:|:---:|:---:|:---:|
| Read products | ALLOW | TESTED | TESTED | TESTED | DENY |
| Insert products | ALLOW | TESTED | TESTED: DENY | ALLOW | DENY |
| Update products | ALLOW | ALLOW | DENY | TESTED | DENY |
| Create product index | ALLOW | TESTED | DENY | ALLOW | DENY |
| Create database users | ALLOW | TESTED: DENY | DENY | TESTED | DENY |
| Read orders | ALLOW | ALLOW | ALLOW | ALLOW | TESTED |
| Update orders | ALLOW | ALLOW | DENY | ALLOW | TESTED |
| Insert orders | ALLOW | ALLOW | DENY | ALLOW | TESTED: DENY |

### Database: `reportsdb`

| Operation | superAdmin | shopApp | analyst | shopOwner | support1* |
|---|:---:|:---:|:---:|:---:|:---:|
| Read reports | ALLOW | TESTED: DENY | GRANTED, NOT TESTED | TESTED: DENY | DENY |
| Insert reports | ALLOW | DENY | TESTED: DENY | DENY | DENY |

---

## 03 | User and Role Mapping

| User | Authentication DB | Assigned Roles | Access Scope |
|---|---|---|---|
| `superAdmin` | `admin` | `userAdminAnyDatabase`, `readWriteAnyDatabase` | Administrative user management and database read/write |
| `shopApp` | `shopdb` | `readWrite` | Application operations |
| `analyst` | `shopdb` | `read` on `shopdb`, `read` on `reportsdb` | Read-only access |
| `shopOwner` | `shopdb` | `dbOwner` | Database administration |
| `support1`* | `shopdb` | `orderSupport` | Find and update orders only |

---

## 04 | Custom Role: orderSupport

The custom role was created to provide restricted access to the orders collection.

| Privilege | Configuration |
|---|---|
| Role name | `orderSupport` |
| Database | `shopdb` |
| Collection | `orders` |
| Permitted actions | `find`, `update` |
| Assigned user | `support1` |

**Expected access boundaries**

- Read order documents: permitted.
- Update order documents: permitted.
- Read product documents: denied.
- Insert order documents: denied.

This demonstrates collection-level privilege assignment instead of granting broad database access.

---

## 05 | Verification Results

| User | Verification performed | Result |
|---|---|---|
| `superAdmin` | Authentication against `admin` | Successful |
| `shopApp` | Product read and insert | Successful |
| `shopApp` | Product index creation | Successful |
| `shopApp` | User creation and reportsdb read | Unauthorized |
| `analyst` | Product read | Successful |
| `analyst` | Product insertion | Unauthorized |
| `analyst` | Additional reportsdb role grant | Successful |
| `shopOwner` | Product update | Successful |
| `shopOwner` | Temporary user creation | Successful |
| `support1` | Order read and update | Successful |
| `support1` | Product read and order insertion | Unauthorized |

**Evidence limitation:** A successful read query against `reportsdb` using `analyst` was not captured. The additional role grant was confirmed through user-role inspection, not through a captured read result.

---

## 06 | Security Observations

**Least privilege**

Each application or operational account receives only the permissions required for its assigned responsibility.

**Authentication separation**

Users authenticate against the database in which their account was created. Additional roles on other databases do not change the authentication database.

**Administrative isolation**

Applications use dedicated database accounts instead of the unrestricted `root` role.

**Collection-level restrictions**

Custom roles can restrict operations to a particular collection and specific actions.

**Credential management**

The `shopApp` password was rotated using `passwordPrompt()`, avoiding plaintext credentials in the script.

---

## 07 | Cleanup and Final State

The following temporary resources were removed after testing:

| Resource | Final State |
|---|---|
| `support1` | Removed |
| `orderSupport` | Removed |
| `ownerTestUser` | Removed |
| `superAdmin` | Retained |
| `shopApp` | Retained |
| `analyst` | Retained |
| `shopOwner` | Retained |

<sub>*The `support1` column represents its permissions before cleanup. Role-derived expectations are not presented as direct test evidence.</sub>

---

<p align="center">
  <b>MongoDB RBAC | Practical Security Implementation</b>
  <br/>
  <sub>Authentication · Authorization · Least Privilege · Access Verification</sub>
</p>