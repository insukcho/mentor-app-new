import express from 'express';
import { Pool } from 'pg';
const app = express();
const db = new Pool();
app.get('/bookings', async (req, res) => {
  const result = await db.query(`SELECT * FROM bookings WHERE user_name = '${req.query.name}'`);
  res.json(result.rows);
});
app.get('/safe', async (req, res) => {
  const result = await db.query('SELECT * FROM bookings WHERE user_name = $1', [req.query.name]);
  res.json(result.rows);
});
app.get('/bookings/:id', async (req, res) => {
  const result = await db.query('SELECT * FROM bookings WHERE id = $1', [req.params.id]);
  res.json(result.rows[0]);
});