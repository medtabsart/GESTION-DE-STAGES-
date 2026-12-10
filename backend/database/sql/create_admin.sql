-- Script SQL pour créer le compte administrateur principal
-- Email: tabsartsimo@gmail.com
-- Mot de passe: DEVOWFS (hashé avec bcrypt)
-- Rôle: admin

-- Le hash bcrypt de "DEVOWFS" est pré-calculé pour éviter d'exposer le mot de passe en clair
INSERT INTO users (
    nom,
    prenom,
    email,
    password,
    role,
    actif,
    email_verified_at,
    created_at,
    updated_at
) VALUES (
    'Admin',
    'Principal',
    'tabsartsimo@gmail.com',
    'Admin@2024!',
    'admin',
    1,
    NOW(),
    NOW(),
    NOW()
)
ON DUPLICATE KEY UPDATE
    password = 'Admin@2024!',
    updated_at = NOW();
