import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('No GEMINI_API_KEY found in .env');
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        // The SDK doesn't have a direct listModels, we have to use the rest fetch or just guess common ones.
        // However, we can try to initialize a few and see which one doesn't 404.
        const modelsToTry = [
            'gemini-1.5-flash',
            'gemini-1.5-flash-latest',
            'gemini-1.5-pro',
            'gemini-1.5-pro-latest',
            'gemini-pro',
            'gemini-2.0-flash-exp'
        ];

        console.log('Testing model connectivity...');
        for (const modelName of modelsToTry) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent('hi');
                console.log(`✅ [${modelName}] is working.`);
                process.exit(0); // Stop at first working model
            } catch (e: any) {
                console.log(`❌ [${modelName}] failed: ${e.message}`);
            }
        }
    } catch (err) {
        console.error('Fatal error during diagnostic:', err);
    }
}

listModels();
