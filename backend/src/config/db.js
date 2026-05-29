const mongoose = require('mongoose');

async function main() {
    await mongoose.connect(process.env.DB_CONNECT_STRING);
    try {
        const indexes = await mongoose.connection.db.collection('users').indexes();
        for (const idx of indexes) {
            if (idx.name.toLowerCase().includes('problemsolved')) {
                await mongoose.connection.db.collection('users').dropIndex(idx.name);
            }
        }
    } catch (_) {}
}

module.exports = main;


