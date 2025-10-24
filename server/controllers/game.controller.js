const playersDb = require("../db/players.db");
const {
  emitEvent,
  emitToSpecificClient,
} = require("../services/socket.service");

const joinGame = async (req, res) => {
  try {
    const { nickname, socketId } = req.body;
    playersDb.addPlayer(nickname, socketId);

    const gameData = playersDb.getGameData();
    emitEvent("userJoined", gameData);
    emitEvent("scoresUpdated", gameData);

    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const startGame = async (req, res) => {
  try {
    const playersWithRoles = playersDb.assignPlayerRoles();

    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", player.role);
    });

    const gameData = playersDb.getGameData();
    emitEvent("scoresUpdated", gameData);

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyMarco = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole([
      "polo",
      "polo-especial",
    ]);

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Marco!!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyPolo = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole("marco");

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Polo!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const selectPolo = async (req, res) => {
  try {
    const { socketId, poloId } = req.body;

    const myUser = playersDb.findPlayerById(socketId);
    const poloSelected = playersDb.findPlayerById(poloId);
    const allPlayers = playersDb.getAllPlayers();

    if (poloSelected.role === "polo-especial") {
      playersDb.updatePlayerScore(socketId, 50);
      playersDb.updatePlayerScore(poloId, -10);
      
      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`,
        });
      });
    } else {
      playersDb.updatePlayerScore(socketId, -10);
      playersDb.updatePlayerScore(poloId, 10);
      
      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `El marco ${myUser.nickname} ha perdido`,
        });
      });
    }

    const gameData = playersDb.getGameData();
    emitEvent("scoresUpdated", gameData);

    const winner = playersDb.checkWinner();
    if (winner) {
      const sortedPlayers = playersDb.getPlayersSortedByScore();
      emitEvent("gameWon", { winner, players: sortedPlayers });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getScores = async (req, res) => {
  try {
    const gameData = playersDb.getGameData();
    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const sortedPlayers = playersDb.getPlayersSortedByScore();
    res.status(200).json({ success: true, players: sortedPlayers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAlphabeticalLeaderboard = async (req, res) => {
  try {
    const sortedPlayers = playersDb.getPlayersSortedAlphabetically();
    res.status(200).json({ success: true, players: sortedPlayers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const removePlayer = async (req, res) => {
  try {
    const { socketId } = req.body;
    const removed = playersDb.removePlayer(socketId);
    
    if (removed) {
      const gameData = playersDb.getGameData();
      emitEvent("userDisconnected", gameData);
      res.status(200).json({ success: true, players: gameData.players });
    } else {
      res.status(404).json({ success: false, error: "Player not found" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resetGameScores = async (req, res) => {
  try {
    playersDb.resetScores();
    const gameData = playersDb.getGameData();
    emitEvent("scoresReset", gameData);
    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  joinGame,
  startGame,
  notifyMarco,
  notifyPolo,
  selectPolo,
  getScores,
  getLeaderboard,
  getAlphabeticalLeaderboard,
  removePlayer,
  resetGameScores,
};
