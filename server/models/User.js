const { db, reloadDb } = require('../db');

const User = {
    create: async (userData) => {
        reloadDb(); // Ensure db is up to date
        const newUser = {
            id: Date.now().toString(),
            name: userData.name,
            email: userData.email,
            password: userData.password,
            createdAt: new Date()
        };
        db.get('users').push(newUser).write();
        return newUser;
    },

    findByEmail: (email) => {
        reloadDb(); 
        return db.get('users').find({ email }).value();
    },

    findById: (id) => {
        reloadDb(); 
        return db.get('users').find({ id }).value();
    },

    getAll: () => {
        reloadDb(); 
        return db.get('users').value();
    }
};

module.exports = User;
