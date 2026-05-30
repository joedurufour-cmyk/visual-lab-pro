import express from 'express';
import db from '../db';

const router = express.Router();

// Get all logs for user
router.get('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'anonymous';
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;
  
  db.all(
    'SELECT * FROM logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [userId, limit, offset],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Create log
router.post('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'anonymous';
  const log = req.body;
  
  const sql = `INSERT INTO logs 
    (user_id, prompt, result, status, chaos, stylize, ar, tags, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  const params = [
    userId, log.prompt, log.result, log.status,
    log.chaos, log.stylize, log.ar,
    JSON.stringify(log.tags), log.notes
  ];
  
  db.run(sql, params, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, ...log });
  });
});

// Update log status
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { status, result, notes } = req.body;
  
  db.run(
    'UPDATE logs SET status = ?, result = ?, notes = ? WHERE id = ?',
    [status, result, notes, id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// Delete log
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM logs WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Export logs
router.get('/export/all', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'anonymous';
  db.all('SELECT * FROM logs WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="logs-export.json"');
    res.json(rows);
  });
});

export default router;
