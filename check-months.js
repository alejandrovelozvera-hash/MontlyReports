const initSqlJs = require('sql.js');
const fs = require('fs');

const dbPath = 'C:\\Users\\ASRock\\AppData\\Roaming\\monthly-design-reports\\design-reports.db';
const buffer = fs.readFileSync(dbPath);

initSqlJs().then(SQL => {
  const db = new SQL.Database(buffer);
  const designs = db.exec("SELECT DISTINCT substr(design_date, 1, 7) as mes FROM designs ORDER BY mes");
  console.log('=== MESES DISPONIBLES EN DESIGNS ===');
  console.log(JSON.stringify(designs, null, 2));
});