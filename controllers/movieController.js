const axios = require('axios');
const db = require('../models/db');
require('dotenv').config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
console.log("TMDB API KEY:", process.env.TMDB_API_KEY);

const populateMovies = async (req, res) => {
  try {
    let totalFetched = 0;

    for (let page = 1; page <= 25; page++) {
      const response = await axios.get('https://api.themoviedb.org/3/discover/movie', {
        params: {
          api_key: TMDB_API_KEY,
          page,
        },
      });

      const movies = response.data.results;

      for (const movie of movies) {
        const detailRes = await axios.get(`https://api.themoviedb.org/3/movie/${movie.id}`, {
          params: { api_key: TMDB_API_KEY },
        });

        const creditRes = await axios.get(`https://api.themoviedb.org/3/movie/${movie.id}/credits`, {
          params: { api_key: TMDB_API_KEY },
        });

        const details = detailRes.data;
        const castList = creditRes.data.cast.slice(0, 5); // Top 5 cast only

        // Insert movie
        await db.query(
          `INSERT INTO movies (id, title, overview, release_date, popularity, vote_average, vote_count, revenue)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (id) DO NOTHING`,
          [
            details.id,
            details.title,
            details.overview,
            details.release_date,
            details.popularity,
            details.vote_average,
            details.vote_count,
            details.revenue,
          ]
        );

        // Insert genres
        for (const genre of details.genres) {
          await db.query(
            `INSERT INTO genres (id, name) VALUES ($1, $2)
             ON CONFLICT (id) DO NOTHING`,
            [genre.id, genre.name]
          );

          await db.query(
            `INSERT INTO movie_genres (movie_id, genre_id) VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [details.id, genre.id]
          );
        }

        // Insert cast
        for (const actor of castList) {
          await db.query(
            `INSERT INTO actors (id, name, character, profile_path)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (id) DO NOTHING`,
            [actor.id, actor.name, actor.character, actor.profile_path]
          );

          await db.query(
            `INSERT INTO movie_cast (movie_id, cast_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [details.id, actor.id]
          );
        }

        totalFetched++;
        if (totalFetched >= 500) break;
      }

      if (totalFetched >= 500) break;
    }

    res.json({ message: `${totalFetched} movies populated successfully` });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: 'Failed to populate movies from TMDB' });
  }
};


const getMovies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      year,
      genres,
      without_genres,
      sortBy = 'popularity',
      sortOrder = 'desc',
    } = req.query;

    const offset = (page - 1) * limit;
    const searchLower = `%${search.toLowerCase()}%`;

    let query = `
      SELECT DISTINCT m.*
      FROM movies m
      LEFT JOIN movie_genres mg ON m.id = mg.movie_id
      WHERE LOWER(m.title) LIKE $1
    `;

    const params = [searchLower];
    let paramIndex = 2;

    if (year) {
      query += ` AND EXTRACT(YEAR FROM m.release_date) = $${paramIndex++}`;
      params.push(year);
    }

    if (genres) {
      const genreArray = genres.split(',').map(Number);
      query += ` AND mg.genre_id = ANY($${paramIndex++})`;
      params.push(genreArray);
    }

    if (without_genres) {
      const excludeGenres = without_genres.split(',').map(Number);
      query += ` AND m.id NOT IN (
        SELECT movie_id FROM movie_genres WHERE genre_id = ANY($${paramIndex++})
      )`;
      params.push(excludeGenres);
    }

    query += ` ORDER BY ${sortBy} ${sortOrder} LIMIT $${paramIndex++} OFFSET $${paramIndex}`;
    params.push(limit, offset);

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: 'Error fetching movies' });
  }
};

module.exports = { populateMovies, getMovies };
