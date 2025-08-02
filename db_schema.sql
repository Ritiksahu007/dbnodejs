CREATE TABLE IF NOT EXISTS movies (
  id INTEGER PRIMARY KEY,
  title TEXT,
  overview TEXT,
  release_date DATE,
  popularity REAL,
  vote_average REAL,
  vote_count INTEGER,
  revenue BIGINT
);

CREATE TABLE IF NOT EXISTS genres (
  id INTEGER PRIMARY KEY,
  name TEXT
);

CREATE TABLE IF NOT EXISTS movie_genres (
  movie_id INTEGER,
  genre_id INTEGER,
  PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE IF NOT EXISTS actors (  -- ✅ changed from "cast"
  id INTEGER PRIMARY KEY,
  name TEXT,
  character TEXT,
  profile_path TEXT
);

CREATE TABLE IF NOT EXISTS movie_cast (
  movie_id INTEGER,
  cast_id INTEGER,
  PRIMARY KEY (movie_id, cast_id)
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
);