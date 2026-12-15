# AIFOCUZ - database-free Render deployment

## Render settings
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`

## Required environment variables
Set these in Render Dashboard -> your Web Service -> Environment:
- `ADMIN_EMAIL`: the one administrator login email
- `ADMIN_PASSWORD`: a strong unique administrator password
- `JWT_SECRET`: a long random secret used to sign login tokens

Do not upload `.env` to GitHub. `.env.example` is a template only.

## Behavior and limitations
- MySQL is not used. Login checks one administrator account configured through environment variables.
- Public signup and password reset are disabled.
- Recent task history is held in memory (up to 100 entries) and is lost when the service restarts or redeploys.
- Render runs on Linux. The hosted application cannot execute Windows `sc.exe` commands on your own Windows computer. Windows service control requires a separately installed, authenticated Windows agent; this package returns a clear unsupported response on non-Windows hosts.
- The existing UI and API routes are retained where possible.

## Deploy
1. Commit and push the updated project to GitHub.
2. In Render, set Build Command to `npm install` and Start Command to `npm start`.
3. Add the three required environment variables above.
4. Deploy and test the login page.

## Security
Use a unique strong admin password and JWT secret. If credentials from an earlier `.env` file were ever committed or shared, rotate them.
