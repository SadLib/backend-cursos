const router = require('express').Router();
const ctrl = require('../controllers/usuarios.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/',        verifyToken, ctrl.getAll);
router.get('/:id',     verifyToken, ctrl.getById);
router.put('/:id',     verifyToken, ctrl.update);
router.delete('/:id',  verifyToken, ctrl.deactivate);

module.exports = router;
