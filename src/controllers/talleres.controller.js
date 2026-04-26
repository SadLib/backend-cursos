const pool = require('../config/db');

async function getAll(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT t.*, array_agg(DISTINCT jsonb_build_object('id', u.id, 'nombre', u.nombre || ' ' || u.primer_apellido)) AS instructores
       FROM talleres t
       LEFT JOIN taller_instructor ti ON ti.taller_id = t.id
       LEFT JOIN instructores i ON i.id = ti.instructor_id
       LEFT JOIN usuarios u ON u.id = i.usuario_id
       GROUP BY t.id ORDER BY t.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const [taller, temario, instructores] = await Promise.all([
      pool.query('SELECT * FROM talleres WHERE id=$1', [req.params.id]),
      pool.query('SELECT orden, tema FROM temario WHERE taller_id=$1 ORDER BY orden', [req.params.id]),
      pool.query(
        `SELECT u.id, u.nombre, u.primer_apellido, i.profesion, i.especialidad
         FROM taller_instructor ti
         JOIN instructores i ON i.id = ti.instructor_id
         JOIN usuarios u ON u.id = i.usuario_id
         WHERE ti.taller_id = $1`, [req.params.id]
      ),
    ]);
    if (!taller.rows.length) return res.status(404).json({ message: 'Taller no encontrado' });
    res.json({ ...taller.rows[0], temario: temario.rows, instructores: instructores.rows });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  const {
    nombre, descripcion, detalles, imagen_url, modalidad, ubicacion,
    fecha_inicio, fecha_fin, hora_inicio, hora_fin, numero_sesiones, cupo_total
  } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO talleres (nombre, descripcion, detalles, imagen_url, modalidad, ubicacion,
       fecha_inicio, fecha_fin, hora_inicio, hora_fin, numero_sesiones, cupo_total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [nombre, descripcion, detalles, imagen_url, modalidad, ubicacion,
       fecha_inicio, fecha_fin, hora_inicio, hora_fin, numero_sesiones, cupo_total]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  const {
    nombre, descripcion, detalles, imagen_url, modalidad, ubicacion,
    fecha_inicio, fecha_fin, hora_inicio, hora_fin, numero_sesiones, cupo_total, estado
  } = req.body;
  try {
    const result = await pool.query(
      `UPDATE talleres SET nombre=$1, descripcion=$2, detalles=$3, imagen_url=$4, modalidad=$5,
       ubicacion=$6, fecha_inicio=$7, fecha_fin=$8, hora_inicio=$9, hora_fin=$10,
       numero_sesiones=$11, cupo_total=$12, estado=$13, updated_at=CURRENT_TIMESTAMP
       WHERE id=$14 RETURNING *`,
      [nombre, descripcion, detalles, imagen_url, modalidad, ubicacion,
       fecha_inicio, fecha_fin, hora_inicio, hora_fin, numero_sesiones, cupo_total, estado, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Taller no encontrado' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await pool.query('DELETE FROM talleres WHERE id=$1', [req.params.id]);
    res.json({ message: 'Taller eliminado' });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, update, remove };
