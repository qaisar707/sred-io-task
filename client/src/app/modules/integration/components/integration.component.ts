import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, GridOptions, GridApi, IDatasource, IGetRowsParams } from 'ag-grid-community';
import { GithubService } from '../../../core/services/github.service';
import { User } from '../../../shared/models/integration.model';

@Component({
  selector: 'app-integration',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    AgGridAngular
  ],
  templateUrl: './integration.component.html',
  styleUrl: './integration.component.css'
})
export class IntegrationComponent implements OnInit {
  isLoading = true;
  isConnected = false;
  user: User | null = null;
  connectedAt: Date | null = null;
  
  activeIntegrations = ['GitHub']; 
  selectedIntegration = 'GitHub';
  
  collections: { name: string; label: string }[] = [];
  selectedCollection: string = '';
  processedEntity: string = '';
  
  globalSearchQuery: string = '';
  searchResults: any = null;
  isSearching = false;
  
  columnDefs: ColDef[] = [];
  gridApi: GridApi | null = null;
  gridOptions: GridOptions = {
    theme: 'legacy',
    rowModelType: 'infinite',
    cacheBlockSize: 100,
    maxBlocksInCache: 10,
    pagination: true,
    paginationPageSize: 100,
    paginationPageSizeSelector: [10, 50, 100, 200, 500],
    defaultColDef: {
      sortable: true,
      filter: true,
      resizable: true,
      minWidth: 100,
      maxWidth: 600,
      wrapText: false,
      autoHeight: false
    },
    suppressHorizontalScroll: false,
    enableCellTextSelection: true,
    ensureDomOrder: true,
    animateRows: true,
    rowHeight: 48,
    headerHeight: 56,
    domLayout: 'normal'
  };
  
  totalRecords = 0;
  currentPage = 1;
  selectedCollectionLabel = '';

  constructor(private githubService: GithubService) {}

  ngOnInit(): void {
    this.checkAuthStatus();
  }

  checkAuthStatus(): void {
    this.isLoading = true;
    this.githubService.getCurrentUser().subscribe({
      next: (response) => {
        this.user = response.user;
        this.isConnected = true;
        this.connectedAt = this.user.lastSyncedAt ? new Date(this.user.lastSyncedAt) : new Date();
        this.loadCollections();
        this.isLoading = false;
      },
      error: () => {
        this.isConnected = false;
        this.isLoading = false;
      }
    });
  }

  connectToGitHub(): void {
    this.githubService.connectGitHub();
  }

  removeIntegration(): void {
    if (confirm('Are you sure you want to remove this integration?')) {
      this.githubService.removeIntegration().subscribe({
        next: () => {
          this.isConnected = false;
          this.user = null;
          this.collections = [];
          this.selectedCollection = '';
        },
        error: (err) => {
          console.error('Error removing integration:', err);
          alert('Failed to remove integration');
        }
      });
    }
  }

  resyncIntegration(): void {
    if (confirm('This will sync all GitHub data to the database. This may take a few minutes. Continue?')) {
      this.githubService.resyncIntegration().subscribe({
        next: () => {
          this.githubService.syncAllData().subscribe({
            next: () => {
              alert('Integration resynced and data sync started in background!');
              this.checkAuthStatus();
            }
          });
        },
        error: (err) => {
          console.error('Error resyncing integration:', err);
          alert('Failed to resync integration');
        }
      });
    }
  }

  loadCollections(): void {
    this.githubService.getCollections().subscribe({
      next: (response) => {
        this.collections = response.data;
        if (this.collections.length > 0 && !this.selectedCollection) {
          this.selectedCollection = this.collections[0].name;
          const found = this.collections.find(c => c.name === this.selectedCollection);
          this.selectedCollectionLabel = found?.label || this.selectedCollection;
          this.processedEntity = this.selectedCollectionLabel;
          
          if (this.gridApi) {
            this.loadCollectionData();
          }
        }
      },
      error: (err) => {
        console.error('Error loading collections:', err);
      }
    });
  }

  onCollectionChange(): void {
    if (!this.selectedCollection) return;
    
    this.totalRecords = 0;
    this.columnDefs = [];
    const found = this.collections.find(c => c.name === this.selectedCollection);
    this.selectedCollectionLabel = found?.label || this.selectedCollection;
    this.processedEntity = this.selectedCollectionLabel;

    this.searchResults = null;

    if (this.gridApi) {
      this.loadCollectionData();
    }
  }

