const fs = require("fs");
const path = require("path");
const ContractService = require("./contract-service");
const nacl = require("tweetnacl");
const HotPocket = require("hotpocket-js-client");

// Usage: node index.js <contractUrl> <zipFilePath> <privateKeyHex> <version> <description>
(async () => {
  const contractUrl = process.argv[2];
  const zipPath = process.argv[3];
  const privateKeyHex = process.argv[4];
  const version = process.argv[5];
  const description = process.argv[6] || "";

  if (!contractUrl || !zipPath || !privateKeyHex || !version) {
    console.error("Usage: node index.js <contractUrl> <zipFilePath> <privateKeyHex> <version> <description>");
    process.exit(1);
  }

  const zipBuffer = fs.readFileSync(path.resolve(zipPath));
  const privBytes = new Uint8Array(privateKeyHex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
  let keypair;
  if (privBytes.length === 32) {
    keypair = nacl.sign.keyPair.fromSeed(privBytes);
  } else if (privBytes.length === 64) {
    keypair = nacl.sign.keyPair.fromSecretKey(privBytes);
  } else {
    console.error("privateKeyHex must be 32-byte seed (64 hex chars) or 64-byte secretKey (128 hex chars)");
    process.exit(1);
  }
  // HotPocket expects {publicKey, privateKey} Uint8Array
  const hpKeyPair = { publicKey: keypair.publicKey, privateKey: keypair.secretKey };

  const signature = nacl.sign.detached(new Uint8Array(zipBuffer), keypair.secretKey);
  const sigHex = Buffer.from(signature).toString("hex");
  const zipBase64 = zipBuffer.toString("base64");

  const svc = new ContractService([contractUrl], hpKeyPair);
  if (!(await svc.init())) process.exit(2);

  const payload = {
    service: "Upgrade",
    Action: "UpgradeContract",
    data: {
      version: parseFloat(version),
      description: description,
      zipBase64: zipBase64,
      zipSignatureHex: sigHex
    }
  };

  try {
    await svc.submitInput(payload);
    console.log("Upgrade submission sent.");
  } catch (e) {
    console.error("Submission failed", e);
  } finally {
    await svc.close();
    process.exit(0);
  }
})();
