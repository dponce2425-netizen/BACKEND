const {Pool} = require('pg')
const dotenv = require('dotenv')
dotenv.config()

const conexion = new Pool  ({
    user: process.env.USUARIO,
    password: process.env.PASSWORD,
    host: process.env.HOST,
    port: process.env.PORT,
    database: process.env.DATABASE
})

module.exports = conexion