import { User, Questionnaire, Enquete } from "../types";

export const FALLBACK_USERS: User[] = [
  {
    "id_user": 1,
    "nom": "RAHARINIRINA",
    "prenom": "Juvance",
    "email": "enqueteur@collecte.mg",
    "telephone": "+261340000000",
    "mot_de_passe": "261103",
    "role": "ENQUETEUR",
    "statut": "ACTIF",
    "created_at": "2026-09-07T16:32:01.623243+00:00",
    "updated_at": "2026-09-14T06:44:55.456+00:00"
  },
  {
    "id_user": 2,
    "nom": "RAHARINIRINA",
    "prenom": "Tahintsoa Juvance",
    "email": "juvanceraharinirina@gmail.com",
    "telephone": "0345812888",
    "mot_de_passe": "261103",
    "role": "ADMIN",
    "statut": "ACTIF",
    "created_at": "2026-09-08T06:15:39.076471+00:00",
    "updated_at": "2026-09-09T08:34:08.74+00:00"
  },
  {
    "id_user": 4,
    "nom": "RABE",
    "prenom": "Marie",
    "email": "marie.rabe@gmail.com",
    "telephone": "0342222222",
    "mot_de_passe": "261103",
    "role": "ENQUETEUR",
    "statut": "ACTIF",
    "created_at": "2026-09-08T06:15:39.076471+00:00",
    "updated_at": "2026-09-15T06:44:00.33+00:00"
  },
  {
    "id_user": 5,
    "nom": "RASOANANDRASANA",
    "prenom": "Sandrah",
    "email": "paul@gmail.com",
    "telephone": "0343333333",
    "mot_de_passe": "123456",
    "role": "ENQUETEUR",
    "statut": "ACTIF",
    "created_at": "2026-09-08T06:15:39.076471+00:00",
    "updated_at": "2026-09-12T15:38:46.316+00:00"
  }
];

