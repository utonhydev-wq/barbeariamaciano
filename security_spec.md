# Security Specification — Barbearia Maciano Booking System

## Data Invariants
1. **Zero PII Exposure**: Customer booking records (`/appointments/{appointmentId}`) contain PII (`clientName`, `clientPhone`, `notes`) and can ONLY be read (`get`/`list`), updated, or deleted by a verified Barber Admin (`isAdmin()`).
2. **Public Schedule Isolation**: `/schedules/{dateKey}` and `/services/{serviceId}` contain zero PII and can be read publicly so clients see live open slots immediately.
3. **Strict Client Booking Creation**: Unauthenticated clients may only create a document in `/appointments/{appointmentId}` when `status == 'pending'`, `source == 'client'`, all fields satisfy strict types/length/regex bounds, no shadow keys exist, and `createdAt == request.time && updatedAt == request.time`.
4. **Admin Authority**: Only authenticated official administrators (`barbeariamaciano@gmail.com`, `utonhy.dev@gmail.com`, or a `/admins/{uid}` document) can manage `/services`, `/schedules`, and `/appointments`.
5. **Immutable Timestamps & Path Hardening**: Every single-document operation validates `isValidId()` and `createdAt` is immutable on update.

## Dirty Dozen Adversarial Payloads
1. **PII Blanket Read**: Unauthenticated or non-admin user calls `get`/`list` on `/appointments` -> MUST FAIL (`PERMISSION_DENIED`).
2. **Shadow Field Injection**: Client creates appointment with extra key `isAdmin: true` -> MUST FAIL (`hasOnly`).
3. **Status Shortcutting**: Unauthenticated client creates appointment with `status: "confirmed"` or `source: "barber"` -> MUST FAIL.
4. **Unauthorized Authenticated User**: Authenticated account whose email is not in the official admin list and has no `/admins/{uid}` record -> MUST FAIL.
5. **Client Schedule Tampering**: Unauthenticated user tries to write `/schedules/2026-12-24` -> MUST FAIL.
6. **Client Service Tampering**: Unauthenticated user tries to add/edit `/services/cut-1` -> MUST FAIL.
7. **Self-Admin Escalation**: Authenticated non-admin tries to create `/admins/{uid}` -> MUST FAIL.
8. **ID Poisoning**: Creating `/appointments/` with 200-char or invalid-character ID -> MUST FAIL (`isValidId`).
9. **Oversized String / DoW**: Client submits `notes` with 5,000 characters -> MUST FAIL (`notes.size() <= 300`).
10. **Invalid Date/Time Regex**: Client submits `date: "invalid"` or `time: "99:99"` -> MUST FAIL (`matches`).
11. **Timestamp Forgery**: Client creates appointment with spoofed `createdAt` not equal to `request.time` -> MUST FAIL.
12. **Unbounded Array**: Admin/attacker attempts to write `openSlots` with > 40 items in `/schedules/{dateKey}` -> MUST FAIL (`size() <= 40`).
