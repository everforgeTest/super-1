const sqlite3 = require("sqlite3").verbose();

const DataTypes = {
  TEXT: "TEXT",
  INTEGER: "INTEGER",
  NULL: "NULL"
};

class SqliteDatabase {
  constructor(dbFile) {
    this.dbFile = dbFile;
    this.openConnections = 0;
    this.db = null;
  }

  open() {
    if (this.openConnections <= 0) {
      this.db = new sqlite3.Database(this.dbFile);
      this.openConnections = 1;
    } else this.openConnections++;
  }

  close() {
    if (this.openConnections <= 1) {
      if (this.db) this.db.close();
      this.db = null;
      this.openConnections = 0;
    } else this.openConnections--;
  }

  async runSelectQuery(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(query, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  }

  async runQuery(query, params = null) {
    return new Promise((resolve, reject) => {
      this.db.run(query, params ? params : [], function (err) {
        if (err) return reject(err);
        resolve({ lastId: this.lastID, changes: this.changes });
      });
    });
  }

  async getLastRecord(tableName) {
    const query = `SELECT * FROM ${tableName} ORDER BY Id DESC LIMIT 1`;
    return new Promise((resolve, reject) => {
      this.db.get(query, (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  async insertValue(tableName, value) {
    return this.insertValues(tableName, [value]);
  }

  async insertValues(tableName, values) {
    if (!this.db) throw new Error("Database connection is not open.");
    if (!values.length) return { lastId: 0, changes: 0 };
    const columnNames = Object.keys(values[0]);
    let rowValueStr = "";
    const rowValues = [];
    for (const val of values) {
      rowValueStr += "(";
      for (const columnName of columnNames) {
        rowValueStr += "?,";
        rowValues.push(val[columnName] !== undefined ? val[columnName] : null);
      }
      rowValueStr = rowValueStr.slice(0, -1) + "),";
    }
    rowValueStr = rowValueStr.slice(0, -1);
    const query = `INSERT INTO ${tableName}(${columnNames.join(", ")}) VALUES ${rowValueStr}`;
    return this.runQuery(query, rowValues);
  }

  async updateValue(tableName, value, filter = null) {
    if (!this.db) throw new Error("Database connection is not open.");
    const columnNames = Object.keys(value);
    let valueStr = "";
    const values = [];
    for (const columnName of columnNames) {
      valueStr += `${columnName} = ?,`;
      values.push(value[columnName] !== undefined ? value[columnName] : null);
    }
    valueStr = valueStr.slice(0, -1);
    let filterStr = "1";
    if (filter) {
      const fcols = Object.keys(filter);
      filterStr = fcols.map(c => `${c} = ?`).join(" AND ");
      for (const c of fcols) values.push(filter[c] !== undefined ? filter[c] : null);
    }
    const query = `UPDATE ${tableName} SET ${valueStr} WHERE ${filterStr};`;
    return this.runQuery(query, values);
  }

  async deleteValues(tableName, filter = null) {
    if (!this.db) throw new Error("Database connection is not open.");
    const values = [];
    let filterStr = "1";
    if (filter) {
      const fcols = Object.keys(filter);
      filterStr = fcols.map(c => `${c} = ?`).join(" AND ");
      for (const c of fcols) values.push(filter[c] !== undefined ? filter[c] : null);
    }
    const query = `DELETE FROM ${tableName} WHERE ${filterStr};`;
    return this.runQuery(query, values);
  }

  async findById(tableName, id) {
    if (!this.db) throw new Error("Database connection is not open.");
    const query = `SELECT * FROM ${tableName} WHERE Id = ?`;
    return new Promise((resolve, reject) => {
      this.db.get(query, [id], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }
}

module.exports = {
  default: {
    SqliteDatabase,
    DataTypes
  }
};
