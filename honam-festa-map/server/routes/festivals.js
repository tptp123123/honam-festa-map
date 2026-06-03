// server/routes/festivals.js
const express = require('express');
const pool = require('../db/connection');

const router = express.Router();

// GET /api/festivals  - 전체 또는 region 필터
router.get('/', async (req, res) => {
  try {
    const { region } = req.query;
    let sql = 'SELECT * FROM festivals';
    const params = [];
    if (region) {
      sql += ' WHERE region = ?';
      params.push(region);
    }
    sql += ' ORDER BY start_date ASC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB 조회 실패' });
  }
});

// GET /api/festivals/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM festivals WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: '축제를 찾을 수 없습니다.' });
    }
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB 조회 실패' });
  }
});

// GET /api/festivals/region/:region  - 지역명으로 묶어서
router.get('/region/:region', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM festivals WHERE region = ? ORDER BY start_date ASC',
      [req.params.region]
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB 조회 실패' });
  }
});

module.exports = router;
