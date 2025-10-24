import { navigateTo, makeRequest } from "../app.js";

export default function renderLeaderboardFinal(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="final-screen">
      <div id="winner-announcement">
        <h1>JUEGO TERMINADO</h1>
        <div id="winner-info">
          <h2>GANADOR: ${data.winner.nickname}</h2>
          <h3>Puntuación: ${data.winner.score} puntos</h3>
        </div>
      </div>
      
      <div id="final-leaderboard">
        <div id="leaderboard-header">
          <h2>Ranking Final</h2>
          <div id="sort-controls">
            <button id="sort-by-score" class="btn btn-primary active">Por Puntuación</button>
            <button id="sort-alphabetical" class="btn btn-secondary">Alfabético</button>
          </div>
        </div>
        
        <div id="final-players-list">
          <!-- Players will be rendered here -->
        </div>
      </div>
      
      <div id="final-actions">
        <button id="back-to-live" class="btn btn-success">Ver Puntuaciones en Vivo</button>
        <button id="reset-game" class="btn btn-danger">Reiniciar Juego</button>
      </div>
    </div>
  `;

  const playersList = document.getElementById("final-players-list");
  const sortByScoreBtn = document.getElementById("sort-by-score");
  const sortAlphabeticalBtn = document.getElementById("sort-alphabetical");
  const backToLiveBtn = document.getElementById("back-to-live");
  const resetGameBtn = document.getElementById("reset-game");

  let currentSort = 'score';
  let players = data.players || [];

  function renderPlayersList(playersToRender, sortType = 'score') {
    if (playersToRender.length === 0) {
      playersList.innerHTML = '<div class="no-players">No hay jugadores</div>';
      return;
    }

    let sortedPlayers;
    if (sortType === 'alphabetical') {
      sortedPlayers = [...playersToRender].sort((a, b) => a.nickname.localeCompare(b.nickname));
    } else {
      sortedPlayers = [...playersToRender].sort((a, b) => b.score - a.score);
    }
    
    playersList.innerHTML = sortedPlayers.map((player, index) => `
      <div class="final-player-card ${index === 0 && sortType === 'score' ? 'winner' : ''}">
        <div class="final-rank">${index + 1}</div>
        <div class="final-player-info">
          <div class="final-player-name">${player.nickname}</div>
          <div class="final-player-score">${player.score} pts</div>
        </div>
      </div>
    `).join('');
  }

  sortByScoreBtn.addEventListener("click", () => {
    currentSort = 'score';
    sortByScoreBtn.classList.add('active');
    sortAlphabeticalBtn.classList.remove('active');
    renderPlayersList(players, 'score');
  });

  sortAlphabeticalBtn.addEventListener("click", () => {
    currentSort = 'alphabetical';
    sortAlphabeticalBtn.classList.add('active');
    sortByScoreBtn.classList.remove('active');
    renderPlayersList(players, 'alphabetical');
  });

  backToLiveBtn.addEventListener("click", () => {
    navigateTo("/");
  });

  resetGameBtn.addEventListener("click", async () => {
    if (confirm("¿Estás seguro de que quieres reiniciar todo el juego? Esto eliminará todas las puntuaciones.")) {
      try {
        const response = await makeRequest("/api/game/reset-scores", "POST");
        if (response.success) {
          navigateTo("/");
        }
      } catch (error) {
        alert("Error al reiniciar el juego");
      }
    }
  });

  renderPlayersList(players, currentSort);
}
