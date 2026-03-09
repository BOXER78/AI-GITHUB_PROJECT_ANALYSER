import { Response } from 'express';
import { GitHubService } from '../services/github.service';
import { AnalyzerService } from '../services/analyzer.service';
import { AIService } from '../services/ai.service';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/db.service';

const githubService = new GitHubService();
const analyzerService = new AnalyzerService();
const aiService = new AIService();

export class RepoController {
    async analyze(req: AuthRequest, res: Response) {
        try {
            const { url } = req.body;
            const userId = req.user?.userId;

            if (!url) return res.status(400).json({ error: 'URL is required' });

            console.log(`Analyzing repository: ${url} (User: ${userId || 'Guest'})`);
            // ... (keep existing parsing and fetching logic)
            const parts = url.split('github.com/')[1]?.split('/');
            if (!parts || parts.length < 2) return res.status(400).json({ error: 'Invalid GitHub URL' });

            const owner = parts[0];
            const repo = parts[1].split(/[?#]/)[0].replace('.git', '');

            let metadata, languages, contents, commits;
            try {
                [metadata, languages, contents, commits] = await Promise.all([
                    githubService.getRepoMetadata(owner, repo),
                    githubService.getRepoLanguages(owner, repo),
                    githubService.getRepoContents(owner, repo),
                    githubService.getRepoCommits(owner, repo),
                ]);
            } catch (githubError: any) {
                return res.status(githubError.response?.status || 500).json({ error: `GitHub API Error: ${githubError.message}` });
            }

            const complexityScore = analyzerService.calculateComplexityScore(metadata, languages, contents.length);
            const qualityScore = analyzerService.calculateQualityScore(contents, metadata);
            const securityScore = analyzerService.calculateSecurityScore(contents);

            let aiSummary = (await aiService.generateSummary(
                await githubService.getFileContent(owner, repo, 'README.md').catch(() => "")
            ));
            let resumeBullets = await aiService.generateResumeBullets(metadata, languages, aiSummary);

            // Save to database (optional for analysis feedback)
            try {
                await prisma.analysis.create({
                    data: {
                        repoUrl: url,
                        repoName: repo,
                        owner: owner,
                        complexity: complexityScore,
                        quality: qualityScore,
                        security: securityScore,
                        aiSummary,
                        resumeBullets,
                        userId: userId || undefined
                    }
                });
            } catch (dbError) {
                console.error('Failed to save analysis to database:', dbError);
                // We proceed anyway so the user sees the results
            }

            res.json({
                metadata,
                languages,
                scores: { complexity: complexityScore, quality: qualityScore, security: securityScore },
                aiSummary,
                resumeBullets,
                stats: { commits: commits.length, lastUpdated: metadata.updated_at }
            });
        } catch (error: any) {
            console.error('Analysis Error:', error);
            res.status(500).json({ error: error.message || 'Analysis failed' });
        }
    }
}
