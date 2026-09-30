import { User, Questionnaire, Enquete } from "../types";

export const FALLBACK_USERS: User[] = [
  {
    "id_user": 1,
    "nom": "RAHARINIRINA",
    "prenom": "Juvance",
    "email": "raharinirinajuvance2611@gmail.com",
    "telephone": "0345812888",
    "mot_de_passe": "261103",
    "role": "ADMIN",
    "statut": "ACTIF",
    "created_at": "2026-09-17T14:39:01.10876+00:00",
    "updated_at": "2026-09-18T13:43:32.452516+00:00"
  },
  {
    "id_user": 99,
    "nom": "RAHARINIRINA",
    "prenom": "Juvance",
    "email": "juvanceraharinirina@gmail.com",
    "telephone": "0340000000",
    "mot_de_passe": "261103",
    "role": "ADMIN",
    "statut": "ACTIF",
    "created_at": "2026-09-17T14:39:01.10876+00:00",
    "updated_at": "2026-09-18T13:43:32.452516+00:00"
  },
  {
    "id_user": 2,
    "nom": "RAKOTO",
    "prenom": "Jean",
    "email": "jean.rakoto@orion-enquetes.mg",
    "telephone": "0341111111",
    "mot_de_passe": "Enqueteur@123",
    "role": "ENQUETEUR",
    "statut": "ACTIF",
    "created_at": "2026-09-17T14:54:13.559909+00:00",
    "updated_at": "2026-09-17T14:54:13.559909+00:00"
  },
  {
    "id_user": 3,
    "nom": "RABE",
    "prenom": "Paul",
    "email": "paul.rabe@.mg",
    "telephone": "0342222222",
    "mot_de_passe": "261103",
    "role": "ENQUETEUR",
    "statut": "ACTIF",
    "created_at": "2026-09-17T14:54:13.559909+00:00",
    "updated_at": "2026-09-17T19:50:03.490417+00:00"
  },
  {
    "id_user": 4,
    "nom": "RASOLO",
    "prenom": "Marie",
    "email": "marie.rasolo@orion-enquetes.mg",
    "telephone": "0343333333",
    "mot_de_passe": "Enqueteur",
    "role": "ENQUETEUR",
    "statut": "ACTIF",
    "created_at": "2026-09-17T14:54:13.559909+00:00",
    "updated_at": "2026-09-17T18:42:23.445048+00:00"
  }
];

