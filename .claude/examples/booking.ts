import express from 'express';
import { Pool } from 'pg';
const app = express();
const db = new Pool();
app.get('/bookings', async (req, res) => {
  const result = await db.query(`SELECT * FROM bookings WHERE user_name = '${req.query.name}'`);
  res.json(result.rows);
});