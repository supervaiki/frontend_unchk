import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {ReactiveFormsModule, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';
import {Formation, Planning} from '../../core/models/types';
import {forkJoin} from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  selector: 'app-formations',
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="space-y-6 animate-fade-in font-sans pb-12">
      <!-- MAIN NAVBAR HEADER -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Formations & Plannings</h2>
          <p class="text-xs text-slate-500">Planification des curriculums et emplois du temps</p>
        </div>

        <button (click)="openAddModal()" class="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-5 py-3 rounded-xl transition-all shadow-md shadow-emerald-500/10 font-bold text-xs cursor-pointer">
          <mat-icon class="!text-sm">add_circle_outline</mat-icon>
          {{ activeTab() === 'formations' ? 'Créer une Formation' : 'Planifier une Session' }}
        </button>
      </div>

      <!-- TABS CONTROLLER CONTAINER -->
      <div class="flex border-b border-slate-200 gap-2">
        <button 
          (click)="activeTab.set('formations')"
          [class.border-emerald-500]="activeTab() === 'formations'"
          [class.text-emerald-600]="activeTab() === 'formations'"
          [class.border-transparent]="activeTab() !== 'formations'"
          [class.text-slate-500]="activeTab() !== 'formations'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2"
        >
          <mat-icon class="!text-sm">school</mat-icon>
          Catalogue des Formations
        </button>
        <button 
          (click)="activeTab.set('plannings')"
          [class.border-emerald-500]="activeTab() === 'plannings'"
          [class.text-emerald-600]="activeTab() === 'plannings'"
          [class.border-transparent]="activeTab() !== 'plannings'"
          [class.text-slate-500]="activeTab() !== 'plannings'"
          class="px-4 py-3 border-b-2 font-bold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2"
        >
          <mat-icon class="!text-sm">date_range</mat-icon>
          Emplois du Temps (Plannings)
        </button>
      </div>

      <!-- LOADING INDICATOR -->
      @if (loading()) {
        <div class="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
          <div class="w-10 h-10 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin"></div>
          <span class="text-xs text-slate-400 font-mono">Chargement des agendas...</span>
        </div>
      } @else {
        <!-- TAB 1: FORMATIONS CATALOG -->
        @if (activeTab() === 'formations') {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            @for (fn of formationsList(); track fn.id) {
              <div class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg font-mono font-black">
                      {{ fn.type }}
                    </span>
                    <span 
                      [class.bg-emerald-500/10]="fn.statut === 'EN_COURS'"
                      [class.text-emerald-500]="fn.statut === 'EN_COURS'"
                      [class.bg-slate-100]="fn.statut === 'TERMINEE'"
                      [class.text-slate-500]="fn.statut === 'TERMINEE'"
                      [class.bg-amber-500/10]="fn.statut === 'PLANIFIEE'"
                      [class.text-amber-500]="fn.statut === 'PLANIFIEE'"
                      class="px-2.5 py-1 rounded-full text-[9px] font-bold font-mono tracking-wider"
                    >
                      {{ fn.statut }}
                    </span>
                  </div>

                  <h3 class="text-base font-bold text-slate-900 tracking-tight leading-tight pt-1">{{ fn.titre }}</h3>
                  <p class="text-xs text-slate-500 leading-relaxed">{{ fn.description }}</p>
                </div>

                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 gap-3 text-[11px] font-mono">
                  <div>
                    <span class="text-slate-400 block uppercase">Niveau:</span>
                    <strong class="text-slate-800 font-semibold">{{ fn.niveau }}</strong>
                  </div>
                  <div>
                    <span class="text-slate-400 block uppercase">Lieu:</span>
                    <strong class="text-slate-800 font-semibold">{{ fn.lieu || 'En ligne' }}</strong>
                  </div>
                  <div>
                    <span class="text-slate-400 block uppercase">Financement:</span>
                    <strong class="text-slate-800 font-semibold text-[10px]">{{ fn.typeFinancement }}</strong>
                  </div>
                  <div>
                    <span class="text-slate-400 block uppercase">Montant:</span>
                    <strong class="text-slate-800 font-semibold">{{ formatNumber(fn.montant || 0) }} UM</strong>
                  </div>
                </div>

                <!-- Female & Male sub-ratios -->
                <div class="flex justify-between items-center text-xs border-t border-slate-100 pt-3 text-slate-500">
                  <div class="flex items-center gap-4">
                    <span class="flex items-center gap-1">
                      <mat-icon class="!text-sm text-pink-500">face_3</mat-icon> {{ fn.nombreFemmes }} F
                    </span>
                    <span class="flex items-center gap-1">
                      <mat-icon class="!text-sm text-sky-500">face</mat-icon> {{ fn.nombreHommes }} M
                    </span>
                  </div>
                  
                  <div class="flex items-center gap-1.5">
                    <button (click)="openEditModal(fn)" class="p-1 px-2.5 hover:bg-slate-100 text-slate-600 rounded bg-slate-50 border border-slate-200 flex items-center gap-1 font-semibold cursor-pointer">
                      <mat-icon class="!text-[14px]">edit</mat-icon>
                      Modifier
                    </button>
                    <button (click)="onDeleteFormation(fn)" class="p-1 text-rose-500 rounded hover:bg-rose-50 cursor-pointer">
                      <mat-icon class="!text-xs">delete</mat-icon>
                    </button>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="col-span-2 py-12 text-center text-slate-400">
                <p>Aucune formation enregistrée dans le catalogue.</p>
              </div>
            }
          </div>
        }

        <!-- TAB 2: PLANNINGS AGENDA -->
        @if (activeTab() === 'plannings') {
          <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                    <th class="py-4 px-6">Planning & Sujet</th>
                    <th class="py-4 px-4">Heure & Durée</th>
                    <th class="py-4 px-4">Intervenant & Salle</th>
                    <th class="py-4 px-4">Académie</th>
                    <th class="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                  @for (pl of planningsList(); track pl.id) {
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-4 px-6">
                        <div>
                          <span class="text-[9px] bg-sky-50 text-sky-600 border border-sky-100 px-2 py-0.5 rounded-md font-mono font-black uppercase leading-none inline-block mb-1.5">
                            {{ pl.typeActivite }}
                          </span>
                          <h4 class="text-xs font-bold text-slate-900 leading-tight">{{ pl.sujet }}</h4>
                          <p class="text-[10px] text-slate-400 mt-1 truncate max-w-sm font-medium">{{ pl.description || 'Session ordinaire' }}</p>
                        </div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <div class="text-slate-800 font-bold flex items-center gap-1">
                          <mat-icon class="!text-xs text-slate-400">event</mat-icon> {{ pl.date }}
                        </div>
                        <div class="text-slate-500 mt-1 flex items-center gap-1">
                          <mat-icon class="!text-xs text-slate-400">schedule</mat-icon> {{ pl.heureDebut }} à {{ pl.heureFin }}
                        </div>
                      </td>
                      <td class="py-4 px-4">
                        <div class="text-slate-800 font-bold">{{ pl.formateur || 'Enseignant non désigné' }}</div>
                        <div class="text-[10px] text-emerald-500 mt-1 font-mono font-bold uppercase">{{ pl.salle || 'Virtuel' }}</div>
                      </td>
                      <td class="py-4 px-4 font-mono text-[10px]">
                        <div>Formation ID: {{ pl.formationId }}</div>
                        <div class="text-slate-400 mt-1">{{ pl.nombreParticipants }} participants</div>
                      </td>
                      <td class="py-4 px-6 text-right">
                        <div class="flex items-center justify-end gap-1.5">
                          <button (click)="openEditPlanningModal(pl)" class="p-2 hover:bg-slate-100 text-slate-600 rounded-xl cursor-pointer" title="Modifier">
                            <mat-icon class="!text-base">edit</mat-icon>
                          </button>
                          <button (click)="onDeletePlanning(pl)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                            <mat-icon class="!text-base">delete</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="py-12 text-center text-slate-400">
                        <p>Aucune réunion ni session planifiée dans le calendrier.</p>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }

      <!-- MODAL DIALOGS (SAME DOCKED MODEL FOR BOTH FORMATIONS AND PLANNINGS) -->
      @if (showFormationModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-2xl h-[90vh] overflow-hidden flex flex-col">
            <!-- Header -->
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Mettre à jour la Formation' : 'Créer une Nouvelle Formation' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Curriculum Catalog</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-550 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Content Form -->
            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
              <form [formGroup]="formationForm" class="grid grid-cols-1 sm:grid-cols-2 gap-5" id="formationForm">
                <!-- Titre -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Intitulé de la formation *</span>
                  <input type="text" formControlName="titre" placeholder="ex: Développement Web Full-Stack Java" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <!-- Description -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Description pédagogique</span>
                  <textarea formControlName="description" rows="3" placeholder="Insérer les objectifs généraux..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>

                <!-- Date Début -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Date de début *</span>
                  <input type="date" formControlName="dateDebut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Date Fin -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Date de fin *</span>
                  <input type="date" formControlName="dateFin" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Type -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Filière / Type *</span>
                  <select formControlName="type" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option value="REGULIERE">REGULIERE</option>
                    <option value="CERTIFICATION">CERTIFICATION</option>
                    <option value="CONTINUE">CONTINUE</option>
                    <option value="PRIVEE">PRIVEE</option>
                  </select>
                </div>

                <!-- Niveau -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Niveau requis *</span>
                  <select formControlName="niveau" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option value="INITIATION">INITIATION</option>
                    <option value="INTERMEDIATE">INTERMÉDIAIRE</option>
                    <option value="AVANCE">AVANCÉ</option>
                    <option value="EXPERT">EXPERT</option>
                  </select>
                </div>

                <!-- Financement -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Financement *</span>
                  <select formControlName="typeFinancement" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option value="INTERNE">INTERNE</option>
                    <option value="EXTERNE">EXTERNE</option>
                    <option value="PARTENARIAT">PARTENARIAT</option>
                    <option value="AUTO_FINANCEMENT">AUTO FINANCEMENT</option>
                  </select>
                </div>

                <!-- Montant -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Frais pédagogiques (UM) *</span>
                  <input type="number" formControlName="montant" placeholder="ex: 150000" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <!-- Nombe formés / Femmes / Hommes -->
                <div class="p-4 bg-slate-50 border border-slate-100 rounded-2xl grid grid-cols-3 gap-3 sm:col-span-2">
                  <div class="space-y-1">
                    <span class="block text-[9px] font-mono text-slate-400 font-bold">Inscrits</span>
                    <input type="number" formControlName="nombreFormes" class="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-center font-bold"/>
                  </div>
                  <div class="space-y-1">
                    <span class="block text-[9px] font-mono text-pink-400 font-bold">Femmes</span>
                    <input type="number" formControlName="nombreFemmes" class="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-center font-bold"/>
                  </div>
                  <div class="space-y-1">
                    <span class="block text-[9px] font-mono text-sky-400 font-bold">Hommes</span>
                    <input type="number" formControlName="nombreHommes" class="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-center font-bold"/>
                  </div>
                </div>

                <!-- Statut & Lieu -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Statut académique *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-bold text-emerald-500 font-mono">
                    <option value="PLANIFIEE">PLANIFIEE</option>
                    <option value="EN_COURS">EN_COURS</option>
                    <option value="TERMINEE">TERMINEE</option>
                    <option value="ANNULEE">ANNULEE</option>
                    <option value="SUSPENDUE">SUSPENDUE</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Lieu de formation</span>
                  <input type="text" formControlName="lieu" placeholder="ex: Campus Virtuel Nouakchott" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>
              </form>
            </div>

            <!-- Footer Buttons -->
            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="formationForm.invalid" (click)="saveFormation()" class="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-450 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MODAL DIALOGS FOR PLANNING -->
      @if (showPlanningModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-2xl h-[90vh] overflow-hidden flex flex-col">
            <!-- Header -->
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isPlanningEditMode() ? 'Modifier la Session' : 'Planifier une Nouvelle Session d Activité' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Agenda & Resources</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-550 hover:text-slate-900 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Content Form -->
            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
              <form [formGroup]="planningForm" class="grid grid-cols-1 sm:grid-cols-2 gap-5" id="planningForm">
                <!-- Formation Selection -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Formation rattachée *</span>
                  <select formControlName="formationId" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-bold">
                    @for (curr of formationsList(); track curr.id) {
                      <option [value]="curr.id">{{ curr.titre }}</option>
                    }
                  </select>
                </div>

                <!-- Sujet -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Sujet de la session *</span>
                  <input type="text" formControlName="sujet" placeholder="ex: Cours n°2 sur le Binding réactif" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <!-- Description -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Objectif détaillé ou TD</span>
                  <textarea formControlName="description" rows="3" placeholder="Plan ou notes supplémentaires..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>

                <!-- Date -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Date d'activité *</span>
                  <input type="date" formControlName="date" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Heure Début -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Heure de début *</span>
                  <input type="text" formControlName="heureDebut" placeholder="09:00:00" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold font-mono"/>
                </div>

                <!-- Heure Fin -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Heure de fin *</span>
                  <input type="text" formControlName="heureFin" placeholder="12:00:00" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold font-mono"/>
                </div>

                <!-- Type Activité -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Type d'activité *</span>
                  <select formControlName="typeActivite" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option value="COURS">COURS THÉORIQUE</option>
                    <option value="TP">TRAVAUX PRATIQUES (TP)</option>
                    <option value="PROJET">PROJET TUTORÉ</option>
                    <option value="EVALUATION">EVALUATION COMMUNE</option>
                    <option value="REUNION_TUTELLE">REUNION TUTELLE</option>
                    <option value="REUNION_PREPARATION">REUNION PREPARATION</option>
                    <option value="REUNION_EVALUATION">REUNION EVALUATION</option>
                  </select>
                </div>

                <!-- Salle -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Salle physique ou virtuelle</span>
                  <input type="text" formControlName="salle" placeholder="ex: Classe Virtuelle Alpha" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <!-- Formateur -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Enseignant / Tuteur assigné</span>
                  <input type="text" formControlName="formateur" placeholder="ex: M. Kane Aissata" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <!-- Participants -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Nombre Estimé de participants *</span>
                  <input type="number" formControlName="nombreParticipants" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>
              </form>
            </div>

            <!-- Footer Buttons -->
            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="planningForm.invalid" (click)="savePlanning()" class="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-450 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer le créneau</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class Formations implements OnInit {
  private api = inject(Api);
  private fb = inject(FormBuilder);

  readonly loading = signal<boolean>(false);
  readonly activeTab = signal<'formations' | 'plannings'>('formations');

  // Lists
  readonly formationsList = signal<Formation[]>([]);
  readonly planningsList = signal<Planning[]>([]);

  // Show status modals
  readonly showFormationModal = signal<boolean>(false);
  readonly showPlanningModal = signal<boolean>(false);
  readonly isEditMode = signal<boolean>(false);
  readonly isPlanningEditMode = signal<boolean>(false);

  // Forms
  readonly formationForm: FormGroup;
  readonly planningForm: FormGroup;
  private currentEditingId: number | null = null;

  constructor() {
    this.formationForm = this.fb.group({
      titre: ['', Validators.required],
      description: [''],
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      type: ['REGULIERE', Validators.required],
      niveau: ['INTERMEDIATE', Validators.required],
      typeFinancement: ['INTERNE', Validators.required],
      montant: [0, [Validators.required, Validators.min(0)]],
      nombreFormes: [0, Validators.required],
      nombreFemmes: [0, Validators.required],
      nombreHommes: [0, Validators.required],
      statut: ['PLANIFIEE', Validators.required],
      lieu: ['']
    });

    this.planningForm = this.fb.group({
      formationId: [1, Validators.required],
      date: ['', Validators.required],
      heureDebut: ['09:00:00', Validators.required],
      heureFin: ['12:00:00', Validators.required],
      sujet: ['', Validators.required],
      description: [''],
      salle: ['Class Virtuel'],
      formateur: [''],
      typeActivite: ['COURS', Validators.required],
      nombreParticipants: [0, Validators.required]
    });
  }

  ngOnInit() {
    this.reloadAllData();
  }

  reloadAllData() {
    this.loading.set(true);
    forkJoin({
      fn: this.api.getFormations(),
      pl: this.api.getPlannings()
    }).subscribe({
      next: (res) => {
        this.formationsList.set(res.fn.data || []);
        this.planningsList.set(res.pl.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openAddModal() {
    if (this.activeTab() === 'formations') {
      this.isEditMode.set(false);
      this.currentEditingId = null;
      this.formationForm.reset({
        type: 'REGULIERE',
        niveau: 'INTERMEDIATE',
        typeFinancement: 'INTERNE',
        montant: 120000,
        nombreFormes: 45,
        nombreFemmes: 15,
        nombreHommes: 30,
        statut: 'PLANIFIEE',
        lieu: 'Nouakchott'
      });
      this.showFormationModal.set(true);
    } else {
      this.isPlanningEditMode.set(false);
      this.currentEditingId = null;
      this.planningForm.reset({
        formationId: this.formationsList().length ? this.formationsList()[0].id : 1,
        heureDebut: '09:00:00',
        heureFin: '12:00:00',
        typeActivite: 'COURS',
        nombreParticipants: 35,
        salle: 'Classe Virtuelle A',
        date: new Date().toISOString().split('T')[0]
      });
      this.showPlanningModal.set(true);
    }
  }

  openEditModal(formation: Formation) {
    this.isEditMode.set(true);
    this.currentEditingId = formation.id || null;
    this.formationForm.patchValue({
      titre: formation.titre,
      description: formation.description,
      dateDebut: formation.dateDebut,
      dateFin: formation.dateFin,
      type: formation.type,
      niveau: formation.niveau,
      typeFinancement: formation.typeFinancement,
      montant: formation.montant,
      nombreFormes: formation.nombreFormes,
      nombreFemmes: formation.nombreFemmes,
      nombreHommes: formation.nombreHommes,
      statut: formation.statut,
      lieu: formation.lieu
    });
    this.showFormationModal.set(true);
  }

  openEditPlanningModal(pl: Planning) {
    this.isPlanningEditMode.set(true);
    this.currentEditingId = pl.id || null;
    this.planningForm.patchValue({
      formationId: pl.formationId,
      date: pl.date,
      heureDebut: pl.heureDebut,
      heureFin: pl.heureFin,
      sujet: pl.sujet,
      description: pl.description,
      salle: pl.salle,
      formateur: pl.formateur,
      typeActivite: pl.typeActivite,
      nombreParticipants: pl.nombreParticipants
    });
    this.showPlanningModal.set(true);
  }

  closeModal() {
    this.showFormationModal.set(false);
    this.showPlanningModal.set(false);
  }

  saveFormation() {
    if (this.formationForm.invalid) return;
    this.loading.set(true);
    const payload = this.formationForm.value as Formation;
    
    if (this.isEditMode() && this.currentEditingId) {
      this.api.updateFormation(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.reloadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createFormation(payload).subscribe({
        next: () => {
          this.closeModal();
          this.reloadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  savePlanning() {
    if (this.planningForm.invalid) return;
    this.loading.set(true);
    const payload = this.planningForm.value as Planning;
    payload.formationId = Number(payload.formationId); // cast
    
    if (this.isPlanningEditMode() && this.currentEditingId) {
      this.api.updatePlanning(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.reloadAllData();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.api.createPlanning(payload).subscribe({
        next: () => {
          this.closeModal();
          this.reloadAllData();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  onDeleteFormation(fn: Formation) {
    if (!fn.id) return;
    if (confirm(`Voulez-vous détruire la formation "${fn.titre}" ?`)) {
      this.loading.set(true);
      this.api.deleteFormation(fn.id).subscribe({
        next: () => this.reloadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }

  onDeletePlanning(pl: Planning) {
    if (!pl.id) return;
    if (confirm(`Annuler la séance "${pl.sujet}" programmée le ${pl.date} ?`)) {
      this.loading.set(true);
      this.api.deletePlanning(pl.id).subscribe({
        next: () => this.reloadAllData(),
        error: () => this.loading.set(false)
      });
    }
  }

  formatNumber(val: number): string {
    return new Intl.NumberFormat('fr-FR').format(val);
  }
}
