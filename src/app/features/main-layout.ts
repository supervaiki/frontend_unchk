import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../core/services/api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <!-- MAIN NAVBAR -->
      <header class="bg-white text-slate-800 h-16 flex items-center justify-between px-6 border-b border-slate-200 shadow-sm relative z-20">
        <div class="flex items-center gap-3">
          <button (click)="toggleSidebar()" class="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer" id="sidebar-toggle-btn">
            <mat-icon class="text-slate-700">menu</mat-icon>
          </button>
          
          <div class="flex items-center gap-2">
            <div class="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-inner">
              UN
            </div>
            <div>
              <h1 class="text-lg font-bold tracking-tight text-slate-900 leading-tight">SIGU-UNCHK</h1>
              <p class="text-[10px] text-emerald-600 font-mono font-medium uppercase tracking-widest hidden sm:block">Université Numérique</p>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 sm:gap-6">
          <div class="hidden md:flex flex-col text-right">
            <span class="text-xs font-semibold text-slate-800">{{ user()?.prenom }} {{ user()?.nom }}</span>
            <span class="text-[10px] text-slate-500 font-mono tracking-wider">{{ user()?.email }}</span>
          </div>
          
          <div class="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <div class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span class="text-[10px] text-slate-700 font-mono font-bold tracking-wide">
              @for (role of user()?.roles; track role) {
                {{ role.replace('ROLE_', '') }}
              }
            </span>
          </div>

          <button (click)="onLogout()" class="flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-500/20 px-3 py-1.5 rounded-xl transition-colors cursor-pointer text-xs font-semibold" id="logout-btn">
            <mat-icon class="text-rose-600 !text-sm">logout</mat-icon>
            <span class="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </header>

      <div class="flex flex-1 relative min-h-0">
        <!-- SIDEBAR NAVIGATION -->
        <aside 
          [class.translate-x-0]="sidebarOpen()"
          [class.-translate-x-full]="!sidebarOpen()"
          class="bg-white text-slate-600 w-64 border-r border-slate-200 flex flex-col justify-between absolute inset-y-0 left-0 z-10 transition-transform duration-300 lg:translate-x-0 lg:static shadow-sm lg:shadow-none"
          id="sidebar-nav-aside"
        >
          <div class="py-6 px-4 flex-1 overflow-y-auto space-y-7">
            <!-- Navigation Links -->
            <div class="space-y-1.5">
              <span class="px-3 text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase">Général</span>
              
              <a routerLink="/dashboard" routerLinkActive="bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600" [routerLinkActiveOptions]="{ exact: true }" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all text-sm font-semibold">
                <mat-icon class="!w-5 !h-5 !text-lg">dashboard</mat-icon>
                <span>Tableau de Bord</span>
              </a>
            </div>

            <div class="space-y-1.5">
               <span class="px-3 text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase">Modules Académiques</span>
              
              <a routerLink="/etudiants" routerLinkActive="bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all text-sm font-semibold">
                <mat-icon class="!w-5 !h-5 !text-lg">school</mat-icon>
                <span>Gestion Étudiants</span>
              </a>

              <a routerLink="/formations" routerLinkActive="bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all text-sm font-semibold">
                <mat-icon class="!w-5 !h-5 !text-lg">class</mat-icon>
                <span>Formations & Plannings</span>
              </a>
            </div>

            <div class="space-y-1.5">
              <span class="px-3 text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase">Administration & RH</span>
              
              <a routerLink="/administration" routerLinkActive="bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all text-sm font-semibold">
                <mat-icon class="!w-5 !h-5 !text-lg">admin_panel_settings</mat-icon>
                <span>Administration</span>
              </a>
            </div>

            <div class="space-y-1.5">
              <span class="px-3 text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase">Insertion Pro</span>
              
              <a routerLink="/insertion" routerLinkActive="bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all text-sm font-semibold">
                <mat-icon class="!w-5 !h-5 !text-lg">business_center</mat-icon>
                <span>Insertion & Partenaires</span>
              </a>
            </div>

            <div class="space-y-1.5">
              <span class="px-3 text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase">Relations</span>
              
              <a routerLink="/communication" routerLinkActive="bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all text-sm font-semibold">
                <mat-icon class="!w-5 !h-5 !text-lg">forum</mat-icon>
                <span>Communication</span>
              </a>
            </div>
          </div>

          <!-- Bottom Branding -->
          <div class="p-4 border-t border-slate-100 bg-slate-50 text-[10px] text-slate-450 font-mono flex flex-col gap-1">
            <span>SIGU-UNCHK • v1.0.0</span>
            <span>Unité de Mémoire Master © 2026</span>
          </div>
        </aside>

        <!-- Main Content Inner Outlet -->
        <main class="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50" id="main-content-layout-area">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
  `]
})
export class MainLayout {
  readonly api = inject(Api);
  private router = inject(Router);

  readonly sidebarOpen = signal<boolean>(false);
  readonly user = this.api.currentUser;

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }

  onLogout() {
    this.api.logout();
    this.router.navigate(['/login']);
  }
}
