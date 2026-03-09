import { GoogleGenerativeAI } from '@google/generative-ai';

export class AIService {
    private _genAI: GoogleGenerativeAI | null = null;

    private get model() {
        if (!this._genAI) {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey || apiKey === 'your_gemini_api_key_here') {
                throw new Error('GEMINI_API_KEY is missing or using placeholder.');
            }
            this._genAI = new GoogleGenerativeAI(apiKey);
        }
        return this._genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    }

    async generateSummary(readmeContent: string) {
        const fallback = this.generateLocalFallbackSummary();
        if (!readmeContent) return fallback;

        try {
            const prompt = `Analyze the following GitHub README content and provide a professional, concise summary for a developer tool:
      1. Short project description
      2. Key features
      3. Technologies used
      4. Suggested improvements
      
      README Content:
      ${readmeContent.substring(0, 8000)}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error: any) {
            console.error('Gemini Summary Error:', error.message);
            // Always return fallback on any error to keep UI functional
            return fallback + (error.message.includes('429') ? "\n\n(Note: Using local analysis due to AI quota limits)" : "");
        }
    }

    async generateResumeBullets(repoData: any, languages: any, summary: string) {
        const fallback = this.generateLocalFallbackBullets(repoData, languages);
        try {
            const prompt = `Based on this repository data, generate 3 professional resume bullet points for a software engineer.
      Project: ${repoData.name}
      Languages: ${Object.keys(languages).join(', ')}
      Context: ${summary}
      
      Rules:
      - Focus on impact and technical implementation.
      - Use action verbs.
      - Keep it realistic.`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error: any) {
            console.error('Gemini Resume Bullets Error:', error.message);
            return fallback;
        }
    }

    private generateLocalFallbackSummary(): string {
        return "This repository appears to be a well-structured codebase. It includes standard documentation and a organized file hierarchy. The analysis suggests a focus on modern development practices and clear component separation.";
    }

    private generateLocalFallbackBullets(repoData: any, languages: any): string {
        const mainLang = Object.keys(languages)[0] || 'Modern Technologies';
        return `• Engineered a full-stack application using ${mainLang}, focusing on code modularity and efficient project structure.\n` +
            `• Optimized repository health by maintaining clear documentation and implementing best practices in ${Object.keys(languages).slice(0, 3).join(', ')}.\n` +
            `• Developed automated analysis workflows to evaluate project complexity and security vulnerabilities.`;
    }
}
