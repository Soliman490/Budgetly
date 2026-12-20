import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Budget, BudgetService } from '../../services/budget.service';
import { EXPENSE_CATEGORIES } from '../../services/categories';
@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './budgets.html',
  styleUrl: './budgets.css'
})
export class Budgets implements OnInit {
  budgets: Budget[] = [];

  loading = false;
  saving = false;
  showForm = false;
  editingId: string | null = null;

  error = '';
  success = '';

  categories = EXPENSE_CATEGORIES;

  form = {
    category: 'Food & Dining',
    limitAmount: 0,
    period: 'monthly' as 'weekly' | 'monthly' | 'yearly',
    startDate: '',
    endDate: ''
  };

  constructor(
    private budgetService: BudgetService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBudgets();
  }

  loadBudgets(): void {
    this.loading = true;
    this.error = '';

    this.budgetService.getBudgets().subscribe({
      next: (response) => {
        this.budgets = response.budgets || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to load budgets.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get totalBudget(): number {
    return this.budgets.reduce((sum, b) => sum + b.limitAmount, 0);
  }

  get totalSpent(): number {
    return this.budgets.reduce((sum, b) => sum + b.spent, 0);
  }

  get totalRemaining(): number {
    return this.totalBudget - this.totalSpent;
  }

  get totalPercentage(): number {
    return this.totalBudget
      ? Math.round((this.totalSpent / this.totalBudget) * 100)
      : 0;
  }

  openAddForm(): void {
    this.editingId = null;
    this.form = {
      category: 'Food & Dining',
      limitAmount: 0,
      period: 'monthly',
      startDate: this.getMonthStart(),
      endDate: this.getMonthEnd()
    };
    this.error = '';
    this.success = '';
    this.showForm = true;
    this.cdr.markForCheck();
  }

  editBudget(budget: Budget): void {
    this.editingId = budget._id;
    this.form = {
      category: budget.category,
      limitAmount: budget.limitAmount,
      period: budget.period,
      startDate: this.formatDate(budget.startDate),
      endDate: this.formatDate(budget.endDate)
    };
    this.error = '';
    this.success = '';
    this.showForm = true;
    this.cdr.markForCheck();
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.cdr.markForCheck();
  }

  saveBudget(): void {
    this.error = '';
    this.success = '';

    if (
      !this.form.category ||
      this.form.limitAmount <= 0 ||
      !this.form.startDate ||
      !this.form.endDate
    ) {
      this.error = 'Please fill in all fields with valid values.';
      return;
    }

    if (new Date(this.form.endDate) <= new Date(this.form.startDate)) {
      this.error = 'End date must be after start date.';
      return;
    }

    this.saving = true;

    const request = this.editingId
      ? this.budgetService.updateBudget(this.editingId, this.form)
      : this.budgetService.addBudget(this.form);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.editingId = null;
        this.success = 'Budget saved successfully.';
        this.loadBudgets();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.saving = false;
        this.error = err.error?.message || 'Could not save budget.';
        this.cdr.markForCheck();
      }
    });
  }

  deleteBudget(budget: Budget): void {
    if (!confirm(`Delete the ${budget.category} budget?`)) {
      return;
    }

    this.error = '';
    this.success = '';

    this.budgetService.deleteBudget(budget._id).subscribe({
      next: () => {
        this.success = 'Budget deleted successfully.';
        this.loadBudgets();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err.error?.message || 'Could not delete budget.';
        this.cdr.markForCheck();
      }
    });
  }

  getProgressWidth(percentage: number): number {
    return Math.min(Math.max(percentage, 0), 100);
  }

  getProgressClass(percentage: number): string {
    if (percentage >= 100) return 'danger-fill';
    if (percentage >= 80) return 'orange-fill';
    return 'purple-fill';
  }

  private getMonthStart(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  }

  private getMonthEnd(): string {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${lastDay}`;
  }

  private formatDate(value: string): string {
    return new Date(value).toISOString().slice(0, 10);
  }
}

