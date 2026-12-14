# API v1 (Sprint 1)
Base: `/api/v1`; cookie-authenticated requests include credentials.
- `POST /auth/register` {name,email,password}
- `POST /auth/login` {email,password}
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/verify-email` {token}
- `POST /auth/forgot-password` {email}
- `POST /auth/reset-password` {token,password}
- `POST /auth/change-password` {currentPassword,password}
- `GET /sessions`; `DELETE /sessions/:id`
- `PATCH /profile` {name?,bio?,language?,timezone?,notifications?,privacy?}
- `POST /profile/photo` multipart field `photo`
- `GET /dashboard`; `GET /activity`
- `POST /account/deletion-request`
- `GET /admin/users` (organisation/platform admins); `PATCH /admin/users/:id` (platform admin)
- `GET /health` (database status)
