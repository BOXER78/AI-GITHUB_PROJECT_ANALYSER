import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function checkRestApi() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('No GEMINI_API_KEY found');
        return;
    }

    console.log('Fetching available models from REST API...');
    try {
        const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        console.log('Available Models:');
        response.data.models.forEach((m: any) => console.log(`- ${m.name}`));
    } catch (err: any) {
        console.log('REST API Error:', err.response?.status, err.response?.data || err.message);
    }
}

checkRestApi();
