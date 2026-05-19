# Diagrammes UML — Système de Gestion Logistique

Diagrammes PlantUML décrivant l'architecture fonctionnelle du projet.

## Contenu

| Fichier | Description |
|---|---|
| [use_case_diagram.puml](use_case_diagram.puml) | Cas d'utilisation par rôle (Admin, Employé, Logisticien, Client) |
| [class_diagram.puml](class_diagram.puml) | Modèle de domaine issu du schéma Prisma |
| [sequence_diagram.puml](sequence_diagram.puml) | Flux principaux : auth, factures, livraisons, notifications, dashboard |

## Prérequis

Installer l'extension VS Code **PlantUML** (`jebbs.plantuml`) puis :

- `Alt + D` — aperçu du diagramme
- `Ctrl + Shift + P` → **PlantUML: Export Current Diagram** — export PNG/SVG

Java est requis (PlantUML s'appuie dessus). Sur Windows : `winget install EclipseAdoptium.Temurin.21.JDK`.
