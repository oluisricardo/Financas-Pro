# Project memory

## Product intent & audience

- Finanças Pro: personal finance web app (pt-BR) built with Vite + React, Supabase backend, GitHub integration; doubles as a migration/replication blueprint.
- Features: login/cadastro, dashboard, transações (incl. fixed transactions and CSV import), categorias, orçamentos, metas, contas com transferências, relatórios.
- Audience: Portuguese-speaking personal finance users; UI language is pt-BR throughout.

## Brand personality & voice

- Brazilian Portuguese UI copy; professional, financial-app tone.
- Production-quality, polished, non-cookie-cutter interfaces (per `.bolt/prompt` global instructions).
- Errors surfaced to users should be translated/localized with actionable guidance, not raw Supabase/technical messages.

## Visual design & UX direction

- Full feature set expected to be functional, not mock-only.
- Error/fallback states localized and friendly (pt-BR), e.g. error boundary screen with "Recarregar página" button instead of a blank page.
- Auth UX pattern: signup screen shows a strong-password hint before submission; password-related errors are explained in pt-BR (e.g. weak/breached-password rejections) with concrete advice (mix upper/lowercase, numbers, symbols).

## Decisions, constraints & rationale

- Supabase connection settings come from environment variables; the app validates them but must not hard-crash on missing/stale values.
- Earlier blank-page crash root cause: preview bundle built before env values were readable, so Supabase client was created with empty URL. Fix: Supabase client is created lazily on first use; env read fresh at first database call. React error boundary renders a friendly pt-BR reload screen as a safety net.
- Never log or store actual Supabase keys/URLs in chat or memory; only verify format/length. Auth requirements stay referenced, never credentials.
- Supabase Auth enforces breached/common-password protection ("Password is known to be weak..."); app maps this to a pt-BR message plus strong-password guidance rather than disabling the policy.
- Build and typecheck pass is the regression gate after changes; lingering lint warnings after rewrites may be benign hot-reload advisories — verify with fresh typecheck/build before chasing.

## Open questions & assumptions

- Assumption: Supabase env credentials are correctly configured in the Bolt environment (verified present and well-formed, values not inspected).
- Confirmed working: app boots, database connection works, login screen loads; a prior login attempt returned "credenciais inválidas" (account may already exist for that email).
- Migration blueprint scope (exact steps for GitHub/Supabase re-setup) hasn't been elaborated yet.