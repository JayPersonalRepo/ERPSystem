import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User } from '../models/erp.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    const savedUser = localStorage.getItem('erp_user');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string):Observable<User | null> {
    // Simulate API call
    return of({
      id: 'u1',
      name: 'Admin User',
      email: email,
      role: 'Super Admin',
      status: 'Active' as const,
      lastModified: new Date().toISOString()
    }).pipe(
      delay(500),
      tap(user => {
        if (password === 'admin123') { // Simple mock check
          localStorage.setItem('erp_user', JSON.stringify(user));
          this.currentUserSubject.next(user);
        } else {
          throw new Error('Invalid credentials');
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('erp_user');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.currentUserValue;
  }
}
