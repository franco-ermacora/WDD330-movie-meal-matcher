import ExternalServices from './js/ExternalServices.js';

const services = new ExternalServices();

// --- FUNCIÓN PRINCIPAL DE RENDERIZADO ---
async function renderMatch(genreId = null, category = 'Beef', manualMovie = null, manualMealId = null, type = 'real') {
  const movieContainer = document.querySelector('#movie-card');
  const mealContainer = document.querySelector('#meal-card');

  movieContainer.innerHTML = "<p>Searching for the perfect match...</p>";
  mealContainer.innerHTML = "<p>Preparing the menu...</p>";

  try {
    // 1. Obtener Película (manual o aleatoria)
    let movie = manualMovie;
    if (!movie) {
      movie = await services.getMovie(genreId, type);
    }
    
    if (!movie) throw new Error("No movie found");

    // 2. Obtener Trailer
    const trailerKey = await services.getMovieTrailer(movie.id);

    // 3. Obtener Comida
    let meal;
    if (manualMealId) {
      meal = await services.getMealDetails(manualMealId);
    } else {
      const mealList = await services.getMealByCategory(category);
      meal = await services.getMealDetails(mealList.idMeal);
    }

    // 4. Guardar metadatos en el DOM para favoritos
    movieContainer.setAttribute('data-id', movie.id);
    mealContainer.setAttribute('data-id', meal.idMeal);
    mealContainer.setAttribute('data-category', category);
    movieContainer.setAttribute('data-type', type);

    // 5. Renderizar Película
    movieContainer.innerHTML = `
      <div class="card-content">
        <span class="badge">${type.toUpperCase()} MATCH</span>
        <h2>${movie.title}</h2>
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}" class="main-img">
        <p><strong>Rating:</strong> ⭐ ${movie.vote_average}</p>
        <p><strong>Synopsis:</strong> ${movie.overview ? movie.overview.substring(0, 160) : 'No overview available.'}...</p>
        <div class="card-actions">
          ${trailerKey ? `<button class="recipe-btn" style="border-color: #e50914; color: #e50914;" 
                onclick="window.open('https://www.youtube.com/watch?v=${trailerKey}', '_blank')">🎬 Watch Trailer</button>` : ''}
        </div>
      </div>
    `;

    // 6. Ingredientes con checkboxes
    let ingredientsHtml = '<ul class="ingredient-list">';
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const meas = meal[`strMeasure${i}`];
      if (ing && ing.trim() !== "") {
        ingredientsHtml += `<li><input type="checkbox" id="ing-${i}"> <label for="ing-${i}">${meas} ${ing}</label></li>`;
      }
    }
    ingredientsHtml += "</ul>";

    // 7. Renderizar Comida
    mealContainer.innerHTML = `
      <div class="card-content">
        <span class="badge">MEAL MATCH</span>
        <h2>${meal.strMeal}</h2>
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="main-img">
        <h3>Shopping List:</h3>
        ${ingredientsHtml}
        <p><strong>Instructions:</strong> ${meal.strInstructions ? meal.strInstructions.substring(0, 250) : 'Follow video instructions.'}...</p>
        <div class="card-actions">
           <button class="recipe-btn" onclick="window.open('${meal.strYoutube || 'https://www.google.com/search?q=' + meal.strMeal + ' recipe'}', '_blank')">🥘 View Recipe</button>
           <button id="save-combo" class="random-btn" style="background-color: #28a745; margin-top: 10px;">⭐ Save Match</button>
        </div>
      </div>
    `;

  } catch (error) {
    console.error("Render Error:", error);
    movieContainer.innerHTML = "<p>Match not found. Try another vibe!</p>";
    mealContainer.innerHTML = "";
  }
}

// --- GESTIÓN DE FAVORITOS ---
function saveFavorite(movieTitle, mealName, movieId, mealId, category, type) {
  let favorites = JSON.parse(localStorage.getItem('movieMealFavs')) || [];
  if (favorites.some(f => f.mealId === mealId)) return alert("Already saved!");

  favorites.push({ movie: movieTitle, meal: mealName, movieId, mealId, category, type, id: Date.now() });
  localStorage.setItem('movieMealFavs', JSON.stringify(favorites));
  renderFavorites();
  alert("Match saved!");
}

