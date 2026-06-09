import {ChangeDetectionStrategy, Component, inject, OnInit, signal, computed} from '@angular/core';
import {ReactiveFormsModule, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';
import {
  Courrier,
  Budget,
  Personnel
} from '../../core/models/types';
import {forkJoin} from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  selector: 'app-administration',
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="space-y-6 animate-fade-in font-sans pb-12">
      <!-- HEADER -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Administration & RH</h2>
          <p class="text-xs text-slate-500">Pilotage budgétaire, courriers administratifs et ressources humaines</p>
        </div>

        <button (click)="openAddModal()" class="flex items-center gap-2 bg-slate-900 hover:bg-slate-850 text-white px-5 py-3 rounded-xl transition-all shadow-md font-bold text-xs cursor-pointer">
          <mat-icon class="!text-sm">add_circle_outline</mat-icon>
          <span>
            @if (activeTab() === 'courriers') { Enregistrer Courrier }
            @else if (activeTab() === 'budgets') { Saisir Ligne Budgétaire }
            @else { Recruter un Personnel }
          </span>
        </button>
      </div>

      <!-- TABS CONTROLLERS -->
      <div class="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button 
          (click)="activeTab.set('courriers')"
          [class.border-slate-900]="activeTab() === 'courriers'"
          [class.text-slate-900]="activeTab() === 'courriers'"
          [class.border-transparent]="activeTab() !== 'courriers'"
          [class.text-slate-500]="activeTab() !== 'courriers'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
        >
          <mat-icon class="!text-sm">email</mat-icon>
          Registre Courriers
        </button>
        <button 
          (click)="activeTab.set('budgets')"
          [class.border-slate-900]="activeTab() === 'budgets'"
          [class.text-slate-900]="activeTab() === 'budgets'"
          [class.border-transparent]="activeTab() !== 'budgets'"
          [class.text-slate-500]="activeTab() !== 'budgets'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
        >
          <mat-icon class="!text-sm">account_balance_wallet</mat-icon>
          Suivi Budgets
        </button>
        <button 
          (click)="activeTab.set('personnels')"
          [class.border-slate-900]="activeTab() === 'personnels'"
          [class.text-slate-900]="activeTab() === 'personnels'"
          [class.border-transparent]="activeTab() !== 'personnels'"
          [class.text-slate-500]="activeTab() !== 'personnels'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
        >
          <mat-icon class="!text-sm">badge</mat-icon>
          Personnel Administratif & Enseignant
        </button>
      </div>

      <!-- MAIN LOADER -->
      @if (loading()) {
        <div class="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
          <div class="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-800 animate-spin"></div>
          <span class="text-xs text-slate-400 font-mono">Chargement des registres administratifs...</span>
        </div>
      } @else {
        <!-- TABS PANELS CONTENT -->
        
        <!-- Tab 1: Courriers -->
        @if (activeTab() === 'courriers') {
          <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                    <th class="py-4 px-6">Réf & Objet</th>
                    <th class="py-4 px-4">Type & Direction</th>
                    <th class="py-4 px-4">Dates Reception</th>
                    <th class="py-4 px-4">Statut</th>
                    <th class="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                  @for (cr of courriersList(); track cr.id) {
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-4 px-6">
                        <div>
                          <p class="font-mono text-[10px] font-bold text-amber-600 uppercase">{{ cr.numero }}</p>
                          <h4 class="text-xs font-bold text-slate-900 leading-tight pt-1">{{ cr.objet }}</h4>
                          <p class="text-[10px] text-slate-400 mt-1 font-medium truncate max-w-sm">{{ cr.contenu }}</p>
                        </div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <div class="text-slate-800 font-bold uppercase">{{ cr.type }}</div>
                        <div class="text-slate-400 mt-1">Exp: {{ cr.expediteur }}</div>
                        <div class="text-slate-400">Dest: {{ cr.destinataire }}</div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <div>Reçu: {{ cr.dateReception }}</div>
                        @if (cr.dateTraitement) {
                          <div class="text-emerald-500 mt-0.5">Traité: {{ cr.dateTraitement }}</div>
                        }
                      </td>
                      <td class="py-4 px-4 font-medium">
                        <span 
                          [class.bg-emerald-500/10]="cr.statut === 'TRAITE'"
                          [class.text-emerald-500]="cr.statut === 'TRAITE'"
                          [class.bg-slate-100]="cr.statut === 'ARCHIVE'"
                          [class.text-slate-500]="cr.statut === 'ARCHIVE'"
                          [class.bg-amber-500/10]="cr.statut === 'EN_ATTENTE'"
                          [class.text-amber-500]="cr.statut === 'EN_ATTENTE'"
                          [class.bg-rose-500/10]="cr.statut === 'REJETE'"
                          [class.text-rose-500]="cr.statut === 'REJETE'"
                          class="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold border border-current"
                        >
                          {{ cr.statut }}
                        </span>
                      </td>
                      <td class="py-4 px-6 text-right">
                        <div class="flex items-center justify-end gap-1.5">
                          <button (click)="openEditCourrier(cr)" class="p-2 hover:bg-slate-100 text-slate-500 rounded-xl cursor-pointer" title="Éditer">
                            <mat-icon class="!text-base">edit</mat-icon>
                          </button>
                          <button (click)="onDeleteCourrier(cr)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                            <mat-icon class="!text-base">delete</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="py-12 text-center text-slate-400">Aucun courrier répertorié.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Tab 2: Budgets -->
        @if (activeTab() === 'budgets') {
          <!-- Analytical metrics row -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <span class="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-black">Planifié total</span>
              <h2 class="text-2xl font-black text-slate-900 mt-1">{{ formatNumber(totalAllocatedBudget()) }} UM</h2>
              <p class="text-[10px] text-slate-400 mt-1">Crédits d'ouverture votés</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <span class="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-black">Exécuté réalisé</span>
              <h2 class="text-2xl font-black text-emerald-500 mt-1">{{ formatNumber(totalRealisedBudget()) }} UM</h2>
              <p class="text-[10px] text-slate-400 mt-1">Dépenses réelles mandatées</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm bg-emerald-50/10">
              <span class="text-[9px] font-mono tracking-wider text-emerald-600 uppercase font-black">Taux global de consommation</span>
              <h2 class="text-2xl font-black text-slate-900 mt-1">{{ budgetConsumingRate() }}%</h2>
              <p class="text-[10px] text-slate-400 mt-1">Rapport dépenses réelles / crédits votés</p>
            </div>
          </div>

          <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                    <th class="py-4 px-6">Désignation Budget</th>
                    <th class="py-4 px-4">Exercice (Année)</th>
                    <th class="py-4 px-4">Type d'engagement</th>
                    <th class="py-4 px-4">Montant de la ligne</th>
                    <th class="py-4 px-4">Statut de validation</th>
                    <th class="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                  @for (bg of budgetsList(); track bg.id) {
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-4 px-6">
                        <div>
                          <h4 class="text-xs font-bold text-slate-900 leading-tight">{{ bg.designation }}</h4>
                          <p class="text-[10px] text-slate-400 mt-1 font-medium truncate max-w-sm">{{ bg.description || 'Ligne ordinaire' }}</p>
                        </div>
                      </td>
                      <td class="py-4 px-4 font-mono font-bold text-slate-800 text-xs">
                        Exercice {{ bg.annee }}
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <span class="bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded font-black">
                          {{ bg.type }}
                        </span>
                      </td>
                      <td class="py-4 px-4 font-mono font-bold text-slate-900">
                        {{ formatNumber(bg.montant) }} UM
                      </td>
                      <td class="py-4 px-4 font-medium">
                        <span 
                          [class.bg-emerald-500/10]="bg.statut === 'EXECUTE' || bg.statut === 'APPROUVE'"
                          [class.text-emerald-500]="bg.statut === 'EXECUTE' || bg.statut === 'APPROUVE'"
                          [class.bg-rose-500/10]="bg.statut === 'REJETE'"
                          [class.text-rose-500]="bg.statut === 'REJETE'"
                          [class.bg-amber-500/10]="bg.statut === 'EN_ATTENTE'"
                          [class.text-amber-500]="bg.statut === 'EN_ATTENTE'"
                          class="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold border border-current"
                        >
                          {{ bg.statut }}
                        </span>
                      </td>
                      <td class="py-4 px-6 text-right border-current">
                        <div class="flex items-center justify-end gap-1.5">
                          <button (click)="openEditBudget(bg)" class="p-2 hover:bg-slate-100 text-slate-500 rounded-xl cursor-pointer" title="Éditer">
                            <mat-icon class="!text-base">edit</mat-icon>
                          </button>
                          <button (click)="onDeleteBudget(bg)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                            <mat-icon class="!text-base">delete</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-12 text-center text-slate-400">Aucune imputation budgétaire saisie.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Tab 3: Personnel -->
        @if (activeTab() === 'personnels') {
          <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-fade-in">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                    <th class="py-4 px-6">Identité Personnel</th>
                    <th class="py-4 px-4">Numéro Matricule</th>
                    <th class="py-4 px-4">Catégorie RH</th>
                    <th class="py-4 px-4">Fonction & Département</th>
                    <th class="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                  @for (pr of personnelsList(); track pr.id) {
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-4 px-6">
                        <div class="flex items-center gap-3">
                          <div class="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center">
                            {{ pr.nom.substring(0,1) }}{{ pr.prenom.substring(0,1) }}
                          </div>
                          <div>
                            <h4 class="text-xs font-bold text-slate-900 leading-none">{{ pr.prenom }} {{ pr.nom }}</h4>
                            <p class="text-[10px] text-slate-400 mt-1 font-mono font-medium leading-none">{{ pr.email }} • {{ pr.telephone }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px] text-slate-600 font-bold">
                        {{ pr.numeroMatricule }}
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <span 
                          [class.bg-sky-50]="pr.categorie === 'ENSEIGNANT'"
                          [class.text-sky-600]="pr.categorie === 'ENSEIGNANT'"
                          [class.border-sky-100]="pr.categorie === 'ENSEIGNANT'"
                          [class.bg-indigo-50]="pr.categorie === 'ADMINISTRATIF'"
                          [class.text-indigo-600]="pr.categorie === 'ADMINISTRATIF'"
                          [class.border-indigo-100]="pr.categorie === 'ADMINISTRATIF'"
                          class="px-2 py-0.5 rounded font-black tracking-tight uppercase border text-[9px]"
                        >
                          {{ pr.categorie }}
                        </span>
                      </td>
                      <td class="py-4 px-4 text-xs font-sans text-slate-600">
                        <div class="text-slate-800 font-bold leading-tight">{{ pr.fonction }}</div>
                        <div class="text-[10px] text-slate-400 mt-1 leading-none">{{ pr.departement }}</div>
                      </td>
                      <td class="py-4 px-6 text-right">
                        <div class="flex items-center justify-end gap-1.5">
                          <button (click)="openEditPersonnel(pr)" class="p-2 hover:bg-slate-100 text-slate-500 rounded-xl cursor-pointer" title="Modifier">
                            <mat-icon class="!text-base">edit</mat-icon>
                          </button>
                          <button (click)="onDeletePersonnel(pr)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                            <mat-icon class="!text-base">delete</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="py-12 text-center text-slate-400">Aucun personnel enregistré.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }

      <!-- MODAL FORM BOX: COURRIERS -->
      @if (showCourrierModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-xl h-[85vh] overflow-hidden flex flex-col">
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Modifier Courrier' : 'Enregistrer Courrier Arrivée / Départ' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Administrative Registrar</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-5">
              <form [formGroup]="courrierForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="courrierForm">
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Numéro Courrier *</span>
                  <input type="text" formControlName="numero" placeholder="CR-2026-045" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Type *</span>
                  <select formControlName="type" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="ARRIVE">ARRIVEE (Courrier Entrant)</option>
                    <option value="DEPART">DEPART (Courrier Sortant)</option>
                    <option value="INTERNE">INTERNE</option>
                    <option value="CIRCULAIRE">CIRCULAIRE</option>
                    <option value="NOTE_SERVICE">NOTE DE SERVICE</option>
                    <option value="NOTE_ADMINISTRATIVE">NOTE ADMINISTRATIVE</option>
                  </select>
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Objet *</span>
                  <input type="text" formControlName="objet" placeholder="Sujet de la lettre..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Contenu / Description</span>
                  <textarea formControlName="contenu" rows="2" placeholder="Resumé de la demande..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"></textarea>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Expéditeur</span>
                  <input type="text" formControlName="expediteur" placeholder="Ministère, Cabinet..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Destinataire</span>
                  <input type="text" formControlName="destinataire" placeholder="Scorlarité, Service RH..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Date de Réception *</span>
                  <input type="date" formControlName="dateReception" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Statut *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="EN_ATTENTE">EN ATTENTE DE TRAITEMENT</option>
                    <option value="TRAITE">TRAITE</option>
                    <option value="ARCHIVE">ARCHIVE</option>
                    <option value="REJETE">REJETE</option>
                  </select>
                </div>
              </form>
            </div>

            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="courrierForm.invalid" (click)="saveCourrier()" class="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MODAL FORM BOX: BUDGETS -->
      @if (showBudgetModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-xl h-[80vh] overflow-hidden flex flex-col">
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Modifer Imputation' : 'Insérer une Imputation Budgétaire' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Fiscal Ledger</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-5">
              <form [formGroup]="budgetForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="budgetForm">
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Désignation de la ligne *</span>
                  <input type="text" formControlName="designation" placeholder="ex: Frais d acquisition Réseaux..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Description analytique</span>
                  <textarea formControlName="description" rows="2" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Type *</span>
                  <select formControlName="type" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="PROJET">PROJET (Budget prévisionnel)</option>
                    <option value="REALISE">REALISE (Budget réellement dépensé)</option>
                    <option value="NOTE_ORIENTATION">NOTE D ORIENTATION</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Année d'exercice (Exercice) *</span>
                  <input type="number" formControlName="annee" placeholder="2026" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-mono font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Montant global (UM) *</span>
                  <input type="number" formControlName="montant" placeholder="ex: 15000000" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Validation de ligne *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="EN_ATTENTE">EN ATTENTE D'APPROBATION</option>
                    <option value="APPROUVE">APPROUVE</option>
                    <option value="EXECUTE">EXECUTE (Dépensé)</option>
                    <option value="REJETE">REJETE</option>
                  </select>
                </div>
              </form>
            </div>

            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="budgetForm.invalid" (click)="saveBudget()" class="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Saisir la Ligne</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MODAL FORM BOX: PERSONNELS -->
      @if (showPersonnelModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-xl h-[85vh] overflow-hidden flex flex-col">
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Modifier la Fiche RH' : 'Enregistrer une Fiche RH' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Human Resource ledger</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-5">
              <form [formGroup]="personnelForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="personnelForm">
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Nom *</span>
                  <input type="text" formControlName="nom" placeholder="Sall" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Prénom *</span>
                  <input type="text" formControlName="prenom" placeholder="Samba" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Matricule RH *</span>
                  <input type="text" formControlName="numeroMatricule" placeholder="PERS-2026-X" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold font-mono text-amber-600" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Catégorie *</span>
                  <select formControlName="categorie" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="ENSEIGNANT">ENSEIGNANT (Professeur ou tuteur)</option>
                    <option value="ADMINISTRATIF">ADMINISTRATIF</option>
                    <option value="TUTEUR">TUTEUR DE MODULE</option>
                    <option value="FORMATEUR">FORMATEUR EXTERNE</option>
                  </select>
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Adresse Email *</span>
                  <input type="email" formControlName="email" placeholder="Samba.Sall@admin.unchk.mr" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-mono" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Téléphone *</span>
                  <input type="text" formControlName="telephone" placeholder="+222 45 ..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Date Embauche</span>
                  <input type="date" formControlName="dateEmbauche" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Fonction *</span>
                  <input type="text" formControlName="fonction" placeholder="ex: Maître assistant" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Département *</span>
                  <input type="text" formControlName="departement" placeholder="ex: Science d ingénierie" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>
              </form>
            </div>

            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="personnelForm.invalid" (click)="savePersonnel()" class="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer Profil</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class Administration implements OnInit {
  private api = inject(Api);
  private fb = inject(FormBuilder);

  readonly loading = signal<boolean>(false);
  readonly activeTab = signal<'courriers' | 'budgets' | 'personnels'>('courriers');

  // Lists
  readonly courriersList = signal<Courrier[]>([]);
  readonly budgetsList = signal<Budget[]>([]);
  readonly personnelsList = signal<Personnel[]>([]);

  // Show status modals
  readonly showCourrierModal = signal<boolean>(false);
  readonly showBudgetModal = signal<boolean>(false);
  readonly showPersonnelModal = signal<boolean>(false);
  readonly isEditMode = signal<boolean>(false);

  // Forms Group
  readonly courrierForm: FormGroup;
  readonly budgetForm: FormGroup;
  readonly personnelForm: FormGroup;
  private currentEditingId: number | null = null;

  // Budget computations
  readonly totalAllocatedBudget = computed(() => {
    return this.budgetsList().reduce((acc, x) => acc + x.montant, 0);
  });

  readonly totalRealisedBudget = computed(() => {
    return this.budgetsList()
      .filter(x => x.statut === 'EXECUTE' || x.statut === 'APPROUVE')
      .reduce((acc, x) => acc + x.montant, 0);
  });

  readonly budgetConsumingRate = computed(() => {
    const planned = this.totalAllocatedBudget();
    const spent = this.totalRealisedBudget();
    if (planned === 0) return '0';
    return ((spent / planned) * 100).toFixed(1);
  });

  constructor() {
    this.courrierForm = this.fb.group({
      numero: ['', Validators.required],
      type: ['ARRIVE', Validators.required],
      objet: ['', Validators.required],
      contenu: [''],
      dateReception: ['', Validators.required],
      expediteur: [''],
      destinataire: [''],
      statut: ['ARRIVE', Validators.required]
    });

    this.budgetForm = this.fb.group({
      designation: ['', Validators.required],
      type: ['PROJET', Validators.required],
      montant: [0, [Validators.required, Validators.min(1)]],
      annee: [2026, [Validators.required, Validators.min(2000)]],
      description: [''],
      statut: ['EN_ATTENTE', Validators.required]
    });

    this.personnelForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required],
      categorie: ['ADMINISTRATIF', Validators.required],
      fonction: ['', Validators.required],
      departement: ['', Validators.required],
      dateEmbauche: [''],
      numeroMatricule: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.loading.set(true);
    forkJoin({
      cr: this.api.getCourriers(),
      bg: this.api.getBudgets(),
      pr: this.api.getPersonnels()
    }).subscribe({
      next: (res) => {
        this.courriersList.set(res.cr.data || []);
        this.budgetsList.set(res.bg.data || []);
        this.personnelsList.set(res.pr.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openAddModal() {
    this.isEditMode.set(false);
    this.currentEditingId = null;

    if (this.activeTab() === 'courriers') {
      this.courrierForm.reset({
        type: 'ARRIVE',
        statut: 'EN_ATTENTE',
        dateReception: new Date().toISOString().split('T')[0]
      });
      this.showCourrierModal.set(true);
    } else if (this.activeTab() === 'budgets') {
      this.budgetForm.reset({
        type: 'PROJET',
        annee: 2026,
        statut: 'EN_ATTENTE'
      });
      this.showBudgetModal.set(true);
    } else {
      this.personnelForm.reset({
        categorie: 'ADMINISTRATIF',
        dateEmbauche: new Date().toISOString().split('T')[0]
      });
      this.showPersonnelModal.set(true);
    }
  }

  openEditCourrier(cr: Courrier) {
    this.isEditMode.set(true);
    this.currentEditingId = cr.id || null;
    this.courrierForm.patchValue({
      numero: cr.numero,
      type: cr.type,
      objet: cr.objet,
      contenu: cr.contenu,
      dateReception: cr.dateReception,
      expediteur: cr.expediteur,
      destinataire: cr.destinataire,
      statut: cr.statut
    });
    this.showCourrierModal.set(true);
  }

  openEditBudget(bg: Budget) {
    this.isEditMode.set(true);
    this.currentEditingId = bg.id || null;
    this.budgetForm.patchValue({
      designation: bg.designation,
      type: bg.type,
      montant: bg.montant,
      annee: bg.annee,
      description: bg.description,
      statut: bg.statut
    });
    this.showBudgetModal.set(true);
  }

  openEditPersonnel(pr: Personnel) {
    this.isEditMode.set(true);
    this.currentEditingId = pr.id || null;
    this.personnelForm.patchValue({
      nom: pr.nom,
      prenom: pr.prenom,
      email: pr.email,
      telephone: pr.telephone,
      categorie: pr.categorie,
      fonction: pr.fonction,
      departement: pr.departement,
      dateEmbauche: pr.dateEmbauche,
      numeroMatricule: pr.numeroMatricule
    });
    this.showPersonnelModal.set(true);
  }

  closeModal() {
    this.showCourrierModal.set(false);
    this.showBudgetModal.set(false);
    this.showPersonnelModal.set(false);
  }

  saveCourrier() {
    if (this.courrierForm.invalid) return;
    this.loading.set(true);
    const payload = this.courrierForm.value as Courrier;

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updateCourrier(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createCourrier(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  saveBudget() {
    if (this.budgetForm.invalid) return;
    this.loading.set(true);
    const payload = this.budgetForm.value as Budget;

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updateBudget(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createBudget(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  savePersonnel() {
    if (this.personnelForm.invalid) return;
    this.loading.set(true);
    const payload = this.personnelForm.value as Personnel;

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updatePersonnel(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createPersonnel(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  onDeleteCourrier(cr: Courrier) {
    if (!cr.id) return;
    if (confirm(`Supprimer définitivement le courrier réf "${cr.numero}" ?`)) {
      this.loading.set(true);
      this.api.deleteCourrier(cr.id).subscribe({
        next: () => this.loadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }

  onDeleteBudget(bg: Budget) {
    if (!bg.id) return;
    if (confirm(`Annuler définitivement la ligne budgétaire "${bg.designation}" ?`)) {
      this.loading.set(true);
      this.api.deleteBudget(bg.id).subscribe({
        next: () => this.loadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }

  onDeletePersonnel(pr: Personnel) {
    if (!pr.id) return;
    if (confirm(`Résilier / Retirer le dossier RH de "${pr.prenom} ${pr.nom}" ?`)) {
      this.loading.set(true);
      this.api.deletePersonnel(pr.id).subscribe({
        next: () => this.loadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }

  formatNumber(val: number): string {
    return new Intl.NumberFormat('fr-FR').format(val || 0);
  }
}
