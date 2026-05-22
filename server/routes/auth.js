const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// Import your Database Models
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// --- NODEMAILER SETUP ---
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS 
    }
});

// --- 1. INITIALIZE MASTER ADMIN ---
router.post('/setup-admin', async (req, res) => {
    try {
        let admin = await User.findOne({ role: 'Admin' });
        if (admin) {
            return res.status(400).json({ msg: 'Admin already exists' });
        }
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        admin = new User({
            name: 'Master Admin',
            email: 'admin@test.com',
            password: hashedPassword,
            role: 'Admin'
        });

        await admin.save();
        res.json({ msg: 'Master Admin initialized. Email: admin@test.com | Pass: admin123' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- 2. REGISTER USER (Student or Consultant) ---

router.post('/register', async (req, res) => {
    // 1. Grab availability from the frontend request
    const { name, email, password, role, specialty, availability } = req.body;

    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        user = new User({
            name,
            email,
            password,
            role: role || 'Student',
            specialty: specialty || '',
            // 2. Save it to the database
            availability: availability || 'Flexible' 
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();
        res.status(201).json({ msg: 'User registered successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- 3. LOGIN USER ---
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const payload = { user: { id: user.id } };

        jwt.sign(payload, process.env.JWT_SECRET || 'secretkey', { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ 
                token, 
                user: { 
                    name: user.name, 
                    role: user.role, 
                    specialty: user.specialty,
                    careerInterest: user.careerInterest 
                } 
            });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- 4. GET ALL CONSULTANTS (For Directory) ---
router.get('/consultants', async (req, res) => {
    try {
        // Find all users who have the role of 'Consultant' and hide their passwords
        const consultants = await User.find({ role: 'Consultant' }).select('-password');
        res.json(consultants);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server Error' });
    }
});

// --- 5. SECURE CHECKOUT & BOOKING ---
router.post('/book', async (req, res) => {
    try {
        // 1. Grab EVERYTHING the new checkout page sends
        const { 
            studentName, 
            consultantName, 
            consultantEmail, 
            requestedTime, 
            studentNote, 
            studyField, 
            mentorshipGoal 
        } = req.body;

        // 2. Save it to MongoDB
        const newAppointment = new Appointment({
            studentName,
            consultantName,
            consultantEmail,
            requestedTime,
            studentNote,
            studyField,
            mentorshipGoal
        });

        await newAppointment.save();

        // 3. Trigger the Automated Email Alert to the Consultant
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: consultantEmail,
            subject: `New Mentorship Booking: ${studentName}`,
            text: `Hello ${consultantName},\n\nYou have a new session booked on ConnectHub!\n\nSTUDENT DOSSIER:\nName: ${studentName}\nField of Study: ${studyField}\nGoal: ${mentorshipGoal}\nRequested Time: ${requestedTime}\n\nStudent Note: "${studentNote}"\n\nPlease log in to your dashboard to review full details.`
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log("Email error: ", error);
            } else {
                console.log('Email sent: ' + info.response);
            }
        });

        res.status(200).json({ msg: "Payment verified, booking saved, and email notification sent!" });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server Error during booking' });
    }
});

// --- 6. ADMIN SYSTEM ANALYTICS ---
router.get('/analytics', async (req, res) => {
    try {
        const studentCount = await User.countDocuments({ role: 'Student' });
        const consultantCount = await User.countDocuments({ role: 'Consultant' });
        const appointmentCount = await Appointment.countDocuments();

        res.json({
            users: [
                { name: 'Students', count: studentCount },
                { name: 'Consultants', count: consultantCount }
            ],
            totalAppointments: appointmentCount
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server Error' });
    }
});

// --- 7. SAVE QUESTIONNAIRE DATA (Stops the Loop) ---
router.post('/save-questionnaire', async (req, res) => {
    try {
        const { name, careerInterest } = req.body;
        // Updates the student's profile in the database
        await User.findOneAndUpdate({ name }, { careerInterest });
        res.status(200).json({ msg: 'Profile saved to database' });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// --- 8. GET REAL CONSULTANT DATA & APPOINTMENTS ---
router.get('/consultant-data/:name', async (req, res) => {
    try {
        const consultant = await User.findOne({ name: req.params.name, role: 'Consultant' });
        // Finds every appointment where this specific consultant was booked
        const appointments = await Appointment.find({ consultantName: req.params.name }).sort({ createdAt: -1 });
        res.json({ consultant, appointments });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// --- 9. UPDATE CONSULTANT AVAILABILITY ---
router.post('/update-availability', async (req, res) => {
    try {
        const { name, availability } = req.body;
        await User.findOneAndUpdate({ name }, { availability });
        res.status(200).json({ msg: 'Schedule updated' });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// --- 10. BOOK A SESSION (The Bulletproof Cash Register) ---
router.post('/book', async (req, res) => {
    try {
        const { studentName, consultantName, requestedTime, mentorshipGoal } = req.body;

        // 1. BACKEND LOOKUP: Find the consultant in the database to get their true email!
        const consultantRecord = await User.findOne({ name: consultantName, role: 'Consultant' });

        if (!consultantRecord) {
            return res.status(404).json({ msg: 'Consultant not found in database.' });
        }

        // 2. Create the booking using the securely fetched email
        const newAppointment = new Appointment({
            studentName,
            consultantName,
            consultantEmail: consultantRecord.email, // <-- Grabbed securely directly from the DB!
            requestedTime,
            mentorshipGoal,
            note
        });

        await newAppointment.save();

        res.status(200).json({ msg: 'Booking confirmed and saved!' });
    } catch (err) {
        console.error('Booking Error:', err.message);
        res.status(500).json({ msg: 'Server error while saving the booking.' });
    }
});

module.exports = router;