export const FALLBACK_QUESTIONNAIRES: Questionnaire[] = [
  {
    "id_questionnaire": 21,
    "titre": "Enquête Terrain",
    "description": "Collecte des informations sur les personnes",
    "version": "v1.0",
    "statut": "PUBLIE",
    "created_by": 2,
    "created_at": "2026-09-11T17:10:10.399128+00:00",
    "updated_at": "2026-09-16T08:17:16.006+00:00",
    "questions": [
      {
        "type": "TEXTE",
        "ordre": 1,
        "libelle": "Nom",
        "options": [],
        "created_at": "2026-09-11T17:10:10.733738+00:00",
        "updated_at": "2026-09-11T17:10:10.733738+00:00",
        "id_question": 116,
        "obligatoire": true,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 2,
        "libelle": "Prénom",
        "options": [],
        "created_at": "2026-09-11T17:10:11.053862+00:00",
        "updated_at": "2026-09-11T17:10:11.053862+00:00",
        "id_question": 117,
        "obligatoire": true,
        "id_questionnaire": 21
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 3,
        "libelle": "Sexe",
        "options": [
          {
            "ordre": 1,
            "libelle": "Masculin",
            "id_option": 53,
            "created_at": "2026-09-11T17:10:11.590201+00:00",
            "id_question": 118
          },
          {
            "ordre": 2,
            "libelle": "Féminin",
            "id_option": 54,
            "created_at": "2026-09-11T17:10:11.590201+00:00",
            "id_question": 118
          }
        ],
        "created_at": "2026-09-11T17:10:11.295793+00:00",
        "updated_at": "2026-09-11T17:10:11.295793+00:00",
        "id_question": 118,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "NOMBRE",
        "ordre": 4,
        "libelle": "Âge",
        "options": [],
        "created_at": "2026-09-11T17:10:11.84069+00:00",
        "updated_at": "2026-09-11T17:10:11.84069+00:00",
        "id_question": 119,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "DATE",
        "ordre": 5,
        "libelle": "Date de naissance",
        "options": [],
        "created_at": "2026-09-11T17:10:12.078364+00:00",
        "updated_at": "2026-09-11T17:10:12.078364+00:00",
        "id_question": 120,
        "obligatoire": true,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 6,
        "libelle": "Téléphone",
        "options": [],
        "created_at": "2026-09-11T17:10:12.704182+00:00",
        "updated_at": "2026-09-11T17:10:12.704182+00:00",
        "id_question": 121,
        "obligatoire": true,
        "id_questionnaire": 21
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 7,
        "libelle": "Région",
        "options": [
          {
            "ordre": 1,
            "libelle": "Analamanga",
            "id_option": 55,
            "created_at": "2026-09-11T17:10:13.202298+00:00",
            "id_question": 122
          },
          {
            "ordre": 2,
            "libelle": "Atsimo-Andrefana",
            "id_option": 56,
            "created_at": "2026-09-11T17:10:13.202298+00:00",
            "id_question": 122
          },
          {
            "ordre": 3,
            "libelle": "Menabe",
            "id_option": 57,
            "created_at": "2026-09-11T17:10:13.202298+00:00",
            "id_question": 122
          },
          {
            "ordre": 4,
            "libelle": "Boeny",
            "id_option": 58,
            "created_at": "2026-09-11T17:10:13.202298+00:00",
            "id_question": 122
          },
          {
            "ordre": 5,
            "libelle": "Diana",
            "id_option": 59,
            "created_at": "2026-09-11T17:10:13.202298+00:00",
            "id_question": 122
          }
        ],
        "created_at": "2026-09-11T17:10:12.946654+00:00",
        "updated_at": "2026-09-11T17:10:12.946654+00:00",
        "id_question": 122,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 8,
        "libelle": "District",
        "options": [],
        "created_at": "2026-09-11T17:10:13.46707+00:00",
        "updated_at": "2026-09-11T17:10:13.46707+00:00",
        "id_question": 123,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 9,
        "libelle": "Commune",
        "options": [],
        "created_at": "2026-09-11T17:10:13.727518+00:00",
        "updated_at": "2026-09-11T17:10:13.727518+00:00",
        "id_question": 124,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 10,
        "libelle": "Village",
        "options": [],
        "created_at": "2026-09-11T17:10:13.985065+00:00",
        "updated_at": "2026-09-11T17:10:13.985065+00:00",
        "id_question": 125,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 11,
        "libelle": "Enregistrement vocal / Déclaration de l’enquêté [AUDIO]",
        "options": [],
        "created_at": "2026-09-16T08:17:05.096758+00:00",
        "updated_at": "2026-09-16T08:17:05.096758+00:00",
        "id_question": 151,
        "obligatoire": false,
        "id_questionnaire": 21
      },
      {
        "type": "TEXTE",
        "ordre": 13,
        "libelle": "Photo du ménage ou pièce d’identité [PHOTO]",
        "options": [],
        "created_at": "2026-09-16T08:17:13.949704+00:00",
        "updated_at": "2026-09-16T08:17:13.949704+00:00",
        "id_question": 153,
        "obligatoire": false,
        "id_questionnaire": 21
      }
    ],
    "id": "QST-21",
    "title": "Enquête Terrain",
    "questionsCount": 12
  },
  {
    "id_questionnaire": 27,
    "titre": "Enquête Terrain",
    "description": "Collecte des informations sur les personnes",
    "version": "v1.0",
    "statut": "BROUILLON",
    "created_by": 2,
    "created_at": "2026-09-15T06:43:56.235491+00:00",
    "updated_at": "2026-09-15T15:15:44.09+00:00",
    "questions": [],
    "id": "QST-27",
    "title": "Enquête Terrain",
    "questionsCount": 0
  }
];