function renderFavorites() {
  const favList = document.querySelector('#favorites-list');
  const favorites = JSON.parse(localStorage.getItem('movieMealFavs')) || [];
  if (!favList) return;

  favList.innerHTML = favorites.map(f => `
    <div class="card fav-card" style="font-size: 0.8rem; padding: 10px; cursor: pointer; border-color: #e50914;" 
         onclick="reloadSaved('${f.movieId}', '${f.mealId}', '${f.category}', '${f.type}')">
      <p>🎬 <strong>${f.movie}</strong></p>
      <p>🍲 ${f.meal}</p>
    </div>`).join('');
}

window.reloadSaved = async (movieId, mealId, category, type) => {
    const movie = await services.getMovieById(movieId);
    renderMatch(null, category, movie, mealId, type);
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// --- CONFIGURACIÓN DE EVENTOS ---
function setupEventListeners() {
  // Clicks en botones de Mood o Surprise Me
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.mood-btn, .random-btn');
    if (!btn || btn.id === 'search-btn' || btn.id === 'save-combo' || btn.id === 'clear-favorites' || btn.classList.contains('select-movie-btn')) return;

    const genre = btn.getAttribute('data-genre');
    const category = btn.getAttribute('data-category') || 'Beef';
    const type = btn.getAttribute('data-type') || 'real';

    renderMatch(genre, category, null, null, type);
  });

  // BUSCADOR MANUAL CON SELECTOR DE OPCIONES
  const searchBtn = document.querySelector('#search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', async () => {
      const query = document.querySelector('#movie-search-input').value;
      const movieContainer = document.querySelector('#movie-card');

      if (query) {
        movieContainer.innerHTML = "<p>Searching options...</p>";
        const results = await services.searchMovie(query);
        
        if (results && results.length > 0) {
          movieContainer.innerHTML = `
            <div class="search-results-selector" style="text-align: left; padding: 15px; background: #1a1a1a; border: 1px solid #e50914; border-radius: 10px;">
              <h3 style="color: white; margin-bottom: 10px;">Which one did you mean?</h3>
              <div id="options-list" style="display: flex; flex-direction: column; gap: 8px;">
                ${results.map(m => `
                  <button class="select-movie-btn mood-btn" data-id="${m.id}" style="width: 100%; text-align: left; font-size: 0.9rem; background: #333; color: white; border: 1px solid #444; padding: 8px; cursor: pointer;">
                    🎬 ${m.title} (${m.release_date ? m.release_date.substring(0,4) : 'N/A'})
                  </button>
                `).join('')}
              </div>
            </div>
          `;

          // Delegación de evento para los botones de la lista
          document.querySelectorAll('.select-movie-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
              const movieId = btn.getAttribute('data-id');
              const selectedMovie = await services.getMovieById(movieId);
              renderMatch(null, 'Beef', selectedMovie, null, 'real');
            });
          });
        } else {
          movieContainer.innerHTML = "<p>No movies found. Try another name!</p>";
        }
      }
    });
  }

  // Botón Guardar Favorito
  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'save-combo') {
      const movieTitle = document.querySelector('#movie-card h2').innerText;
      const mealName = document.querySelector('#meal-card h2').innerText;
      const movieId = document.querySelector('#movie-card').getAttribute('data-id');
      const mealId = document.querySelector('#meal-card').getAttribute('data-id');
      const category = document.querySelector('#meal-card').getAttribute('data-category');
      const type = document.querySelector('#movie-card').getAttribute('data-type');
      saveFavorite(movieTitle, mealName, movieId, mealId, category, type);
    }
  });

  // Limpiar Favoritos
  const clearBtn = document.querySelector('#clear-favorites');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if(confirm("Clear all favorites?")) {
        localStorage.removeItem('movieMealFavs');
        renderFavorites();
      }
    });
  }
}

// Inicialización
setupEventListeners();
renderFavorites();