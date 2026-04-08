const HotPocket = require("hotpocket-js-client");

class ContractService {
  constructor(servers, keypair) {
    this.servers = servers;
    this.userKeyPair = keypair;
    this.client = null;
  }

  async init() {
    if (!this.client) {
      this.client = await HotPocket.createClient(this.servers, this.userKeyPair);
    }
    this.client.on(HotPocket.events.disconnect, () => console.log("Disconnected"));
    this.client.on(HotPocket.events.connectionChange, (server, action) => console.log(server + " " + action));
    if (!(await this.client.connect())) {
      console.log("Connection failed.");
      return false;
    }
    console.log("HotPocket Connected.");
    return true;
  }

  async submitInput(payload) {
    const buf = Buffer.from(JSON.stringify(payload));
    const input = await this.client.submitContractInput(buf);
    await input?.submissionStatus;
  }

  async close() {
    try { await this.client?.close(); } catch (e) {}
  }
}

module.exports = ContractService;
