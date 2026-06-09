export interface User {
  id: number;
  username: string;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  token?: string;
  roles: string[];
}

export interface AuthResponse {
  id: number;
  username: string;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  token: string;
  roles: string[];
}

// Enums as standard standard string types
export type TypeCourrier = 'ARRIVE' | 'DEPART' | 'INTERNE' | 'CIRCULAIRE' | 'NOTE_SERVICE' | 'NOTE_ADMINISTRATIVE';
export type StatutCourrier = 'EN_ATTENTE' | 'TRAITE' | 'ARCHIVE' | 'REJETE';

export type TypeBudget = 'PROJET' | 'REALISE' | 'NOTE_ORIENTATION';
export type StatutBudget = 'EN_ATTENTE' | 'APPROUVE' | 'REJETE' | 'EXECUTE';

export type CategoriePersonnel = 'ENSEIGNANT' | 'ADMINISTRATIF' | 'TUTEUR' | 'FORMATEUR';

export type EtudiantStatut = 'ACTIF' | 'INACTIF' | 'SUSPENDU' | 'DIPLOME';

export type TypeFormation = 'CERTIFICATION' | 'PRIVEE' | 'CONTINUE' | 'REGULIERE';
export type NiveauFormation = 'INITIATION' | 'INTERMEDIATE' | 'AVANCE' | 'EXPERT';
export type TypeFinancement = 'INTERNE' | 'EXTERNE' | 'PARTENARIAT' | 'AUTO_FINANCEMENT';
export type StatutFormation = 'PLANIFIEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE' | 'SUSPENDUE';

export type TypeActivite = 'COURS' | 'TP' | 'PROJET' | 'EVALUATION' | 'REUNION_TUTELLE' | 'REUNION_PREPARATION' | 'REUNION_EVALUATION';

export type TypeReunion = 'REUNION' | 'RENCONTRE' | 'SEMINAIRE' | 'WEBINAIRE' | 'CONSEIL_UNIVERSITE' | 'AUTRE';
export type StatutCompteRendu = 'BROUILLON' | 'PUBLIE' | 'ARCHIVE' | 'REJETE';

export type TypePartenariat = 'STAGE' | 'INSERTION' | 'RECRUTEMENT' | 'FORMATION';
export type StatutPartenaire = 'ACTIF' | 'INACTIF' | 'SUSPENDU';

export type StatutStage = 'EN_COURS' | 'TERMINE' | 'ANNULE' | 'EN_ATTENTE';

export interface Etudiant {
  id?: number;
  nom: string;
  prenom: string;
  numeroMatricule: string;
  email: string;
  telephone?: string;
  dateNaissance?: string;
  sexe: 'M' | 'F';
  adresse?: string;
  statut: EtudiantStatut;
  parcours: string;
  niveau: number;
  dateInscription?: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface Formation {
  id?: number;
  titre: string;
  description?: string;
  dateDebut: string;
  dateFin: string;
  type: TypeFormation;
  niveau: NiveauFormation;
  montant?: number;
  typeFinancement: TypeFinancement;
  nombreFormes: number;
  nombreFemmes: number;
  nombreHommes: number;
  statut: StatutFormation;
  lieu?: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface Planning {
  id?: number;
  formationId: number;
  date: string;
  heureDebut: string; // HH:MM:SS
  heureFin: string; // HH:MM:SS
  sujet: string;
  description?: string;
  salle?: string;
  formateur?: string;
  typeActivite: TypeActivite;
  nombreParticipants: number;
  documentPreparation?: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface Courrier {
  id?: number;
  numero: string;
  type: TypeCourrier;
  objet: string;
  contenu?: string;
  dateReception: string;
  dateTraitement?: string;
  expediteur?: string;
  destinataire?: string;
  statut: StatutCourrier;
  cheminFichier?: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface Budget {
  id?: number;
  designation: string;
  type: TypeBudget;
  montant: number;
  annee: number;
  description?: string;
  statut: StatutBudget;
  dateApprobation?: string;
  cheminDocument?: string;
}

export interface Personnel {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  categorie: CategoriePersonnel;
  fonction: string;
  departement: string;
  dateEmbauche: string;
  numeroMatricule: string;
}

export interface CompteRendu {
  id?: number;
  titre: string;
  type: TypeReunion;
  contenu?: string;
  dateReunion: string;
  heureDebut?: string;
  heureFin?: string;
  lieu?: string;
  pointsTraites?: string;
  decisions?: string;
  recommandations?: string;
  statut: StatutCompteRendu;
  cheminDocument?: string;
  redacteur: string;
  approuvePar?: string;
  dateCreation?: string;
  dateModification?: string;
  notificationEnvoyee?: boolean;
}

export interface Partenaire {
  id?: number;
  nomEntreprise: string;
  secteurActivite: string;
  adresse?: string;
  telephone?: string;
  email: string;
  nomContact: string;
  fonctionContact?: string;
  description?: string;
  typePartenariat: TypePartenariat;
  datePartenariat: string;
  dateFinPartenariat?: string;
  statut: StatutPartenaire;
  observation?: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface Stage {
  id?: number;
  etudiantId: number;
  dateDebut: string;
  dateFin: string;
  entreprise?: string;
  posteOccupe?: string;
  descriptifTaches?: string;
  statut: StatutStage;
  bilanStage?: string;
  noteEvaluation?: number;
  evaluateurEntreprise?: string;
  evaluateurEcole?: string;
  cheminRapport?: string;
  dateCreation?: string;
  dateModification?: string;
}
