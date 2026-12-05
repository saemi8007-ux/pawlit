/* ============================================================
   Pawlit (포우릿) — cloud configuration

   Leave SUPABASE_URL and SUPABASE_ANON_KEY empty and the site runs in
   demo mode: everything stays in this browser's localStorage, exactly as
   the v4 prototype did. Fill both in and the same build switches to the
   real community database (Postgres + Storage + Realtime) without any
   other change.

   Where the two values come from (see SUPABASE-SETUP.md):
     Supabase dashboard → Project Settings → API
       SUPABASE_URL      = Project URL      (https://<ref>.supabase.co)
       SUPABASE_ANON_KEY = anon public key  (safe for the browser; RLS guards the data)

   Never put the service_role key in this file: it bypasses every RLS rule.
   ============================================================ */
window.PAWLIT_CLOUD = {
  SUPABASE_URL: 'https://siibcgujigrlatgrwxad.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpaWJjZ3VqaWdybGF0Z3J3eGFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NzI3MjUsImV4cCI6MjExMjA0ODcyNX0.sL9hi5kf1sai9BjNuOtvOiKH0GcJ8fujXvYrJDjquhQ',
  STORAGE_BUCKET: 'memorial-photos',
  /* 비공개·가족 사진이 사는 비공개 버킷 (supabase-photo-buckets.sql).
     이 버킷의 파일은 소유자만 열 수 있고, 화면에는 60분짜리 서명 URL로만
     보입니다. 두 버킷 이름을 바꾸면 SQL의 정책도 함께 바꿔야 합니다. */
  STORAGE_BUCKET_PRIVATE: 'memorial-photos-private',

  /* the public contact address shown in the support sheet */
  SUPPORT_EMAIL: 'saemi8007@gmail.com',

  /* how a returning visitor proves a memorial is theirs:
     'header' — a device token sent as the x-pawlit-user header (no sign-up, default)
     'auth'   — a Supabase session (anonymous sign-in or email magic link) */
  OWNER_MODE: 'header',

  /* Kakao sign-in — the Kakao developer app and the Supabase provider are
     both configured, so the account sheet shows '카카오로 계속하기'.
     Set this to false to hide the button again (nothing else changes). */
  KAKAO_LOGIN_ENABLED: true,

  /* live updates: websocket first, quiet polling if the socket cannot open */
  REALTIME: true,
  POLL_MS: 12000,

  /* photos are compressed in the browser before upload */
  PHOTO_MAX_PX: 600,
  PHOTO_QUALITY: 0.82
};
