const express = require('express');
const gameController = require('../controllers/game.controller');
const router = express.Router();

router.post('/join', gameController.joinGame);
router.post('/start', gameController.startGame);
router.post('/marco', gameController.notifyMarco);
router.post('/polo', gameController.notifyPolo);
router.post('/select-polo', gameController.selectPolo);
router.get('/scores', gameController.getScores);
router.get('/leaderboard', gameController.getLeaderboard);
router.get('/leaderboard/alphabetical', gameController.getAlphabeticalLeaderboard);
router.post('/remove-player', gameController.removePlayer);
router.post('/reset-scores', gameController.resetGameScores);

module.exports = router;