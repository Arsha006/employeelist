// Employee App Backend - final clean file

// load environment variables from .env if present
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'dist', 'FrontEnd')));

const MONGO_URI = process.env.MONGO_URI;
let dbConnected = false;

// MongoDB connection with proper error handling
mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    dbName: 'employeeDB'  // Explicitly set database name
})
.then(() => {
    console.log('Successfully connected to MongoDB.');
    dbConnected = true;
})
.catch((err) => {
    console.log('Could not connect to MongoDB. Using in-memory storage instead.');
    console.error('MongoDB connection error:', err);
    dbConnected = false;
});

const employeeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    position: { type: String, required: true },
    salary: { type: String, required: true },
}, { timestamps: true });

const Employee = mongoose.model('Employee', employeeSchema);

// In-memory fallback (used when MongoDB connection fails or is not allowed)
mongoose.connection.on('connected', () => { dbConnected = true; });
mongoose.connection.on('disconnected', () => { dbConnected = false; });
mongoose.connection.on('error', () => { dbConnected = false; });

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const memoryStore = new Map(); // key: _id, value: employee object

app.get('/api/employeelist', async (req, res) => {
    try {
        if (dbConnected) {
            const employees = await Employee.find().sort({ createdAt: -1 });
            return res.json(employees);
        }
        // fallback to in-memory
        const all = Array.from(memoryStore.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        res.json(all);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch employees' });
    }
});

app.get('/api/employeelist/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (dbConnected) {
            const employee = await Employee.findById(id);
            if (!employee) return res.status(404).json({ error: 'Employee not found' });
            return res.json(employee);
        }
        const employee = memoryStore.get(id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        res.json(employee);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch employee' });
    }
});

app.post('/api/employeelist', async (req, res) => {
    const { name, location, position, salary } = req.body;
    if (!name || !location || !position || !salary) return res.status(400).json({ error: 'All fields are required' });
    try {
        if (dbConnected) {
            const emp = new Employee({ name, location, position, salary });
            const saved = await emp.save();
            return res.status(201).json(saved);
        }
        const _id = generateId();
        const now = Date.now();
        const obj = { _id, name, location, position, salary, createdAt: now, updatedAt: now };
        memoryStore.set(_id, obj);
        res.status(201).json(obj);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create employee' });
    }
});

app.put('/api/employeelist', async (req, res) => {
    const { _id, name, location, position, salary } = req.body;
    if (!_id) return res.status(400).json({ error: 'Employee _id is required for update' });
    try {
        if (dbConnected) {
            const updated = await Employee.findByIdAndUpdate(_id, { name, location, position, salary }, { new: true, runValidators: true });
            if (!updated) return res.status(404).json({ error: 'Employee not found' });
            return res.json(updated);
        }
        const existing = memoryStore.get(_id);
        if (!existing) return res.status(404).json({ error: 'Employee not found' });
        const updatedObj = { ...existing, name, location, position, salary, updatedAt: Date.now() };
        memoryStore.set(_id, updatedObj);
        res.json(updatedObj);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update employee' });
    }
});

app.delete('/api/employeelist/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (dbConnected) {
            const deleted = await Employee.findByIdAndDelete(id);
            if (!deleted) return res.status(404).json({ error: 'Employee not found' });
            return res.json({ message: 'Employee deleted successfully' });
        }
        const deleted = memoryStore.delete(id);
        if (!deleted) return res.status(404).json({ error: 'Employee not found' });
        res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete employee' });
    }
});

//! dont delete this code. it connects the front end file.
app.get('/*', function (req, res) {
    res.sendFile(path.join(__dirname + '/dist/Frontend/index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API is ${dbConnected ? 'using MongoDB' : 'using in-memory storage'}`);
});
