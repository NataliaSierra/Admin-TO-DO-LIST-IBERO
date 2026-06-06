const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// GET - obtener todas las tareas
app.get('/todos', (req, res) => {
  const sql = 'SELECT * FROM todos ORDER BY completada ASC, created_at DESC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener las tareas' });
    res.json(results);
  });
});

// GET - obtener tarea por id
app.get('/todos/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM todos WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener la tarea' });
    if (!results.length) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(results[0]);
  });
});

// POST - crear tarea
app.post('/todos', (req, res) => {
  const { titulo, descripcion, prioridad, fecha_vencimiento } = req.body;

  if (!titulo?.trim()) {
    return res.status(400).json({ error: 'El título es requerido' });
  }

  const prioridadValida = ['alta', 'media', 'baja'].includes(prioridad) ? prioridad : 'media';
  const sql = 'INSERT INTO todos (titulo, descripcion, prioridad, fecha_vencimiento) VALUES (?,?,?,?)';

  db.query(
    sql,
    [titulo.trim(), descripcion?.trim() || null, prioridadValida, fecha_vencimiento || null],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Error al crear la tarea' });
      res.status(201).json({
        id: result.insertId,
        titulo: titulo.trim(),
        descripcion: descripcion?.trim() || null,
        completada: 0,
        prioridad: prioridadValida,
        fecha_vencimiento: fecha_vencimiento || null,
        created_at: new Date().toISOString()
      });
    }
  );
});

// PUT - actualizar tarea
app.put('/todos/:id', (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, prioridad, fecha_vencimiento } = req.body;

  if (!titulo?.trim()) {
    return res.status(400).json({ error: 'El título es requerido' });
  }

  const prioridadValida = ['alta', 'media', 'baja'].includes(prioridad) ? prioridad : 'media';
  const sql = 'UPDATE todos SET titulo=?, descripcion=?, prioridad=?, fecha_vencimiento=? WHERE id=?';

  db.query(
    sql,
    [titulo.trim(), descripcion?.trim() || null, prioridadValida, fecha_vencimiento || null, id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar la tarea' });
      res.json({ message: 'Tarea actualizada' });
    }
  );
});

// PATCH - alternar estado completada/pendiente
app.patch('/todos/:id/toggle', (req, res) => {
  const { id } = req.params;
  db.query('UPDATE todos SET completada = NOT completada WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al cambiar estado' });
    db.query('SELECT completada FROM todos WHERE id = ?', [id], (err2, results) => {
      if (err2 || !results.length) return res.status(500).json({ error: 'Error al leer estado' });
      res.json({ completada: results[0].completada === 1 });
    });
  });
});

// DELETE - eliminar tarea
app.delete('/todos/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM todos WHERE id=?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar la tarea' });
    res.json({ message: 'Tarea eliminada' });
  });
});

app.listen(3000, () => {
  console.log('Servidor backend escuchando en el puerto 3000');
});
