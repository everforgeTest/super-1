const { FileService } = require("./FileService");
const { SharedService } = require("./SharedService");
const Tables = require("../../Constants/Tables");
const ContractResponses = require("../../Constants/ContractResponses");
const settings = require("../../settings.json").settings;
const { SqliteDatabase } = require("./dbHandler").default;

class UpgradeService {
  constructor(message) {
    this.message = message;
    this.dbPath = settings.dbPath;
    this.dbContext = new SqliteDatabase(this.dbPath);
  }

  async upgradeContract() {
    const resObj = {};
    try {
      const zipData = this.message.data; // { zipBase64, version, description }
      if (!zipData || !zipData.zipBase64 || !zipData.version) {
        throw { code: ContractResponses.BAD_REQUEST, message: "Invalid upgrade payload." };
      }

      this.dbContext.open();
      const last = await this.dbContext.getLastRecord(Tables.CONTRACTVERSION);
      const currentVersion = last ? last.Version : 1.0;
      const incomingVersion = parseFloat(zipData.version);
      if (!(incomingVersion > currentVersion)) {
        throw { code: ContractResponses.FORBIDDEN, message: "Incoming version must be greater than current version." };
      }

      const zipBuffer = Buffer.from(zipData.zipBase64, "base64");
      FileService.writeFile(settings.newContractZipFileName, zipBuffer);

      const script = `#!/bin/bash\
\
! command -v unzip &>/dev/null && apt-get update && apt-get install --no-install-recommends -y unzip\
\
zip_file=\"${settings.newContractZipFileName}\"\
unzip -o -d ./ \"$zip_file\" >>/dev/null\
rm \"$zip_file\" >>/dev/null\
`;
      FileService.writeFile(settings.postExecutionScriptName, script);
      FileService.changeMode(settings.postExecutionScriptName, 0o777);

      const nowTs = SharedService.context.timestamp;
      const data = {
        Version: incomingVersion,
        Description: zipData.description || null,
        CreatedOn: nowTs,
        LastUpdatedOn: nowTs
      };
      const ins = await this.dbContext.insertValue(Tables.CONTRACTVERSION, data);
      resObj.success = { message: "Contract upgraded", id: ins.lastId, version: incomingVersion };
    } catch (e) {
      resObj.error = { code: e.code || ContractResponses.INTERNAL_SERVER_ERROR, message: e.message || "Upgrade failed" };
    } finally {
      this.dbContext.close();
    }
    return resObj;
  }
}

module.exports = { UpgradeService };
