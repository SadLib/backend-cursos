const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ message: 'Token requerido' });

  const token = header.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Formato: Bearer <token>' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.rol))
      return res.status(403).json({ message: 'Acceso denegado' });
    next();
  };
}

module.exports = { verifyToken, requireRole };
