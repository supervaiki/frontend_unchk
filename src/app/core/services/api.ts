import {inject, Injectable, signal} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable, tap, map} from 'rxjs';
import {environment} from '../../../environments/environment';
import {
  User,
  Etudiant,
  Formation,
  Planning,
  Courrier,
  Budget,
  Personnel,
  CompteRendu,
  Partenaire,
  Stage
} from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class Api {
  private http = inject(HttpClient);
  
  // Create reactive signals for modern Angular 21 state handling
  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = signal<boolean>(false);

  constructor() {
    this.restoreSession();
  }

  // Restore session from localStorage safely under SSR
  private restoreSession(): void {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('sigu_user');
      if (savedUser) {
        try {
          const userObj = JSON.parse(savedUser) as User;
          this.currentUser.set(userObj);
          this.isAuthenticated.set(true);
        } catch {
          this.logout();
        }
      }
    }
  }

  // Smart endpoint resolver: If running in AI Studio sandbox, we proxy to relative root.
  // When deploying/running locally, matches environment.apiUrl.
  private getUrl(endpoint: string): string {
    let base = environment.apiUrl;
    
    if (typeof window !== 'undefined') {
      const isSandboxEnv = window.location.hostname.includes('run.app') || 
                            window.location.hostname.includes('aistudio') || 
                            window.location.hostname.includes('web-');
      if (isSandboxEnv) {
        base = '/api/v1';
      }
    }
    return `${base}${endpoint}`;
  }

  // Generate headers with JWT token if available
  getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('sigu_user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr) as User;
          if (user.token) {
            headers = headers.set('Authorization', `Bearer ${user.token}`);
          }
        } catch {
          // ignore parsing error
        }
      }
    }
    return headers;
  }

  // Auth Functions
  login(credentials: {username: string; password: string}): Observable<User> {
    return this.http.post<User>(this.getUrl('/auth/login'), credentials).pipe(
      tap(user => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sigu_user', JSON.stringify(user));
        }
        this.currentUser.set(user);
        this.isAuthenticated.set(true);
      })
    );
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sigu_user');
    }
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }

  hasRole(role: string): boolean {
    const user = this.currentUser();
    return user ? user.roles.includes(role) : false;
  }

  isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN');
  }

  // Safe wrapper helper to bridge raw lists/objects from Spring Boot and wrapped DTO structures expected by Angular
  private safeWrap<T>(observable: Observable<unknown>): Observable<{ status: number; data: T; message: string }> {
    return observable.pipe(
      map(res => {
        const obj = res as { data?: unknown; status?: number; message?: string } | null;
        // If response is already wrapped as expected
        if (obj && typeof obj === 'object') {
          if ('data' in obj && 'status' in obj) {
            return obj as { status: number; data: T; message: string };
          }
          if ('data' in obj) {
            return {
              status: 200,
              data: obj.data as T,
              message: obj.message || 'Success'
            };
          }
        }
        // Otherwise, wrap direct array or object directly for front-end consumption
        return {
          status: 200,
          data: res as T,
          message: 'Success'
        };
      })
    );
  }

  // ETUDIANTS CRUD
  getEtudiants(): Observable<{ status: number; data: Etudiant[]; message: string }> {
    return this.safeWrap<Etudiant[]>(
      this.http.get<unknown>(this.getUrl('/etudiants'), { headers: this.getHeaders() })
    );
  }

  createEtudiant(data: Etudiant): Observable<{ status: number; data: Etudiant; message: string }> {
    return this.safeWrap<Etudiant>(
      this.http.post<unknown>(this.getUrl('/etudiants'), data, { headers: this.getHeaders() })
    );
  }

  updateEtudiant(id: number, data: Etudiant): Observable<{ status: number; data: Etudiant; message: string }> {
    return this.safeWrap<Etudiant>(
      this.http.put<unknown>(this.getUrl(`/etudiants/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deleteEtudiant(id: number): Observable<{ status: number; data: Etudiant; message: string }> {
    return this.safeWrap<Etudiant>(
      this.http.delete<unknown>(this.getUrl(`/etudiants/${id}`), { headers: this.getHeaders() })
    );
  }

  // FORMATIONS CRUD
  getFormations(): Observable<{ status: number; data: Formation[]; message: string }> {
    return this.safeWrap<Formation[]>(
      this.http.get<unknown>(this.getUrl('/formations'), { headers: this.getHeaders() })
    );
  }

  createFormation(data: Formation): Observable<{ status: number; data: Formation; message: string }> {
    return this.safeWrap<Formation>(
      this.http.post<unknown>(this.getUrl('/formations'), data, { headers: this.getHeaders() })
    );
  }

  updateFormation(id: number, data: Formation): Observable<{ status: number; data: Formation; message: string }> {
    return this.safeWrap<Formation>(
      this.http.put<unknown>(this.getUrl(`/formations/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deleteFormation(id: number): Observable<{ status: number; data: Formation; message: string }> {
    return this.safeWrap<Formation>(
      this.http.delete<unknown>(this.getUrl(`/formations/${id}`), { headers: this.getHeaders() })
    );
  }

  // PLANNING CRUD
  getPlannings(): Observable<{ status: number; data: Planning[]; message: string }> {
    return this.safeWrap<Planning[]>(
      this.http.get<unknown>(this.getUrl('/plannings'), { headers: this.getHeaders() })
    );
  }

  createPlanning(data: Planning): Observable<{ status: number; data: Planning; message: string }> {
    return this.safeWrap<Planning>(
      this.http.post<unknown>(this.getUrl('/plannings'), data, { headers: this.getHeaders() })
    );
  }

  updatePlanning(id: number, data: Planning): Observable<{ status: number; data: Planning; message: string }> {
    return this.safeWrap<Planning>(
      this.http.put<unknown>(this.getUrl(`/plannings/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deletePlanning(id: number): Observable<{ status: number; data: Planning; message: string }> {
    return this.safeWrap<Planning>(
      this.http.delete<unknown>(this.getUrl(`/plannings/${id}`), { headers: this.getHeaders() })
    );
  }

  // COURRIERS CRUD
  getCourriers(): Observable<{ status: number; data: Courrier[]; message: string }> {
    return this.safeWrap<Courrier[]>(
      this.http.get<unknown>(this.getUrl('/courriers'), { headers: this.getHeaders() })
    );
  }

  createCourrier(data: Courrier): Observable<{ status: number; data: Courrier; message: string }> {
    return this.safeWrap<Courrier>(
      this.http.post<unknown>(this.getUrl('/courriers'), data, { headers: this.getHeaders() })
    );
  }

  updateCourrier(id: number, data: Courrier): Observable<{ status: number; data: Courrier; message: string }> {
    return this.safeWrap<Courrier>(
      this.http.put<unknown>(this.getUrl(`/courriers/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deleteCourrier(id: number): Observable<{ status: number; data: Courrier; message: string }> {
    return this.safeWrap<Courrier>(
      this.http.delete<unknown>(this.getUrl(`/courriers/${id}`), { headers: this.getHeaders() })
    );
  }

  // BUDGETS CRUD
  getBudgets(): Observable<{ status: number; data: Budget[]; message: string }> {
    return this.safeWrap<Budget[]>(
      this.http.get<unknown>(this.getUrl('/budgets'), { headers: this.getHeaders() })
    );
  }

  createBudget(data: Budget): Observable<{ status: number; data: Budget; message: string }> {
    return this.safeWrap<Budget>(
      this.http.post<unknown>(this.getUrl('/budgets'), data, { headers: this.getHeaders() })
    );
  }

  updateBudget(id: number, data: Budget): Observable<{ status: number; data: Budget; message: string }> {
    return this.safeWrap<Budget>(
      this.http.put<unknown>(this.getUrl(`/budgets/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deleteBudget(id: number): Observable<{ status: number; data: Budget; message: string }> {
    return this.safeWrap<Budget>(
      this.http.delete<unknown>(this.getUrl(`/budgets/${id}`), { headers: this.getHeaders() })
    );
  }

  // PERSONNEL CRUD
  getPersonnels(): Observable<{ status: number; data: Personnel[]; message: string }> {
    return this.safeWrap<Personnel[]>(
      this.http.get<unknown>(this.getUrl('/personnels'), { headers: this.getHeaders() })
    );
  }

  createPersonnel(data: Personnel): Observable<{ status: number; data: Personnel; message: string }> {
    return this.safeWrap<Personnel>(
      this.http.post<unknown>(this.getUrl('/personnels'), data, { headers: this.getHeaders() })
    );
  }

  updatePersonnel(id: number, data: Personnel): Observable<{ status: number; data: Personnel; message: string }> {
    return this.safeWrap<Personnel>(
      this.http.put<unknown>(this.getUrl(`/personnels/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deletePersonnel(id: number): Observable<{ status: number; data: Personnel; message: string }> {
    return this.safeWrap<Personnel>(
      this.http.delete<unknown>(this.getUrl(`/personnels/${id}`), { headers: this.getHeaders() })
    );
  }

  // COMPTES RENDUS CRUD
  getComptesRendus(): Observable<{ status: number; data: CompteRendu[]; message: string }> {
    return this.safeWrap<CompteRendu[]>(
      this.http.get<unknown>(this.getUrl('/comptes-rendus'), { headers: this.getHeaders() })
    );
  }

  createCompteRendu(data: CompteRendu): Observable<{ status: number; data: CompteRendu; message: string }> {
    return this.safeWrap<CompteRendu>(
      this.http.post<unknown>(this.getUrl('/comptes-rendus'), data, { headers: this.getHeaders() })
    );
  }

  updateCompteRendu(id: number, data: CompteRendu): Observable<{ status: number; data: CompteRendu; message: string }> {
    return this.safeWrap<CompteRendu>(
      this.http.put<unknown>(this.getUrl(`/comptes-rendus/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deleteCompteRendu(id: number): Observable<{ status: number; data: CompteRendu; message: string }> {
    return this.safeWrap<CompteRendu>(
      this.http.delete<unknown>(this.getUrl(`/comptes-rendus/${id}`), { headers: this.getHeaders() })
    );
  }

  // PARTENAIRES CRUD
  getPartenaires(): Observable<{ status: number; data: Partenaire[]; message: string }> {
    return this.safeWrap<Partenaire[]>(
      this.http.get<unknown>(this.getUrl('/partenaires'), { headers: this.getHeaders() })
    );
  }

  createPartenaire(data: Partenaire): Observable<{ status: number; data: Partenaire; message: string }> {
    return this.safeWrap<Partenaire>(
      this.http.post<unknown>(this.getUrl('/partenaires'), data, { headers: this.getHeaders() })
    );
  }

  updatePartenaire(id: number, data: Partenaire): Observable<{ status: number; data: Partenaire; message: string }> {
    return this.safeWrap<Partenaire>(
      this.http.put<unknown>(this.getUrl(`/partenaires/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deletePartenaire(id: number): Observable<{ status: number; data: Partenaire; message: string }> {
    return this.safeWrap<Partenaire>(
      this.http.delete<unknown>(this.getUrl(`/partenaires/${id}`), { headers: this.getHeaders() })
    );
  }

  // STAGES CRUD
  getStages(): Observable<{ status: number; data: Stage[]; message: string }> {
    return this.safeWrap<Stage[]>(
      this.http.get<unknown>(this.getUrl('/stages'), { headers: this.getHeaders() })
    );
  }

  createStage(data: Stage): Observable<{ status: number; data: Stage; message: string }> {
    return this.safeWrap<Stage>(
      this.http.post<unknown>(this.getUrl('/stages'), data, { headers: this.getHeaders() })
    );
  }

  updateStage(id: number, data: Stage): Observable<{ status: number; data: Stage; message: string }> {
    return this.safeWrap<Stage>(
      this.http.put<unknown>(this.getUrl(`/stages/${id}`), data, { headers: this.getHeaders() })
    );
  }

  deleteStage(id: number): Observable<{ status: number; data: Stage; message: string }> {
    return this.safeWrap<Stage>(
      this.http.delete<unknown>(this.getUrl(`/stages/${id}`), { headers: this.getHeaders() })
    );
  }
}
