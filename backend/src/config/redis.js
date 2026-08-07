const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
        reconnectStrategy: (retries) => {
            if (retries > 3) {
                console.error('Redis: Max reconnect attempts reached. Redis will be unavailable.');
                return false; // stop retrying
            }
            return Math.min(retries * 500, 3000);
        }
    }
});

let hasLoggedError = false;
redisClient.on('error', (err) => {
    if (!hasLoggedError) {
        console.error('Redis Client Error:', err.message);
        hasLoggedError = true;
    }
});

redisClient.on('connect', () => {
    console.log('Redis connected successfully');
});

module.exports = redisClient;