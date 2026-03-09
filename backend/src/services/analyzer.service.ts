export interface AnalysisResult {
    complexityScore: number;
    qualityScore: number;
    securityScore: number;
    stats: {
        fileCount: number;
        lineCount: number;
        dependencyCount: number;
        contributorCount: number;
    };
}

export class AnalyzerService {
    calculateComplexityScore(repoData: any, languages: any, fileCount: number): number {
        // complexityScore = (number_of_files * 0.3) + (repo_size * 0.2) + (languages_count * 0.2) + (stars * 0.3)
        const langCount = Object.keys(languages).length;
        const sizeWeight = Math.min(repoData.size / 10000, 100); // capped at 100
        const starWeight = Math.min(repoData.stargazers_count / 100, 100);

        const score = (fileCount * 0.3) + (sizeWeight * 20) + (langCount * 5) + (starWeight * 5);
        return Math.min(Math.round(score), 100);
    }

    calculateQualityScore(repoContents: any[], repoMetadata: any): number {
        // qualityScore = (test_files * 0.25) + (readme_presence * 0.25) + (issue_ratio * 0.25) + (description_length * 0.25)
        let score = 0;

        const hasTests = repoContents.some(f => f.name.toLowerCase().includes('test') || f.name.toLowerCase().includes('spec'));
        if (hasTests) score += 25;

        const hasReadme = repoContents.some(f => f.name.toLowerCase().startsWith('readme'));
        if (hasReadme) score += 25;

        const totalIssues = repoMetadata.open_issues_count;
        const issueScore = totalIssues < 10 ? 25 : totalIssues < 50 ? 15 : 5;
        score += issueScore;

        const descLength = repoMetadata.description?.length || 0;
        const descScore = descLength > 50 ? 25 : descLength > 10 ? 15 : 5;
        score += descScore;

        return Math.min(score, 100);
    }

    calculateSecurityScore(repoContents: any[]): number {
        // simplified security score based on lock files and common patterns
        let score = 100;

        const hasLockFile = repoContents.some(f =>
            ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'requirements.txt', 'go.sum'].includes(f.name)
        );

        if (!hasLockFile) score -= 30;

        // Check for sensitive files (just a basic check on filenames)
        const hasEnvFile = repoContents.some(f => f.name === '.env');
        if (hasEnvFile) score -= 20;

        return Math.max(score, 0);
    }
}
