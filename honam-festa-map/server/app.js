// server/app.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const festivalsRoute = require('./routes/festivals');
const authRoute      = require('./routes/auth');
const photosRoute    = require('./routes/photos');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 정적 파일: 클라이언트
app.use(express.static(path.join(__dirname, '../client')));
// 정적 파일: 업로드된 이미지
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API
app.use('/api/festivals', festivalsRoute);
app.use('/api/auth',      authRoute);
app.use('/api/photos',    photosRoute);

// 헬스체크
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || '서버 오류' });
});

app.listen(PORT, () => {
  console.log(`✓ Honam Festa Map 서버 실행 중: http://localhost:${PORT}`);
});
