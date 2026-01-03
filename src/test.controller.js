const conexionDB = require("./db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "gestions-invent2026";

/* =========================
   USUARIOS
========================= */

// Crear usuario
const user_new = async (req, res) => {
  const { nombre, apellido, email, pass } = req.body;

  if (!nombre || !apellido || !email || !pass) {
    return res.status(400).json({ message: "Todos los campos son obligatorios" });
  }

  try {
    const existe = await conexionDB.query(
      "SELECT 1 FROM Usuario WHERE email = $1",
      [email]
    );

    if (existe.rowCount > 0) {
      return res.status(409).json({ message: "El email ya está registrado" });
    }

    const hash = await bcrypt.hash(pass, 10);

    const result = await conexionDB.query(
      `INSERT INTO Usuario (nombre, apellido, email, pass)
       VALUES ($1,$2,$3,$4)
       RETURNING id_usuario, nombre, apellido, email`,
      [nombre, apellido, email, hash]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login
const query_user_data = async (req, res) => {
  const { email, pass } = req.body;

  try {
    const result = await conexionDB.query(
      "SELECT * FROM Usuario WHERE email = $1",
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ message: "Credenciales incorrectas" });
    }

    const usuario = result.rows[0];
    const match = await bcrypt.compare(pass, usuario.pass);

    if (!match) {
      return res.status(401).json({ message: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, email: usuario.email },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({ token, usuario });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Listar usuarios
const listarUsuarios = async (req, res) => {
  const result = await conexionDB.query(
    "SELECT id_usuario, nombre, apellido, email, fecha_registro FROM Usuario"
  );
  res.json(result.rows);
};

// Editar usuario
const editarUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, email } = req.body;

  const result = await conexionDB.query(
    `UPDATE Usuario
     SET nombre=$1, apellido=$2, email=$3
     WHERE id_usuario=$4
     RETURNING *`,
    [nombre, apellido, email, id]
  );

  res.json(result.rows[0]);
};

// Eliminar usuario
const eliminarUsuario = async (req, res) => {
  const { id } = req.params;
  await conexionDB.query(
    "DELETE FROM Usuario WHERE id_usuario = $1",
    [id]
  );
  res.json({ message: "Usuario eliminado" });
};

/* =========================
   CATEGORÍAS
========================= */

const category_new = async (req, res) => {
  const { id_categoria, nombre_categoria, descripcion } = req.body;

  const result = await conexionDB.query(
    `INSERT INTO Categoria (id_categoria, nombre_categoria, descripcion)
     VALUES ($1,$2,$3)
     RETURNING *`,
    [id_categoria, nombre_categoria, descripcion]
  );

  res.json(result.rows[0]);
};

const category_list = async (req, res) => {
  const result = await conexionDB.query(
    "SELECT id_categoria, nombre_categoria FROM Categoria ORDER BY nombre_categoria"
  );
  res.json(result.rows);
};

/* =========================
   PRODUCTOS
========================= */

const product_new = async (req, res) => {
  const {
    id_producto,
    id_categoria,
    nombre_producto,
    descripcion,
    precio,
    stock,
    estado,
  } = req.body;

  const result = await conexionDB.query(
    `INSERT INTO Producto
     (id_producto, id_categoria, nombre_producto, descripcion, precio, stock, estado)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [id_producto, id_categoria, nombre_producto, descripcion, precio, stock, estado]
  );

  res.json(result.rows[0]);
};

const productos_list = async (req, res) => {
  const result = await conexionDB.query(`
    SELECT 
      p.id_producto,
      p.nombre_producto,
      p.descripcion,
      p.precio,
      p.stock,
      p.estado,
      c.nombre_categoria
    FROM Producto p
    JOIN Categoria c ON p.id_categoria = c.id_categoria
    ORDER BY p.id_producto
  `);

  res.json(result.rows);
};

const product_update = async (req, res) => {
  const { id } = req.params;
  const { nombre_producto, descripcion, precio, stock, estado } = req.body;

  const result = await conexionDB.query(
    `UPDATE Producto SET
      nombre_producto=$1,
      descripcion=$2,
      precio=$3,
      stock=$4,
      estado=$5
     WHERE id_producto=$6
     RETURNING *`,
    [nombre_producto, descripcion, precio, stock, estado, id]
  );

  res.json(result.rows[0]);
};

const product_delete = async (req, res) => {
  const { id } = req.params;
  await conexionDB.query(
    "DELETE FROM Producto WHERE id_producto=$1",
    [id]
  );
  res.json({ message: "Producto eliminado" });
};

/* =========================
   DASHBOARD
========================= */

const dashboard_data = async (req, res) => {
  try {
    const totalUsuarios = await conexionDB.query(
      "SELECT COUNT(*) FROM Usuario"
    );

    const totalCategorias = await conexionDB.query(
      "SELECT COUNT(*) FROM Categoria"
    );

    const totalProductos = await conexionDB.query(
      "SELECT COUNT(*) FROM Producto"
    );

    const productosStockBajo = await conexionDB.query(
      "SELECT COUNT(*) FROM Producto WHERE stock <= 5"
    );

    const productosSinStock = await conexionDB.query(
      "SELECT COUNT(*) FROM Producto WHERE stock = 0"
    );

    const ultimosProductos = await conexionDB.query(
      `SELECT nombre_producto, stock
       FROM Producto
       ORDER BY id_producto DESC
       LIMIT 5`
    );

    const ultimosUsuarios = await conexionDB.query(
      `SELECT nombre, apellido
       FROM Usuario
       ORDER BY id_usuario DESC
       LIMIT 5`
    );

    res.json({
      totalUsuarios: Number(totalUsuarios.rows[0].count),
      totalCategorias: Number(totalCategorias.rows[0].count),
      totalProductos: Number(totalProductos.rows[0].count),
      productosStockBajo: Number(productosStockBajo.rows[0].count),
      productosSinStock: Number(productosSinStock.rows[0].count),
      ultimosProductos: ultimosProductos.rows,
      ultimosUsuarios: ultimosUsuarios.rows
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al cargar dashboard" });
  }
};



/* =========================
   MOVIMIENTOS
========================= */

const movimiento_new = async (req, res) => {
  const { tipo_movimiento, cantidad, observacion, id_usuario, id_producto } = req.body;

  try {
    // Obtener stock actual
    const producto = await conexionDB.query(
      "SELECT stock FROM Producto WHERE id_producto = $1",
      [id_producto]
    );

    if (producto.rowCount === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    let stockActual = producto.rows[0].stock;

    // Validar salida
    if (!tipo_movimiento && cantidad > stockActual) {
      return res.status(400).json({
        error: "Stock insuficiente para realizar la salida",
      });
    }

    // Calcular nuevo stock
    const nuevoStock = tipo_movimiento
      ? stockActual + cantidad
      : stockActual - cantidad;

    // Registrar movimiento
    const movimiento = await conexionDB.query(
      `INSERT INTO Movimiento
       (tipo_movimiento, cantidad, fecha, observacion, id_usuario, id_producto)
       VALUES ($1,$2,NOW(),$3,$4,$5)
       RETURNING *`,
      [tipo_movimiento, cantidad, observacion, id_usuario, id_producto]
    );

    // Actualizar stock
    await conexionDB.query(
      "UPDATE Producto SET stock = $1 WHERE id_producto = $2",
      [nuevoStock, id_producto]
    );

    res.status(201).json(movimiento.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al registrar movimiento" });
  }
};


const movimientos_list = async (req, res) => {
  const result = await conexionDB.query(`
    SELECT 
      m.id_movimiento,
      m.tipo_movimiento,
      m.cantidad,
      m.fecha,
      m.observacion,
      p.nombre_producto,
      u.nombre || ' ' || u.apellido AS usuario
    FROM Movimiento m
    JOIN Producto p ON m.id_producto = p.id_producto
    JOIN Usuario u ON m.id_usuario = u.id_usuario
    ORDER BY m.fecha DESC
  `);

  res.json(result.rows);
};

const movimiento_update = async (req, res) => {
  const { id } = req.params;
  const { tipo_movimiento, cantidad, observacion } = req.body;

  const result = await conexionDB.query(
    `UPDATE Movimiento
     SET tipo_movimiento=$1, cantidad=$2, observacion=$3
     WHERE id_movimiento=$4
     RETURNING *`,
    [tipo_movimiento, cantidad, observacion, id]
  );

  res.json(result.rows[0]);
};

const movimiento_delete = async (req, res) => {
  const { id } = req.params;
  await conexionDB.query(
    "DELETE FROM Movimiento WHERE id_movimiento=$1",
    [id]
  );
  res.json({ message: "Movimiento eliminado" });
};

/* ========================= */

module.exports = {
  user_new,
  query_user_data,
  listarUsuarios,
  editarUsuario,
  eliminarUsuario,
  category_new,
  category_list,
  product_new,
  productos_list,
  product_update,
  product_delete,
  dashboard_data,
  movimiento_new,
  movimientos_list,
  movimiento_update,
  movimiento_delete,
};
