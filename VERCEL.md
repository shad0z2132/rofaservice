# Vercel deployment

Use the repository root, Next.js preset, npm run build and default output directory. Use Node 24. Without database credentials the public pages use the default profile and bookings cannot be saved.

For a new Cloudflare D1 database, run drizzle/0000_appointment_requests.sql then drizzle/0001_workshop.sql once in the D1 console. For an existing database check the schema before applying missing migrations.

Set CF_ACCOUNT_ID, CF_DATABASE_ID and CF_D1_TOKEN (Cloudflare API token with D1 Edit) as server-only environment variables. Set ROFA_ADMIN_PASSWORD to a strong unique random password and redeploy. Open /administrare over HTTPS using admin as the username. Without the password access is denied.