export const FALLBACK_RAW_ENQUETES = [
  {
    "id_enquete": 601,
    "code_unique": "ENQ-2026-601",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-17T09:15:00.000000+00:00",
    "updated_at": "2026-09-17T09:30:00.000000+00:00",
    "questionnaires": {
      "titre": "Questionnaire 1 — Recensement & Démographie",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABEMANANJARA",
      "prenom": "Tahina",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "RAHARINIRINA",
        "questions": { "type": "TEXTE", "ordre": 1, "libelle": "Nom", "id_question": 116 }
      },
      {
        "valeur": "Juvance",
        "questions": { "type": "TEXTE", "ordre": 2, "libelle": "Prénom", "id_question": 117 }
      },
      {
        "valeur": "0345812888",
        "questions": { "type": "TEXTE", "ordre": 3, "libelle": "Téléphone", "id_question": 121 }
      },
      {
        "valeur": "MASCULIN",
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 4, "libelle": "Sexe", "id_question": 119 }
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": { "libelle": "Atsimo-Andrefana", "id_option": 58 },
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 5, "libelle": "Région", "id_question": 122 }
      },
      {
        "valeur": "Toliara I",
        "questions": { "type": "TEXTE", "ordre": 6, "libelle": "District", "id_question": 123 }
      },
      {
        "valeur": "Toliara",
        "questions": { "type": "TEXTE", "ordre": 7, "libelle": "Commune", "id_question": 124 }
      },
      {
        "valeur": "Besakoa",
        "questions": { "type": "TEXTE", "ordre": 8, "libelle": "Village", "id_question": 125 }
      }
    ]
  },
  {
    "id_enquete": 602,
    "code_unique": "ENQ-2026-602",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-17T10:00:00.000000+00:00",
    "updated_at": "2026-09-17T10:20:00.000000+00:00",
    "questionnaires": {
      "titre": "Questionnaire 1 — Recensement & Démographie",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABEMANANJARA",
      "prenom": "Tahina",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "RAZAFY",
        "questions": { "type": "TEXTE", "ordre": 1, "libelle": "Nom", "id_question": 116 }
      },
      {
        "valeur": "Haja",
        "questions": { "type": "TEXTE", "ordre": 2, "libelle": "Prénom", "id_question": 117 }
      },
      {
        "valeur": "0321122334",
        "questions": { "type": "TEXTE", "ordre": 3, "libelle": "Téléphone", "id_question": 121 }
      },
      {
        "valeur": "FEMININ",
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 4, "libelle": "Sexe", "id_question": 119 }
      },
      {
        "valeur": "Analamanga",
        "options": { "libelle": "Analamanga", "id_option": 50 },
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 5, "libelle": "Région", "id_question": 122 }
      },
      {
        "valeur": "Antananarivo-Renivohitra",
        "questions": { "type": "TEXTE", "ordre": 6, "libelle": "District", "id_question": 123 }
      },
      {
        "valeur": "Antananarivo",
        "questions": { "type": "TEXTE", "ordre": 7, "libelle": "Commune", "id_question": 124 }
      },
      {
        "valeur": "Analakely",
        "questions": { "type": "TEXTE", "ordre": 8, "libelle": "Village", "id_question": 125 }
      }
    ]
  },
  {
    "id_enquete": 603,
    "code_unique": "ENQ-2026-603",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 5,
    "created_at": "2026-09-17T11:00:00.000000+00:00",
    "updated_at": "2026-09-17T11:15:00.000000+00:00",
    "questionnaires": {
      "titre": "Questionnaire 1 — Recensement & Démographie",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "ANDRIANINA",
      "prenom": "Jean",
      "id_user": 5,
      "telephone": "0331111111"
    },
    "reponses": [
      {
        "valeur": "SOAVINA",
        "questions": { "type": "TEXTE", "ordre": 1, "libelle": "Nom", "id_question": 116 }
      },
      {
        "valeur": "Paul",
        "questions": { "type": "TEXTE", "ordre": 2, "libelle": "Prénom", "id_question": 117 }
      },
      {
        "valeur": "0334455667",
        "questions": { "type": "TEXTE", "ordre": 3, "libelle": "Téléphone", "id_question": 121 }
      },
      {
        "valeur": "MASCULIN",
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 4, "libelle": "Sexe", "id_question": 119 }
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": { "libelle": "Atsimo-Andrefana", "id_option": 58 },
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 5, "libelle": "Région", "id_question": 122 }
      },
      {
        "valeur": "Morombe",
        "questions": { "type": "TEXTE", "ordre": 6, "libelle": "District", "id_question": 123 }
      },
      {
        "valeur": "Morombe",
        "questions": { "type": "TEXTE", "ordre": 7, "libelle": "Commune", "id_question": 124 }
      },
      {
        "valeur": "Ankatsaka",
        "questions": { "type": "TEXTE", "ordre": 8, "libelle": "Village", "id_question": 125 }
      }
    ]
  },
  {
    "id_enquete": 604,
    "code_unique": "ENQ-2026-604",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 5,
    "created_at": "2026-09-17T11:45:00.000000+00:00",
    "updated_at": "2026-09-17T12:00:00.000000+00:00",
    "questionnaires": {
      "titre": "Questionnaire 1 — Recensement & Démographie",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "ANDRIANINA",
      "prenom": "Jean",
      "id_user": 5,
      "telephone": "0331111111"
    },
    "reponses": [
      {
        "valeur": "RASOAMANANA",
        "questions": { "type": "TEXTE", "ordre": 1, "libelle": "Nom", "id_question": 116 }
      },
      {
        "valeur": "Vero",
        "questions": { "type": "TEXTE", "ordre": 2, "libelle": "Prénom", "id_question": 117 }
      },
      {
        "valeur": "0347788990",
        "questions": { "type": "TEXTE", "ordre": 3, "libelle": "Téléphone", "id_question": 121 }
      },
      {
        "valeur": "FEMININ",
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 4, "libelle": "Sexe", "id_question": 119 }
      },
      {
        "valeur": "Menabe",
        "options": { "libelle": "Menabe", "id_option": 57 },
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 5, "libelle": "Région", "id_question": 122 }
      },
      {
        "valeur": "Morondava",
        "questions": { "type": "TEXTE", "ordre": 6, "libelle": "District", "id_question": 123 }
      },
      {
        "valeur": "Morondava",
        "questions": { "type": "TEXTE", "ordre": 7, "libelle": "Commune", "id_question": 124 }
      },
      {
        "valeur": "Bemanonga",
        "questions": { "type": "TEXTE", "ordre": 8, "libelle": "Village", "id_question": 125 }
      }
    ]
  },
  {
    "id_enquete": 735,
    "code_unique": "ENQ-2026-735",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-17T12:00:00.000000+00:00",
    "updated_at": "2026-09-17T12:15:00.000000+00:00",
    "questionnaires": {
      "titre": "Questionnaire 1 — Santé Publique",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABEMANANJARA",
      "prenom": "Tahina",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "ANDRIAMALAZATSOA",
        "questions": { "type": "TEXTE", "ordre": 1, "libelle": "Nom", "id_question": 116 }
      },
      {
        "valeur": "Amm-Don",
        "questions": { "type": "TEXTE", "ordre": 2, "libelle": "Prénom", "id_question": 117 }
      },
      {
        "valeur": "0381160739",
        "questions": { "type": "TEXTE", "ordre": 3, "libelle": "Téléphone", "id_question": 121 }
      },
      {
        "valeur": "MASCULIN",
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 4, "libelle": "Sexe", "id_question": 119 }
      },
      {
        "valeur": "21",
        "questions": { "type": "TEXTE", "ordre": 5, "libelle": "Âge", "id_question": 120 }
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": { "libelle": "Atsimo-Andrefana", "id_option": 58 },
        "questions": { "type": "CHOIX_UNIQUE", "ordre": 6, "libelle": "Région", "id_question": 122 }
      },
      {
        "valeur": "Toliara II",
        "questions": { "type": "TEXTE", "ordre": 7, "libelle": "District", "id_question": 123 }
      },
      {
        "valeur": "Saint-Augustin",
        "questions": { "type": "TEXTE", "ordre": 8, "libelle": "Commune", "id_question": 124 }
      },
      {
        "valeur": "Sarodrano",
        "questions": { "type": "TEXTE", "ordre": 9, "libelle": "Village", "id_question": 125 }
      }
    ]
  },
  {
    "id_enquete": 736,
    "code_unique": "ENQ-2026-735",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 27,
    "id_enqueteur": 4,
    "created_at": "2026-09-17T12:20:00.000000+00:00",
    "updated_at": "2026-09-17T12:35:00.000000+00:00",
    "questionnaires": {
      "titre": "Questionnaire 2 — Agriculture & Élevage",
      "version": "v1.0",
      "id_questionnaire": 27
    },
    "users": {
      "nom": "RABEMANANJARA",
      "prenom": "Tahina",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "Culture maraîchère et pêche côtière",
        "questions": { "type": "TEXTE", "ordre": 1, "libelle": "Activité principale agricole", "id_question": 190 }
      },
      {
        "valeur": "2 hectares irrigués",
        "questions": { "type": "TEXTE", "ordre": 2, "libelle": "Superficie exploitée", "id_question": 191 }
      }
    ]
  },
  {
    "id_enquete": 143,
    "code_unique": "ENQ-2026-278",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-17T12:21:33.926891+00:00",
    "updated_at": "2026-09-17T12:34:20.896+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABE",
      "prenom": "Marie",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "refgkfk",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-17T12:21:33.926891+00:00",
        "id_enquete": 143,
        "id_reponse": 388,
        "id_question": 116
      },
      {
        "valeur": "rjtkej",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-17T12:21:33.926891+00:00",
        "id_enquete": 143,
        "id_reponse": 389,
        "id_question": 117
      }
    ]
  },
  {
    "id_enquete": 142,
    "code_unique": "ENQ-2026-278",
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 27,
    "id_enqueteur": 4,
    "created_at": "2026-09-17T12:21:33.926891+00:00",
    "updated_at": "2026-09-17T12:34:20.896+00:00",
    "questionnaires": {
      "titre": "Complément Enquête Q2",
      "version": "v1.0",
      "id_questionnaire": 27
    },
    "users": {
      "nom": "Juvance",
      "prenom": "RH",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "Ménage résidant à Anosy",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Complément Enquête Q2",
          "id_question": 190
        },
        "created_at": "2026-09-17T12:21:33.926891+00:00",
        "id_enquete": 142,
        "id_reponse": 399,
        "id_question": 190
      }
    ]
  },
  {
    "id_enquete": 141,
    "code_unique": "ENQ-2026-473",
    "date_enquete": "2026-09-16",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-16T08:34:49.497999+00:00",
    "updated_at": "2026-09-16T08:34:49.497999+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABE",
      "prenom": "Marie",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "ezf",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-16T08:34:50.178535+00:00",
        "id_enquete": 141,
        "id_reponse": 380,
        "id_question": 116
      },
      {
        "valeur": "re",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-16T08:34:50.178535+00:00",
        "id_enquete": 141,
        "id_reponse": 381,
        "id_question": 117
      },
      {
        "valeur": "2026-09-16",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-16T08:34:50.178535+00:00",
        "id_enquete": 141,
        "id_reponse": 382,
        "id_question": 120
      },
      {
        "valeur": "2345",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-16T08:34:50.178535+00:00",
        "id_enquete": 141,
        "id_reponse": 383,
        "id_question": 121
      },
      {
        "valeur": "/data/user/0/com.aistudio.fieldsurvey.sync/files/survey_audio_151_1789547664877.m4a",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 11,
          "libelle": "Enregistrement vocal / Déclaration de l’enquêté [AUDIO]",
          "id_question": 151
        },
        "created_at": "2026-09-16T08:34:50.178535+00:00",
        "id_enquete": 141,
        "id_reponse": 384,
        "id_question": 151
      },
      {
        "valeur": "/data/user/0/com.aistudio.fieldsurvey.sync/files/survey_img_153_1789547681556.jpg",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 13,
          "libelle": "Photo du ménage ou pièce d’identité [PHOTO]",
          "id_question": 153
        },
        "created_at": "2026-09-16T08:34:50.178535+00:00",
        "id_enquete": 141,
        "id_reponse": 385,
        "id_question": 153
      }
    ]
  },
  {
    "id_enquete": 140,
    "code_unique": "ENQ-2026-348",
    "date_enquete": "2026-09-16",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-16T08:19:25.120666+00:00",
    "updated_at": "2026-09-16T08:19:25.120666+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABE",
      "prenom": "Marie",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "Juvance ",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-16T08:19:25.438113+00:00",
        "id_enquete": 140,
        "id_reponse": 374,
        "id_question": 116
      },
      {
        "valeur": "Rh",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-16T08:19:25.438113+00:00",
        "id_enquete": 140,
        "id_reponse": 375,
        "id_question": 117
      },
      {
        "valeur": "2026-09-16",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-16T08:19:25.438113+00:00",
        "id_enquete": 140,
        "id_reponse": 376,
        "id_question": 120
      },
      {
        "valeur": "32049584858",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-16T08:19:25.438113+00:00",
        "id_enquete": 140,
        "id_reponse": 377,
        "id_question": 121
      },
      {
        "valeur": "/data/user/0/com.aistudio.fieldsurvey.sync/files/survey_audio_151_1789546710492.m4a",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 11,
          "libelle": "Enregistrement vocal / Déclaration de l’enquêté [AUDIO]",
          "id_question": 151
        },
        "created_at": "2026-09-16T08:19:25.438113+00:00",
        "id_enquete": 140,
        "id_reponse": 378,
        "id_question": 151
      },
      {
        "valeur": "/data/user/0/com.aistudio.fieldsurvey.sync/files/survey_img_153_1789546736122.jpg",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 13,
          "libelle": "Photo du ménage ou pièce d’identité [PHOTO]",
          "id_question": 153
        },
        "created_at": "2026-09-16T08:19:25.438113+00:00",
        "id_enquete": 140,
        "id_reponse": 379,
        "id_question": 153
      }
    ]
  },
  {
    "id_enquete": 139,
    "code_unique": "ENQ-2026-386",
    "date_enquete": "2026-09-16",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 1,
    "created_at": "2026-09-16T08:04:05.383386+00:00",
    "updated_at": "2026-09-16T08:04:05.383386+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RAHARINIRINA",
      "prenom": "Juvance",
      "id_user": 1,
      "telephone": "+261340000000"
    },
    "reponses": [
      {
        "valeur": "erty",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-16T08:04:06.051994+00:00",
        "id_enquete": 139,
        "id_reponse": 369,
        "id_question": 116
      },
      {
        "valeur": "ret",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-16T08:04:06.051994+00:00",
        "id_enquete": 139,
        "id_reponse": 370,
        "id_question": 117
      },
      {
        "valeur": "Masculin",
        "options": {
          "libelle": "Masculin",
          "id_option": 53
        },
        "id_option": 53,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "id_question": 118
        },
        "created_at": "2026-09-16T08:04:06.051994+00:00",
        "id_enquete": 139,
        "id_reponse": 371,
        "id_question": 118
      },
      {
        "valeur": "2026-09-16",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-16T08:04:06.051994+00:00",
        "id_enquete": 139,
        "id_reponse": 372,
        "id_question": 120
      },
      {
        "valeur": "034581288888",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-16T08:04:06.051994+00:00",
        "id_enquete": 139,
        "id_reponse": 373,
        "id_question": 121
      }
    ]
  },
  {
    "id_enquete": 138,
    "code_unique": "ENQ-2026-201",
    "date_enquete": "2026-09-16",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-16T07:52:17.932745+00:00",
    "updated_at": "2026-09-16T07:52:17.932745+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABE",
      "prenom": "Marie",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "dert",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 362,
        "id_question": 116
      },
      {
        "valeur": "saer",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 363,
        "id_question": 117
      },
      {
        "valeur": "Féminin",
        "options": {
          "libelle": "Féminin",
          "id_option": 54
        },
        "id_option": 54,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "id_question": 118
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 364,
        "id_question": 118
      },
      {
        "valeur": "26",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "id_question": 119
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 365,
        "id_question": 119
      },
      {
        "valeur": "2026-09-08",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 366,
        "id_question": 120
      },
      {
        "valeur": "034577888",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 367,
        "id_question": 121
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": {
          "libelle": "Atsimo-Andrefana",
          "id_option": 56
        },
        "id_option": 56,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "id_question": 122
        },
        "created_at": "2026-09-16T07:52:18.251613+00:00",
        "id_enquete": 138,
        "id_reponse": 368,
        "id_question": 122
      }
    ]
  },
  {
    "id_enquete": 100,
    "code_unique": "ENQ-2026-735",
    "date_enquete": "2026-09-15",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-15T06:41:28.459907+00:00",
    "updated_at": "2026-09-15T06:41:28.459907+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABE",
      "prenom": "Marie",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "ANDRIAMALAZATSOA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 260,
        "id_question": 116
      },
      {
        "valeur": "Amm-Don",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 261,
        "id_question": 117
      },
      {
        "valeur": "Masculin",
        "options": {
          "libelle": "Masculin",
          "id_option": 53
        },
        "id_option": 53,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "id_question": 118
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 262,
        "id_question": 118
      },
      {
        "valeur": "21",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "id_question": 119
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 263,
        "id_question": 119
      },
      {
        "valeur": "2026-09-15",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 264,
        "id_question": 120
      },
      {
        "valeur": "0381160739",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 265,
        "id_question": 121
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": {
          "libelle": "Atsimo-Andrefana",
          "id_option": 56
        },
        "id_option": 56,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "id_question": 122
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 266,
        "id_question": 122
      },
      {
        "valeur": "Toliara",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "id_question": 123
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 267,
        "id_question": 123
      },
      {
        "valeur": "Toliara1",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "id_question": 124
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 268,
        "id_question": 124
      },
      {
        "valeur": "Tsianaloka",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "id_question": 125
        },
        "created_at": "2026-09-15T06:41:28.857762+00:00",
        "id_enquete": 100,
        "id_reponse": 269,
        "id_question": 125
      }
    ]
  },
  {
    "id_enquete": 99,
    "code_unique": "ENQ-2026-225",
    "date_enquete": "2026-09-14",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 2,
    "created_at": "2026-09-14T20:06:24.375239+00:00",
    "updated_at": "2026-09-14T20:06:24.375239+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RAHARINIRINA",
      "prenom": "Tahintsoa Juvance",
      "id_user": 2,
      "telephone": "0345812888"
    },
    "reponses": [
      {
        "valeur": "Ramambasoa",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 253,
        "id_question": 116
      },
      {
        "valeur": "Lalaina",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 254,
        "id_question": 117
      },
      {
        "valeur": "Féminin",
        "options": {
          "libelle": "Féminin",
          "id_option": 54
        },
        "id_option": 54,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "id_question": 118
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 255,
        "id_question": 118
      },
      {
        "valeur": "12",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "id_question": 119
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 256,
        "id_question": 119
      },
      {
        "valeur": "2001-10-12",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 257,
        "id_question": 120
      },
      {
        "valeur": "0347799797",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 258,
        "id_question": 121
      },
      {
        "valeur": "Boeny",
        "options": {
          "libelle": "Boeny",
          "id_option": 58
        },
        "id_option": 58,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "id_question": 122
        },
        "created_at": "2026-09-14T20:06:25.588278+00:00",
        "id_enquete": 99,
        "id_reponse": 259,
        "id_question": 122
      }
    ]
  },
  {
    "id_enquete": 98,
    "code_unique": "ENQ-2026-688",
    "date_enquete": "2026-09-14",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 4,
    "created_at": "2026-09-14T09:50:28.318635+00:00",
    "updated_at": "2026-09-14T09:50:28.318635+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RABE",
      "prenom": "Marie",
      "id_user": 4,
      "telephone": "0342222222"
    },
    "reponses": [
      {
        "valeur": "Bena",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 243,
        "id_question": 116
      },
      {
        "valeur": "Bena",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 244,
        "id_question": 117
      },
      {
        "valeur": "Masculin",
        "options": {
          "libelle": "Masculin",
          "id_option": 53
        },
        "id_option": 53,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "id_question": 118
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 245,
        "id_question": 118
      },
      {
        "valeur": "25",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "id_question": 119
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 246,
        "id_question": 119
      },
      {
        "valeur": "2026-09-15",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 247,
        "id_question": 120
      },
      {
        "valeur": "0334533367",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 248,
        "id_question": 121
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": {
          "libelle": "Atsimo-Andrefana",
          "id_option": 56
        },
        "id_option": 56,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "id_question": 122
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 249,
        "id_question": 122
      },
      {
        "valeur": "Betioky",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "id_question": 123
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 250,
        "id_question": 123
      },
      {
        "valeur": "Betioky",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "id_question": 124
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 251,
        "id_question": 124
      },
      {
        "valeur": "Test",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "id_question": 125
        },
        "created_at": "2026-09-14T09:50:29.389243+00:00",
        "id_enquete": 98,
        "id_reponse": 252,
        "id_question": 125
      }
    ]
  },
  {
    "id_enquete": 95,
    "code_unique": "ENQ-2026-751",
    "date_enquete": "2026-09-12",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "id_questionnaire": 21,
    "id_enqueteur": 5,
    "created_at": "2026-09-12T12:10:17.350016+00:00",
    "updated_at": "2026-09-12T12:10:17.350016+00:00",
    "questionnaires": {
      "titre": "Enquête Terrain",
      "version": "v1.0",
      "id_questionnaire": 21
    },
    "users": {
      "nom": "RASOANANDRASANA",
      "prenom": "Sandrah",
      "id_user": 5,
      "telephone": "0343333333"
    },
    "reponses": [
      {
        "valeur": "Ramaro",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "id_question": 116
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 231,
        "id_question": 116
      },
      {
        "valeur": "sonange",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "id_question": 117
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 232,
        "id_question": 117
      },
      {
        "valeur": "Masculin",
        "options": {
          "libelle": "Masculin",
          "id_option": 53
        },
        "id_option": 53,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "id_question": 118
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 233,
        "id_question": 118
      },
      {
        "valeur": "58",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "id_question": 119
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 234,
        "id_question": 119
      },
      {
        "valeur": "2000-09-12",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "id_question": 120
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 235,
        "id_question": 120
      },
      {
        "valeur": "0345812888",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "id_question": 121
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 236,
        "id_question": 121
      },
      {
        "valeur": "Menabe",
        "options": {
          "libelle": "Menabe",
          "id_option": 57
        },
        "id_option": 57,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "id_question": 122
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 237,
        "id_question": 122
      },
      {
        "valeur": "Beloha",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "id_question": 123
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 238,
        "id_question": 123
      },
      {
        "valeur": "manja",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "id_question": 124
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 239,
        "id_question": 124
      },
      {
        "valeur": "betafo",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "id_question": 125
        },
        "created_at": "2026-09-12T12:10:18.079267+00:00",
        "id_enquete": 95,
        "id_reponse": 240,
        "id_question": 125
      }
    ]
  }
];
