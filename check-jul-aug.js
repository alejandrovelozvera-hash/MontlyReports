const initSqlJs = require('sql.js');
const fs = require('fs');

const dbPath = 'C:\\Users\\ASRock\\AppData\\Roaming\\monthly-design-reports\\design-reports.db';
const buffer = fs.readFileSync(dbPath);

initSqlJs().then(SQL => {
  const db = new SQL.Database(buffer);
  const designs = db.exec("SELECT d.*, c.name as client_name FROM designs d JOIN clients c ON c.id = d.client_id WHERE substr(d.design_date, 1, 7) IN ('2026-07', '2026-08') ORDER BY d.design_date");
  console.log('=== DESIGNS JULIO/AGOSTO 2026 ===');
  console.log(JSON.stringify(designs, null, 2));
});