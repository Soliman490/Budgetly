import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Transaction {
  _id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  note?: string;
}

export interface TransactionResponse {
  success: boolean;
  count?: number;
  transactions?: Transaction[];
  transaction?: Transaction;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private apiUrl = 'http://localhost:5000/api/transactions';

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.getToken()}`
    });
  }

  getTransactions(): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  addTransaction(data: Partial<Transaction>): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(this.apiUrl, data, {
      headers: this.getHeaders()
    });
  }

  updateTransaction(id: string, data: Partial<Transaction>): Observable<TransactionResponse> {
    return this.http.put<TransactionResponse>(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  deleteTransaction(id: string): Observable<TransactionResponse> {
    return this.http.delete<TransactionResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
