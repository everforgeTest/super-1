const HotPocket = require("hotpocket-nodejs-contract");
const { Controller } = require("./controller");
const { DBInitializer } = require("./Data.Deploy/initDB");
const { SharedService } = require("./Services/Common.Services/SharedService");

const supermarketContract = async (ctx) => {
  console.log("Supermarket contract is running.");
  SharedService.context = ctx;
  const isReadOnly = ctx.readonly;

  try { await DBInitializer.init(); } catch (e) { console.error("DB init error", e); }

  const controller = new Controller();
  for (const user of ctx.users.list()) {
    for (const input of user.inputs) {
      const buf = await ctx.users.read(input);
      let message = null;
      try { message = JSON.parse(buf); } catch (e) { console.error("Invalid JSON input"); continue; }
      await controller.handleRequest(user, message, isReadOnly);
    }
  }
};

const hpc = new HotPocket.Contract();
hpc.init(supermarketContract, HotPocket.clientProtocols.JSON, true);
