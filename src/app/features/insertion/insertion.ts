import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {ReactiveFormsModule, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';
import {
  Partenaire,
  Stage,
  Etudiant
} from '../../core/models/types';
import {forkJoin} from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  selector: 'app-insertion',
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="space-y-6 animate-fade-in font-sans pb-12">
      <!-- HEADER -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Insertion Professionnelle & Partenaires</h2>
          <p class="text-xs text-slate-500">Gestion des conventions d'entreprises, stages académiques et débouchés</p>
        </div>

        <button (click)="openAddModal()" class="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-5 py-3 rounded-xl transition-all shadow-md shadow-emerald-500/10 font-bold text-xs cursor-pointer">
          <mat-icon class="!text-sm">add_circle_outline</mat-icon>
          <span>
            @if (activeTab() === 'partenaires') { Nouveau Partenaire }
            @else { Assigner un Stage }
          </span>
        </button>
      </div>

      <!-- TABS CONTROLLERS -->
      <div class="flex border-b border-slate-200 gap-2">
        <button 
          (click)="activeTab.set('partenaires')"
          [class.border-emerald-500]="activeTab() === 'partenaires'"
          [class.text-emerald-600]="activeTab() === 'partenaires'"
          [class.border-transparent]="activeTab() !== 'partenaires'"
          [class.text-slate-500]="activeTab() !== 'partenaires'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2 font-sans"
        >
          <mat-icon class="!text-sm">handshake</mat-icon>
          Conventions Partenaires
        </button>
        <button 
          (click)="activeTab.set('stages')"
          [class.border-emerald-500]="activeTab() === 'stages'"
          [class.text-emerald-600]="activeTab() === 'stages'"
          [class.border-transparent]="activeTab() !== 'stages'"
          [class.text-slate-500]="activeTab() !== 'stages'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2 font-sans"
        >
          <mat-icon class="!text-sm">business_center</mat-icon>
          Suivi des Stages & Évaluations
        </button>
      </div>

      <!-- LOADER -->
      @if (loading()) {
        <div class="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
          <div class="w-10 h-10 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin"></div>
          <span class="text-xs text-slate-400 font-mono">Chargement des données d'insertion...</span>
        </div>
      } @else {
        <!-- TAP 1 STATUS -->
        @if (activeTab() === 'partenaires') {
          <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                    <th class="py-4 px-6">Entreprise & Descr</th>
                    <th class="py-4 px-4">Secteur Activité</th>
                    <th class="py-4 px-4">Contact Clé</th>
                    <th class="py-4 px-4">Type & Statut</th>
                    <th class="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                  @for (pt of partenairesList(); track pt.id) {
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-4 px-6">
                        <div>
                          <h4 class="text-xs font-bold text-slate-900 leading-tight">{{ pt.nomEntreprise }}</h4>
                          <p class="text-[10px] text-slate-400 mt-1 font-medium truncate max-w-sm">{{ pt.description || 'Secteur académique d excellence' }}</p>
                        </div>
                      </td>
                      <td class="py-4 px-4 text-slate-800 font-bold font-sans">
                        {{ pt.secteurActivite }}
                      </td>
                      <td class="py-4 px-4">
                        <div>
                          <p class="text-slate-800 font-boldLeading">{{ pt.nomContact }}</p>
                          <p class="text-[10px] text-slate-400 font-mono leading-normal">{{ pt.email }} • {{ pt.telephone || 'Non renseigné' }}</p>
                        </div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <div class="bg-slate-150 border border-slate-200 text-slate-700 px-2 py-0.5 rounded inline-block font-black uppercase text-[9px] mb-1 leading-none">
                          {{ pt.typePartenariat }}
                        </div>
                        <div>
                          <span 
                            [class.text-emerald-500]="pt.statut === 'ACTIF'"
                            [class.text-slate-500]="pt.statut === 'INACTIF'"
                            [class.text-rose-500]="pt.statut === 'SUSPENDU'"
                            class="font-black text-[9px]"
                          >
                            ● {{ pt.statut }}
                          </span>
                        </div>
                      </td>
                      <td class="py-4 px-6 text-right">
                        <div class="flex items-center justify-end gap-1.5">
                          <button (click)="openEditPartenaire(pt)" class="p-2 hover:bg-slate-100 text-slate-500 rounded-xl cursor-pointer" title="Éditer">
                            <mat-icon class="!text-base">edit</mat-icon>
                          </button>
                          <button (click)="onDeletePartenaire(pt)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                            <mat-icon class="!text-base">delete</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="py-12 text-center text-slate-400">Aucune convention signée pour le moment.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 2: STAGES -->
        @if (activeTab() === 'stages') {
          <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                    <th class="py-4 px-6">Étudiant Stagiaire</th>
                    <th class="py-4 px-4">Entreprise & Poste</th>
                    <th class="py-4 px-4">Période du stage</th>
                    <th class="py-4 px-4">Évaluation Établissement (/20)</th>
                    <th class="py-4 px-4">Statut</th>
                    <th class="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                  @for (stg of stagesList(); track stg.id) {
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-4 px-6 flex items-center gap-2.5">
                        <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                          {{ getStudentInitials(stg.etudiantId) }}
                        </div>
                        <div>
                          <h4 class="text-xs font-bold text-slate-950 leading-tight">{{ getStudentName(stg.etudiantId) }}</h4>
                          <p class="text-[10px] text-slate-400 font-mono leading-none mt-1">ID Étudiant: {{ stg.etudiantId }}</p>
                        </div>
                      </td>
                      <td class="py-4 px-4">
                        <div class="text-slate-800 font-bold leading-tight">{{ stg.posteOccupe }}</div>
                        <div class="text-[10px] text-slate-400 mt-1 font-semibold">{{ stg.entreprise || 'Non désignée' }}</div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <div>Debut: {{ stg.dateDebut }}</div>
                        <div>Fin: {{ stg.dateFin }}</div>
                      </td>
                      <td class="py-4 px-4 font-mono font-bold">
                        @if (stg.noteEvaluation) {
                          <span 
                            [class.text-emerald-500]="stg.noteEvaluation >= 14"
                            [class.text-amber-500]="stg.noteEvaluation < 14 && stg.noteEvaluation >= 10"
                            [class.text-rose-500]="stg.noteEvaluation < 10"
                            class="text-sm font-black"
                          >
                            {{ stg.noteEvaluation.toFixed(1) }} / 20
                          </span>
                        } @else {
                          <span class="text-slate-300 italic text-[10px]">Non évalué</span>
                        }
                      </td>
                      <td class="py-4 px-4">
                        <span 
                          [class.bg-emerald-500/10]="stg.statut === 'TERMINE'"
                          [class.text-emerald-500]="stg.statut === 'TERMINE'"
                          [class.bg-amber-500/10]="stg.statut === 'EN_COURS'"
                          [class.text-amber-500]="stg.statut === 'EN_COURS'"
                          [class.bg-rose-500/10]="stg.statut === 'ANNULE'"
                          [class.text-rose-500]="stg.statut === 'ANNULE'"
                          [class.bg-slate-100]="stg.statut === 'EN_ATTENTE'"
                          [class.text-slate-500]="stg.statut === 'EN_ATTENTE'"
                          class="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold uppercase"
                        >
                          {{ stg.statut }}
                        </span>
                      </td>
                      <td class="py-4 px-6 text-right">
                        <div class="flex items-center justify-end gap-1.5">
                          <button (click)="openEditStage(stg)" class="p-2 hover:bg-slate-100 text-slate-600 rounded-xl cursor-pointer" title="Saisir note / Éditer">
                            <mat-icon class="!text-base">assessment</mat-icon>
                          </button>
                          <button (click)="onDeleteStage(stg)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                            <mat-icon class="!text-base">delete</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-12 text-center text-slate-400">Aucune affectation de stage.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }

      <!-- FEATURE CONVENTION FORM BOX -->
      @if (showPartenaireModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-xl h-[85vh] overflow-hidden flex flex-col">
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Mettre à jour la Convention' : 'Enregistrer une Convention Partenaire' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Partnership Registry</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-4">
              <form [formGroup]="partenaireForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="partenaireForm">
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Raison sociale / Nom Entreprise *</span>
                  <input type="text" formControlName="nomEntreprise" placeholder="ex: MauriTech Solutions" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Secteur Activité *</span>
                  <input type="text" formControlName="secteurActivite" placeholder="Fintech, Informatique..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Type de Partenariat *</span>
                  <select formControlName="typePartenariat" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="STAGE">STAGE (Accueil en entreprise)</option>
                    <option value="INSERTION">INSERTION PROFESSIONNELLE</option>
                    <option value="RECRUTEMENT">RECRUTEMENT PREFERENTIEL</option>
                    <option value="FORMATION">CONTRATS FORMATION CONTINUE</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Nom du point de contact *</span>
                  <input type="text" formControlName="nomContact" placeholder="Nom complet..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Fonction du contact</span>
                  <input type="text" formControlName="fonctionContact" placeholder="ex: DRH, Directeur Technique" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Adresse Email de contact *</span>
                  <input type="email" formControlName="email" placeholder="contact@mauritech.mr" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-mono" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Téléphone entreprise</span>
                  <input type="text" formControlName="telephone" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Date de convention *</span>
                  <input type="date" formControlName="datePartenariat" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Statut Convention *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-emerald-500 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="ACTIF">ACTIF (Partenariat opérationnel)</option>
                    <option value="INACTIF">INACTIF</option>
                    <option value="SUSPENDU">SUSPENDU</option>
                  </select>
                </div>
              </form>
            </div>

            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="partenaireForm.invalid" (click)="savePartenaire()" class="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer la Convention</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- FEATURE STAGE ASSIGNMENT FORM BOX -->
      @if (showStageModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-xl h-[85vh] overflow-hidden flex flex-col">
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Modifier la Fiche de Stage' : 'Saisir une Affectation de Stage' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Internship Ledger</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-4">
              <form [formGroup]="stageForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="stageForm">
                <!-- Select Student -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Étudiant concerné *</span>
                  <select formControlName="etudiantId" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    @for (st of studentsList(); track st.id) {
                      <option [value]="st.id">{{ st.prenom }} {{ st.nom }} ({{ st.numeroMatricule }})</option>
                    }
                  </select>
                </div>

                <!-- Entreprise & Poste -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Entreprise d'accueil *</span>
                  <input type="text" formControlName="entreprise" placeholder="ex: MauriTech Solutions" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Poste occupé *</span>
                  <input type="text" formControlName="posteOccupe" placeholder="ex: Développeur Junior" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Date Début -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Date début stage *</span>
                  <input type="date" formControlName="dateDebut" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <!-- Date Fin -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Date fin stage *</span>
                  <input type="date" formControlName="dateFin" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <!-- Note éval -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Note Évaluation Académique (/20)</span>
                  <input type="number" formControlName="noteEvaluation" step="0.5" min="0" max="20" placeholder="ex: 16.5" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-mono font-black" />
                </div>

                <!-- Statut -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Statut du Stage *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="EN_ATTENTE">EN ATTENTE DE DEBUT</option>
                    <option value="EN_COURS">EN COURS D EXECUTION</option>
                    <option value="TERMINE">TERMINE (Évaluation Complétée)</option>
                    <option value="ANNULE">ANNULE</option>
                  </select>
                </div>

                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Tâches planifiées ou Bilan</span>
                  <textarea formControlName="descriptifTaches" rows="2" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>
              </form>
            </div>

            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="stageForm.invalid" (click)="saveStage()" class="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer la Fiche</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class Insertion implements OnInit {
  private api = inject(Api);
  private fb = inject(FormBuilder);

  readonly loading = signal<boolean>(false);
  readonly activeTab = signal<'partenaires' | 'stages'>('partenaires');

  // Lists
  readonly partenairesList = signal<Partenaire[]>([]);
  readonly stagesList = signal<Stage[]>([]);
  readonly studentsList = signal<Etudiant[]>([]);

  // Show status modals
  readonly showPartenaireModal = signal<boolean>(false);
  readonly showStageModal = signal<boolean>(false);
  readonly isEditMode = signal<boolean>(false);

  // Forms Groups
  readonly partenaireForm: FormGroup;
  readonly stageForm: FormGroup;
  private currentEditingId: number | null = null;

  constructor() {
    this.partenaireForm = this.fb.group({
      nomEntreprise: ['', Validators.required],
      secteurActivite: ['', Validators.required],
      nomContact: ['', Validators.required],
      fonctionContact: [''],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      typePartenariat: ['STAGE', Validators.required],
      datePartenariat: ['', Validators.required],
      statut: ['ACTIF', Validators.required]
    });

    this.stageForm = this.fb.group({
      etudiantId: [1, Validators.required],
      entreprise: ['', Validators.required],
      posteOccupe: ['', Validators.required],
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      noteEvaluation: [0, [Validators.min(0), Validators.max(20)]],
      statut: ['EN_COURS', Validators.required],
      descriptifTaches: ['']
    });
  }

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.loading.set(true);
    forkJoin({
      pt: this.api.getPartenaires(),
      stg: this.api.getStages(),
      st: this.api.getEtudiants()
    }).subscribe({
      next: (res) => {
        this.partenairesList.set(res.pt.data || []);
        this.stagesList.set(res.stg.data || []);
        this.studentsList.set(res.st.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  // Relations mappers helper
  getStudentName(id: number): string {
    const s = this.studentsList().find(x => x.id === Number(id));
    return s ? `${s.prenom} ${s.nom}` : `Étudiant ${id}`;
  }

  getStudentInitials(id: number): string {
    const s = this.studentsList().find(x => x.id === Number(id));
    return s ? `${s.nom.substring(0,1)}${s.prenom.substring(0,1)}` : 'ST';
  }

  openAddModal() {
    this.isEditMode.set(false);
    this.currentEditingId = null;

    if (this.activeTab() === 'partenaires') {
      this.partenaireForm.reset({
        typePartenariat: 'STAGE',
        statut: 'ACTIF',
        datePartenariat: new Date().toISOString().split('T')[0]
      });
      this.showPartenaireModal.set(true);
    } else {
      this.stageForm.reset({
        etudiantId: this.studentsList().length ? this.studentsList()[0].id : 1,
        statut: 'EN_COURS',
        noteEvaluation: 15,
        dateDebut: new Date().toISOString().split('T')[0],
        dateFin: new Date().toISOString().split('T')[0]
      });
      this.showStageModal.set(true);
    }
  }

  openEditPartenaire(pt: Partenaire) {
    this.isEditMode.set(true);
    this.currentEditingId = pt.id || null;
    this.partenaireForm.patchValue({
      nomEntreprise: pt.nomEntreprise,
      secteurActivite: pt.secteurActivite,
      nomContact: pt.nomContact,
      fonctionContact: pt.fonctionContact,
      email: pt.email,
      telephone: pt.telephone,
      typePartenariat: pt.typePartenariat,
      datePartenariat: pt.datePartenariat,
      statut: pt.statut
    });
    this.showPartenaireModal.set(true);
  }

  openEditStage(stg: Stage) {
    this.isEditMode.set(true);
    this.currentEditingId = stg.id || null;
    this.stageForm.patchValue({
      etudiantId: stg.etudiantId,
      entreprise: stg.entreprise,
      posteOccupe: stg.posteOccupe,
      dateDebut: stg.dateDebut,
      dateFin: stg.dateFin,
      noteEvaluation: stg.noteEvaluation,
      statut: stg.statut,
      descriptifTaches: stg.descriptifTaches
    });
    this.showStageModal.set(true);
  }

  closeModal() {
    this.showPartenaireModal.set(false);
    this.showStageModal.set(false);
  }

  savePartenaire() {
    if (this.partenaireForm.invalid) return;
    this.loading.set(true);
    const payload = this.partenaireForm.value as Partenaire;

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updatePartenaire(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createPartenaire(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  saveStage() {
    if (this.stageForm.invalid) return;
    this.loading.set(true);
    const payload = this.stageForm.value as Stage;
    payload.etudiantId = Number(payload.etudiantId); // cast
    payload.noteEvaluation = Number(payload.noteEvaluation);

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updateStage(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createStage(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  onDeletePartenaire(pt: Partenaire) {
    if (!pt.id) return;
    if (confirm(`Résilier la convention du partenaire "${pt.nomEntreprise}" ?`)) {
      this.loading.set(true);
      this.api.deletePartenaire(pt.id).subscribe({
        next: () => this.loadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }

  onDeleteStage(stg: Stage) {
    if (!stg.id) return;
    if (confirm(`Supprimer affectation de stage pour l'étudaint ID ${stg.etudiantId} ?`)) {
      this.loading.set(true);
      this.api.deleteStage(stg.id).subscribe({
        next: () => this.loadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }
}
