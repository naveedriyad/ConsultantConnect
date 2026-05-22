const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    // Core Booking Data
    studentName: { type: String, required: true },
    consultantName: { type: String, required: true },
    consultantEmail: { type: String, required: true },
    requestedTime: { type: String, required: true },
    
    // --- NEW: The Student Dossier Data ---
    studentNote: { type: String, default: '' },
    studyField: { type: String, default: '' },
    mentorshipGoal: { type: String, default: '' },
    note: { type: String, default: '' },
    
    // System Data
    status: { type: String, default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Appointment', AppointmentSchema);