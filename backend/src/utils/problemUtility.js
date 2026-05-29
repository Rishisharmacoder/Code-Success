const axios = require('axios');
require('dotenv').config();

// 🔥 CHANGE 1: Language mapping same rakhi (Judge0 IDs)
const getLanguageById = (lang) => {
    const language = {
        "c++": 54,
        "java": 62,
        "javascript": 63,
        "python": 71
    };
    return language[lang.toLowerCase()];
};

// 🔥 CHANGE 2: JDoodle ke liye language mapping function (Judge0 ID -> JDoodle language name)
const getJDoodleLanguage = (langId) => {
    const map = {
        54: "cpp",      // C++ ke liye Judge0 ID 54 -> JDoodle mein "cpp"
        62: "java",     // Java ke liye "java"
        63: "nodejs",   // JavaScript ke liye "nodejs"
        71: "python3"   // Python ke liye "python3"
    };
    return map[langId] || "cpp";
};

// 🔥 CHANGE 3: submitBatch ab JDoodle API call karega aur { tokens: [...] } return karega
const submitBatch = async (submissions) => {
    // JDoodle batch submit nahi karta, isliye sab submissions parallel mein call karo
    const promises = submissions.map(async (sub, index) => {
        try {
            const response = await axios.post('https://api.jdoodle.com/v1/execute', {
                clientId: process.env.JD_CLIENT_ID,
                clientSecret: process.env.JD_CLIENT_SECRET,
                script: sub.source_code,
                language: getJDoodleLanguage(sub.language_id),
                versionIndex: '0',  // latest version
                stdin: sub.stdin
            }, {
                timeout: 10000,
                headers: { 'Content-Type': 'application/json' }
            });

            // 🔥 JDoodle response ko token ke saath store karo
            const token = `jd-${Date.now()}-${index}-${Math.random().toString(36).substring(7)}`;
            return {
                token,
                output: response.data.output,
                statusCode: response.data.statusCode,
                memory: response.data.memory,
                cpuTime: response.data.cpuTime
            };
        } catch (error) {
            console.error("JDoodle API error:", error.response?.data || error.message);
            throw error;
        }
    });

    const results = await Promise.all(promises);

    // 🔥 Results ko globally store karo (production mein Redis ya DB use karo)
    global.jdoodleResults = global.jdoodleResults || {};
    results.forEach(r => {
        global.jdoodleResults[r.token] = r;
    });

    // ✅ IMPORTANT: { tokens: [...] } format mein return karo taaki controller ka map() kaam kare
    return {
        tokens: results.map(r => ({ token: r.token }))
    };
};

// 🔥 CHANGE 4: waiting function fix kiya (Promise-based)
const waiting = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 🔥 CHANGE 5: submitToken ab stored results se data uthayega aur Judge0-like array return karega
const submitToken = async (resultToken) => {
    // 🔥 resultToken ya to array of strings ho sakta hai ya array of objects
    let tokenStrings;
    if (resultToken.length > 0 && typeof resultToken[0] === 'string') {
        tokenStrings = resultToken;  // already array of strings
    } else {
        tokenStrings = resultToken.map(t => t.token);  // array of objects se token nikaalo
    }

    // Thoda wait karo (JDoodle mostly instant result deta hai)
    await waiting(500);

    // Har token ke liye stored result dhoondo
    const submissions = tokenStrings.map(token => {
        const result = global.jdoodleResults?.[token];

        if (!result) {
            return {
                token,
                status_id: 2,  // Processing (agar result abhi nahi mila)
                stdout: '',
                stderr: 'Result not found',
                time: 0,
                memory: 0
            };
        }

        // 🔥 JDoodle response ko Judge0-like status_id mein convert karo
        let status_id = 3;  // Accepted
        if (result.statusCode !== 200) status_id = 4;  // Wrong Answer / Error

        return {
            token,
            status_id,
            stdout: result.output || '',
            stderr: result.error || '',
            time: result.cpuTime || 0,
            memory: result.memory || 0
        };
    });

    return submissions;  // array of objects – controller exactly yahi expect karta hai
};

module.exports = { getLanguageById, submitBatch, submitToken };
