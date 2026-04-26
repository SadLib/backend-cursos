const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function register(req, res, next) {
  const { nombre, primer_apellido, segundo_apellido, correo, telefono, password } = req.body;
  try {
    const existe = await pool.query('SELECT id FROM usuarios WHERE correo = $1', [correo]);
    if (existe.rows.length > 0)
      return res.status(409).json({ message: 'El correo ya está registrado' });

    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO usuarios (nombre, primer_apellido, segundo_apellido, correo, telefono, password_hash)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, nombre, correo`,
      [nombre, primer_apellido, segundo_apellido, correo, telefono, password_hash]
    );
    res.status(201).json({ usuario: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  const { correo, password } = req.body;
  try {
    const result = await pool.query(
      `SELECT u.id, u.nombre, u.primer_apellido, u.password_hash, u.activo,
              array_agg(r.nombre) AS roles
       FROM usuarios u
       LEFT JOIN usuario_rol ur ON ur.usuario_id = u.id
       LEFT JOIN roles r ON r.id = ur.rol_id
       WHERE u.correo = $1
       GROUP BY u.id`,
      [correo]
    );

    const user = result.rows[0];
    if (!user) return res.status(401).json({ message: 'Credenciales incorrectas' });
    if (!user.activo) return res.status(403).json({ message: 'Cuenta desactivada' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Credenciales incorrectas' });

    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, roles: user.roles },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({ token, usuario: { id: user.id, nombre: user.nombre, roles: user.roles } });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
