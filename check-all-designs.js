const initSqlJs = require('sql.js');
const fs = require('fs');

const dbPath = 'C:\\Users\\ASRock\\AppData\\Roaming\\monthly-design-reports\\design-reports.db';
const buffer = fs.readFileSync(dbPath);

initSqlJs().then(SQL => {
  const db = new SQL.Database(buffer);
  
  // Check all designs with all columns
  const designs = db.exec("SELECT id, client_id, title, design_date, file_path, created_at FROM designs ORDER BY created_at DESC");
  console.log('=== TODOS LOS DESIGNS ===');
  console.log(JSON.stringify(designs, null, 2));
  
  // Check if there are designs with different date formats
  const dates = db.exec("SELECT DISTINCT design_date, substr(design_date, 1, 10) as short_date FROM designs");
  console.log('\n=== FECHAS ÚNICAS ===');
  console.log(JSON.stringify(dates, null, 2));
});