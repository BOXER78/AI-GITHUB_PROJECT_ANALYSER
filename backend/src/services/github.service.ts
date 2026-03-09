import axios from 'axios';

const GITHUB_API_URL = 'https://api.github.com';

export interface RepoMetadata {
    name: string;
    full_name: string;
    description: string;
    html_url: string;
    stargazers_count: number;
    forks_count: number;
    open_issues_count: number;
    language: string;
    size: number;
    default_branch: string;
    created_at: string;
    updated_at: string;
}

export class GitHubService {
    private headers: { Authorization?: string; Accept: string };

    constructor() {
        this.headers = {
            Accept: 'application/vnd.github.v3+json',
            ...(process.env.GITHUB_TOKEN && { Authorization: `token ${process.env.GITHUB_TOKEN}` }),
        };
    }

    async getRepoMetadata(owner: string, repo: string): Promise<RepoMetadata> {
        const response = await axios.get(`${GITHUB_API_URL}/repos/${owner}/${repo}`, {
            headers: this.headers,
        });
        return response.data;
    }

    async getRepoLanguages(owner: string, repo: string): Promise<Record<string, number>> {
        const response = await axios.get(`${GITHUB_API_URL}/repos/${owner}/${repo}/languages`, {
            headers: this.headers,
        });
        return response.data;
    }

    async getRepoCommits(owner: string, repo: string, perPage = 100): Promise<any[]> {
        const response = await axios.get(`${GITHUB_API_URL}/repos/${owner}/${repo}/commits`, {
            headers: this.headers,
            params: { per_page: perPage },
        });
        return response.data;
    }

    async getRepoContents(owner: string, repo: string, path = ''): Promise<any[]> {
        const response = await axios.get(`${GITHUB_API_URL}/repos/${owner}/${repo}/contents/${path}`, {
            headers: this.headers,
        });
        return Array.isArray(response.data) ? response.data : [response.data];
    }

    async getFileContent(owner: string, repo: string, path: string): Promise<string> {
        const response = await axios.get(`${GITHUB_API_URL}/repos/${owner}/${repo}/contents/${path}`, {
            headers: { ...this.headers, Accept: 'application/vnd.github.v3.raw' },
        });
        return response.data;
    }
}
