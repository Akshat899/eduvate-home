# API v1

Base URL: `/api/v1`. Authentication is a cookie (`eduvate_session`, HttpOnly). Browser calls must send credentials
(`credentials: 'include'`) and come from an origin listed in `FRONTEND_ORIGIN`; other origins get `403` on writes.
Errors are JSON: `{ "error": "message" }` (validation errors also carry `issues`).
`GET /health` (outside `/api/v1`) reports database status.

## Account
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | `{name,email,password}` | Sends a verification email. In `development` the token is also returned. |
| POST | `/auth/login` | `{email,password}` | Returns `{user}`; sets the session cookie. |
| POST | `/auth/logout` | | |
| GET | `/auth/me` | | `{user}`; includes `staff` (true for instructor / manager / admin roles). |
| POST | `/auth/verify-email` | `{token}` | |
| POST | `/auth/forgot-password` | `{email}` | Always 200. Emails a reset link. |
| POST | `/auth/reset-password` | `{token,password}` | Revokes all sessions. |
| POST | `/auth/change-password` | `{currentPassword,password}` | Revokes other sessions. |
| PATCH | `/profile` | `{name?,bio?,language?,timezone?,notifications?,privacy?}` | |
| POST | `/profile/photo` | multipart `photo` (PNG/JPEG/WebP, 2 MB) | Returns `{photoUrl}` (relative to the API origin). |
| GET | `/sessions` | | Active sessions; `current: true` marks this device. |
| DELETE | `/sessions/:id` | | |
| POST | `/account/deletion-request` | | Records the request for the team. |
| GET | `/dashboard`, `/activity` | | |
| GET / PATCH | `/admin/users`, `/admin/users/:id` | | Admin roles only. |

## Courses and learning
"Staff" = `INSTRUCTOR`, `COURSE_MANAGER`, `ORGANIZATION_ADMIN`, `PLATFORM_ADMIN`. Course `status` is `published`, `pending` or `rejected`.

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/courses` | anyone | Published courses. |
| GET | `/courses/:id` | anyone | Adds `cards` (`[question, answer]` pairs), `cardCount`, `locked`, `enrolled`. A paid course shows only a 2-card preview until the visitor is enrolled. Unpublished courses are visible to their owner and staff only. |
| GET | `/courses/mine` | signed in | Courses you created. |
| GET | `/courses/all` | staff | Every course, any status. |
| POST | `/courses` | signed in | `{title,category,price?,level?,description?,instructor?,lessons?,hours?}`. Staff courses publish immediately; everyone else's go to `pending`. The client cannot choose the status or owner. |
| PATCH | `/courses/:id` | staff | `{status: "published"|"rejected"|"pending"}` |
| DELETE | `/courses/:id` | staff | Removes enrolments and cards too. |
| POST | `/courses/:id/enroll` | signed in | Idempotent. Paid courses return `402` unless `ALLOW_UNPAID_ENROLLMENT=true` (payments are not built yet). |
| GET | `/enrollments` | signed in | Each item is a course plus `done`, `total`, `known` (card positions), `enrolledAt`. |
| POST | `/courses/:id/cards/:position/toggle` | enrolled | Marks / unmarks a flashcard as known. `{known: boolean}`. |
| GET | `/wishlist` | signed in | Saved course ids. |
| POST | `/courses/:id/save` | signed in | Toggles. `{saved: boolean}`. |

## Rate limits
- `login`, `register`, `forgot-password`, `reset-password`, `verify-email`, `change-password`: 30 requests / 15 min / IP (shared).
- Everything under `/api/v1`: 600 requests / 15 min / IP.
