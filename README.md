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
