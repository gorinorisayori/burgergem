HOP STRIKE v4

PLAY ON YOUR OWN PC
  node server.js          then open http://localhost:8000
  DEV version:            http://localhost:8000/dev.html
  OWNER version:          http://localhost:8000/owner-XXXX.html  (the owner-....html file in this folder)
Opening the html files by double-clicking does not work any more: the models and textures have to come from the server.

PUT IT ONLINE (Render: Web Service, Node, start command: node server.js, name "burgergem")
Upload these together, replacing the old ones: index.html, dev.html, owner-....html, the whole hs folder, server.js, hub.js, feedback.js, package.json.
Always update the pages and the server at the same time. Players on the old version cannot join rooms of the new one.
REG and DEV players share one server and one room list.

OWNER PAGE
Everything DEV has, plus your replies on the Feedback tab get an OWNER badge and you can delete posts.
There is no password: anyone who knows the file name is the owner. Do not share the link.
If your GitHub repo is PUBLIC, people can read the file name there: make the repo private.
To change the link: delete tools/owner-id.txt and the old owner-....html, then run: node tools/build.mjs .

FEEDBACK TAB
Posts are saved in feedback.json next to server.js. On Render's free plan that file is wiped on every restart or deploy.
With a Render disk, set the environment variable FEEDBACK_FILE to a path on it, for example /data/feedback.json.

CHANGING THE GAME
Game code is in src. Then:  npm install   node tools/build.mjs .   (writes index.html, dev.html, owner page and hs)
Test:  node tools/build.mjs dist   copy server.js hub.js feedback.js into dist   node test/run.mjs   (slow computer: DRAW=0 for everything that is about rules and timing)
