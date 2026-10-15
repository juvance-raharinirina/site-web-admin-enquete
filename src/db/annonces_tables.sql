-- ==============================================================================
-- Schema SQL : Tables pour les Annonces, Fichiers Joints et Destinataires dans Supabase
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.annonces (
  id_annonce UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titre VARCHAR(255) NOT NULL,
  contenu TEXT,
  type_annonce VARCHAR(50) DEFAULT 'TEXTE', -- 'TEXTE', 'FICHIER', 'MIXTE'
  priorite VARCHAR(50) DEFAULT 'NORMALE', -- 'NORMALE', 'IMPORTANTE', 'URGENTE'
  statut VARCHAR(50) DEFAULT 'PUBLIEE', -- 'PUBLIEE', 'BROUILLON', 'ARCHIVEE'
  cible_type VARCHAR(50) DEFAULT 'TOUS', -- 'TOUS', 'REGION', 'INDIVIDUELS'
  cible_valeur VARCHAR(255),
  date_publication TIMESTAMP WITH TIME ZONE,
  date_expiration TIMESTAMP WITH TIME ZONE,
  created_by BIGINT,
  author_name VARCHAR(255),
  author_role VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.annonce_fichiers (
  id_fichier UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_annonce UUID REFERENCES public.annonces(id_annonce) ON DELETE CASCADE,
  nom_fichier VARCHAR(255) NOT NULL,
  chemin_storage TEXT,
  type_mime VARCHAR(100),
  taille_octets BIGINT DEFAULT 0,
  data_url TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.annonce_destinataires (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_annonce UUID REFERENCES public.annonces(id_annonce) ON DELETE CASCADE,
  id_user BIGINT,
  date_envoi TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  date_lecture TIMESTAMP WITH TIME ZONE,
  statut_lecture VARCHAR(50) DEFAULT 'NON_LU', -- 'LU', 'NON_LU'
  UNIQUE(id_annonce, id_user)
);
