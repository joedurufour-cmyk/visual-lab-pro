import express from 'express';
import db from '../db';

const router = express.Router();

// Get all presets for user
router.get('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'anonymous';
  db.all('SELECT * FROM presets WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map((r: any) => ({...r, config: JSON.parse(r.config)})));
  });
});

// Create preset
router.post('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'anonymous';
  const { name, config, is_duo } = req.body;
  
  db.run(
    'INSERT INTO presets (user_id, name, config, is_duo) VALUES (?, ?, ?, ?)',
    [userId, name, JSON.stringify(config), is_duo ? 1 : 0],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, name, config, is_duo });
    }
  );
});

// Delete preset
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM presets WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

export default router;
