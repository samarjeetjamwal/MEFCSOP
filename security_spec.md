# CloseLedger Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every `ClosePeriod`, `TaskProgress`, and `PeriodWorkbook` document is strictly owned by a single verified user (`request.auth.uid` with `request.auth.token.email_verified == true`). No user can read, list, create, update, or delete another user's records.
2. **Master Gate Relational Integrity**: `TaskProgress` and `PeriodWorkbook` documents cannot exist without an existing parent `ClosePeriod` whose `ownerId == request.auth.uid`, and `periodId` must match the path parameter `{periodId}`.
3. **Terminal State Locking**: Once a `ClosePeriod` transitions to `status == 'finalized'`, neither the period nor its child `taskProgress` or `workbooks` documents can be modified, preventing post-close tampering with locked financial statements.
4. **Temporal & Immutable Field Integrity**: `ownerId`, `periodId`, `taskId`, `workbookType`, and `createdAt` are immutable after creation. All `createdAt` and `updatedAt` timestamps must strictly equal `request.time`.
5. **Bounded Payload & Path Hardening**: All document IDs (`periodId`, `taskId`, `workbookId`) must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all strings enforce explicit `.size()` caps, and `checkedMicroSteps` is strictly bounded (`<= 20` items).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Create**: `POST /closePeriods/p1` with `ownerId: "victim_uid"` while authenticated as `"attacker_uid"`.
2. **Shadow / Ghost Field Injection**: `POST /closePeriods/p1` including unexpected key `isAdmin: true`.
3. **Unverified Email Write**: `POST /closePeriods/p1` by an authenticated user with `email_verified: false`.
4. **Client Timestamp Forgery**: `POST /closePeriods/p1` with `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time`.
5. **ID Poisoning**: `POST /closePeriods/bad$$id..with..1500chars` violating `isValidId()`.
6. **Direct Finalized Creation (State Shortcutting)**: `POST /closePeriods/p1` starting directly with `status: "finalized"` instead of `"open"`.
7. **Post-Finalisation Tampering**: `PATCH /closePeriods/p1` changing `signOffNotes` after `existing().status == "finalized"`.
8. **Immutable Owner Reassignment**: `PATCH /closePeriods/p1` attempting to modify `ownerId` or `createdAt`.
9. **Orphaned Subcollection Write**: `POST /closePeriods/nonexistent/taskProgress/t1` when parent `closePeriods/nonexistent` does not exist.
10. **Cross-Tenant Subcollection Read/Write**: User B reading or writing `/closePeriods/userA_period/workbooks/statements`.
11. **Array Exhaustion & Type Poisoning**: `PUT /closePeriods/p1/taskProgress/t1` with `checkedMicroSteps` containing 25 elements or non-string first element `[123]`.
12. **Blanket List Query Scraping**: `LIST /closePeriods` without filtering `where('ownerId', '==', uid)` attempting to read another user's period.
