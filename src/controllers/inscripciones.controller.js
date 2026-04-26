const pool = require('../config/db');

async function inscribir(req, res, next) {
  const { usuario_id, taller_id } = req.body;
  try {
    const cupo = await pool.query(
      `SELECT cupo_total,
              (SELECT COUNT(*) FROM inscripciones WHERE taller_id=$1 AND estado='activa') AS inscritos
       FROM talleres WHERE id=$1`,
      [taller_id]
    );
    if (!cupo.rows.length) return res.status(404).json({ message: 'Taller no encontrado' });
    if (parseInt(cupo.rows[0].inscritos) >= cupo.rows[0].cupo_total)
      return res.status(409).json({ message: 'Sin cupo disponible' });

    const result = await pool.query(
      `INSERT INTO inscripciones (usuario_id, taller_id) VALUES ($1,$2)
       ON CONFLICT (usuario_id, taller_id) DO NOTHING RETURNING *`,
      [usuario_id, taller_id]
    );
    if (!result.rows.length) return res.status(409).json({ message: 'Ya inscrito en este taller' });
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

async function getByTaller(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT i.*, u.nombre, u.primer_apellido, u.correo
       FROM inscripciones i JOIN usuarios u ON u.id = i.usuario_id
       WHERE i.taller_id = $1 ORDER BY i.fecha_inscripcion`,
      [req.params.taller_id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
}

async function cancelar(req, res, next) {
  try {
    await pool.query(
      `UPDATE inscripciones SET estado='cancelada' WHERE id=$1`,
      [req.params.id]
    );
    res.json({ message: 'Inscripción cancelada' });
  } catch (err) { next(err); }
}

module.exports = { inscribir, getByTaller, cancelar };
