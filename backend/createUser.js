const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("✅ Connected to MongoDB");
    
    const hashedPassword = await bcrypt.hash("admin123", 10);
    
    await User.create({
        name: "Admin User",
        email: "admin@truthchain.com",
        password: hashedPassword,
        role: "admin"
    });
    
    console.log("✅ User created:");
    console.log("   Email: admin@truthchain.com");
    console.log("   Password: admin123");
    console.log("   Role: admin");
    
    process.exit(0);
}).catch(err => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});