  loadCollectionData(): void {
    console.log('Loading collection data for:', this.selectedCollection);
    const dataSource: IDatasource = {
      getRows: (params: IGetRowsParams) => {
        const pageSize = Math.max(1, (params.endRow ?? 0) - (params.startRow ?? 0)) || 100;
        if (this.gridApi) {
          this.gridApi.setGridOption('paginationPageSize', pageSize);
        }
        const page = Math.floor((params.startRow ?? 0) / pageSize) + 1;
        const sortField = params.sortModel.length > 0 ? params.sortModel[0].colId : 'createdAt';
        const sortOrder = params.sortModel.length > 0 ? params.sortModel[0].sort : 'desc';
        
        const filters: any = {};
        Object.keys(params.filterModel).forEach(key => {
          const filter = params.filterModel[key];
          if (filter.filter) {
            filters[key] = filter.filter;
          }
        });

        this.githubService.getCollectionData(
          this.selectedCollection,
          page,
          pageSize,
          sortField,
          sortOrder as 'asc' | 'desc',
          '',
          filters
        ).subscribe({
          next: (response) => {
            console.log('Data loaded:', response);
            if (params.startRow === 0 && response.fields) {
              console.log('Setting columns:', response.fields);
              this.columnDefs = response.fields.map(field => ({
                field,
                headerName: this.formatFieldName(field),
                width: this.getColumnWidth(field),
                sortable: true,
                filter: 'agTextColumnFilter',
                resizable: true,
                wrapText: false,
                cellClass: 'cell-wrap-text',
                autoHeight: false,
                cellRenderer: (params: any) => {
                  if (params.value === null || params.value === undefined) {
                    return '<span class="null-value">—</span>';
                  }
                  if (typeof params.value === 'object') {
                    return `<span class="object-value">${JSON.stringify(params.value).substring(0, 100)}...</span>`;
                  }
                  if (typeof params.value === 'boolean') {
                    return params.value ? 
                      '<span class="badge badge-success">✓ True</span>' : 
                      '<span class="badge badge-secondary">✗ False</span>';
                  }
                  const stringValue = String(params.value);
                  if (stringValue.length > 100) {
                    return `<span title="${stringValue}">${stringValue.substring(0, 100)}...</span>`;
                  }
                  return stringValue;
                }
              }));

              if (this.gridApi) {
                this.gridApi.setGridOption('columnDefs', this.columnDefs);
              }
            }

            this.totalRecords = response.pagination.total;
            console.log('Calling successCallback with data:', response.data.length, 'items, total:', response.pagination.total);
            params.successCallback(response.data, response.pagination.total);
          },
          error: (err) => {
            console.error('Error loading collection data:', err);
            params.failCallback();
          }
        });
      }
    };

    if (this.gridApi) {
      console.log('Setting datasource on grid API');
      this.gridApi.setGridOption('datasource', dataSource);
    } else {
      console.warn('Grid API not ready, cannot set datasource');
    }
  }

  formatFieldName(field: string): string {
    return field
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  getColumnWidth(field: string): number {
    const widthMap: { [key: string]: number } = {
      'id': 80,
      '_id': 80,
      'name': 200,
      'login': 150,
      'email': 200,
      'url': 250,
      'html_url': 250,
      'description': 300,
      'title': 250,
      'body': 350,
      'message': 300,
      'created_at': 180,
      'updated_at': 180,
      'pushed_at': 180,
      'closed_at': 180,
      'merged_at': 180,
      'syncedAt': 180,
      'full_name': 250,
      'language': 120,
      'state': 100,
      'number': 100,
      'sha': 200
    };

    return widthMap[field] || 180;
  }

  onGridReady(params: any): void {
    console.log('Grid ready, selectedCollection:', this.selectedCollection);
    this.gridApi = params.api;
    
    if (this.selectedCollection) {
      this.loadCollectionData();
    }
  }

  performGlobalSearch(): void {
    if (!this.globalSearchQuery || this.globalSearchQuery.trim().length === 0) {
      this.searchResults = null;
      return;
    }

    this.isSearching = true;
    this.githubService.globalSearch(this.globalSearchQuery).subscribe({
      next: (response) => {
        this.searchResults = Object.keys(response.results).map(collection => ({
          collection: collection,
          label: response.results[collection].label,
          count: response.results[collection].count,
          results: response.results[collection].sample
        })).filter(result => result.count > 0);
        this.isSearching = false;
      },
      error: (err) => {
        console.error('Error performing global search:', err);
        this.isSearching = false;
      }
    });
  }

  clearSearch(): void {
    this.globalSearchQuery = '';
    this.searchResults = null;
  }

  viewResult(collection: string, item: any): void {
    this.selectedCollection = collection;
    this.searchResults = null;
    this.onCollectionChange();
  }

  getResultTitle(item: any, collection: string): string {
    switch (collection) {
      case 'organizations':
        return item.login || item.name || 'Organization';
      case 'repositories':
        return item.full_name || item.name || 'Repository';
      case 'commits':
        return item.commit?.message || item.message || `Commit ${item.sha?.substring(0, 7)}` || 'Commit';
      case 'pullRequests':
        return item.title || `PR #${item.number}` || 'Pull Request';
      case 'issues':
        return item.title || `Issue #${item.number}` || 'Issue';
      case 'issueChangelogs':
        return `${item.action || 'Change'} on Issue #${item.issueNumber}` || 'Issue Change';
      case 'orgUsers':
        return item.login || item.username || 'User';
      default:
        return item.name || item.title || item.login || 'Item';
    }
  }

  getResultDescription(item: any, collection: string): string {
    switch (collection) {
      case 'organizations':
        return item.description || `${item.public_repos || 0} public repositories`;
      case 'repositories':
        return item.description || `${item.language || 'No language'} • ${item.stargazers_count || 0} stars`;
      case 'commits':
        return `by ${item.commit?.author?.name || item.author?.login || 'Unknown'} • ${item.commit?.author?.date || item.createdAt}`;
      case 'pullRequests':
        return item.body?.substring(0, 100) || `${item.state} • by ${item.user?.login || 'Unknown'}`;
      case 'issues':
        return item.body?.substring(0, 100) || `${item.state} • by ${item.user?.login || 'Unknown'}`;
      case 'issueChangelogs':
        return `${item.action} by ${item.actor?.login || 'Unknown'} • ${item.createdAt}`;
      case 'orgUsers':
        return `${item.role || 'Member'} • ${item.type || 'User'}`;
      default:
        return item.description || item.body || '';
    }
  }



}
