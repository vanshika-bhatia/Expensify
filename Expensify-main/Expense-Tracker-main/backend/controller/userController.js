const fs = require('fs');
const path = require('path');
const { error, success } = require('../utils/handler');

const dbPath = path.join(__dirname, '../db/localDb.json');

// Helper to read DB
const readDB = () => {
    try {
        if (!fs.existsSync(dbPath)) {
             fs.writeFileSync(dbPath, JSON.stringify({ users: [] }, null, 2));
        }
        const data = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading DB:", err);
        return { users: [] };
    }
};

// Helper to write DB
const writeDB = (data) => {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.send(error(400, "Email and password Required!!"));
        }
        
        const db = readDB();
        const user = db.users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            return res.send(error(401, "User Not Found!! Please Sign Up"));
        }
        return res.send(success(201, user));
    } catch (err) {
        return res.send(error(401, err.message));
    }
};

const signupContorller = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.send(error(401, "Enter Every Field!!!"));
        }
        
        const db = readDB();
        
        // Check if user already exists
        const existingUser = db.users.find(u => u.email === email);
        if (existingUser) {
             return res.send(error(400, "User already exists with this email!"));
        }
        
        const newUser = {
            _id: Date.now().toString(), // Use _id instead of id for frontend compatibility
            username,
            email,
            password,
            expense_id: [],
            preferredCurrency: 'INR',
            savingsGoal: 0,
            savingsTarget: 0,
            createdAt: new Date().toISOString()
        };
        
        db.users.push(newUser);
        writeDB(db);
        
        return res.send(success(201, "user is created"));
    } catch (err) {
        return res.send(error(401, err.message));
    }
};

const logoutController = async (req, res) => {
    // Session clearing if implemented goes here
};

const updateUserController = async (req, res) => {
    try {
        const { id, username, email, avatar } = req.body;
        if (!id) return res.send(error(400, "User ID is required"));

        const db = readDB();
        const userIndex = db.users.findIndex(u => u._id === id);

        if (userIndex === -1) {
            return res.send(error(404, "User not found"));
        }

        if (username) db.users[userIndex].username = username;
        if (email) db.users[userIndex].email = email;
        if (avatar) db.users[userIndex].avatar = avatar;

        writeDB(db);

        return res.send(success(200, db.users[userIndex]));
    } catch (err) {
        return res.send(error(500, err.message));
    }
};

module.exports = {
    loginController,
    logoutController,
    signupContorller,
    updateUserController
}