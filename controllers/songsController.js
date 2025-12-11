const fs = require('fs').promises;
const path = require('path');

const songsFilePath = path.join(__dirname, '../data/songs.json');

// Чтение песен из файла
const readSongsFile = async () => {
    try {
        const data = await fs.readFile(songsFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

// Запись песен в файл
const writeSongsFile = async (songs) => {
    await fs.writeFile(songsFilePath, JSON.stringify(songs, null, 2));
};

// Получить все песни
exports.getAllSongs = async (req, res) => {
    try {
        const songs = await readSongsFile();
        res.json({
            success: true,
            count: songs.length,
            data: songs
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка при получении песен' 
        });
    }
};

// Получить песню по ID
exports.getSongById = async (req, res) => {
    try {
        const songs = await readSongsFile();
        const song = songs.find(s => s.id === parseInt(req.params.id));
        
        if (!song) {
            return res.status(404).json({ 
                success: false, 
                error: 'Песня не найдена' 
            });
        }
        
        res.json({ success: true, data: song });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка при получении песни' 
        });
    }
};

// Добавить новую песню
exports.addSong = async (req, res) => {
    try {
        const { title, artist, genre, rating } = req.body;
        
        if (!title || !artist) {
            return res.status(400).json({ 
                success: false, 
                error: 'Заполните название и исполнителя' 
            });
        }
        
        const songs = await readSongsFile();
        
        const newSong = {
            id: songs.length > 0 ? Math.max(...songs.map(s => s.id)) + 1 : 1,
            title,
            artist,
            genre: genre || 'Неизвестно',
            rating: rating || 5,
            addedDate: new Date().toISOString().split('T')[0]
        };
        
        songs.push(newSong);
        await writeSongsFile(songs);
        
        res.status(201).json({ 
            success: true, 
            message: 'Песня добавлена', 
            data: newSong 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка при добавлении песни' 
        });
    }
};

// Обновить песню
exports.updateSong = async (req, res) => {
    try {
        const songs = await readSongsFile();
        const songIndex = songs.findIndex(s => s.id === parseInt(req.params.id));
        
        if (songIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Песня не найдена' 
            });
        }
        
        const updatedSong = {
            ...songs[songIndex],
            ...req.body
        };
        
        songs[songIndex] = updatedSong;
        await writeSongsFile(songs);
        
        res.json({ 
            success: true, 
            message: 'Песня обновлена', 
            data: updatedSong 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка при обновлении песни' 
        });
    }
};

// Удалить песню
exports.deleteSong = async (req, res) => {
    try {
        const songs = await readSongsFile();
        const songIndex = songs.findIndex(s => s.id === parseInt(req.params.id));
        
        if (songIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Песня не найдена' 
            });
        }
        
        const deletedSong = songs.splice(songIndex, 1)[0];
        await writeSongsFile(songs);
        
        res.json({ 
            success: true, 
            message: 'Песня удалена', 
            data: deletedSong 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка при удалении песни' 
        });
    }
};

// Получить топ песен
exports.getTopSongs = async (req, res) => {
    try {
        let songs = await readSongsFile();
        const limit = parseInt(req.query.limit) || 3;
        
        songs.sort((a, b) => b.rating - a.rating);
        const topSongs = songs.slice(0, limit);
        
        res.json({
            success: true,
            limit,
            data: topSongs
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка при получении топ песен' 
        });
    }
};