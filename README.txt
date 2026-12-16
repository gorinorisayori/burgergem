HOP STRIKE v3 - ONLINE MULTIPLAYER
Vercel only hosts static files, it can't run the live game server. So:
1. Put this folder on Render.com (free Web Service, Node). Start command: node server.js
2. Easiest: just open the Render URL to play. Everyone who opens it auto-connects, room list + room codes work.
3. To keep the game on Vercel: open index.html, find window.HS_SERVER="" and set it to "your-app.onrender.com". Players then auto-connect with nothing to type.
Locally: node server.js, open http://localhost:8080
