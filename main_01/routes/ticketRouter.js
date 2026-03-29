const express = require('express');
const ticketController = require('../controllers/tickerController');
const router = express.Router();
const multer = require('multer');

const upload = multer({storage:multer.memoryStorage()})

router.get('/',ticketController.getAll);
router.get('/add',ticketController.renderAddForm);
router.post('/add',upload.single('img'),ticketController.addTicket);
router.post('/delete/:ticketId',ticketController.deleteTicket);
router.get('/edit/:ticketId',ticketController.renderEditForm);
router.post('/edit/:ticketId',upload.single('img'),ticketController.editTicket);
module.exports = router;