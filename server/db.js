const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

let db;
let adapter;

try {
    adapter = new FileSync(path.join(__dirname, 'db.json'));
    db = low(adapter);
    db.defaults({ users: [], games: [], stats: [] }).write();
} catch (error) {
    console.error('Error creating or writing to db.json:', error);
}

const reloadDb = () => {
    // Re-read the database from the file
    db.read();
};

module.exports = { db, reloadDb };
