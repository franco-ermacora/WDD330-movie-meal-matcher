import ExternalServices from './js/ExternalServices.js';

const services = new ExternalServices();

async function renderMatch(genreId, category) {
  const movieContainer = document.querySelector('#movie-card');
  const mealContainer = document.querySelector('#meal-card');

  // Mensaje de carga mientras esperamos las APIs
  movieContainer.innerHTML = "<p>Buscando la película perfecta...</p>";
  mealContainer.innerHTML = "<p>Preparando el menú...</p>";

  try {
    // 1. Obtener Película por Género (Función 1 de la lista)
    const movie = await services.getMovie(genreId);
    
    // 2. Obtener Comida por Categoría y luego sus detalles (Función 2 y 3)
    // Primero buscamos una lista por categoría y elegimos una
    const mealList = await services.getMealByCategory(category);
    // Luego buscamos los detalles completos (ingredientes) usando el ID
    const meal = await services.getMealDetails(mealList.idMeal);

    console.log("Match encontrado:", { movie, meal });

    // 3. Renderizar Película
    movieContainer.innerHTML = `
      <div class="card-content">
        <span class="badge">Película sugerida</span>
        <h2>${movie.title}</h2>
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}" class="main-img">
        <p><strong>Rating:</strong> ⭐ ${movie.vote_average}</p>
        <p><strong>Sinopsis:</strong> ${movie.overview.substring(0, 180)}...</p>
      </div>
    `;

    // 4. Renderizar Comida + Lista de Ingredientes (Dato Complejo)
    let ingredientsHtml = "<ul>";
    for (let i = 1; i <= 10; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim() !== "") {
        ingredientsHtml += `<li>${measure} ${ingredient}</li>`;
      }
    }
    ingredientsHtml += "</ul>";

    mealContainer.innerHTML = `
      <div class="card-content">
        <span class="badge">Menú sugerido</span>
        <h2>${meal.strMeal}</h2>
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="main-img">
        <h3>Ingredientes necesarios:</h3>
        ${ingredientsHtml}
        <p><strong>Origen:</strong> ${meal.strArea}</p>
        <button class="recipe-btn" onclick="window.open('https://www.google.com/search?q=recipe+${meal.strMeal}', '_blank')">Instrucciones completas</button>
      </div>
    `;

  } catch (error) {
    console.error("Error en el Matcher:", error);
    movieContainer.innerHTML = "<p>Hubo un problema al conectar con el servidor.</p>";
    mealContainer.innerHTML = "";
  }
}

// Lógica para los botones de "Mood"
function setupEventListeners() {
  // Escuchar botones de categorías específicas
  const moodButtons = document.querySelectorAll('.mood-btn');
  moodButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const genre = btn.getAttribute('data-genre');
      const category = btn.getAttribute('data-category');
      renderMatch(genre, category);
    });
  });

  // Botón de "Sorpréndeme" (Usa valores fijos por defecto)
  const randomBtn = document.querySelector('#get-match');
  if (randomBtn) {
    randomBtn.addEventListener('click', () => {
      renderMatch(28, 'Beef'); // Por defecto Acción y Carne
    });
  }
}

// Iniciar la app
setupEventListeners();