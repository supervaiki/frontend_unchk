import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {ReactiveFormsModule, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {Api} from '../../core/services/api';
import {CompteRendu, StatutCompteRendu} from '../../core/models/types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  selector: 'app-communication',
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="space-y-6 animate-fade-in font-sans pb-12">
      <!-- HEADER -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Communication & Comptes Rendus</h2>
          <p class="text-xs text-slate-500">Registre des procès verbaux, notes de réunions et canaux d'information publique</p>
        </div>

        <button (click)="openAddModal()" class="flex items-center gap-2 bg-slate-900 hover:bg-slate-850 text-white px-5 py-3 rounded-xl transition-all shadow-md font-bold text-xs cursor-pointer">
          <mat-icon class="!text-sm">edit_note</mat-icon>
          <span>Créer un Procès Verbal</span>
        </button>
      </div>

      <!-- WORKFLOW NOTIFICATION SYSTEM BAR -->
      @if (pulseMessage()) {
        <div class="p-4 bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 rounded-2xl flex items-center justify-between gap-3 animate-fade-in">
          <div class="flex items-center gap-2 text-xs font-semibold">
            <mat-icon class="text-emerald-600 !text-sm">done_all</mat-icon>
            <span>{{ pulseMessage() }}</span>
          </div>
          <button (click)="pulseMessage.set('')" class="text-emerald-800 font-mono text-xs hover:underline cursor-pointer">Fermer</button>
        </div>
      }

      <!-- MINUTES CR REGISTRY -->
      @if (loading()) {
        <div class="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
          <div class="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-800 animate-spin"></div>
          <span class="text-xs text-slate-400 font-mono">Chargement des procès verbaux...</span>
        </div>
      } @else {
        <div class="grid grid-cols-1 gap-5">
          @for (cr of crList(); track cr.id) {
            <div class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <!-- Text -->
              <div class="space-y-2 flex-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-[9px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded font-mono font-black uppercase">
                    {{ cr.type.replace('_', ' ') }}
                  </span>
                  <span class="text-[10px] text-slate-400 font-mono">{{ cr.dateReunion }} ({{ cr.lieu || 'A distance' }})</span>
                  
                  <span 
                    [class.bg-emerald-500/10]="cr.statut === 'PUBLIE'"
                    [class.text-emerald-500]="cr.statut === 'PUBLIE'"
                    [class.bg-grey-100]="cr.statut === 'BROUILLON'"
                    [class.text-slate-500]="cr.statut === 'BROUILLON'"
                    [class.bg-slate-100]="cr.statut === 'ARCHIVE'"
                    [class.text-slate-400]="cr.statut === 'ARCHIVE'"
                    class="px-2 py-0.5 rounded text-[9px] font-mono font-bold"
                  >
                    ● {{ cr.statut }}
                  </span>
                </div>

                <h3 class="text-sm font-bold text-slate-900 leading-tight">{{ cr.titre }}</h3>
                <p class="text-xs text-slate-500 leading-relaxed max-w-2xl">{{ cr.contenu || 'Aucun détail' }}</p>

                <!-- Points traités metadata -->
                @if (cr.decisions) {
                  <div class="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[10px] text-slate-600 leading-normal max-w-xl">
                    <strong class="text-slate-900 block font-bold">Décisions prises:</strong>
                    {{ cr.decisions }}
                  </div>
                }
              </div>

              <!-- Button actions -->
              <div class="flex items-center gap-2 text-xs font-semibold self-end md:self-center">
                <!-- If Draft: show publish workflow btn -->
                @if (cr.statut === 'BROUILLON') {
                  <button (click)="onPublishWorkflow(cr)" class="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-450 text-slate-950 px-3.5 py-2 rounded-xl transition-colors cursor-pointer text-xs font-bold shadow-md shadow-emerald-500/5">
                    <mat-icon class="!text-sm">send</mat-icon>
                    <span>Diffuser / Publier</span>
                  </button>
                }

                @if (cr.notificationEnvoyee) {
                  <div class="flex items-center gap-1 bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1.5 rounded-xl font-mono text-[10px]">
                    <mat-icon class="!text-xs text-sky-500">notifications_active</mat-icon>
                    <span>Mél relayé</span>
                  </div>
                }

                <button (click)="openEditCR(cr)" class="p-2 hover:bg-slate-100 text-slate-600 rounded-xl cursor-pointer" title="Modifier">
                  <mat-icon class="!text-base">edit</mat-icon>
                </button>
                <button (click)="onDeleteCR(cr)" class="p-2 hover:bg-rose-50 text-rose-500 rounded-xl cursor-pointer" title="Supprimer">
                  <mat-icon class="!text-base">delete</mat-icon>
                </button>
              </div>
            </div>
          } @empty {
            <div class="py-12 bg-white rounded-3xl border border-slate-100 text-center text-slate-400">
              <mat-icon class="!w-8 !h-8 !text-2xl text-slate-300 block mx-auto mb-2">speaker_notes_off</mat-icon>
              <p>Aucun procès verbal pour le moment.</p>
            </div>
          }
        </div>
      }

      <!-- MINUTES CR FORM BOARD MODAL -->
      @if (showCRModal()) {
        <div class="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div class="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-2xl h-[90vh] overflow-hidden flex flex-col">
            <!-- Header -->
            <div class="bg-slate-100 text-slate-800 p-6 flex items-center justify-between border-b border-slate-200">
              <div>
                <h3 class="text-base font-bold text-slate-900">{{ isEditMode() ? 'Modifier PV' : 'Rédiger un Procès Verbal (CR)' }}</h3>
                <p class="text-[11px] text-emerald-600 font-mono font-bold">SIGU-UNCHK Board meetings & notifications</p>
              </div>
              <button (click)="closeModal()" class="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-850 cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Content form fields -->
            <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-5">
              <form [formGroup]="crForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="crForm">
                <!-- Titre -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Titre de réunion / CR *</span>
                  <input type="text" formControlName="titre" placeholder="PV du conseil extraordinaire..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-bold" />
                </div>

                <!-- Type -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Type d'instance *</span>
                  <select formControlName="type" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="REUNION">REUNION</option>
                    <option value="RENCONTRE">RENCONTRE DIRECTE</option>
                    <option value="SEMINAIRE">SEMINAIRE TECHNIQUE</option>
                    <option value="WEBINAIRE">WEBINAIRE EN LIGNE</option>
                    <option value="CONSEIL_UNIVERSITE">CONSEIL D ETABLISSEMENT / CA</option>
                    <option value="AUTRE">AUTRE</option>
                  </select>
                </div>

                <!-- Lieu -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Lieu</span>
                  <input type="text" formControlName="lieu" placeholder="ex: Salle des Actes, Nouakchott" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold" />
                </div>

                <!-- Date Reunion -->
                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Date d'évaluation *</span>
                  <input type="date" formControlName="dateReunion" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"/>
                </div>

                <div class="space-y-1">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Rédacteur (Saisie) *</span>
                  <input type="text" formControlName="redacteur" class="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 focus:outline-none font-bold font-mono" readonly/>
                </div>

                <!-- Contenu PV -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Contenu / Introduction</span>
                  <textarea formControlName="contenu" rows="2" placeholder="Saisir les points importants..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>

                <!-- Decisions -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Décisions entérinées *</span>
                  <textarea formControlName="decisions" rows="2" placeholder="Listes des résolutions adoptées..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>

                <!-- Recommandations -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Recommandations formulées</span>
                  <textarea formControlName="recommandations" rows="2" placeholder="Recommandations d'améliorations..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"></textarea>
                </div>

                <!-- Statut -->
                <div class="space-y-1 sm:col-span-2">
                  <span class="block text-[10px] font-bold font-mono text-slate-400 uppercase">Statut Document PV *</span>
                  <select formControlName="statut" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="BROUILLON">BROUILLON (Préparation de l'approbation)</option>
                    <option value="PUBLIE">PUBLIE (Archivable et visible par les destinataires)</option>
                    <option value="ARCHIVE">ARCHIVE (Dossiers classés)</option>
                    <option value="REJETE">REJETE</option>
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
              <button [disabled]="crForm.invalid" (click)="saveCR()" class="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all">
                <mat-icon class="!text-sm">save</mat-icon>
                <span>Saisir PV</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class Communication implements OnInit {
  private api = inject(Api);
  private fb = inject(FormBuilder);

  readonly loading = signal<boolean>(false);
  readonly crList = signal<CompteRendu[]>([]);
  readonly pulseMessage = signal<string>('');

  readonly showCRModal = signal<boolean>(false);
  readonly isEditMode = signal<boolean>(false);
  readonly crForm: FormGroup;
  private currentEditingId: number | null = null;

  constructor() {
    this.crForm = this.fb.group({
      titre: ['', Validators.required],
      type: ['REUNION', Validators.required],
      dateReunion: ['', Validators.required],
      lieu: ['Nouakchott'],
      redacteur: ['Scolarité UNCHK (Auto)', Validators.required],
      contenu: [''],
      decisions: ['', Validators.required],
      recommandations: [''],
      statut: ['BROUILLON', Validators.required]
    });
  }

  ngOnInit() {
    this.loadCR();
  }

  loadCR() {
    this.loading.set(true);
    this.api.getComptesRendus().subscribe({
      next: (res) => {
        this.crList.set(res.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onPublishWorkflow(cr: CompteRendu) {
    if (!cr.id) return;
    this.loading.set(true);
    
    // Set status to PUBLIE and toggle notification flag to true
    const updated = {
      ...cr,
      statut: 'PUBLIE' as StatutCompteRendu,
      notificationEnvoyee: true
    };

    this.api.updateCompteRendu(cr.id, updated).subscribe({
      next: () => {
        this.pulseMessage.set(`Le compte rendu "${cr.titre}" a été publié ! Une notification a été instantanément relayée par courrier électronique à l'ensemble du personnel universitaire et aux partenaires.`);
        this.loadCR();
      },
      error: () => this.loading.set(false)
    });
  }

  openAddModal() {
    this.isEditMode.set(false);
    this.currentEditingId = null;

    // Prefill redacteur name according to current logged-in user
    const curUser = this.api.currentUser();
    const creatorName = curUser ? `${curUser.prenom} ${curUser.nom}` : 'Secrétariat Central UNCHK';

    this.crForm.reset({
      type: 'REUNION',
      redacteur: creatorName,
      statut: 'BROUILLON',
      dateReunion: new Date().toISOString().split('T')[0]
    });
    this.showCRModal.set(true);
  }

  openEditCR(cr: CompteRendu) {
    this.isEditMode.set(true);
    this.currentEditingId = cr.id || null;
    this.crForm.patchValue({
      titre: cr.titre,
      type: cr.type,
      dateReunion: cr.dateReunion,
      lieu: cr.lieu,
      redacteur: cr.redacteur,
      contenu: cr.contenu,
      decisions: cr.decisions,
      recommandations: cr.recommandations,
      statut: cr.statut
    });
    this.showCRModal.set(true);
  }

  closeModal() {
    this.showCRModal.set(false);
  }

  saveCR() {
    if (this.crForm.invalid) return;
    this.loading.set(true);
    const payload = this.crForm.value as CompteRendu;

    if (this.isEditMode() && this.currentEditingId) {
      this.api.updateCompteRendu(this.currentEditingId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadCR();
        },
        error: () => this.loading.set(false)
      });
    } else {
      payload.notificationEnvoyee = false;
      this.api.createCompteRendu(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadCR();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  onDeleteCR(cr: CompteRendu) {
    if (!cr.id) return;
    if (confirm(`Vous allez supprimer définitivement le PV "${cr.titre}" ?`)) {
      this.loading.set(true);
      this.api.deleteCompteRendu(cr.id).subscribe({
        next: () => this.loadCR(),
        error: () => this.loading.set(false)
      });
    }
  }
}
