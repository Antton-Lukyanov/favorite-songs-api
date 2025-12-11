const express = require('express');
const router = express.Router();
const songsController = require('../controllers/songsController');

// GET все песни
router.get('/', songsController.getAllSongs);
// GET песню по ID
router.get('/:id', songsController.getSongById);
// POST добавить новую песню
router.post('/', songsController.addSong);
// PUT обновить песню по ID
router.put('/:id', songsController.updateSong);
// DELETE удалить песню по ID
router.delete('/:id', songsController.deleteSong);
// GET топ песен
router.get('/top', songsController.getTopSongs);

module.exports = router;