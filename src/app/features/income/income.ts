import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Transaction,
  TransactionService
} from '../../services/transaction.service';
import { INCOME_CATEGORIES } from '../../services/categories';

@Component({
  selector: 'app-income',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './income.css',
  templateUrl: './income.html'
})
export class Income implements OnInit {
  transactions: Transaction[] = [];
  loading = false;
  saving = false;
  showForm = false;
  editingId: string | null = null;
  error = '';
  success = '';
   categories = INCOME_CATEGORIES;

  form = {
    title: '',
    amount: 0,
    category: '',
    date: new Date().toISOString().substring(0, 10),
    note: '',
    frequency: 'One-time'
  };

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadIncome();
  }

  loadIncome(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.transactionService.getTransactions().subscribe({
      next: response => {
        this.transactions = (response.transactions || [])
          .filter(item => item.type === 'income');
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message || 'Failed to load income.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get monthlyIncome(): Transaction[] {
    const now = new Date();

    return this.transactions.filter(item => {
      const date = new Date(item.date);
      return date.getMonth() === now.getMonth() &&
             date.getFullYear() === now.getFullYear();
    });
  }

  get totalIncome(): number {
    return this.monthlyIncome.reduce(
      (sum, item) => sum + Number(item.amount), 0
    );
  }

  get recurringIncome(): number {
    return this.monthlyIncome
      .filter(item => item.note?.startsWith('[Monthly]'))
      .reduce((sum, item) => sum + Number(item.amount), 0);
  }

  openAddForm(): void {
    this.resetForm();
    this.showForm = true;
  }

  editIncome(item: Transaction): void {
    this.editingId = item._id;

    this.form = {
      title: item.title,
      amount: item.amount,
      category: item.category,
      date: new Date(item.date).toISOString().substring(0, 10),
      note: item.note?.replace(/^\[(Monthly|One-time)\]\s*/, '') || '',
      frequency: item.note?.startsWith('[Monthly]') ? 'Monthly' : 'One-time'
    };

    this.showForm = true;
    this.error = '';
    this.success = '';
  }

  saveIncome(): void {
    this.error = '';
    this.success = '';

    if (
      !this.form.title.trim() ||
      !this.form.category.trim() ||
      !this.form.amount ||
      this.form.amount <= 0 ||
      !this.form.date
    ) {
      this.error = 'Please enter valid income details.';
      return;
    }

    this.saving = true;
    this.cdr.markForCheck();

    const data = {
      title: this.form.title.trim(),
      amount: this.form.amount,
      type: 'income' as const,
      category: this.form.category.trim(),
      date: this.form.date,
      note: `[${this.form.frequency}] ${this.form.note}`.trim()
    };

    const request = this.editingId
      ? this.transactionService.updateTransaction(this.editingId, data)
      : this.transactionService.addTransaction(data);

    request.subscribe({
      next: response => {
        this.saving = false;
        this.showForm = false;
        this.success = response.message || 'Income saved successfully.';
        this.resetForm();
        this.cdr.markForCheck();
        this.loadIncome();
      },
      error: err => {
        this.saving = false;
        this.error = err.error?.message || 'Could not save income.';
        this.cdr.markForCheck();
      }
    });
  }

  deleteIncome(item: Transaction): void {
    if (!confirm(`Delete "${item.title}"?`)) return;

    this.transactionService.deleteTransaction(item._id).subscribe({
      next: () => {
        this.success = 'Income deleted successfully.';
        this.cdr.markForCheck();
        this.loadIncome();
      },
      error: err => {
        this.error = err.error?.message || 'Could not delete income.';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = {
      title: '',
      amount: 0,
      category: '',
      date: new Date().toISOString().substring(0, 10),
      note: '',
      frequency: 'One-time'
    };
    this.error = '';
  }

  cancelForm(): void {
    this.showForm = false;
    this.resetForm();
    this.cdr.markForCheck();
  }
}
