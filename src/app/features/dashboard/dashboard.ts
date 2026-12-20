import { Component, AfterViewInit, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { Transaction, TransactionService } from '../../services/transaction.service';
import { Budget, BudgetService } from '../../services/budget.service';
import { Goal, GoalService } from '../../services/goal.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {
  private charts: Chart[] = [];
  private viewReady = false;
  private transactionsLoaded = false;
  private budgetsLoaded = false;
  private goalsLoaded = false;

  transactions: Transaction[] = [];
  budgets: Budget[] = [];
  goals: Goal[] = [];
  loading = true;
  errorMessage = '';
  today = new Date();

  constructor(
    private transactionService: TransactionService,
    private budgetService: BudgetService,
    private goalService: GoalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderCharts();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';
    this.transactionsLoaded = false;
    this.budgetsLoaded = false;
    this.goalsLoaded = false;

    this.transactionService.getTransactions().subscribe({
      next: response => {
        this.transactions = response.transactions || [];
        this.transactionsLoaded = true;
        this.finishLoading();
      },
      error: () => {
        this.errorMessage = 'Unable to load transactions. Please login again or try refreshing.';
        this.transactionsLoaded = true;
        this.finishLoading();
      }
    });

    this.budgetService.getBudgets().subscribe({
      next: response => {
        this.budgets = response.budgets || [];
        this.budgetsLoaded = true;
        this.finishLoading();
      },
      error: () => {
        this.budgetsLoaded = true;
        this.finishLoading();
      }
    });
    this.goalService.getGoals().subscribe({
      next: response => {
        this.goals = response.goals || [];
        this.goalsLoaded = true;
        this.finishLoading();
      },
      error: () => {
        this.goalsLoaded = true;
        this.finishLoading();
      }
    });
  }

  private finishLoading(): void {
    if (this.transactionsLoaded && this.budgetsLoaded && this.goalsLoaded) {
      this.loading = false;
      this.cdr.detectChanges();
      setTimeout(() => this.renderCharts(), 0);
    }
  }

  get totalIncome(): number {
    return this.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }

  get totalExpenses(): number {
    return this.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }

  get balance(): number {
    return this.totalIncome - this.totalExpenses;
  }

  get recentTransactions(): Transaction[] {
    return [...this.transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }

  get monthlyBudgets(): Budget[] {
    return this.budgets
      .filter(b => b.period === 'monthly')
      .slice(0, 4);
  }

  get activeGoals(): Goal[] {
    return this.goals
      .filter(goal => Number(goal.savedAmount || 0) < Number(goal.targetAmount || 0))
      .slice(0, 4);
  }

  get totalGoalSaved(): number {
    return this.goals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0);
  }

  get totalGoalTarget(): number {
    return this.goals.reduce((sum, goal) => sum + Number(goal.targetAmount || 0), 0);
  }

  getGoalPercentage(goal: Goal): number {
    if (!goal.targetAmount) return 0;
    return Math.min(100, Math.max(0, Number(goal.percentage ?? (goal.savedAmount / goal.targetAmount * 100))));
  }

  get totalBudgetLimit(): number {
    return this.monthlyBudgets.reduce((sum, b) => sum + Number(b.limitAmount || 0), 0);
  }

  get totalBudgetSpent(): number {
    return this.monthlyBudgets.reduce((sum, b) => sum + Number(b.spent || 0), 0);
  }

  get currentMonthExpenses(): number {
    const now = new Date();
    return this.transactions
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }

  get expenseCategories(): { name: string; total: number; percentage: number; color: string }[] {
    const now = new Date();
    const currentExpenses = this.transactions.filter(t => {
      const date = new Date(t.date);
      return t.type === 'expense' &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();
    });

    const source = currentExpenses.length
      ? currentExpenses
      : this.transactions.filter(t => t.type === 'expense');

    const totals = new Map<string, number>();

    source.forEach(t => {
      const category = t.category || 'Other';
      totals.set(category, (totals.get(category) || 0) + Number(t.amount || 0));
    });

    const total = Array.from(totals.values()).reduce((sum, value) => sum + value, 0);
    const colors = ['#6C63FF', '#FF9F43', '#36B9CC', '#F15BB5', '#29AD72', '#A0AEC0'];

    return Array.from(totals.entries())
      .map(([name, amount], index) => ({
        name,
        total: amount,
        percentage: total ? Math.round(amount / total * 100) : 0,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }

  get periodLabel(): string {
    return this.currentMonthExpenses > 0 ? 'This Month' : 'All Time';
  }

  getBudgetPercentage(budget: Budget): number {
    if (!budget.limitAmount) return 0;
    return Math.min(100, Math.max(0, budget.percentage || (budget.spent / budget.limitAmount * 100)));
  }

  getBudgetColor(budget: Budget): string {
    const percentage = this.getBudgetPercentage(budget);
    if (percentage >= 90) return '#E76F51';
    if (percentage >= 70) return '#FF9F43';
    return '#6C63FF';
  }

  getTransactionDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short'
    });
  }

  getTransactionIcon(transaction: Transaction): string {
    if (transaction.type === 'income') return '💰';

    const category = (transaction.category || '').toLowerCase();
    if (category.includes('food')) return '🍔';
    if (category.includes('transport')) return '🚕';
    if (category.includes('shop')) return '🛍️';
    if (category.includes('health')) return '💊';
    if (category.includes('bill')) return '🧾';
    return '💳';
  }

  private renderCharts(): void {
    if (!this.viewReady || !this.transactionsLoaded || !this.budgetsLoaded || !this.goalsLoaded) return;

    this.charts.forEach(chart => chart.destroy());
    this.charts = [];

    this.createIncomeChart();
    this.createExpenseChart();
  }

  private createIncomeChart(): void {
    const canvas = document.getElementById('incomeChart') as HTMLCanvasElement;
    if (!canvas) return;

    const months: Date[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
    }

    const labels = months.map(date =>
      date.toLocaleDateString('en-US', { month: 'short' })
    );

    const incomeData = months.map(month =>
      this.transactions
        .filter(t => {
          const date = new Date(t.date);
          return t.type === 'income' &&
            date.getMonth() === month.getMonth() &&
            date.getFullYear() === month.getFullYear();
        })
        .reduce((sum, t) => sum + Number(t.amount || 0), 0)
    );

    const expenseData = months.map(month =>
      this.transactions
        .filter(t => {
          const date = new Date(t.date);
          return t.type === 'expense' &&
            date.getMonth() === month.getMonth() &&
            date.getFullYear() === month.getFullYear();
        })
        .reduce((sum, t) => sum + Number(t.amount || 0), 0)
    );

    this.charts.push(new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            borderColor: '#6C63FF',
            backgroundColor: 'rgba(108, 99, 255, 0.10)',
            fill: true,
            tension: 0.4,
            pointRadius: 4
          },
          {
            label: 'Expenses',
            data: expenseData,
            borderColor: '#FF9F43',
            backgroundColor: 'rgba(255, 159, 67, 0.08)',
            fill: true,
            tension: 0.4,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#F0F0F5' } },
          x: { grid: { display: false } }
        }
      }
    }));
  }

  private createExpenseChart(): void {
    const canvas = document.getElementById('expenseChart') as HTMLCanvasElement;
    if (!canvas) return;

    const categories = this.expenseCategories;

    this.charts.push(new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: categories.map(c => c.name),
        datasets: [{
          data: categories.map(c => c.total),
          backgroundColor: categories.map(c => c.color),
          borderWidth: 0,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: { legend: { display: false } }
      }
    }));
  }

  ngOnDestroy(): void {
    this.charts.forEach(chart => chart.destroy());
  }
}








