# CHESS NOVA

A neon purple-and-pink two-player chess game. Play locally on one device or share a private room code with a second player. No chatbot or public matchmaking required.

## Run locally
Install Node.js 18 or newer, then:
```sh
npm install
npm start
```
Open http://localhost:3000. To test online rooms on one computer, open a second browser or private window. For players on different devices, deploy the Node server to a host with a public HTTPS URL and share that URL and room code.

## Deploy
Use a Node.js hosting service. Build command: `npm install`. Start command: `npm start`. The server uses the host's PORT environment variable, or 3000 locally. GitHub Pages alone cannot run the multiplayer server.

Rooms are held in memory, expire after six hours of inactivity, and disappear on restart. Deploy one server instance. This is a prototype, not a production matchmaking service. Online games are untimed. Browser statistics are local.

## Files
- public/index.html: interface and client logic
- server.js: HTTP server, private rooms and move validation
- package.json: dependency and run scripts

## Credits
Chess rules use chess.js 0.10.3 (BSD-2-Clause). Purple and pink design inspired by the original CHESS NOVA project.

## Installable web app (PWA)
The app now includes a web manifest, generated PNG icons and a service worker. Once deployed over HTTPS, open the site in Chrome on Android and use the browser menu > Install app (or Add to Home screen). Installation is not a Play Store listing. Local play can work offline after the first successful online load; private rooms require the server and internet.

## Free deployment
A Render blueprint is included in render.yaml. In your Render account, create a Blueprint and connect this GitHub repository, then review and deploy the free web service if available. Free tiers may sleep, have limits, and change. The service needs a public HTTPS URL. Do not add payment details unless you choose to. GitHub Pages cannot host this Node backend.

## Testing
Run `npm install` then `npm test`. A GitHub Actions workflow also runs the API smoke test on pushes. The test covers room creation, joining, turn and move validation, and draw agreement. Browser and two-device testing are still required.

## Android APK and Play Store
The PWA is not an APK or AAB. A separate Android wrapper and signed release build are needed for an APK or Play Store upload. Google Play developer registration and verification are separate from free web installation.


## Community comments and owner analytics

The community page stores comments in Supabase. The private NOVA Control Room is protected by a server-verified password and an HTTP-only session cookie. It reports unique visitors, page visits, games started/completed, interest in AI/private rooms/puzzles, theme changes, and approved comments. Visitor IDs are random browser-local identifiers; the app does not store IP addresses in analytics.

### Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run the contents of \`supabase/schema.sql\`.
3. In the Supabase project settings, copy the Project URL and the service-role key. Never put the service-role key in frontend code or commit it to GitHub.
4. In the Render service's Environment settings, add:
   - \`SUPABASE_URL\` = your Supabase Project URL
   - \`SUPABASE_SERVICE_ROLE_KEY\` = your service-role key
   - \`ADMIN_PASSWORD\` = a strong, unique admin password
   - \`ADMIN_SESSION_SECRET\` = a separate random secret with at least 32 characters
5. Save the environment changes and redeploy/restart the Render service.

Until these environment variables and the SQL schema are configured, comments and analytics will show a setup error. Do not share the service-role key or admin password.
