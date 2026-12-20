import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FinancialReport, ReportService } from '../../services/report.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports implements OnInit {
  report: FinancialReport | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading = true;
    this.errorMessage = '';

    this.reportService.getReports().subscribe({
      next: response => {
        this.report = response;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Could not load financial reports.';
        this.cdr.markForCheck();
      }
    });
  }

  get totalBudget(): number {
    return this.report?.budgetPerformance.reduce(
      (sum, item) => sum + Number(item.budgetLimit || 0), 0
    ) || 0;
  }

  get totalSpent(): number {
    return this.report?.budgetPerformance.reduce(
      (sum, item) => sum + Number(item.spent || 0), 0
    ) || 0;
  }

  get remainingBudget(): number {
    return this.totalBudget - this.totalSpent;
  }

  get budgetPercentage(): number {
    if (!this.totalBudget) return 0;
    return Math.min(100, Math.max(0, (this.totalSpent / this.totalBudget) * 100));
  }

  get maxCategoryExpense(): number {
    return Math.max(
      1,
      ...(this.report?.expensesByCategory.map(item => item.total) || [1])
    );
  }

  get incomeVsExpensesMax(): number {
    return Math.max(
      1,
      this.report?.incomeVsExpenses.totalIncome || 0,
      this.report?.incomeVsExpenses.totalExpenses || 0
    );
  }

  get savingsPercentage(): number {
    const income = this.report?.incomeVsExpenses.totalIncome || 0;
    const savings = this.report?.incomeVsExpenses.netSavings || 0;
    if (income <= 0) return 0;
    return Math.max(0, Math.min(100, (savings / income) * 100));
  }

  trackByCategory(index: number, item: { _id: string }): string {
    return item._id;
  }

  trackByTitle(index: number, item: { title: string }): string {
    return item.title;
  }
}
