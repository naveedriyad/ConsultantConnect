  const express = require('express');
  const cors = require('cors');
  const dotenv = require('dotenv');
  const mongoose = require('mongoose');
  const dns = require('dns'); 

  // 1. FORCE GOOGLE DNS (The Fix)
  try {
      dns.setServers(['8.8.8.8', '8.8.4.4']);
  } catch (e) {
      console.log("Could not set custom DNS");  
  }

  dotenv.config();
  const app = express();

  app.use(express.json());
  app.use(cors());

  app.use('/api/auth', require ('./routes/auth'));

  // 2. CONNECT USING THE HIDDEN VARIABLE
  const connectDB = async () => {
    try {
      // We use process.env.MONGO_URI now
      await mongoose.connect(process.env.MONGO_URI, { 
          serverApi: { version: '1', strict: true, deprecationErrors: true },
          serverSelectionTimeoutMS: 5000,
          tlsAllowInvalidCertificates: true // Keep this for safety
      });
      console.log("MongoDB Connected Successfully");
    } catch (error) {
      console.error("MongoDB Connection Failed:", error.message);
    }
  };

  connectDB();

  app.get('/', (req, res) => {
      res.send('ConsultantConnect API is Running');
  });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
  }); 