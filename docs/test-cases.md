
# TaskFlow – Test Cases & Results

## 1. Authentication Testing

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC01 | Register a new user | Account should be created | PASS |
| TC02 | Login with valid credentials | User should access dashboard | PASS |
| TC03 | Login with invalid credentials | Error message should appear | PASS |

## 2. Project Testing

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC04 | Admin creates a project | Project should be saved | PASS |
| TC05 | Admin deletes a project | Project and related tasks should be deleted | PASS |
| TC06 | Member attempts project management | Management controls should be unavailable | PASS |

## 3. Task Testing

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC07 | Create a task | Task should be saved | PASS |
| TC08 | Assign task to a team member | Selected member should be assigned | PASS |
| TC09 | Member views assigned task | Assigned task should appear | PASS |
| TC10 | Member updates task status | Status should be updated | PASS |
| TC11 | Search tasks | Matching tasks should appear | PASS |
| TC12 | Filter tasks by status | Matching tasks should appear | PASS |

## 4. Authorization Testing

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC13 | Admin accesses management features | Access should be allowed | PASS |
| TC14 | Member accesses management features | Management controls should be hidden | PASS |
| TC15 | Member updates assigned task | Update should be allowed | PASS |

## 5. Dashboard Testing

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC16 | Open dashboard | Dashboard should load | PASS |
| TC17 | View project count | Correct project count should appear | PASS |
| TC18 | View task statistics | Task status counts should appear | PASS |

## 6. Known Testing Limitations

- Automated unit and integration tests have not yet been implemented.
- Testing has primarily been performed manually through the application.
- Large-scale performance and load testing have not been performed.
- API failure and edge-case testing require further coverage.

## 7. Testing Summary

Core application workflows were manually tested, including authentication, project creation, task assignment, task status updates, dashboard statistics, and role-based interface permissions.

The application was tested using separate administrator and team member accounts.
