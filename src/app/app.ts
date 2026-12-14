import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Census {
  _id?: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  people: number;
  year: number;
  censusTaker: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {

  apiUrl = 'http://localhost:3000/api/census';

  records: Census[] = [];

  showForm = false;
  editing = false;
  editId = '';
  message = '';

  census: Census = this.emptyRecord();

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRecords();
  }

  emptyRecord(): Census {
    return {
      address: '',
      city: '',
      state: '',
      zip: '',
      people: 1,
      year: new Date().getFullYear(),
      censusTaker: ''
    };
  }

  // READ
  loadRecords(): void {
    this.http.get<Census[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.records = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Unable to load Census records.';
        this.cdr.detectChanges();
      }
    });
  }

  // Open Add Census form
  addRecord(): void {
    this.census = this.emptyRecord();
    this.editing = false;
    this.showForm = true;
    this.message = '';
  }

  // Open Update Census form
  editRecord(record: Census): void {
    this.census = { ...record };
    this.editId = record._id || '';
    this.editing = true;
    this.showForm = true;
    this.message = '';
  }

  // CREATE and UPDATE
  saveRecord(): void {

    const { _id, ...data } = this.census;

    const request = this.editing
      ? this.http.put(
          `${this.apiUrl}/${this.editId}`,
          data
        )
      : this.http.post(this.apiUrl, data);

    request.subscribe({
      next: () => {
        this.message = this.editing
          ? 'Census record updated successfully!'
          : 'Census record added successfully!';

        this.showForm = false;
        this.census = this.emptyRecord();
        this.loadRecords();
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Unable to save Census record.';
        this.cdr.detectChanges();
      }
    });
  }

  // DELETE
  deleteRecord(id: string): void {

    if (!confirm('Are you sure you want to delete this Census record?')) {
      return;
    }

    this.http.delete(`${this.apiUrl}/${id}`).subscribe({
      next: () => {
        this.message = 'Census record deleted successfully!';
        this.loadRecords();
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Unable to delete Census record.';
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.showForm = false;
    this.census = this.emptyRecord();
    this.message = '';
  }
}