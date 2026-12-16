# Implementation status

## Working end to end (front end <-> API <-> PostgreSQL)
- Register, log in / out, verify email, forgot / reset password, change password.
- Profile (name, bio, language, time zone), profile photo, active sessions with "this device", sign-out of other devices, account-deletion request.
- Course catalogue, course page with flashcards, enrol, per-card progress, saved courses, "My learning" dashboard.
- Course creation: students submit for review, staff publish directly; staff can approve, reject and delete.
- Verified by `server/scripts/smoke.mjs` (49 API checks) and a page-level test that ran every page's JavaScript against the live API (37 checks).

## Not built yet
- **Payments.** Paid courses return `402` unless `ALLOW_UNPAID_ENROLLMENT=true` (demo only). Razorpay is the planned provider.
- **Course content authoring.** Courses created through the UI have no flashcards; there is no editor for cards or lessons yet. The 12 seeded courses carry placeholder content (dummy instructors, ratings, student counts).
- **Email-verification enforcement.** Users can log in before verifying.
- **Role permissions.** Roles are checked by name; the `Permission` / `RolePermission` tables are unused.
- **Admin screens** for users (the API exists, the pages do not).
- **Certificates, video lessons, notifications.**
