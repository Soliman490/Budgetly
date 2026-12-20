import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface FinancialReport {
  success: boolean;
  incomeVsExpenses: {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
  };
  expensesByCategory: {
    _id: string;
    total: number;
  }[];
  budgetPerformance: {
    category: string;
    budgetLimit: number;
    spent: number;
    variance: number;
  }[];
  savingsProgress: {
    title: string;
    targetAmount: number;
    savedAmount: number;
    remaining: number;
    percentage: number;
  }[];
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private apiUrl = 'http://localhost:5000/api/reports/summary';

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.getToken()}`
    });
  }

  getReports(): Observable<FinancialReport> {
    return this.http.get<FinancialReport>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }
}
