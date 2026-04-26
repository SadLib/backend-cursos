const pool = require('../config/db');

async function getAll(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, nombre, primer_apellido, segundo_apellido, correo, telefono, activo, created_at
       FROM usuarios ORDER BY id`
    );
    res.json(result.rows);
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, nombre, primer_apellido, segundo_apellido, correo, telefono, foto_url, activo, created_at
       FROM usuarios WHERE id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  const { nombre, primer_apellido, segundo_apellido, telefono, foto_url } = req.body;
  try {
    const result = await pool.query(
      `UPDATE usuarios SET nombre=$1, primer_apellido=$2, segundo_apellido=$3,
       telefono=$4, foto_url=$5, updated_at=CURRENT_TIMESTAMP
       WHERE id=$6 RETURNING id, nombre, correo`,
      [nombre, primer_apellido, segundo_apellido, telefono, foto_url, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

async function deactivate(req, res, next) {
  try {
    await pool.query('UPDATE usuarios SET activo=false WHERE id=$1', [req.params.id]);
    res.json({ message: 'Usuario desactivado' });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, update, deactivate };
