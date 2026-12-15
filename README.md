# XIRO Admin

Standalone administration website for XIRO.

## Deployment
Connect this repository to a separate Cloudflare Worker (for example, `xiro-admin`) and deploy the repository root as static assets. No build command is required.

## Backend
Uses the XIRO Supabase project:
- URL: https://dwswlsyfjwpfxlqeblvm.supabase.co
- Browser key: Supabase publishable key configured in `index.html`.

The dashboard requires a signed-in Supabase user whose `profiles.role` is `admin`. Access to data must also be enforced by Supabase RLS policies. Never add a Supabase service-role key to this repository or browser code.

## Current scope
Overview, product editing, product variants and stock, order status updates, refund request decisions (record-only; no automatic payment transfer), support ticket visibility, social links and FAQ visibility.
