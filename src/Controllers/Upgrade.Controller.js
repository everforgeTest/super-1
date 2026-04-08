const { UpgradeService } = require("../Services/Common.Services/Upgrade.Service");
const ContractResponses = require("../Constants/ContractResponses");
const nacl = require("tweetnacl");

function hexToUint8(hex) {
  return new Uint8Array(hex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
}

function isMaintainer(userPubKeyHex) {
  const expected = (process.env.MAINTAINER_PUBKEY || "").toLowerCase();
  return userPubKeyHex && expected && userPubKeyHex.toLowerCase() === expected;
}

class UpgradeController {
  constructor(message) {
    this.message = message;
    this.service = new UpgradeService(message);
  }

  async handleRequest() {
    try {
      const userPk = (this.message.userPubKey || "").toString();
      if (!isMaintainer(userPk)) {
        return { error: { code: ContractResponses.UNAUTHORIZED, message: "Unauthorized" } };
      }

      // Dual auth: verify signature
      const d = this.message.data || {};
      if (!d.zipBase64 || !d.zipSignatureHex) {
        return { error: { code: ContractResponses.BAD_REQUEST, message: "Missing zip/signature" } };
      }
      const zipBuffer = Buffer.from(d.zipBase64, "base64");
      const sig = hexToUint8(d.zipSignatureHex);
      const pub = hexToUint8(userPk);
      const verified = nacl.sign.detached.verify(new Uint8Array(zipBuffer), sig, pub);
      if (!verified) {
        return { error: { code: ContractResponses.UNAUTHORIZED, message: "Signature verification failed" } };
      }

      if (this.message.Action === "UpgradeContract") {
        return await this.service.upgradeContract();
      }
      return { error: { code: ContractResponses.BAD_REQUEST, message: "Invalid action" } };
    } catch (e) {
      return { error: { code: e.code || ContractResponses.INTERNAL_SERVER_ERROR, message: e.message || "Upgrade error" } };
    }
  }
}

module.exports = { UpgradeController };
