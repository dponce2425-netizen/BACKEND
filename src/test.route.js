const {Router} = require('express')
const {user_new, query_user_data, category_new, product_new, category_list, productos_list, product_update, product_delete, listarUsuarios, editarUsuario, eliminarUsuario, dashboard_data, movimiento_new, movimientos_list, movimiento_update, movimiento_delete} = require('./test.controller')

const rt = Router()

rt.post('/registro', user_new)
rt.post('/login', query_user_data)
rt.post('/categorias', category_new)
rt.get('/categorias', category_list)
rt.post('/productos', product_new)
rt.get('/productos', productos_list)
rt.put('/productos/:id', product_update)
rt.delete('/productos/:id', product_delete)
rt.get('/usuarios', listarUsuarios);
rt.put('/usuarios/:id', editarUsuario);
rt.delete('/usuarios/:id', eliminarUsuario);
rt.get("/dashboard/resumen", dashboard_data)
rt.post('/movimientos', movimiento_new)
rt.get('/movimientos', movimientos_list)
rt.put('/movimientos/:id', movimiento_update)
rt.delete('/movimientos/:id',movimiento_delete )

module.exports = rt


