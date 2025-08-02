require('dotenv').config()
const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const movieRoutes = require('./routes/movieRoutes')
const authRoutes = require('./routes/authRoutes')

const app = express()
app.use(cors())
app.use(bodyParser.json())

app.use('/api', authRoutes)
app.use('/api', movieRoutes)

module.exports = app
