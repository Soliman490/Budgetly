import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Budget {
  _id: string;
  category: string;
  limitAmount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  spent: number;
  remaining: number;
  percentage: number;
}

interface BudgetResponse {
  success: boolean;
  count?: number;
  budgets?: Budget[];
  budget?: Budget;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private apiUrl = 'http://localhost:5000/api/budgets';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });
  }

  getBudgets(): Observable<BudgetResponse> {
    return this.http.get<BudgetResponse>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  addBudget(data: Partial<Budget>): Observable<BudgetResponse> {
    return this.http.post<BudgetResponse>(this.apiUrl, data, {
      headers: this.getHeaders()
    });
  }

  updateBudget(id: string, data: Partial<Budget>): Observable<BudgetResponse> {
    return this.http.put<BudgetResponse>(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  deleteBudget(id: string): Observable<BudgetResponse> {
    return this.http.delete<BudgetResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
