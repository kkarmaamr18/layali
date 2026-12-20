// One-time setup for a LOCAL MongoDB: makes it a 1-member replica set, because MongoDB only
// allows transactions (used by booking and cancel) on a replica set. Atlas already is one.
// Before running: mongod.cfg must contain   replication:  replSetName: rs0   and MongoDB restarted.
// Run: node scripts/init-replica-set.js
const mongoose = require("mongoose");

(async () => {
  // directConnection: talk to this one server even though the replica set isn't set up yet
  const client = new mongoose.mongo.MongoClient("mongodb://127.0.0.1:27017/?directConnection=true");
  await client.connect();
  const admin = client.db("admin");

  try {
    const status = await admin.command({ replSetGetStatus: 1 });
    console.log(`Replica set "${status.set}" is already initialised.`);
  } catch (err) {
    if (err.codeName === "NoReplicationEnabled") {
      console.error("MongoDB is not in replica set mode: add replication/replSetName rs0 to mongod.cfg and restart it.");
    } else if (err.codeName === "NotYetInitialized") {
      await admin.command({ replSetInitiate: { _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] } });
      console.log('Replica set "rs0" initialised. Wait about 5 seconds before starting the backend.');
    } else {
      throw err;
    }
  }
  await client.close();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
