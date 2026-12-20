import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Goal {
  _id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
  description?: string;
  remaining?: number;
  percentage?: number;
}

export interface GoalResponse {
  success: boolean;
  count?: number;
  goals?: Goal[];
  goal?: Goal;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class GoalService {
  private apiUrl = 'http://localhost:5000/api/goals';

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.getToken()}`
    });
  }

  getGoals(): Observable<GoalResponse> {
    return this.http.get<GoalResponse>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  addGoal(data: Partial<Goal>): Observable<GoalResponse> {
    return this.http.post<GoalResponse>(this.apiUrl, data, {
      headers: this.getHeaders()
    });
  }

  updateGoal(id: string, data: Partial<Goal>): Observable<GoalResponse> {
    return this.http.put<GoalResponse>(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  deleteGoal(id: string): Observable<GoalResponse> {
    return this.http.delete<GoalResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
