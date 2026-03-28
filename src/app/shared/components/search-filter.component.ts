import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';

export interface SortOption {
  value: string;
  label: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface SearchFilterState {
  globalSearch: string;
  extraFilter: string;
  secondExtraFilter: string;
  sortBy: string;
  sortDirection: string;
  pageSize: number;
}

@Component({
  selector: 'app-search-filter',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf],
  template: `
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-2 align-items-end">
          <div class="col-md-3">
            <label class="form-label">Search</label>
            <input type="text" class="form-control" [(ngModel)]="globalSearch"
                   placeholder="Search..." (keyup.enter)="onSearch()">
          </div>
          <div class="col-md-2" *ngIf="filterLabel && filterOptions.length">
            <label class="form-label">{{ filterLabel }}</label>
            <select class="form-select" [(ngModel)]="extraFilter" (change)="onFilterChange()">
              <option value="">All</option>
              <option *ngFor="let opt of filterOptions" [value]="opt.value">{{ opt.label }}</option>
            </select>
          </div>
          <div class="col-md-2" *ngIf="secondFilterLabel && secondFilterOptions.length">
            <label class="form-label">{{ secondFilterLabel }}</label>
            <select class="form-select" [(ngModel)]="secondExtraFilter" (change)="onFilterChange()">
              <option value="">All</option>
              <option *ngFor="let opt of secondFilterOptions" [value]="opt.value">{{ opt.label }}</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Sort By</label>
            <select class="form-select" [(ngModel)]="sortBy" (change)="onSearch()">
              <option *ngFor="let opt of sortOptions" [value]="opt.value">{{ opt.label }}</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Direction</label>
            <select class="form-select" [(ngModel)]="sortDirection" (change)="onSearch()">
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Page Size</label>
            <select class="form-select" [(ngModel)]="pageSize" (change)="onSearch()">
              <option [ngValue]="5">5</option>
              <option [ngValue]="10">10</option>
              <option [ngValue]="20">20</option>
            </select>
          </div>
          <div class="col-md-1">
            <button class="btn btn-outline-secondary w-100" (click)="onSearch()">Search</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SearchFilterComponent {
  @Input() sortOptions: SortOption[] = [{ value: 'id', label: 'ID' }];
  @Input() filterLabel = '';
  @Input() filterOptions: FilterOption[] = [];
  @Input() secondFilterLabel = '';
  @Input() secondFilterOptions: FilterOption[] = [];

  @Output() search = new EventEmitter<SearchFilterState>();
  @Output() filterChange = new EventEmitter<SearchFilterState>();

  globalSearch = '';
  extraFilter = '';
  secondExtraFilter = '';
  sortBy = 'id';
  sortDirection = 'asc';
  pageSize = 5;

  private getState(): SearchFilterState {
    return {
      globalSearch: this.globalSearch,
      extraFilter: this.extraFilter,
      secondExtraFilter: this.secondExtraFilter,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection,
      pageSize: this.pageSize
    };
  }

  onSearch() { this.search.emit(this.getState()); }

  onFilterChange() { this.filterChange.emit(this.getState()); }
}
