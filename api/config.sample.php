<?php
// Copiá este archivo como api/config.php EN EL SERVIDOR (Administrador de archivos de Hostinger)
// y poné tu token de Notion. config.php no se sube a GitHub ni se pisa en los deploys.
return [
    'notion_token' => 'PEGÁ_ACÁ_EL_TOKEN_DE_NOTION',
    // Opcionales (por defecto usa las bases actuales):
    // 'contactos_db' => '5047ac4e9e0840188c3e42ace5026d74',
    // 'leads_db'     => '9b181d3231d74518b6aa3240ae8e2d95',
    // Aviso por mail de las consultas de /contacto/ (para que no caiga en spam, se manda por SMTP desde la casilla):
    // 'smtp_user' => 'info@marzesemedia.com',
    // 'smtp_pass' => 'CONTRASEÑA_DE_LA_CASILLA',
    // Cloudflare Turnstile (anti robots). Clave SECRETA del widget; la pública va en script.js:
    // 'turnstile_secret' => 'PEGÁ_ACÁ_LA_CLAVE_SECRETA',
];
