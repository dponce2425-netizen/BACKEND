const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const rt = require('./src/test.route')

const aplication = express()

// Middlewares
aplication.use(morgan('dev'))
aplication.use(cors({
    origin: 'http://localhost:5173', // URL de tu frontend Vite
    credentials: true
}))
aplication.use(express.json())

// Rutas
aplication.use(rt)

// Iniciar servidor
aplication.listen(3000, () => {
    console.log('Corriendo servidor en http://localhost:3000')
})