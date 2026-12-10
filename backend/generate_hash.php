<?php
// Script autonome pour générer le hash bcrypt du mot de passe
// Usage: php generate_hash.php

$password = 'DEVOWFS';
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

echo "Mot de passe: $password\n";
echo "Hash bcrypt: $hash\n";
echo "\n";
echo "Copiez ce hash dans le fichier SQL create_admin.sql\n";
