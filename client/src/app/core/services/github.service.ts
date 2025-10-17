import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  GitHubIntegration, 
  User, 
  Organization, 
  Repository, 
  Commit, 
  PullRequest, 
  Issue 
} from '../../shared/models/integration.model';

@Injectable({
  providedIn: 'root'
})
export class GithubService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  connectGitHub(): void {
    window.location.href = `${this.apiUrl}/auth/github`;
  }

  getCurrentUser(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.apiUrl}/auth/me`, { withCredentials: true });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {}, { withCredentials: true });
  }

  getIntegrationStatus(): Observable<GitHubIntegration> {
    return this.http.get<GitHubIntegration>(`${this.apiUrl}/integration/status`, { withCredentials: true });
  }

  removeIntegration(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/integration/remove`, { withCredentials: true });
  }

  resyncIntegration(): Observable<any> {
    return this.http.post(`${this.apiUrl}/integration/resync`, {}, { withCredentials: true });
  }

  getOrganizations(): Observable<{ success: boolean; count: number; data: Organization[] }> {
    return this.http.get<{ success: boolean; count: number; data: Organization[] }>(
      `${this.apiUrl}/github/organizations`, 
      { withCredentials: true }
    );
  }

  getRepositories(org: string): Observable<{ success: boolean; count: number; data: Repository[] }> {
    return this.http.get<{ success: boolean; count: number; data: Repository[] }>(
      `${this.apiUrl}/github/organizations/${org}/repos`, 
      { withCredentials: true }
    );
  }

  getCommits(org: string, repo: string, page: number = 1, perPage: number = 30): Observable<{ success: boolean; count: number; data: Commit[] }> {
    return this.http.get<{ success: boolean; count: number; data: Commit[] }>(
      `${this.apiUrl}/github/organizations/${org}/repos/${repo}/commits?page=${page}&per_page=${perPage}`, 
      { withCredentials: true }
    );
  }

  getPullRequests(org: string, repo: string, state: string = 'all'): Observable<{ success: boolean; count: number; data: PullRequest[] }> {
    return this.http.get<{ success: boolean; count: number; data: PullRequest[] }>(
      `${this.apiUrl}/github/organizations/${org}/repos/${repo}/pulls?state=${state}`, 
      { withCredentials: true }
    );
  }

  getIssues(org: string, repo: string, state: string = 'all'): Observable<{ success: boolean; count: number; data: Issue[] }> {
    return this.http.get<{ success: boolean; count: number; data: Issue[] }>(
      `${this.apiUrl}/github/organizations/${org}/repos/${repo}/issues?state=${state}`, 
      { withCredentials: true }
    );
  }

  getIssueChangelogs(org: string, repo: string, issueNumber: number): Observable<{ success: boolean; count: number; data: any[] }> {
    return this.http.get<{ success: boolean; count: number; data: any[] }>(
      `${this.apiUrl}/github/organizations/${org}/repos/${repo}/issues/${issueNumber}/changelogs`, 
      { withCredentials: true }
    );
  }

  getOrgUsers(org: string): Observable<{ success: boolean; count: number; data: any[] }> {
    return this.http.get<{ success: boolean; count: number; data: any[] }>(
      `${this.apiUrl}/github/organizations/${org}/users`, 
      { withCredentials: true }
    );
  }

  getCollections(): Observable<{ success: boolean; data: { name: string; label: string }[] }> {
    return this.http.get<{ success: boolean; data: { name: string; label: string }[] }>(
      `${this.apiUrl}/data/collections`, 
      { withCredentials: true }
    );
  }

  getCollectionData(
    collection: string, 
    page: number = 1, 
    limit: number = 100,
    sortField: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
    search: string = '',
    filters: any = {}
  ): Observable<{ 
    success: boolean; 
    data: any[]; 
    pagination: { page: number; limit: number; total: number; pages: number };
    fields: string[]
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      sortField,
      sortOrder,
      search,
      filters: JSON.stringify(filters)
    });

    return this.http.get<any>(
      `${this.apiUrl}/data/collections/${collection}?${params.toString()}`, 
      { withCredentials: true }
    );
  }

  syncAllData(): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/data/sync`, 
      {}, 
      { withCredentials: true }
    );
  }

  syncOrganization(org: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/data/sync/${org}`, 
      {}, 
      { withCredentials: true }
    );
  }

  globalSearch(query: string): Observable<{ 
    success: boolean; 
    search: string;
    results: { [key: string]: { count: number; label: string; sample: any[] } }
  }> {
    return this.http.get<any>(
      `${this.apiUrl}/data/search?search=${encodeURIComponent(query)}`, 
      { withCredentials: true }
    );
  }
}
