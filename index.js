const express = require("express");
const path = require("path");
const { createServer } = require("http");

const playersRouter = require("./server/routes/players.router");
const gameRouter = require("./server/routes/game.router");
const { initSocketInstance, emitEvent } = require("./server/services/socket.service");
const playersDb = require("./server/db/players.db");

const PORT = 5050;

const app = express();
const httpServer = createServer(app);

app.use(express.json());
app.use("/game", express.static(path.join(__dirname, "game")));
app.use("/results", express.static(path.join(__dirname, "results-screen")));

app.use("/api", playersRouter);
app.use("/api/game", gameRouter);

const io = initSocketInstance(httpServer);

io.on('connection', (socket) => {
  socket.on('disconnect', () => {
    const removed = playersDb.removePlayer(socket.id);
    if (removed) {
      const gameData = playersDb.getGameData();
      emitEvent("userDisconnected", gameData);
      emitEvent("scoresUpdated", gameData);
    }
  });
});

httpServer.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
