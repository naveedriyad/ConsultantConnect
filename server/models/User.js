const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    
    
    role: { 
        type: String, 
        enum: ['Admin', 'Student', 'Consultant'], // The VIP List
        default: 'Student' 
    },
    
    specialty: { type: String, default: '' },
    availability: { type: [String], default: ['Flexible'] },
    careerInterest: { type: String, default: '' },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);