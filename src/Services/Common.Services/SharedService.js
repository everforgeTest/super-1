const { v4: uuidv4 } = require("uuid");
const EventEmitter = require("events");

class SharedService {
  static context = null;
  static nplEventEmitter = new EventEmitter();

  static generateUUID() { return uuidv4(); }

  static getUtcISOStringFromUnixTimestamp(milliseconds) {
    const date = new Date(milliseconds);
    return date.toISOString();
  }

  static getCurrentTimestamp() {
    return this.getUtcISOStringFromUnixTimestamp(this.context.timestamp);
  }

  static paginate(data, page, perPage) {
    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;
    const paginatedData = data.slice(startIndex, endIndex);
    return { data: paginatedData, page, totalPages: Math.ceil(data.length / perPage) };
  }
}

module.exports = { SharedService };
