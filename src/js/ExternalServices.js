const TMDB_KEY = '6591f996fcbcd2e03547d15b797d764e';
const TMDB_URL = 'https://api.themoviedb.org/3';
const MEAL_URL = 'https://www.themealdb.com/api/json/v1/1';

export default class ExternalServices {
  async searchMovie(query) {
    const res = await fetch(`${TMDB_URL}/search/movie?api_key=${TMDB_KEY}&query=${query}&language=en-US`);
    const data = await res.json();
    return data.results.slice(0, 7); 
  }

  async getMovie(genreId, type = 'real') {
    let attempts = 0;
    let movie = null;
   
    const blacklist = [1156593, 1251340]; 

    while (attempts < 8) { 
      const randomPage = Math.floor(Math.random() * 50) + 1;
      let url = `${TMDB_URL}/discover/movie?api_key=${TMDB_KEY}&language=en-US&page=${randomPage}&sort_by=popularity.desc&include_adult=false`;

      if (type === 'anime') {
          url += `&with_genres=16&with_original_language=ja`;
      } else if (type === 'animation') {
          url += `&with_genres=16&without_original_language=ja`;
      }

      if (genreId) {
          url += `&with_genres=${genreId}`;
      }

      try {
        const res = await fetch(url);
        const data = await res.json();
        
        if (data.results && data.results.length > 0) {
            const randomIndex = Math.floor(Math.random() * data.results.length);
            const tempMovie = data.results[randomIndex];
            
            // VALIDACIONES
            const isAnimation = tempMovie.genre_ids.includes(16);
            const isInBlacklist = blacklist.includes(tempMovie.id);

            if (!isInBlacklist) {
                if ((type === 'animation' || type === 'anime') && isAnimation) {
                    movie = tempMovie;
                    break; 
                } else if (type === 'real' && !isAnimation) {
                    movie = tempMovie;
                    break;
                }
            }
        }
      } catch (err) {
        console.error("Error fetching movie attempt:", attempts);
      }
      attempts++;
    }

    // Fallback mejorado: si falla el bucle, trae algo aleatorio de la pág 1 (pero no la primera)
    if (!movie) {
        const fallbackUrl = `${TMDB_URL}/discover/movie?api_key=${TMDB_KEY}&with_genres=${type !== 'real' ? '16' : (genreId || '28')}`;
        const fallbackRes = await fetch(fallbackUrl);
        const fbData = await fallbackRes.json();
        movie = fbData.results[Math.floor(Math.random() * 5) + 1];
    }

    return movie;
  }

  async getMovieById(movieId) {
    const res = await fetch(`${TMDB_URL}/movie/${movieId}?api_key=${TMDB_KEY}&language=en-US`);
    return await res.json();
  }

  async getMovieTrailer(movieId) {
    const res = await fetch(`${TMDB_URL}/movie/${movieId}/videos?api_key=${TMDB_KEY}&language=en-US`);
    const data = await res.json();
    const trailer = data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
    return trailer ? trailer.key : null;
  }

  async getMealByCategory(category) {
    const res = await fetch(`${MEAL_URL}/filter.php?c=${category}`);
    const data = await res.json();
    return data.meals[Math.floor(Math.random() * data.meals.length)];
  }

  async getMealDetails(id) {
    const res = await fetch(`${MEAL_URL}/lookup.php?i=${id}`);
    const data = await res.json();
    return data.meals[0];
  }
}