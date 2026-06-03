// server/db/seed.js
// 사용: node server/db/seed.js
// schema.sql을 실행하고 festivals.json을 DB에 주입한다.

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function main() {
  const schemaSQL = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
  );

  // 스키마 실행은 multipleStatements 필요
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4_unicode_ci'
  });

  console.log('▶ 스키마 적용 중...');
  await conn.query(schemaSQL);
  console.log('✓ 스키마 적용 완료');

  await conn.changeUser({ database: process.env.DB_NAME || 'honam_festa' });
  await conn.query("SET NAMES utf8mb4");   
  const festivalsPath = path.join(__dirname, '../../client/data/festivals.json');
  const festivals = JSON.parse(fs.readFileSync(festivalsPath, 'utf8'));

  console.log(`▶ 축제 ${festivals.length}건 주입 중...`);
  for (const f of festivals) {
    await conn.execute(
      `INSERT INTO festivals
        (id, name, region, region_code, start_date, end_date,
         venue, lat, lng, parking, schedule_json, thumbnail,
         official_url, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name=VALUES(name), start_date=VALUES(start_date), end_date=VALUES(end_date),
         venue=VALUES(venue), lat=VALUES(lat), lng=VALUES(lng),
         parking=VALUES(parking), schedule_json=VALUES(schedule_json),
         thumbnail=VALUES(thumbnail), official_url=VALUES(official_url),
         description=VALUES(description)`,
      [
        f.id, f.name, f.region, f.regionCode || null,
        f.period.start, f.period.end,
        f.venue, f.coords.lat, f.coords.lng,
        f.parking, JSON.stringify(f.schedule),
        f.thumbnail, f.officialUrl, f.description
      ]
    );
  }
  console.log('✓ 축제 데이터 주입 완료');

  await conn.end();
  console.log('🎉 seed 완료');
}

main().catch(err => {
  console.error('❌ seed 실패:', err);
  process.exit(1);
});
