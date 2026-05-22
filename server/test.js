const { MongoClient } = require('mongodb');

// The "Long" Link (Bypasses the "BlueStacks/Network" block)
const uri = "mongodb://naveed:consultant123@cluster0-shard-00-00.vuowsaq.mongodb.net:27017,cluster0-shard-00-01.vuowsaq.mongodb.net:27017,cluster0-shard-00-02.vuowsaq.mongodb.net:27017/consultantConnect?ssl=true&replicaSet=atlas-vuowsaq-shard-0&authSource=admin&retryWrites=true&w=majority";

const client = new MongoClient(uri, {
  tlsAllowInvalidCertificates: true, // The "Nuclear" Fix for SSL issues
  serverSelectionTimeoutMS: 5000     // Fail fast if it doesn't work
});

async function run() {
  try {
    console.log("...Attempting to connect with MongoClient...");
    
    // Connect the client to the server
    await client.connect();
    
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    
    console.log("✅ SUCCESS! Pinged your deployment. You successfully connected to MongoDB!");
  } catch (err) {
    console.error("❌ FAILURE. Here is the real error:");
    console.error(err);
  } finally {
    // Ensures that the client will close when you finish/error
    await client.close();
  }
}

run().catch(console.dir);