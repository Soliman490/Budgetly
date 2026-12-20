import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Transaction,
  TransactionService
} from '../../services/transaction.service';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../services/categories';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './transactions.css',
  templateUrl: './transactions.html'
})
export class Transactions implements OnInit {
  transactions: Transaction[] = [];

  loading = false;
  saving = false;
  showForm = false;
  editingId: string | null = null;
  error = '';
  success = '';

  form = {
    title: '',
    amount: 0,
    type: 'expense' as 'income' | 'expense',
    category: '',
    date: new Date().toISOString().substring(0, 10),
    note: ''
  };

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  get availableCategories(): string[] {
    return this.form.type === 'expense'
      ? EXPENSE_CATEGORIES
      : INCOME_CATEGORIES;
  }

  onTypeChange(type: 'income' | 'expense'): void {
    this.form.type = type;
    this.form.category = '';
  }

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.loading = true;
    this.error = '';
    this.cdr.markForCheck();

    this.transactionService.getTransactions().subscribe({
      next: response => {
        this.transactions = response.transactions || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message || 'Failed to load transactions.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get currentMonthTransactions(): Transaction[] {
    const now = new Date();

    return this.transactions.filter(transaction => {
      const date = new Date(transaction.date);
      return date.getMonth() === now.getMonth() &&
             date.getFullYear() === now.getFullYear();
    });
  }

  get totalIncome(): number {
    return this.currentMonthTransactions
      .filter(item => item.type === 'income')
      .reduce((sum, item) => sum + Number(item.amount), 0);
  }

  get totalExpenses(): number {
    return this.currentMonthTransactions
      .filter(item => item.type === 'expense')
      .reduce((sum, item) => sum + Number(item.amount), 0);
  }

  openAddForm(): void {
    this.resetForm();
    this.showForm = true;
    this.cdr.markForCheck();
  }

  editTransaction(transaction: Transaction): void {
    this.editingId = transaction._id;

    this.form = {
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: new Date(transaction.date).toISOString().substring(0, 10),
      note: transaction.note || ''
    };

    this.showForm = true;
    this.error = '';
    this.success = '';
    this.cdr.markForCheck();
  }

  saveTransaction(): void {
    this.error = '';
    this.success = '';

    if (
      !this.form.title.trim() ||
      !this.form.category.trim() ||
      !this.form.amount ||
      this.form.amount <= 0 ||
      !this.form.date
    ) {
      this.error = 'Please enter valid transaction details.';
      this.cdr.markForCheck();
      return;
    }

    this.saving = true;
    this.cdr.markForCheck();

    const request = this.editingId
      ? this.transactionService.updateTransaction(this.editingId, this.form)
      : this.transactionService.addTransaction(this.form);

    request.subscribe({
      next: response => {
        this.saving = false;
        this.showForm = false;
        this.success = response.message || 'Transaction saved successfully.';

        this.resetForm();
        this.cdr.markForCheck();

        this.loadTransactions();
      },
      error: err => {
        this.saving = false;
        this.error = err.error?.message || 'Could not save transaction.';
        this.cdr.markForCheck();
      }
    });
  }

  deleteTransaction(transaction: Transaction): void {
    if (!confirm(`Delete "${transaction.title}"?`)) return;

    this.transactionService.deleteTransaction(transaction._id).subscribe({
      next: () => {
        this.success = 'Transaction deleted successfully.';
        this.cdr.markForCheck();
        this.loadTransactions();
      },
      error: err => {
        this.error = err.error?.message || 'Could not delete transaction.';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm(): void {
    this.editingId = null;

    this.form = {
      title: '',
      amount: 0,
      type: 'expense',
      category: '',
      date: new Date().toISOString().substring(0, 10),
      note: ''
    };

    this.error = '';
  }

  cancelForm(): void {
    this.showForm = false;
    this.resetForm();
    this.cdr.markForCheck();
  }
}

