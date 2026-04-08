const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const Tables = require("../Constants/Tables");
const settings = require("../settings.json").settings;

class DBInitializer {
  static async init() {
    if (!fs.existsSync(settings.dbPath)) {
      const db = new sqlite3.Database(settings.dbPath);
      await runQuery(db, `CREATE TABLE IF NOT EXISTS ${Tables.CONTRACTVERSION} (\
        Id INTEGER PRIMARY KEY AUTOINCREMENT,\
        Version FLOAT NOT NULL,\
        Description TEXT,\
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,\
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP\
      )`);
      await runQuery(db, `CREATE TABLE IF NOT EXISTS ${Tables.PRODUCT} (\
        Id INTEGER PRIMARY KEY AUTOINCREMENT,\
        Name TEXT NOT NULL,\
        Price REAL NOT NULL,\
        Stock INTEGER DEFAULT 0,\
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,\
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP\
      )`);
      await runQuery(db, `CREATE TABLE IF NOT EXISTS ${Tables.ORDER} (\
        Id INTEGER PRIMARY KEY AUTOINCREMENT,\
        Total REAL DEFAULT 0,\
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,\
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP\
      )`);
      await runQuery(db, `CREATE TABLE IF NOT EXISTS ${Tables.ORDERITEM} (\
        Id INTEGER PRIMARY KEY AUTOINCREMENT,\
        OrderId INTEGER NOT NULL,\
        ProductId INTEGER NOT NULL,\
        Quantity INTEGER NOT NULL,\
        UnitPrice REAL NOT NULL,\
        FOREIGN KEY(OrderId) REFERENCES ${Tables.ORDER}(Id),\
        FOREIGN KEY(ProductId) REFERENCES ${Tables.PRODUCT}(Id)\
      )`);
      db.close();
    }

    // run additional SQL scripts (if any)
    if (fs.existsSync(settings.dbScriptsFolderPath)) {
      const folders = fs.readdirSync(settings.dbScriptsFolderPath).sort();
      for (const folder of folders) {
        const folderPath = path.join(settings.dbScriptsFolderPath, folder);
        if (fs.statSync(folderPath).isDirectory()) {
          const files = fs.readdirSync(folderPath).filter(f => /\.sql$/i.test(f)).sort();
          if (files.length) {
            const db = new sqlite3.Database(settings.dbPath);
            for (const f of files) {
              const full = path.join(folderPath, f);
              const sqlContent = fs.readFileSync(full, "utf8");
              const statements = sqlContent.split(";").map(s => s.split(/\?\
/).map(line => line.trim().startsWith("--") ? "" : line).join("\
")).filter(s => s.trim() !== "");
              for (const st of statements) {
                try { /* eslint-disable no-await-in-loop */ await runQuery(db, st); } catch (e) { /* log and continue */ }
              }
            }
            db.close();
          }
        }
      }
    }
  }
}

function runQuery(db, query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) return reject(err);
      resolve({ lastId: this.lastID, changes: this.changes });
    });
  });
}

module.exports = { DBInitializer };
