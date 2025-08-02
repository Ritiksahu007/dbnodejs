 const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/authMiddleware');

const {
  populateMovies,
  getMovies
} = require('../controllers/movieController');

router.get('/populate', authenticate, populateMovies);
router.get('/movies', authenticate, getMovies);

module.exports = router;
