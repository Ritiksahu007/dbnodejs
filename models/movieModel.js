const pool = require('./db')

async function insertMovie(movie) {
  const res = await pool.query(
    `INSERT INTO movies(id, title, release_date, vote_average, vote_count, popularity, overview, original_language)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
    [movie.id, movie.title, movie.release_date, movie.vote_average, movie.vote_count, movie.popularity, movie.overview, movie.original_language]
  )
}

async function getMovies({ genre, sortBy, sortOrder, search, page, limit }) {
  const offset = (page - 1) * limit
  let baseQuery = `SELECT * FROM movies`
  let where = []
  let values = []

  if (genre) {
    values.push(genre)
    where.push(`genre_ids @> ARRAY[$${values.length}]`)
  }

  if (search) {
    values.push(`%${search.toLowerCase()}%`)
    where.push(`LOWER(title) LIKE $${values.length}`)
  }

  if (where.length > 0) {
    baseQuery += ' WHERE ' + where.join(' AND ')
  }

  if (sortBy && ['vote_average', 'vote_count', 'popularity'].includes(sortBy)) {
    baseQuery += ` ORDER BY ${sortBy} ${sortOrder || 'desc'}`
  }

  baseQuery += ` LIMIT $${values.length + 1} OFFSET $${values.length + 2}`
  values.push(limit, offset)

  const res = await pool.query(baseQuery, values)
  return res.rows
}

module.exports = { insertMovie, getMovies }
