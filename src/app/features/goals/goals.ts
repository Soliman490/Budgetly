import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Goal, GoalService } from '../../services/goal.service';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './goals.html',
  styleUrl: './goals.css',
})
export class Goals implements OnInit {
  goals: Goal[] = [];
  loading = false;
  saving = false;
  showForm = false;
  editingId: string | null = null;
  errorMessage = '';
  savingsInputs: Record<string, number> = {};
  addingSavingsId: string | null = null;

  form = {
    title: '',
    targetAmount: 0,
    savedAmount: 0,
    deadline: '',
    description: ''
  };

  constructor(
    private goalService: GoalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadGoals();
  }

  get totalSavings(): number {
    return this.goals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0);
  }

  get totalTarget(): number {
    return this.goals.reduce((sum, goal) => sum + Number(goal.targetAmount || 0), 0);
  }

  get activeGoals(): number {
    return this.goals.filter(goal => goal.savedAmount < goal.targetAmount).length;
  }

  loadGoals(): void {
    this.loading = true;
    this.errorMessage = '';

    this.goalService.getGoals().subscribe({
      next: response => {
        this.goals = response.goals || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Could not load goals.';
        this.cdr.markForCheck();
      }
    });
  }

  openCreateForm(): void {
    this.editingId = null;
    this.form = {
      title: '',
      targetAmount: 0,
      savedAmount: 0,
      deadline: '',
      description: ''
    };
    this.errorMessage = '';
    this.showForm = true;
  }

  editGoal(goal: Goal): void {
    this.editingId = goal._id;
    this.form = {
      title: goal.title,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount,
      deadline: goal.deadline ? goal.deadline.substring(0, 10) : '',
      description: goal.description || ''
    };
    this.errorMessage = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  saveGoal(): void {
    if (!this.form.title.trim() || !this.form.deadline ||
        this.form.targetAmount <= 0 || this.form.savedAmount < 0 ||
        this.form.savedAmount > this.form.targetAmount) {
      this.errorMessage = 'Enter a title, valid deadline, and valid amounts. Saved amount cannot exceed the target.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const data = {
      title: this.form.title.trim(),
      targetAmount: Number(this.form.targetAmount),
      savedAmount: Number(this.form.savedAmount),
      deadline: this.form.deadline,
      description: this.form.description.trim()
    };

    const request = this.editingId
      ? this.goalService.updateGoal(this.editingId, data)
      : this.goalService.addGoal(data);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.closeForm();
        this.loadGoals();
        this.cdr.markForCheck();
      },
      error: error => {
        this.saving = false;
        this.errorMessage = error.error?.message || 'Could not save goal.';
        this.cdr.markForCheck();
      }
    });
  }

  addSavings(goal: Goal): void {
    const amount = Number(this.savingsInputs[goal._id] || 0);
    const remaining = this.getRemaining(goal);

    if (!amount || amount <= 0) {
      this.errorMessage = 'Enter a valid savings amount.';
      return;
    }

    if (amount > remaining) {
      this.errorMessage = `You can only add up to EGP ${remaining.toFixed(2)} for this goal.`;
      return;
    }

    this.addingSavingsId = goal._id;
    this.errorMessage = '';

    this.goalService.updateGoal(goal._id, {
      savedAmount: Number(goal.savedAmount) + amount
    }).subscribe({
      next: () => {
        this.addingSavingsId = null;
        this.savingsInputs[goal._id] = 0;
        this.loadGoals();
        this.cdr.markForCheck();
      },
      error: error => {
        this.addingSavingsId = null;
        this.errorMessage = error.error?.message || 'Could not add savings.';
        this.cdr.markForCheck();
      }
    });
  }
  deleteGoal(goal: Goal): void {
    if (!confirm(`Delete "${goal.title}"?`)) return;

    this.goalService.deleteGoal(goal._id).subscribe({
      next: () => this.loadGoals(),
      error: error => {
        this.errorMessage = error.error?.message || 'Could not delete goal.';
        this.cdr.markForCheck();
      }
    });
  }

  getPercentage(goal: Goal): number {
    if (!goal.targetAmount) return 0;
    return Math.min(100, Math.max(0, (goal.savedAmount / goal.targetAmount) * 100));
  }

  getRemaining(goal: Goal): number {
    return Math.max(0, goal.targetAmount - goal.savedAmount);
  }

  trackGoal(index: number, goal: Goal): string {
    return goal._id;
  }
}

