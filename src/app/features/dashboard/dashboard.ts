import {ChangeDetectionStrategy, Component, inject, OnInit, signal, computed} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';
import {
  Etudiant,
  Formation,
  Stage,
  Partenaire,
  Budget,
  CompteRendu
} from '../../core/models/types';
import {forkJoin} from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  selector: 'app-dashboard',
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="space-y-8 animate-fade-in font-sans pb-12">
      <!-- HEADER AND TITLE -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Tableau de Bord Principal</h2>
          <p class="text-xs text-slate-500">Statistiques intégrées du Système d'Information SIGU-UNCHK</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="loadAllData()" class="flex items-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-colors cursor-pointer text-xs font-semibold">
            <mat-icon class="!text-sm">sync</mat-icon>
            Actualiser
          </button>
          
          <a routerLink="/etudiants" class="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-4 py-2.5 rounded-xl transition-colors text-xs font-semibold font-sans shadow-md shadow-emerald-500/10">
            <mat-icon class="!text-sm">add</mat-icon>
            Inscrire Étudiant
          </a>
        </div>
      </div>

      <!-- LOADER -->
      @if (loading()) {
        <div class="h-64 flex flex-col items-center justify-center gap-4">
          <div class="w-12 h-12 rounded-full border-4 border-slate-300 border-t-emerald-500 animate-spin"></div>
          <p class="text-xs text-slate-500 font-mono">Chargement des indicateurs universitaires...</p>
        </div>
      } @else {
        <!-- METRICS CARDS -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
          <!-- Item 1: Etudiants -->
          <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Étudiants Actifs</span>
              <div class="w-8 h-8 rounded-xl bg-sky-100 flex items-center justify-center">
                <mat-icon class="text-sky-600 !text-sm">school</mat-icon>
              </div>
            </div>
            <div class="mt-4">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">{{ studentsCount() }}</h3>
              <p class="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                <span class="text-emerald-500 font-bold">&#x25B2; +8%</span> ce semestre
              </p>
            </div>
          </div>

          <!-- Item 2: Formations -->
          <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Formations</span>
              <div class="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
                <mat-icon class="text-emerald-600 !text-sm">class</mat-icon>
              </div>
            </div>
            <div class="mt-4">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">{{ formationsCount() }}</h3>
              <p class="text-[10px] text-slate-500 mt-1">
                <span class="text-emerald-500 font-semibold">{{ activeFormationsCount() }}</span> en cours
              </p>
            </div>
          </div>

          <!-- Item 3: Stages -->
          <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Stages</span>
              <div class="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                <mat-icon class="text-amber-600 !text-sm">business_center</mat-icon>
              </div>
            </div>
            <div class="mt-4">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">{{ activeStagesCount() }}</h3>
              <p class="text-[10px] text-slate-500 mt-1">
                En entreprise actuellement
              </p>
            </div>
          </div>

          <!-- Item 4: Partenaires -->
          <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Partenaires</span>
              <div class="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center">
                <mat-icon class="text-violet-600 !text-sm">corporate_fare</mat-icon>
              </div>
            </div>
            <div class="mt-4">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">{{ partenairesCount() }}</h3>
              <p class="text-[10px] text-slate-500 mt-1">
                Conventions d excellence
              </p>
            </div>
          </div>

          <!-- Item 5: Budget total -->
          <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all shadow-emerald-500/[0.02]">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Budgets 2026</span>
              <div class="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center">
                <mat-icon class="text-rose-600 !text-sm">monetization_on</mat-icon>
              </div>
            </div>
            <div class="mt-4">
              <h3 class="text-lg font-bold text-slate-900 tracking-tight leading-none">
                {{ formatNumber(totalBudget()) }} UM
              </h3>
              <p class="text-[10px] text-slate-500 mt-2">
                Alloué à l'université
              </p>
            </div>
          </div>

          <!-- Item 6: Comptes Rendus -->
          <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Comptes Rendus</span>
              <div class="w-8 h-8 rounded-xl bg-teal-100 flex items-center justify-center">
                <mat-icon class="text-teal-600 !text-sm">description</mat-icon>
              </div>
            </div>
            <div class="mt-4">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">{{ crCount() }}</h3>
              <p class="text-[10px] text-slate-500 mt-1">
                Rapports de conseils
              </p>
            </div>
          </div>
        </div>

        <!-- GRAPHICAL PANEL AND CHARTS (Bento Grid) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <!-- Column 1: Financial Allocation (Budget and executed) -->
          <div class="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Analyse de l'Allocation Budgétaire</h3>
                <p class="text-[11px] text-slate-400 font-sans">Répartition du budget prévisionnel (Prevu) vs. exécuté (Réalisé) - Année Académique 2026</p>
              </div>
              <div class="flex items-center gap-4 text-xs font-semibold">
                <div class="flex items-center gap-1.5">
                  <div class="w-3 h-3 bg-slate-900 rounded"></div>
                  <span>Prévu</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="w-3 h-3 bg-emerald-500 rounded"></div>
                  <span>Exécuté</span>
                </div>
              </div>
            </div>

            <!-- CUSTOM HIGH FIDELITY SVG CHART -->
            <div class="h-64 w-full relative">
              <svg class="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                <!-- Grid helper lines -->
                <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" stroke-width="1"></line>
                <line x1="40" y1="65" x2="480" y2="65" stroke="#f1f5f9" stroke-width="1"></line>
                <line x1="40" y1="110" x2="480" y2="110" stroke="#f1f5f9" stroke-width="1"></line>
                <line x1="40" y1="155" x2="480" y2="155" stroke="#f1f5f9" stroke-width="1"></line>
                
                <!-- Y Axis Values -->
                <text x="5" y="25" fill="#94a3b8" font-size="8" font-family="monospace">50M</text>
                <text x="5" y="70" fill="#94a3b8" font-size="8" font-family="monospace">30M</text>
                <text x="5" y="115" fill="#94a3b8" font-size="8" font-family="monospace">15M</text>
                <text x="5" y="160" fill="#94a3b8" font-size="8" font-family="monospace">0UM</text>

                <!-- Bars for Equipment Budget -->
                <!-- Planned: 45M (height mapping ~ y=30) -->
                <rect x="80" y="30" width="30" height="125" rx="4" fill="#0f172a" class="transition-all hover:opacity-85"></rect>
                <!-- Executed: ~32M (height mapping ~ y=60) -->
                <rect x="115" y="60" width="30" height="95" rx="4" fill="#10b981" class="transition-all hover:opacity-85"></rect>
                
                <!-- Bars for Research Grants -->
                <!-- Planned: 18M (height mapping ~ y=105) -->
                <rect x="250" y="105" width="30" height="50" rx="4" fill="#0f172a" class="transition-all hover:opacity-85"></rect>
                <!-- Executed: 18M (height mapping ~ y=105) -->
                <rect x="285" y="105" width="30" height="50" rx="4" fill="#10b981" class="transition-all hover:opacity-85"></rect>

                <!-- Bars for Regional Expansions (Simulated) -->
                <!-- Planned: ~25M (height mapping ~ y=80) -->
                <rect x="400" y="80" width="30" height="75" rx="4" fill="#0f172a" class="transition-all hover:opacity-85"></rect>
                <!-- Executed: ~12M (height mapping ~ y=125) -->
                <rect x="435" y="125" width="30" height="30" rx="4" fill="#10b981" class="transition-all hover:opacity-85"></rect>

                <!-- X Axis Baseline -->
                <line x1="40" y1="155" x2="480" y2="155" stroke="#cbd5e1" stroke-width="1.5"></line>
              </svg>

              <!-- Chart Labels under bars -->
              <div class="grid grid-cols-3 pl-[50px] pr-[10px] text-[10px] font-mono tracking-tight text-slate-500 pt-1">
                <div class="text-center font-semibold">1. Équipements Réseaux</div>
                <div class="text-center font-semibold font-mono">2. Bourses Recherche</div>
                <div class="text-center font-semibold">3. Infrastructures Régionales</div>
              </div>
            </div>
          </div>

          <!-- Column 2: Female / Male ratios in student registry -->
          <div class="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between gap-5">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Parité & Sex Ratio</h3>
              <p class="text-[11px] text-slate-400">Répartition par sexe au sein de l'université</p>
            </div>

            <!-- Visual radial component -->
            <div class="flex items-center justify-center p-4">
              <div class="w-36 h-36 rounded-full border-12 border-slate-100 flex flex-col items-center justify-center relative shadow-inner">
                <!-- Emerald segment overlay wrapper -->
                <div class="absolute w-full h-full rounded-full border-12 border-emerald-500 border-l-transparent border-t-transparent animate-fade-in pointer-events-none"></div>
                <span class="text-2xl font-black text-slate-900 leading-none">67%</span>
                <span class="text-[9px] text-slate-400 tracking-wider font-bold mt-1 uppercase font-mono">Hommes</span>
              </div>
            </div>

            <div class="space-y-2 border-t border-slate-50 pt-4 text-xs font-mono">
              <div class="flex items-center justify-between text-slate-600">
                <div class="flex items-center gap-1.5">
                  <div class="w-2.5 h-2.5 bg-slate-900 rounded-full"></div>
                  <span>Femmes (F)</span>
                </div>
                <strong>33.3%</strong>
              </div>
              <div class="flex items-center justify-between text-slate-600">
                <div class="flex items-center gap-1.5">
                  <div class="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
                  <span>Hommes (M)</span>
                </div>
                <strong>66.7%</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- RECENT ENROLLMENTS AND ANNOUNCEMENTS -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-7">
          <!-- Left: Recent enrollments -->
          <div class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Derniers Étudiants Inscrits</h3>
                <p class="text-[11px] text-slate-400">Dernières intégrations au registre académique</p>
              </div>
              <a routerLink="/etudiants" class="text-xs text-emerald-600 hover:text-emerald-500 font-semibold flex items-center gap-1">
                Voir tout
                <mat-icon class="!text-xs">arrow_forward</mat-icon>
              </a>
            </div>

            <div class="divide-y divide-slate-50">
              @for (st of recentStudents(); track st.id) {
                <div class="py-3 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-mono font-bold text-[11px]">
                      {{ st.nom.substring(0, 1) }}{{ st.prenom.substring(0, 1) }}
                    </div>
                    <div>
                      <h4 class="text-xs font-bold text-slate-800">{{ st.prenom }} {{ st.nom }}</h4>
                      <p class="text-[10px] text-slate-400 font-mono">{{ st.numeroMatricule }} • {{ st.parcours }}</p>
                    </div>
                  </div>
                  
                  <div class="flex flex-col text-right">
                    <span class="text-[10px] text-slate-500 font-mono">{{ st.dateInscription || 'Récemment' }}</span>
                    <span class="text-[10px] text-emerald-500 font-mono font-bold uppercase tracking-wider">{{ st.statut }}</span>
                  </div>
                </div>
              } @empty {
                <p class="text-xs text-slate-400 text-center py-6">Aucun étudiant enregistré.</p>
              }
            </div>
          </div>

          <!-- Right: Active Conventions and Partner Contacts -->
          <div class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Partenaires Stratégiques Actifs</h3>
                <p class="text-[11px] text-slate-400">Entreprises et conventions d'insertion professionnelles signées</p>
              </div>
              <a routerLink="/insertion" class="text-xs text-emerald-600 hover:text-emerald-500 font-semibold flex items-center gap-1">
                Voir tout
                <mat-icon class="!text-xs">arrow_forward</mat-icon>
              </a>
            </div>

            <div class="divide-y divide-slate-50">
              @for (part of recentPartners(); track part.id) {
                <div class="py-3 flex items-center justify-between">
                  <div>
                    <h4 class="text-xs font-bold text-slate-800">{{ part.nomEntreprise }}</h4>
                    <p class="text-[10px] text-slate-400 font-sans">Contact: {{ part.nomContact }} ({{ part.fonctionContact }})</p>
                  </div>
                  <span class="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/50 font-mono font-bold tracking-tight">
                    {{ part.typePartenariat }}
                  </span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400 text-center py-6">Aucun partenaire actif enregistré.</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class Dashboard implements OnInit {
  private api = inject(Api);

  readonly loading = signal<boolean>(false);

  // Entities Signals
  readonly students = signal<Etudiant[]>([]);
  readonly formations = signal<Formation[]>([]);
  readonly stages = signal<Stage[]>([]);
  readonly partenaires = signal<Partenaire[]>([]);
  readonly budgets = signal<Budget[]>([]);
  readonly cr = signal<CompteRendu[]>([]);

  // Computed Values
  readonly studentsCount = computed(() => this.students().length);
  readonly formationsCount = computed(() => this.formations().length);
  readonly activeFormationsCount = computed(() => this.formations().filter(f => f.statut === 'EN_COURS' || f.statut === 'PLANIFIEE').length);
  readonly activeStagesCount = computed(() => this.stages().filter(s => s.statut === 'EN_COURS').length);
  readonly partenairesCount = computed(() => this.partenaires().length);
  readonly crCount = computed(() => this.cr().length);
  
  readonly totalBudget = computed(() => {
    return this.budgets().reduce((acc, curr) => acc + curr.montant, 0);
  });

  readonly recentStudents = computed(() => {
    return this.students().slice(-3).reverse();
  });

  readonly recentPartners = computed(() => {
    return this.partenaires().slice(-3).reverse();
  });

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.loading.set(true);
    
    // Concurrently fetch all resources from the API proxy/mock
    forkJoin({
      studentsResp: this.api.getEtudiants(),
      formationsResp: this.api.getFormations(),
      stagesResp: this.api.getStages(),
      partenairesResp: this.api.getPartenaires(),
      budgetsResp: this.api.getBudgets(),
      crResp: this.api.getComptesRendus()
    }).subscribe({
      next: (res) => {
        this.students.set(res.studentsResp.data || []);
        this.formations.set(res.formationsResp.data || []);
        this.stages.set(res.stagesResp.data || []);
        this.partenaires.set(res.partenairesResp.data || []);
        this.budgets.set(res.budgetsResp.data || []);
        this.cr.set(res.crResp.data || []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  formatNumber(val: number): string {
    if (!val) return '0';
    return new Intl.NumberFormat('fr-FR').format(val);
  }
}
