const TMDB_KEY = '6591f996fcbcd2e03547d15b797d764e';
const TMDB_URL = 'https://api.themoviedb.org/3';
const MEAL_URL = 'https://www.themealdb.com/api/json/v1/1';

export default class ExternalServices {
  // Función para traer películas de un género
  async getMovie(genreId) {
    const response = await fetch(`${TMDB_URL}/discover/movie?api_key=${TMDB_KEY}&with_genres=${genreId}&language=es-ES`);
    const data = await response.json();
    const randomIndex = Math.floor(Math.random() * data.results.length);
    return data.results[randomIndex];
  }

  // Función para traer una comida al azar
  async getRandomMeal() {
    const response = await fetch(`${MEAL_URL}/random.php`);
    const data = await response.json();
    return data.meals[0];
  }

  // AHORA ESTÁN DENTRO DE LA CLASE:
  
  // Función para traer una comida por categoría
  async getMealByCategory(category) {
    const response = await fetch(`${MEAL_URL}/filter.php?c=${category}`);
    const data = await response.json();
    const randomIndex = Math.floor(Math.random() * data.meals.length);
    return data.meals[randomIndex];
  }

  // Obtener los detalles completos (ingredientes) por ID
  async getMealDetails(id) {
    const response = await fetch(`${MEAL_URL}/lookup.php?i=${id}`);
    const data = await response.json();
    return data.meals[0];
  }
}