export const FALLBACK_QUESTIONNAIRES: Questionnaire[] = [
  {
    "id_questionnaire": 5,
    "titre": "Enquête Terrain",
    "description": "Collecte des informations sur les personnes",
    "version": "v1.0",
    "statut": "PUBLIE",
    "created_by": 1,
    "created_at": "2026-09-17T14:43:08.697747+00:00",
    "updated_at": "2026-09-17T19:47:31.988964+00:00",
    "questions": [
      {
        "type": "TEXTE",
        "ordre": 1,
        "libelle": "Nom",
        "options": [],
        "created_at": "2026-09-17T14:43:09.043965+00:00",
        "updated_at": "2026-09-17T14:43:09.043965+00:00",
        "id_question": 1,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 2,
        "libelle": "Prénom(s)",
        "options": [],
        "created_at": "2026-09-17T14:43:09.304817+00:00",
        "updated_at": "2026-09-17T14:43:09.304817+00:00",
        "id_question": 2,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "PHOTO",
        "ordre": 3,
        "libelle": "Photo : capture/import depuis téléphone",
        "options": [],
        "created_at": "2026-09-17T19:47:26.440052+00:00",
        "updated_at": "2026-09-17T19:47:26.440052+00:00",
        "id_question": 3,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 4,
        "libelle": "CIN : Numéro de Carte d’Identité Nationale",
        "options": [],
        "created_at": "2026-09-17T14:43:09.400000+00:00",
        "updated_at": "2026-09-17T14:43:09.400000+00:00",
        "id_question": 4,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 5,
        "libelle": "Sexe : Homme / Femme",
        "options": [
          {
            "ordre": 1,
            "libelle": "Homme",
            "id_option": 1,
            "created_at": "2026-09-17T14:43:09.86298+00:00",
            "id_question": 5
          },
          {
            "ordre": 2,
            "libelle": "Femme",
            "id_option": 2,
            "created_at": "2026-09-17T14:43:09.86298+00:00",
            "id_question": 5
          }
        ],
        "created_at": "2026-09-17T14:43:09.552172+00:00",
        "updated_at": "2026-09-17T14:43:09.552172+00:00",
        "id_question": 5,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "NOMBRE",
        "ordre": 6,
        "libelle": "Âge",
        "options": [],
        "created_at": "2026-09-17T14:43:10.113948+00:00",
        "updated_at": "2026-09-17T14:43:10.113948+00:00",
        "id_question": 6,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "DATE",
        "ordre": 7,
        "libelle": "Date de naissance",
        "options": [],
        "created_at": "2026-09-17T14:43:10.364972+00:00",
        "updated_at": "2026-09-17T14:43:10.364972+00:00",
        "id_question": 7,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 8,
        "libelle": "Téléphone",
        "options": [],
        "created_at": "2026-09-17T14:43:10.608333+00:00",
        "updated_at": "2026-09-17T14:43:10.608333+00:00",
        "id_question": 8,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 9,
        "libelle": "Situation matrimoniale : Célibataire / Marié(e) / Divorcé(e) / Veuf(ve)",
        "options": [
          { "ordre": 1, "libelle": "Célibataire", "id_option": 3, "id_question": 9 },
          { "ordre": 2, "libelle": "Marié(e)", "id_option": 4, "id_question": 9 },
          { "ordre": 3, "libelle": "Divorcé(e)", "id_option": 5, "id_question": 9 },
          { "ordre": 4, "libelle": "Veuf(ve)", "id_option": 6, "id_question": 9 }
        ],
        "created_at": "2026-09-17T14:43:10.700000+00:00",
        "updated_at": "2026-09-17T14:43:10.700000+00:00",
        "id_question": 9,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "NOMBRE",
        "ordre": 10,
        "libelle": "Nombre d’enfants",
        "options": [],
        "created_at": "2026-09-17T14:43:10.800000+00:00",
        "updated_at": "2026-09-17T14:43:10.800000+00:00",
        "id_question": 10,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 11,
        "libelle": "Niveau d’instruction : Aucun / Primaire / Collège / Lycée / Universitaire",
        "options": [
          { "ordre": 1, "libelle": "Aucun", "id_option": 7, "id_question": 11 },
          { "ordre": 2, "libelle": "Primaire", "id_option": 8, "id_question": 11 },
          { "ordre": 3, "libelle": "Collège", "id_option": 9, "id_question": 11 },
          { "ordre": 4, "libelle": "Lycée", "id_option": 10, "id_question": 11 },
          { "ordre": 5, "libelle": "Universitaire", "id_option": 11, "id_question": 11 }
        ],
        "created_at": "2026-09-17T14:43:10.850000+00:00",
        "updated_at": "2026-09-17T14:43:10.850000+00:00",
        "id_question": 11,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 12,
        "libelle": "Profession / Activité principale",
        "options": [],
        "created_at": "2026-09-17T14:43:10.900000+00:00",
        "updated_at": "2026-09-17T14:43:10.900000+00:00",
        "id_question": 12,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 13,
        "libelle": "Statut professionnel : Salarié / Indépendant / Agriculteur / Commerçant / Sans emploi / Autre",
        "options": [
          { "ordre": 1, "libelle": "Salarié", "id_option": 12, "id_question": 13 },
          { "ordre": 2, "libelle": "Indépendant", "id_option": 13, "id_question": 13 },
          { "ordre": 3, "libelle": "Agriculteur", "id_option": 14, "id_question": 13 },
          { "ordre": 4, "libelle": "Commerçant", "id_option": 15, "id_question": 13 },
          { "ordre": 5, "libelle": "Sans emploi", "id_option": 16, "id_question": 13 },
          { "ordre": 6, "libelle": "Autre", "id_option": 17, "id_question": 13 }
        ],
        "created_at": "2026-09-17T14:43:10.950000+00:00",
        "updated_at": "2026-09-17T14:43:10.950000+00:00",
        "id_question": 13,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 14,
        "libelle": "Région",
        "options": [
          { "ordre": 1, "libelle": "Analamanga", "id_option": 18, "id_question": 14 },
          { "ordre": 2, "libelle": "Atsimo-Andrefana", "id_option": 19, "id_question": 14 },
          { "ordre": 3, "libelle": "Atsinanana", "id_option": 20, "id_question": 14 },
          { "ordre": 4, "libelle": "Vakinankaratra", "id_option": 21, "id_question": 14 },
          { "ordre": 5, "libelle": "Boeny", "id_option": 22, "id_question": 14 },
          { "ordre": 6, "libelle": "Menabe", "id_option": 23, "id_question": 14 },
          { "ordre": 7, "libelle": "Diana", "id_option": 24, "id_question": 14 },
          { "ordre": 8, "libelle": "Autre", "id_option": 25, "id_question": 14 }
        ],
        "created_at": "2026-09-17T14:43:10.856918+00:00",
        "updated_at": "2026-09-17T14:43:10.856918+00:00",
        "id_question": 14,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 15,
        "libelle": "District",
        "options": [],
        "created_at": "2026-09-17T14:43:11.348337+00:00",
        "updated_at": "2026-09-17T14:43:11.348337+00:00",
        "id_question": 15,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 16,
        "libelle": "Commune",
        "options": [],
        "created_at": "2026-09-17T14:43:11.601931+00:00",
        "updated_at": "2026-09-17T14:43:11.601931+00:00",
        "id_question": 16,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 17,
        "libelle": "Fokontany",
        "options": [],
        "created_at": "2026-09-17T14:43:11.700000+00:00",
        "updated_at": "2026-09-17T14:43:11.700000+00:00",
        "id_question": 17,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "TEXTE",
        "ordre": 18,
        "libelle": "Village / Quartier",
        "options": [],
        "created_at": "2026-09-17T14:43:11.864193+00:00",
        "updated_at": "2026-09-17T14:43:11.864193+00:00",
        "id_question": 18,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "NOMBRE",
        "ordre": 19,
        "libelle": "Nombre de personnes dans le ménage",
        "options": [],
        "created_at": "2026-09-17T14:43:11.900000+00:00",
        "updated_at": "2026-09-17T14:43:11.900000+00:00",
        "id_question": 19,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 20,
        "libelle": "Chef de ménage : Oui / Non",
        "options": [
          { "ordre": 1, "libelle": "Oui", "id_option": 26, "id_question": 20 },
          { "ordre": 2, "libelle": "Non", "id_option": 27, "id_question": 20 }
        ],
        "created_at": "2026-09-17T14:43:11.950000+00:00",
        "updated_at": "2026-09-17T14:43:11.950000+00:00",
        "id_question": 20,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      },
      {
        "type": "CHOIX_UNIQUE",
        "ordre": 21,
        "libelle": "Lien avec le chef de ménage : Lui-même / Époux(se) / Enfant / Parent / Autre",
        "options": [
          { "ordre": 1, "libelle": "Lui-même", "id_option": 28, "id_question": 21 },
          { "ordre": 2, "libelle": "Époux(se)", "id_option": 29, "id_question": 21 },
          { "ordre": 3, "libelle": "Enfant", "id_option": 30, "id_question": 21 },
          { "ordre": 4, "libelle": "Parent", "id_option": 31, "id_question": 21 },
          { "ordre": 5, "libelle": "Autre", "id_option": 32, "id_question": 21 }
        ],
        "created_at": "2026-09-17T14:43:12.000000+00:00",
        "updated_at": "2026-09-17T14:43:12.000000+00:00",
        "id_question": 21,
        "obligatoire": false,
        "est_code_unique": false,
        "id_questionnaire": 5
      }
    ]
  },
  {
    "id_questionnaire": 8,
    "titre": "Enquête Terrain gt",
    "description": "Collecte des informations sur les personnes",
    "version": "v1.0",
    "statut": "BROUILLON",
    "created_by": 1,
    "created_at": "2026-09-17T16:16:48.802159+00:00",
    "updated_at": "2026-09-19T12:10:03.819563+00:00",
    "questions": [
      {
        "type": "TEXTE",
        "ordre": 1,
        "libelle": "dr",
        "options": [],
        "created_at": "2026-09-17T16:16:59.960032+00:00",
        "updated_at": "2026-09-17T16:16:59.960032+00:00",
        "id_question": 22,
        "obligatoire": true,
        "est_code_unique": false,
        "id_questionnaire": 8
      }
    ]
  }
];

