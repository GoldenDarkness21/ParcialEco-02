import { makeRequest, navigateTo, socket } from "../app.js";

export default function renderGameOverScreen(data) {
  const app = document.getElementById("app");
  
  // Check if this is a game won scenario (winner data present)
  const isGameWon = data.winner && data.players;
  
  app.innerHTML = `
    <div id="game-over">
      <h1>${isGameWon ? 'JUEGO TERMINADO' : 'Game Over'}</h1>
      <h2 id="game-result">${data.message}</h2>
      
      ${isGameWon ? `
        <div id="winner-info">
          <h3>GANADOR: ${data.winner.nickname}</h3>
          <h4>Puntuación: ${data.winner.score} puntos</h4>
        </div>
        
        <div id="final-leaderboard">
          <h3>Ranking Final</h3>
          <div id="final-players-list">
            ${data.players.map((player, index) => `
              <div class="final-player-card ${index === 0 ? 'winner' : ''}">
                <div class="final-rank">${index + 1}</div>
                <div class="final-player-info">
                  <div class="final-player-name">${player.nickname}</div>
                  <div class="final-player-score">${player.score} pts</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      
      <div id="game-actions">
        <button id="restart-button">Reiniciar Juego</button>
        <button id="reset-scores-button">Limpiar Puntuaciones</button>
      </div>
    </div>
  `;

  const restartButton = document.getElementById("restart-button");
  const resetScoresButton = document.getElementById("reset-scores-button");

  restartButton.addEventListener("click", async () => {
    await makeRequest("/api/game/start", "POST");
  });

  resetScoresButton.addEventListener("click", async () => {
    if (confirm("¿Estás seguro de que quieres limpiar todas las puntuaciones?")) {
      try {
        const response = await makeRequest("/api/game/reset-scores", "POST");
        if (response.success) {
          alert("Puntuaciones reiniciadas");
        }
      } catch (error) {
        console.error("Error resetting scores:", error);
        alert("Error al reiniciar las puntuaciones");
      }
    }
  });

  // Keep the socket.on listener for game start event
  socket.on("startGame", (role) => {
    navigateTo("/game", { nickname: data.nickname, role });
  });
}
