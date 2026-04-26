const router = require('express').Router();
const ctrl = require('../controllers/inscripciones.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.post('/',                        verifyToken, ctrl.inscribir);
router.get('/taller/:taller_id',        verifyToken, ctrl.getByTaller);
router.patch('/:id/cancelar',           verifyToken, ctrl.cancelar);

module.exports = router;
