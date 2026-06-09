import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans relative overflow-hidden">
      <!-- DECORATIVE BG PATTERNS -->
      <div class="absolute w-96 h-96 bg-emerald-500/5 rounded-full filter blur-3xl -top-12 -left-12"></div>
      <div class="absolute w-96 h-96 bg-violet-500/5 rounded-full filter blur-3xl -bottom-12 -right-12"></div>

      <!-- LEFT SIDE: BRAND INFO PANEL (editorial & aesthetic) -->
      <div class="flex-1 p-8 md:p-16 flex flex-col justify-between text-slate-800 relative z-10 bg-slate-100/80 border-r border-slate-200 md:max-w-xl">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg">
            UN
          </div>
          <div>
            <h1 class="text-xl font-black uppercase tracking-wider text-emerald-700">SIGU - UNCHK</h1>
            <p class="text-xs text-slate-500 tracking-normal font-mono">Système d'Information de Gestion Universitaire</p>
          </div>
        </div>

        <div class="my-12 space-y-4">
          <h2 class="text-3xl md:text-4xl font-bold font-sans tracking-tight leading-tight text-slate-900">
            Le portail d'excellence numérique de l'UNCHK.
          </h2>
          <p class="text-slate-600 text-sm leading-relaxed">
            Gérez vos effectifs étudiants, planifiez vos formations, suivez les insertions professionnelles et pilotez l'administration générale à travers une interface robuste, unifiée et hautement performante.
          </p>
        </div>


      </div>

      <!-- RIGHT SIDE: LOGIN FORM PANEL -->
      <div class="flex-1 flex items-center justify-center p-6 md:p-12 relative z-10">
        <div class="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-xl space-y-8">
          <div class="space-y-2 text-center md:text-left">
            <h3 class="text-2xl font-bold text-slate-900 tracking-tight">Espace d'authentification</h3>
            <p class="text-xs text-slate-500 font-medium">Veuillez renseigner vos identifiants pour accéder au système d'information intégré.</p>
          </div>

          @if (errorMsg(); as error) {
            <div class="p-4 bg-rose-550/10 border border-rose-500/20 text-rose-600 rounded-2xl flex items-start gap-3 animate-fade-in text-xs font-semibold">
              <mat-icon class="text-rose-600 !text-base mt-0.5">error_outline</mat-icon>
              <div>
                <p class="font-bold">Erreur d'authentification</p>
                <p class="font-medium text-rose-500">{{ error }}</p>
              </div>
            </div>
          }

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
            <div class="space-y-1.5">
              <label for="username" class="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">Nom d'utilisateur</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
                  <mat-icon class="text-slate-400 !text-lg">person</mat-icon>
                </span>
                <input 
                  id="username"
                  type="text" 
                  formControlName="username" 
                  placeholder="admin" 
                  class="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all text-sm font-semibold"
                />
              </div>
              @if (loginForm.controls['username'].invalid && loginForm.controls['username'].touched) {
                <span class="text-rose-500 text-[10px] font-mono leading-none block font-semibold">Le nom d'utilisateur est obligatoire</span>
              }
            </div>

            <div class="space-y-1.5">
              <label for="password" class="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">Mot de passe</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
                  <mat-icon class="text-slate-400 !text-lg">lock</mat-icon>
                </span>
                <input 
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'" 
                  formControlName="password" 
                  placeholder="••••••••" 
                  class="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-12 py-3.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all text-sm font-semibold"
                />
                <button 
                  type="button" 
                  (click)="showPassword.set(!showPassword())" 
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <mat-icon class="!text-lg">{{ showPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              @if (loginForm.controls['password'].invalid && loginForm.controls['password'].touched) {
                <span class="text-rose-500 text-[10px] font-mono leading-none block font-semibold">Le mot de passe doit comporter au moins 4 caractères</span>
              }
            </div>

            <button 
              type="submit" 
              [disabled]="loginForm.invalid || loading()" 
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/20 cursor-pointer mt-2 text-sm flex items-center justify-center gap-2"
              id="submit-login-btn"
            >
              @if (loading()) {
                <div class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
                <span>Patienter...</span>
              } @else {
                <mat-icon class="!text-lg">login</mat-icon>
                <span>Accéder au Portail</span>
              }
            </button>
          </form>

          <div class="text-center text-[10px] text-slate-400 font-mono pt-4 border-t border-slate-100">
            <span>Connexion sécurisée SSL/TLS • UNCHK MR</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class Login {
  private fb = inject(FormBuilder);
  private api = inject(Api);
  private router = inject(Router);

  readonly loginForm: FormGroup;
  readonly showPassword = signal<boolean>(false);
  readonly loading = signal<boolean>(false);
  readonly errorMsg = signal<string>('');

  constructor() {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }



  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.errorMsg.set('');

    const creds = this.loginForm.value;
    this.api.login(creds).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.message || 'Identifiants ou connexion impossibles.');
      }
    });
  }
}