export const FALLBACK_RAW_ENQUETES = [
  {
    "id_enquete": 28,
    "id_personne": 22,
    "id_questionnaire": 8,
    "id_enqueteur": 4,
    "date_enquete": "2026-09-19",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-19T07:47:06.484809+00:00",
    "updated_at": "2026-09-19T07:47:06.484809+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:47.722663+00:00",
      "updated_at": "2026-09-18T11:50:47.722663+00:00",
      "code_unique": "ENQ-2026-603",
      "id_personne": 22
    },
    "questionnaires": {
      "titre": "Enquête Terrain gt",
      "statut": "BROUILLON",
      "version": "v1.0",
      "created_at": "2026-09-17T16:16:48.802159+00:00",
      "created_by": 1,
      "updated_at": "2026-09-19T12:10:03.819563+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 8
    },
    "reponses": [
      {
        "valeur": "dre",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "dr",
          "created_at": "2026-09-17T16:16:59.960032+00:00",
          "updated_at": "2026-09-17T16:16:59.960032+00:00",
          "id_question": 22,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 8
        },
        "created_at": "2026-09-19T07:47:08.372117+00:00",
        "id_enquete": 28,
        "id_reponse": 125,
        "id_question": 22
      }
    ],
    "users": {
      "nom": "RASOLO",
      "role": "ENQUETEUR",
      "email": "marie.rasolo@orion-enquetes.mg",
      "prenom": "Marie",
      "statut": "ACTIF",
      "id_user": 4,
      "telephone": "0343333333",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T18:42:23.445048+00:00",
      "mot_de_passe": "261104"
    }
  },
  {
    "id_enquete": 27,
    "id_personne": 27,
    "id_questionnaire": 5,
    "id_enqueteur": 4,
    "date_enquete": "2026-09-18",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-18T11:50:49.265653+00:00",
    "updated_at": "2026-09-18T11:50:49.265653+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:49.222842+00:00",
      "updated_at": "2026-09-18T11:50:49.222842+00:00",
      "code_unique": "ENQ-2026-751",
      "id_personne": 27
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Fara",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 115,
        "id_question": 1
      },
      {
        "valeur": "RAMARO",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 116,
        "id_question": 2
      },
      {
        "valeur": "Feminin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 117,
        "id_question": 3
      },
      {
        "valeur": "29",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 118,
        "id_question": 4
      },
      {
        "valeur": "1997-08-30",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 119,
        "id_question": 5
      },
      {
        "valeur": "0346543210",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 120,
        "id_question": 6
      },
      {
        "valeur": "Menabe",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 121,
        "id_question": 7
      },
      {
        "valeur": "Mahabo",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 122,
        "id_question": 8
      },
      {
        "valeur": "Mahabo",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 123,
        "id_question": 9
      },
      {
        "valeur": "Ankilizato",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.362657+00:00",
        "id_enquete": 27,
        "id_reponse": 124,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RASOLO",
      "role": "ENQUETEUR",
      "email": "marie.rasolo@orion-enquetes.mg",
      "prenom": "Marie",
      "statut": "ACTIF",
      "id_user": 4,
      "telephone": "0343333333",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T18:42:23.445048+00:00",
      "mot_de_passe": "Enqueteur"
    }
  },
  {
    "id_enquete": 26,
    "id_personne": 26,
    "id_questionnaire": 5,
    "id_enqueteur": 3,
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-18T11:50:49.07425+00:00",
    "updated_at": "2026-09-18T11:50:49.07425+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:49.022676+00:00",
      "updated_at": "2026-09-18T11:50:49.022676+00:00",
      "code_unique": "ENQ-2026-688",
      "id_personne": 26
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Justin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 105,
        "id_question": 1
      },
      {
        "valeur": "BENA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 106,
        "id_question": 2
      },
      {
        "valeur": "Masculin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 107,
        "id_question": 3
      },
      {
        "valeur": "46",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 108,
        "id_question": 4
      },
      {
        "valeur": "1980-11-04",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 109,
        "id_question": 5
      },
      {
        "valeur": "0347890123",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 110,
        "id_question": 6
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 111,
        "id_question": 7
      },
      {
        "valeur": "Sakaraha",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 112,
        "id_question": 8
      },
      {
        "valeur": "Sakaraha",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 113,
        "id_question": 9
      },
      {
        "valeur": "Mahaboboka",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:49.130547+00:00",
        "id_enquete": 26,
        "id_reponse": 114,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RABE",
      "role": "ENQUETEUR",
      "email": "paul.rabe@.mg",
      "prenom": "Paul",
      "statut": "ACTIF",
      "id_user": 3,
      "telephone": "0342222222",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T19:50:03.490417+00:00",
      "mot_de_passe": "261103"
    }
  },
  {
    "id_enquete": 25,
    "id_personne": 25,
    "id_questionnaire": 5,
    "id_enqueteur": 2,
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-18T11:50:48.778534+00:00",
    "updated_at": "2026-09-18T11:50:48.778534+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:48.736826+00:00",
      "updated_at": "2026-09-18T11:50:48.736826+00:00",
      "code_unique": "ENQ-2026-225",
      "id_personne": 25
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Hery",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 95,
        "id_question": 1
      },
      {
        "valeur": "RAMAMBASOA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 96,
        "id_question": 2
      },
      {
        "valeur": "Masculin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 97,
        "id_question": 3
      },
      {
        "valeur": "39",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 98,
        "id_question": 4
      },
      {
        "valeur": "1987-02-18",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 99,
        "id_question": 5
      },
      {
        "valeur": "0348765432",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 100,
        "id_question": 6
      },
      {
        "valeur": "Boeny",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 101,
        "id_question": 7
      },
      {
        "valeur": "Mahajanga I",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 102,
        "id_question": 8
      },
      {
        "valeur": "Mahajanga",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 103,
        "id_question": 9
      },
      {
        "valeur": "Mangarivotra",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.877034+00:00",
        "id_enquete": 25,
        "id_reponse": 104,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RAKOTO",
      "role": "ENQUETEUR",
      "email": "jean.rakoto@orion-enquetes.mg",
      "prenom": "Jean",
      "statut": "ACTIF",
      "id_user": 2,
      "telephone": "0341111111",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T14:54:13.559909+00:00",
      "mot_de_passe": "Enqueteur@123"
    }
  },
  {
    "id_enquete": 24,
    "id_personne": 24,
    "id_questionnaire": 5,
    "id_enqueteur": 3,
    "date_enquete": "2026-09-18",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-18T11:50:48.559113+00:00",
    "updated_at": "2026-09-18T11:50:48.559113+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:48.502497+00:00",
      "updated_at": "2026-09-18T11:50:48.502497+00:00",
      "code_unique": "ENQ-2026-735",
      "id_personne": 24
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Mamy",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 85,
        "id_question": 1
      },
      {
        "valeur": "ANDRIAMALAZATSOA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 86,
        "id_question": 2
      },
      {
        "valeur": "Masculin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 87,
        "id_question": 3
      },
      {
        "valeur": "35",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 88,
        "id_question": 4
      },
      {
        "valeur": "1991-09-12",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 89,
        "id_question": 5
      },
      {
        "valeur": "0342345678",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 90,
        "id_question": 6
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 91,
        "id_question": 7
      },
      {
        "valeur": "Toliara",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 92,
        "id_question": 8
      },
      {
        "valeur": "Toliara I",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 93,
        "id_question": 9
      },
      {
        "valeur": "Betania",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.601865+00:00",
        "id_enquete": 24,
        "id_reponse": 94,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RABE",
      "role": "ENQUETEUR",
      "email": "paul.rabe@.mg",
      "prenom": "Paul",
      "statut": "ACTIF",
      "id_user": 3,
      "telephone": "0342222222",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T19:50:03.490417+00:00",
      "mot_de_passe": "261103"
    }
  },
  {
    "id_enquete": 23,
    "id_personne": 23,
    "id_questionnaire": 5,
    "id_enqueteur": 4,
    "date_enquete": "2026-09-18",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-18T11:50:48.21033+00:00",
    "updated_at": "2026-09-18T11:50:48.21033+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:48.099603+00:00",
      "updated_at": "2026-09-18T11:50:48.099603+00:00",
      "code_unique": "ENQ-2026-604",
      "id_personne": 23
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Jeanne",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 75,
        "id_question": 1
      },
      {
        "valeur": "RASOAMANANA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 76,
        "id_question": 2
      },
      {
        "valeur": "Feminin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 77,
        "id_question": 3
      },
      {
        "valeur": "42",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 78,
        "id_question": 4
      },
      {
        "valeur": "1984-07-11",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 79,
        "id_question": 5
      },
      {
        "valeur": "0345678901",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 80,
        "id_question": 6
      },
      {
        "valeur": "Menabe",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 81,
        "id_question": 7
      },
      {
        "valeur": "Morondava",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 82,
        "id_question": 8
      },
      {
        "valeur": "Befasy",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 83,
        "id_question": 9
      },
      {
        "valeur": "Ambalavato",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:48.305926+00:00",
        "id_enquete": 23,
        "id_reponse": 84,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RASOLO",
      "role": "ENQUETEUR",
      "email": "marie.rasolo@orion-enquetes.mg",
      "prenom": "Marie",
      "statut": "ACTIF",
      "id_user": 4,
      "telephone": "0343333333",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T18:42:23.445048+00:00",
      "mot_de_passe": "Enqueteur"
    }
  },
  {
    "id_enquete": 22,
    "id_personne": 22,
    "id_questionnaire": 5,
    "id_enqueteur": 3,
    "date_enquete": "2026-09-20",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-20T08:49:53.665612+00:00",
    "updated_at": "2026-09-20T08:49:53.665612+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:47.722663+00:00",
      "updated_at": "2026-09-18T11:50:47.722663+00:00",
      "code_unique": "ENQ-2026-603",
      "id_personne": 22
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Marie",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 65,
        "id_question": 1
      },
      {
        "valeur": "SOAVINA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 66,
        "id_question": 2
      },
      {
        "valeur": "Feminin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 67,
        "id_question": 3
      },
      {
        "valeur": "31",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 68,
        "id_question": 4
      },
      {
        "valeur": "1995-03-21",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 69,
        "id_question": 5
      },
      {
        "valeur": "0349876543",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 70,
        "id_question": 6
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 71,
        "id_question": 7
      },
      {
        "valeur": "Toliara II",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 72,
        "id_question": 8
      },
      {
        "valeur": "Miary",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 73,
        "id_question": 9
      },
      {
        "valeur": "Tanambao",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:47.929065+00:00",
        "id_enquete": 22,
        "id_reponse": 74,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RABE",
      "role": "ENQUETEUR",
      "email": "paul.rabe@.mg",
      "prenom": "Paul",
      "statut": "ACTIF",
      "id_user": 3,
      "telephone": "0342222222",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T19:50:03.490417+00:00",
      "mot_de_passe": "261103"
    }
  },
  {
    "id_enquete": 21,
    "id_personne": 21,
    "id_questionnaire": 5,
    "id_enqueteur": 2,
    "date_enquete": "2026-09-18",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-18T11:50:41.954399+00:00",
    "updated_at": "2026-09-18T11:50:41.954399+00:00",
    "personnes": {
      "created_at": "2026-09-18T11:50:36.409818+00:00",
      "updated_at": "2026-09-18T11:50:36.409818+00:00",
      "code_unique": "ENQ-2026-602",
      "id_personne": 21
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Toky",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 55,
        "id_question": 1
      },
      {
        "valeur": "RAZAFY",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 56,
        "id_question": 2
      },
      {
        "valeur": "Masculin",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 57,
        "id_question": 3
      },
      {
        "valeur": "28",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 58,
        "id_question": 4
      },
      {
        "valeur": "1998-05-14",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 59,
        "id_question": 5
      },
      {
        "valeur": "0341234567",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 60,
        "id_question": 6
      },
      {
        "valeur": "Analamanga",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 61,
        "id_question": 7
      },
      {
        "valeur": "Antananarivo Renivohitra",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 62,
        "id_question": 8
      },
      {
        "valeur": "Antananarivo I",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 63,
        "id_question": 9
      },
      {
        "valeur": "Analakely",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-18T11:50:42.104048+00:00",
        "id_enquete": 21,
        "id_reponse": 64,
        "id_question": 10
      }
    ],
    "users": {
      "nom": "RAKOTO",
      "role": "ENQUETEUR",
      "email": "jean.rakoto@orion-enquetes.mg",
      "prenom": "Jean",
      "statut": "ACTIF",
      "id_user": 2,
      "telephone": "0341111111",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T14:54:13.559909+00:00",
      "mot_de_passe": "Enqueteur@123"
    }
  },
  {
    "id_enquete": 19,
    "id_personne": 19,
    "id_questionnaire": 5,
    "id_enqueteur": 3,
    "date_enquete": "2026-09-17",
    "statut": "TERMINEE",
    "sync_status": "SYNCHRONISEE",
    "created_at": "2026-09-17T20:32:00.555516+00:00",
    "updated_at": "2026-09-17T20:32:00.555516+00:00",
    "personnes": {
      "created_at": "2026-09-17T20:31:59.926413+00:00",
      "updated_at": "2026-09-17T20:31:59.926413+00:00",
      "code_unique": "ENQ-2026-601",
      "id_personne": 19
    },
    "questionnaires": {
      "titre": "Enquête Terrain",
      "statut": "PUBLIE",
      "version": "v1.0",
      "created_at": "2026-09-17T14:43:08.697747+00:00",
      "created_by": 1,
      "updated_at": "2026-09-17T19:47:31.988964+00:00",
      "description": "Collecte des informations sur les personnes",
      "id_questionnaire": 5
    },
    "reponses": [
      {
        "valeur": "Juvance",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 1,
          "libelle": "Nom",
          "created_at": "2026-09-17T14:43:09.043965+00:00",
          "updated_at": "2026-09-17T14:43:09.043965+00:00",
          "id_question": 1,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 43,
        "id_question": 1
      },
      {
        "valeur": "RAHARINIRINA",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 2,
          "libelle": "Prénom",
          "created_at": "2026-09-17T14:43:09.304817+00:00",
          "updated_at": "2026-09-17T14:43:09.304817+00:00",
          "id_question": 2,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 44,
        "id_question": 2
      },
      {
        "valeur": "Masculin",
        "options": {
          "ordre": 1,
          "libelle": "Masculin",
          "id_option": 1,
          "created_at": "2026-09-17T14:43:09.86298+00:00",
          "id_question": 3
        },
        "id_option": 1,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 3,
          "libelle": "Sexe",
          "created_at": "2026-09-17T14:43:09.552172+00:00",
          "updated_at": "2026-09-17T14:43:09.552172+00:00",
          "id_question": 3,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 45,
        "id_question": 3
      },
      {
        "valeur": "22",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "NOMBRE",
          "ordre": 4,
          "libelle": "Âge",
          "created_at": "2026-09-17T14:43:10.113948+00:00",
          "updated_at": "2026-09-17T14:43:10.113948+00:00",
          "id_question": 4,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 46,
        "id_question": 4
      },
      {
        "valeur": "2003-11-26",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "DATE",
          "ordre": 5,
          "libelle": "Date de naissance",
          "created_at": "2026-09-17T14:43:10.364972+00:00",
          "updated_at": "2026-09-17T14:43:10.364972+00:00",
          "id_question": 5,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 47,
        "id_question": 5
      },
      {
        "valeur": "0345812888",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 6,
          "libelle": "Téléphone",
          "created_at": "2026-09-17T14:43:10.608333+00:00",
          "updated_at": "2026-09-17T14:43:10.608333+00:00",
          "id_question": 6,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 48,
        "id_question": 6
      },
      {
        "valeur": "Atsimo-Andrefana",
        "options": {
          "ordre": 2,
          "libelle": "Atsimo-Andrefana",
          "id_option": 4,
          "created_at": "2026-09-17T14:43:11.098008+00:00",
          "id_question": 7
        },
        "id_option": 4,
        "questions": {
          "type": "CHOIX_UNIQUE",
          "ordre": 7,
          "libelle": "Région",
          "created_at": "2026-09-17T14:43:10.856918+00:00",
          "updated_at": "2026-09-17T14:43:10.856918+00:00",
          "id_question": 7,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 49,
        "id_question": 7
      },
      {
        "valeur": "Toliara",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 8,
          "libelle": "District",
          "created_at": "2026-09-17T14:43:11.348337+00:00",
          "updated_at": "2026-09-17T14:43:11.348337+00:00",
          "id_question": 8,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 50,
        "id_question": 8
      },
      {
        "valeur": "Toliara I",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 9,
          "libelle": "Commune",
          "created_at": "2026-09-17T14:43:11.601931+00:00",
          "updated_at": "2026-09-17T14:43:11.601931+00:00",
          "id_question": 9,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 51,
        "id_question": 9
      },
      {
        "valeur": "Sans-fil",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 10,
          "libelle": "Village",
          "created_at": "2026-09-17T14:43:11.864193+00:00",
          "updated_at": "2026-09-17T14:43:11.864193+00:00",
          "id_question": 10,
          "obligatoire": false,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 52,
        "id_question": 10
      },
      {
        "valeur": "data:image/jpeg;base64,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",
        "options": null,
        "id_option": null,
        "questions": {
          "type": "TEXTE",
          "ordre": 11,
          "libelle": "photo [PHOTO]",
          "created_at": "2026-09-17T19:47:26.440052+00:00",
          "updated_at": "2026-09-17T19:47:26.440052+00:00",
          "id_question": 24,
          "obligatoire": true,
          "est_code_unique": false,
          "id_questionnaire": 5
        },
        "created_at": "2026-09-17T20:32:03.415942+00:00",
        "id_enquete": 19,
        "id_reponse": 53,
        "id_question": 24
      }
    ],
    "users": {
      "nom": "RABE",
      "role": "ENQUETEUR",
      "email": "paul.rabe@.mg",
      "prenom": "Paul",
      "statut": "ACTIF",
      "id_user": 3,
      "telephone": "0342222222",
      "created_at": "2026-09-17T14:54:13.559909+00:00",
      "updated_at": "2026-09-17T19:50:03.490417+00:00",
      "mot_de_passe": "261103"
    }
  }
];

export const FALLBACK_ENQUETES: Enquete[] = [];
