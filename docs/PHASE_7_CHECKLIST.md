# Phase 7: Monthly Reports & Achievements Checklist

## Code Implementation
- [x] Create database migration `013_add_daisy_tip_notification_type.sql` and run/apply it
- [x] Create `backend/src/types/report.ts` (Monthly report interfaces)
- [x] Create `backend/src/types/achievement.ts` (Achievements interfaces)
- [x] Create `backend/src/types/notification.ts` (Notifications interfaces)
- [x] Create `backend/src/services/achievement.service.ts` (Dynamic badge unlocks calculation)
- [x] Create `backend/src/services/report.service.ts` (Monthly report & personality calculations)
- [x] Create `backend/src/services/notification.service.ts` (Notification fetching, unread, preferences update)
- [x] Create `backend/src/controllers/report.controller.ts`
- [x] Create `backend/src/controllers/notification.controller.ts`
- [x] Create `backend/src/routes/report.routes.ts`
- [x] Create `backend/src/routes/personality.routes.ts`
- [x] Create `backend/src/routes/achievement.routes.ts`
- [x] Create `backend/src/routes/notification.routes.ts`
- [x] Mount routes in `backend/src/routes/index.ts`

## Verification
- [x] Verify `npm run typecheck` passes
- [x] Verify `npm run build` passes
- [/] Manual HTTP client validation of `/api/v1/report/monthly`
- [/] Manual HTTP client validation of `/api/v1/personality`
- [/] Manual HTTP client validation of `/api/v1/achievements`
- [/] Manual HTTP client validation of `/api/v1/notifications` (GET & PUT)

## Documentation
- [/] Create `docs/11_Phase_7_Monthly_Reports_Achievements.md`
- [ ] Update `docs/NEXT_STEPS.md`
- [ ] Update `docs/DATABASE_SCHEMA.md`
