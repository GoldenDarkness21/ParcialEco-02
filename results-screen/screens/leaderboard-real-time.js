import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderLeaderboardRealTime(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="leaderboard-container">
      <div id="header">
        <h1>Marco Polo - Puntuaciones en Tiempo Real</h1>
        <div id="controls">
          <button id="reset-scores-btn" class="btn btn-danger">Reiniciar Puntuaciones</button>
        </div>
      </div>
      
      <div id="players-list">
        <div id="loading">Cargando jugadores...</div>
      </div>
    </div>
  `;

  const playersList = document.getElementById("players-list");
  const resetBtn = document.getElementById("reset-scores-btn");

  function renderPlayersList(players) {
    if (players.length === 0) {
      playersList.innerHTML = '<div class="no-players">No hay jugadores conectados</div>';
      return;
    }

    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    
    playersList.innerHTML = sortedPlayers.map((player, index) => `
      <div class="player-card ${index === 0 ? 'leader' : ''}">
        <div class="player-rank">${index + 1}</div>
        <div class="player-info">
          <div class="player-name">${player.nickname}</div>
          <div class="player-score">${player.score} pts</div>
        </div>
        <div class="player-role">${player.role || 'Esperando...'}</div>
      </div>
    `).join('');
  }

  async function loadPlayers() {
    try {
      const response = await makeRequest("/api/game/scores", "GET");
      if (response.success) {
        renderPlayersList(response.players);
      }
    } catch (error) {
      playersList.innerHTML = '<div class="error">Error cargando jugadores</div>';
    }
  }

  resetBtn.addEventListener("click", async () => {
    if (confirm("¿Estás seguro de que quieres reiniciar todas las puntuaciones?")) {
      try {
        const response = await makeRequest("/api/game/reset-scores", "POST");
        if (response.success) {
          renderPlayersList(response.players);
        }
      } catch (error) {
        alert("Error al reiniciar las puntuaciones");
      }
    }
  });

  socket.on("userJoined", (data) => {
    renderPlayersList(data.players);
  });

  socket.on("userDisconnected", (data) => {
    renderPlayersList(data.players);
  });

  socket.on("scoresUpdated", (data) => {
    renderPlayersList(data.players);
  });

  socket.on("scoresReset", (data) => {
    renderPlayersList(data.players);
  });

  socket.on("gameWon", (data) => {
    navigateTo("/final", { 
      winner: data.winner, 
      players: data.players 
    });
  });

  loadPlayers();
}
