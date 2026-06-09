# Frontend – Système d’Information de Gestion Universitaire (SIGU)

## 📌 Description du projet

Le **Frontend du Système d’Information de Gestion Universitaire (SIGU)** est une application web moderne et hautement optimisée conçue pour l’Université Numérique de l’UNCHK.

Elle centralise, à travers une interface dynamique et sécurisée, l’ensemble des processus critiques d’un établissement d’enseignement supérieur, notamment :

* La gestion budgétaire
* La planification pédagogique
* Le secrétariat administratif
* Le suivi des stages et de l’insertion professionnelle
* Le suivi du parcours académique des étudiants

L’application est structurée autour d’un système de rôles garantissant une expérience personnalisée et sécurisée pour chaque utilisateur.

---

## 🎯 Fonctionnalités par rôle

### 👨‍💼 Administrateur (ROLE_ADMIN)

* Tableau de bord global avec statistiques des étudiants
* Indicateurs démographiques (genre, effectif)
* Suivi de trésorerie (budgets prévus vs exécutés)
* Accès aux derniers étudiants inscrits
* Suivi des entreprises partenaires

---

### 📊 Gestionnaire (ROLE_GESTIONNAIRE)

* Gestion budgétaire des projets pédagogiques
* Suivi des subventions et frais de scolarité
* Analyse du taux de réalisation des budgets
* Gestion du catalogue des formations par semestre

---

### 👨‍🏫 Enseignant (ROLE_ENSEIGNANT)

* Planification des cours et emplois du temps
* Gestion des séances (matière, salle, horaire)
* Accès au trombinoscope des classes
* Suivi des effectifs étudiants

---

### 🗂️ Personnel Administratif (ROLE_PERSONNEL)

* Gestion du courrier administratif (arrivée / départ)
* Archivage et indexation des documents officiels
* Rédaction des procès-verbaux et comptes-rendus

---

### 🎓 Étudiant (ROLE_ETUDIANT)

* Consultation du profil académique (matricule, filière, niveau)
* Suivi de la moyenne générale (GPA)
* Accès à l’emploi du temps personnalisé
* Suivi des stages et insertion professionnelle

  * Tuteur en entreprise
  * Poste occupé
  * Notes de soutenance

---

### 🏢 Responsable des Stages (ROLE_RESPONSABLE_STAGE)

* Suivi des stages en cours et terminés
* Évaluation des performances des étudiants
* Gestion des conventions et partenariats entreprises
* Historique des soutenances

---

## ⚙️ Spécifications techniques

### 🧩 Framework Frontend

* Angular (version moderne)
* Architecture optimisée avec **Angular Signals**
* Suppression de Zone.js pour une meilleure performance et réactivité

### 🎨 UI / UX

* Tailwind CSS v4 pour le design
* Angular Material Icons
* Interface responsive (mobile, tablette, desktop)
* Animations fluides et transitions modernes

### 🔗 Intégration API

* API REST Spring Boot
* HttpClient Angular pour les requêtes HTTP
* Base URL :

```
http://localhost:8080/api/v1
```

---

## 🚀 Installation et lancement

```bash
# Installer les dépendances
npm install

# Lancer l’application Angular
ng serve
```

---

## 
---

## 🔐 Sécurité

* Authentification basée sur les rôles
* Accès contrôlé par permissions (ROLE_ADMIN, ROLE_ETUDIANT, etc.)
* Séparation stricte des modules fonctionnels

---
e.
# Frontend – Système d’Information de Gestion Universitaire (SIGU)

## 📌 Description du projet

Le **Frontend du Système d’Information de Gestion Universitaire (SIGU)** est une application web moderne et hautement optimisée conçue pour l’Université Numérique de l’UNCHK.

Elle centralise, à travers une interface dynamique et sécurisée, l’ensemble des processus critiques d’un établissement d’enseignement supérieur, notamment :

* La gestion budgétaire
* La planification pédagogique
* Le secrétariat administratif
* Le suivi des stages et de l’insertion professionnelle
* Le suivi du parcours académique des étudiants

L’application est structurée autour d’un système de rôles garantissant une expérience personnalisée et sécurisée pour chaque utilisateur.

---

## 🎯 Fonctionnalités par rôle

### 👨‍💼 Administrateur (ROLE_ADMIN)

* Tableau de bord global avec statistiques des étudiants
* Indicateurs démographiques (genre, effectif)
* Suivi de trésorerie (budgets prévus vs exécutés)
* Accès aux derniers étudiants inscrits
* Suivi des entreprises partenaires

---

### 📊 Gestionnaire (ROLE_GESTIONNAIRE)

* Gestion budgétaire des projets pédagogiques
* Suivi des subventions et frais de scolarité
* Analyse du taux de réalisation des budgets
* Gestion du catalogue des formations par semestre

---

### 👨‍🏫 Enseignant (ROLE_ENSEIGNANT)

* Planification des cours et emplois du temps
* Gestion des séances (matière, salle, horaire)
* Accès au trombinoscope des classes
* Suivi des effectifs étudiants

---

### 🗂️ Personnel Administratif (ROLE_PERSONNEL)

* Gestion du courrier administratif (arrivée / départ)
* Archivage et indexation des documents officiels
* Rédaction des procès-verbaux et comptes-rendus

---

### 🎓 Étudiant (ROLE_ETUDIANT)

* Consultation du profil académique (matricule, filière, niveau)
* Suivi de la moyenne générale (GPA)
* Accès à l’emploi du temps personnalisé
* Suivi des stages et insertion professionnelle

  * Tuteur en entreprise
  * Poste occupé
  * Notes de soutenance

---

### 🏢 Responsable des Stages (ROLE_RESPONSABLE_STAGE)

* Suivi des stages en cours et terminés
* Évaluation des performances des étudiants
* Gestion des conventions et partenariats entreprises
* Historique des soutenances

---

## ⚙️ Spécifications techniques

### 🧩 Framework Frontend

* Angular (version moderne)
* Architecture optimisée avec **Angular Signals**
* Suppression de Zone.js pour une meilleure performance et réactivité

### 🎨 UI / UX

* Tailwind CSS v4 pour le design
* Angular Material Icons
* Interface responsive (mobile, tablette, desktop)
* Animations fluides et transitions modernes

### 🔗 Intégration API

* API REST Spring Boot
* HttpClient Angular pour les requêtes HTTP
* Base URL :

```
http://localhost:8080/api/v1
```

---

## 🚀 Installation et lancement

```bash
# Installer les dépendances
npm install

# Lancer l’application Angular
ng serve
```

---

## 
---

## 🔐 Sécurité

* Authentification basée sur les rôles
* Accès contrôlé par permissions (ROLE_ADMIN, ROLE_ETUDIANT, etc.)
* Séparation stricte des modules fonctionnels

---
e.
