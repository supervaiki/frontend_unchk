import {ChangeDetectionStrategy, Component, inject, OnInit, signal, computed} from '@angular/core';
import {ReactiveFormsModule, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';
import {Etudiant} from '../../core/models/types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  selector: 'app-etudiants',
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="space-y-6 animate-fade-in font-sans pb-12">
      <!-- MAIN HEADER -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Registre des Étudiants</h2>
          <p class="text-xs text-slate-500">Portail de scolarité générale et suivi individuel</p>
        </div>
        
        <button (click)="openAddModal()" class="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-5 py-3 rounded-xl transition-all shadow-md shadow-emerald-500/10 font-bold text-xs cursor-pointer">
          <mat-icon class="!text-sm">person_add</mat-icon>
          Inscrire Étudiant
        </button>
      </div>

      <!-- SEARCH & FILTERS CONTROLS -->
      <div class="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <!-- Search -->
        <div class="relative md:col-span-2">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 flex items-center pointer-events-none">
            <mat-icon class="!text-lg">search</mat-icon>
          </span>
          <input 
            type="text"
            [value]="searchTerm()"
            (input)="onSearchInput($event)"
            placeholder="Rechercher par nom, prénom, matricule ou email..."
            class="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm focus:border-emerald-500 focus:outline-none transition-all placeholder-slate-400 font-medium"
          />
        </div>

        <!-- Filter Parcours -->
        <div>
          <select 
            [value]="filterParcours()"
            (change)="onParcoursFilter($event)"
            class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:border-emerald-500 focus:outline-none cursor-pointer"
          >
            <option value="">Filières: Toutes</option>
            <option value="Informatique">Informatique</option>
            <option value="Mathématiques">Mathématiques</option>
            <option value="Génie Civil">Génie Civil</option>
          </select>
        </div>

        <!-- Filter Statut -->
        <div>
          <select 
            [value]="filterStatut()"
            (change)="onStatutFilter($event)"
            class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:border-emerald-500 focus:outline-none cursor-pointer"
          >
            <option value="">Statut: Tout</option>
            <option value="ACTIF">ACTIF</option>
            <option value="INACTIF">INACTIF</option>
            <option value="SUSPENDU">SUSPENDU</option>
            <option value="DIPLOME">DIPLOMÉ</option>
          </select>
        </div>
      </div>

      <!-- LIST DISPLAY -->
      @if (loading()) {
        <div class="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
          <div class="w-10 h-10 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin"></div>
          <span class="text-xs text-slate-400 font-mono">Chargement de la scolarité...</span>
        </div>
      } @else {
        <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr class="bg-slate-50 text-slate-400 text-[10px] font-mono uppercase tracking-wider border-b border-slate-100">
                  <th class="py-4 px-6">Informations Étudiant</th>
                  <th class="py-4 px-4">Numéro Matricule</th>
                  <th class="py-4 px-4">Filière / Niveau</th>
                  <th class="py-4 px-4">Statut Académique</th>
                  <th class="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50 text-xs font-medium text-slate-700">
                @for (st of filteredStudents(); track st.id) {
                  <tr class="hover:bg-slate-50/60 transition-colors">
                    <td class="py-4.5 px-6 flex items-center gap-3">
                      <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-mono font-bold text-sm border border-slate-200/50">
                        {{ st.nom.substring(0, 1) }}{{ st.prenom.substring(0, 1) }}
                      </div>
                      <div>
                        <h4 class="text-sm font-bold text-slate-900 leading-tight">{{ st.prenom }} {{ st.nom }}</h4>
                        <p class="text-[10px] text-slate-400 leading-normal">{{ st.email }}</p>
                      </div>
                    </td>
                    <td class="py-4.5 px-4">
                      <span class="font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200/50 text-[10px] font-bold">
                        {{ st.numeroMatricule }}
                      </span>
                    </td>
                    <td class="py-4.5 px-4">
                      <div>
                        <p class="text-slate-800">{{ st.parcours }}</p>
                        <p class="text-[10px] text-slate-400">Niveau {{ st.niveau }}</p>
                      </div>
                    </td>
                    <td class="py-4.5 px-4">
                      <span 
                        [class.bg-emerald-500/10]="st.statut === 'ACTIF'"
                        [class.text-emerald-500]="st.statut === 'ACTIF'"
                        [class.bg-rose-500/10]="st.statut === 'SUSPENDU'"
                        [class.text-rose-500]="st.statut === 'SUSPENDU'"
                        [class.bg-slate-200]="st.statut === 'INACTIF'"
                        [class.text-slate-500]="st.statut === 'INACTIF'"
                        [class.bg-sky-500/10]="st.statut === 'DIPLOME'"
                        [class.text-sky-500]="st.statut === 'DIPLOME'"
                        class="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider font-mono border"
                        [class.border-emerald-500/10]="st.statut === 'ACTIF'"
                        [class.border-rose-500/10]="st.statut === 'SUSPENDU'"
                        [class.border-slate-300]="st.statut === 'INACTIF'"
                        [class.border-sky-500/10]="st.statut === 'DIPLOME'"
                      >
                        {{ st.statut }}
                      </span>
                    </td>
                    <td class="py-4.5 px-6 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button (click)="viewDetails(st)" class="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-900 cursor-pointer" title="Voir fiche">
                          <mat-icon class="!text-base">visibility</mat-icon>
                        </button>
                        <button (click)="openEditModal(st)" class="p-2 hover:bg-slate-100 rounded-xl text-emerald-600 hover:text-emerald-500 cursor-pointer" title="Modifier">
                          <mat-icon class="!text-base">edit</mat-icon>
                        </button>
                        <button (click)="onDeleteStudent(st)" class="p-2 hover:bg-rose-50 rounded-xl text-rose-500 cursor-pointer" title="Supprimer">
                          <mat-icon class="!text-base">delete</mat-icon>
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="py-12 text-center text-slate-400">
                      <mat-icon class="!w-8 !h-8 !text-2xl text-slate-300 block mx-auto mb-2">person_off</mat-icon>
                      <p>Aucun étudiant ne correspond aux filtres de recherche.</p>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- MODAL FORM OVERLAY (ADD AND EDIT) -->
      @if (showModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-2xl h-[90vh] overflow-hidden flex flex-col">
            <!-- Header -->
            <div class="bg-slate-100 text-slate-850 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-950">{{ isEditMode() ? 'Mettre à jour la Fiche Étudiant' : 'Inscrire un nouvel Étudiant' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Scolarité Registry</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-250 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
              <form [formGroup]="studentForm" class="grid grid-cols-1 sm:grid-cols-2 gap-5" id="studentForm">
                <!-- Nom -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Nom de famille *</span>
                  <input type="text" formControlName="nom" placeholder="Sow" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                  @if (studentForm.controls['nom'].touched && studentForm.controls['nom'].invalid) {
                    <span class="text-rose-400 text-[10px] font-mono leading-none block">Le nom est obligatoire</span>
                  }
                </div>

                <!-- Prénom -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Prénom *</span>
                  <input type="text" formControlName="prenom" placeholder="Amadou" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                  @if (studentForm.controls['prenom'].touched && studentForm.controls['prenom'].invalid) {
                    <span class="text-rose-400 text-[10px] font-mono leading-none block">Le prénom est obligatoire</span>
                  }
                </div>

                <!-- Matricule -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Numéro de Matricule *</span>
                  <input type="text" formControlName="numeroMatricule" placeholder="MAT-2026-04" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold uppercase font-mono" />
                  @if (studentForm.controls['numeroMatricule'].touched && studentForm.controls['numeroMatricule'].invalid) {
                    <span class="text-rose-400 text-[10px] font-mono leading-none block">Le matricule obligatoire est requis (ex Unique)</span>
                  }
                </div>

                <!-- Email -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Adresse Email *</span>
                  <input type="email" formControlName="email" placeholder="amadou.sow@unchk.mr" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-mono" />
                  @if (studentForm.controls['email'].touched && studentForm.controls['email'].invalid) {
                    <span class="text-rose-400 text-[10px] font-mono leading-none block">Format email valide requis</span>
                  }
                </div>

                <!-- Téléphone -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Téléphone</span>
                  <input type="text" formControlName="telephone" placeholder="+222 36 12 34 56" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Date Naissance -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Date de Naissance</span>
                  <input type="date" formControlName="dateNaissance" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Sexe -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Sexe *</span>
                  <select formControlName="sexe" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option value="M">Masculin (M)</option>
                    <option value="F">Féminin (F)</option>
                  </select>
                </div>

                <!-- Adresse -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Adresse de Résidence</span>
                  <input type="text" formControlName="adresse" placeholder="Tevragh Zeina, Nouakchott" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"/>
                </div>

                <!-- Parcours -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Filière / Parcours *</span>
                  <select formControlName="parcours" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option value="Informatique">Informatique</option>
                    <option value="Mathématiques">Mathématiques</option>
                    <option value="Génie Civil">Génie Civil</option>
                  </select>
                </div>

                <!-- Niveau -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Niveau (Cycle d'études) *</span>
                  <select formControlName="niveau" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-semibold">
                    <option [value]="1">Niveau 1 (Licence 1)</option>
                    <option [value]="2">Niveau 2 (Licence 2)</option>
                    <option [value]="3">Niveau 3 (Licence 3)</option>
                    <option [value]="4">Niveau 4 (Master 1)</option>
                  </select>
                </div>

                <!-- Statut -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 tracking-widest uppercase">Statut Scolarité *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer font-extrabold text-emerald-500 font-mono">
                    <option value="ACTIF">ACTIF (Autorisé à suivre les cours)</option>
                    <option value="INACTIF">INACTIF</option>
                    <option value="SUSPENDU">SUSPENDU (Exclusion temporaire)</option>
                    <option value="DIPLOME">DIPLOMÉ (Cycle Achevé)</option>
                  </select>
                </div>
              </form>
            </div>

            <!-- Footer Buttons -->
            <div class="border-t border-slate-100 p-6 bg-slate-50 flex items-center justify-end gap-3">
              <button (click)="closeModal()" class="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-xs cursor-pointer">
                <mat-icon class="!text-sm">cancel</mat-icon>
                <span>Annuler</span>
              </button>
              <button [disabled]="studentForm.invalid" (click)="saveStudent()" class="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-450 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Enregistrer la Fiche</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- DETAIL DRAWER/SLIDEOVER OVERLAY -->
      @if (selectedStudent(); as student) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex justify-end z-50 animate-fade-in">
          <div class="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-slide-left p-6 md:p-8 space-y-6">
            <!-- Header details -->
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-[10px] text-emerald-500 font-mono font-bold uppercase tracking-wider">Fiche Scolarité Individuelle</span>
                <button (click)="selectedStudent.set(null)" class="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 cursor-pointer">
                  <mat-icon>close</mat-icon>
                </button>
              </div>

              <!-- General visual -->
              <div class="flex items-center gap-4 border-b border-slate-100 pb-5">
                <div class="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-2xl shadow-md">
                  {{ student.nom.substring(0, 1) }}{{ student.prenom.substring(0, 1) }}
                </div>
                <div>
                  <h3 class="text-lg font-bold text-slate-900 leading-none">{{ student.prenom }} {{ student.nom }}</h3>
                  <p class="text-xs text-slate-500 mt-1.5 font-mono">{{ student.numeroMatricule }}</p>
                </div>
              </div>

              <!-- Fields list -->
              <div class="space-y-4 text-xs">
                <!-- Row -->
                <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <span class="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider">Adresse Académique</span>
                  <p class="font-semibold text-slate-800 font-mono">{{ student.email }}</p>
                </div>

                <!-- Row -->
                <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <span class="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider">Téléphone d'urgence</span>
                  <p class="font-semibold text-slate-800">{{ student.telephone || 'Non renseigné' }}</p>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <!-- Row -->
                  <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                    <span class="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider">Né(e) le</span>
                    <p class="font-semibold text-slate-800 font-mono">{{ student.dateNaissance || 'Non renseignée' }}</p>
                  </div>
                  <!-- Row -->
                  <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                    <span class="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider">Sexe</span>
                    <p class="font-semibold text-slate-800">{{ student.sexe === 'M' ? 'Masculin' : 'Féminin' }}</p>
                  </div>
                </div>

                <!-- Row -->
                <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <span class="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider">Filière d'études</span>
                  <p class="font-bold text-slate-900">{{ student.parcours }} (Niveau {{ student.niveau }})</p>
                </div>

                <!-- Row -->
                <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <span class="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider">Date d'Inscription Globale</span>
                  <p class="font-semibold text-slate-800 font-mono">{{ student.dateInscription || '2026-06-08' }}</p>
                </div>
              </div>
            </div>

            <!-- Bottom action -->
            <div class="border-t border-slate-100 pt-5 self-end w-full flex gap-3">
              <button (click)="openEditModal(student)" class="flex-1 flex justify-center items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white py-3 rounded-xl font-bold text-xs cursor-pointer">
                <mat-icon class="!text-sm">edit</mat-icon>
                <span>Modifier le profil</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class Etudiants implements OnInit {
  private api = inject(Api);
  private fb = inject(FormBuilder);

  readonly loading = signal<boolean>(false);
  readonly studentsList = signal<Etudiant[]>([]);

  // Filtering criteria
  readonly searchTerm = signal<string>('');
  readonly filterParcours = signal<string>('');
  readonly filterStatut = signal<string>('');

  // Modal actions
  readonly showModal = signal<boolean>(false);
  readonly isEditMode = signal<boolean>(false);
  readonly studentForm: FormGroup;
  private currentEditingId: number | null = null;

  // Row Details
  readonly selectedStudent = signal<Etudiant | null>(null);

  constructor() {
    this.studentForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      numeroMatricule: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      dateNaissance: [''],
      sexe: ['M', Validators.required],
      adresse: [''],
      statut: ['ACTIF', Validators.required],
      parcours: ['Informatique', Validators.required],
      niveau: [1, Validators.required]
    });
  }

  ngOnInit() {
    this.loadStudents();
  }

  loadStudents() {
    this.loading.set(true);
    this.api.getEtudiants().subscribe({
      next: (res) => {
        this.studentsList.set(res.data || []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  // Reactive Computed filters
  readonly filteredStudents = computed(() => {
    const list = this.studentsList();
    const query = this.searchTerm().trim().toLowerCase();
    const sub = this.filterParcours();
    const stat = this.filterStatut();

    return list.filter(s => {
      const matchQuery = !query || 
        s.nom.toLowerCase().includes(query) || 
        s.prenom.toLowerCase().includes(query) || 
        s.email.toLowerCase().includes(query) || 
        s.numeroMatricule.toLowerCase().includes(query);

      const matchParcours = !sub || s.parcours === sub;
      const matchStatut = !stat || s.statut === stat;

      return matchQuery && matchParcours && matchStatut;
    });
  });

  onSearchInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  onParcoursFilter(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.filterParcours.set(value);
  }

  onStatutFilter(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.filterStatut.set(value);
  }

  viewDetails(student: Etudiant) {
    this.selectedStudent.set(student);
  }

  openAddModal() {
    this.isEditMode.set(false);
    this.currentEditingId = null;
    this.studentForm.reset({
      sexe: 'M',
      statut: 'ACTIF',
      parcours: 'Informatique',
      niveau: 1
    });
    this.showModal.set(true);
  }

  openEditModal(student: Etudiant) {
    this.isEditMode.set(true);
    this.currentEditingId = student.id || null;
    this.studentForm.patchValue({
      nom: student.nom,
      prenom: student.prenom,
      numeroMatricule: student.numeroMatricule,
      email: student.email,
      telephone: student.telephone || '',
      dateNaissance: student.dateNaissance || '',
      sexe: student.sexe,
      adresse: student.adresse || '',
      statut: student.statut,
      parcours: student.parcours,
      niveau: student.niveau
    });
    this.selectedStudent.set(null); // Close sidebar details
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  saveStudent() {
    if (this.studentForm.invalid) return;

    this.loading.set(true);
    const payload = this.studentForm.value as Etudiant;

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updateEtudiant(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadStudents();
        },
        error: () => this.loading.set(false)
      });
    } else {
      payload.dateInscription = new Date().toISOString().split('T')[0];
      this.api.createEtudiant(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadStudents();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  onDeleteStudent(st: Etudiant) {
    if (!st.id) return;
    const confirmText = `Êtes-vous sûr de vouloir supprimer l'étudiant ${st.prenom} ${st.nom} (Matricule: ${st.numeroMatricule}) ?`;
    if (confirm(confirmText)) {
      this.loading.set(true);
      this.api.deleteEtudiant(st.id).subscribe({
        next: () => {
          this.loadStudents();
        },
        error: () => this.loading.set(false)
      });
    }
  }
}
