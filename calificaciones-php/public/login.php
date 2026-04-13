<?php

declare(strict_types=1);

$config = require dirname(__DIR__) . '/config.php';
$apiBase = $config['api_base_url'];

?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Iniciar sesión — Calificaciones</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="js/session.js"></script>
    <script>
        CalificacionesSession.redirectIfAuthenticated('index.php');
    </script>
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased">
    <div class="flex min-h-screen flex-col items-center justify-center px-4">
        <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
            <h1 class="text-xl font-bold text-slate-800">Acceso a la aplicación</h1>
            <p class="mt-2 text-sm text-slate-600">Inicia sesión para obtener el JWT que usa la API de calificaciones.</p>

            <form id="form-login" class="mt-8 space-y-4" method="post" action="#">
                <div>
                    <label for="login-usuario" class="mb-1 block text-sm font-medium text-slate-700">Usuario</label>
                    <input type="text" id="login-usuario" name="usuario" value="demo" required autocomplete="username"
                        class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                </div>
                <div>
                    <label for="login-password" class="mb-1 block text-sm font-medium text-slate-700">Contraseña</label>
                    <input type="password" id="login-password" name="password" value="demo" required autocomplete="current-password"
                        class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                </div>
                <button type="submit" class="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    Entrar
                </button>
            </form>
            <p id="login-status" class="mt-4 text-sm text-slate-600" role="status" aria-live="polite"></p>
        </div>
        <p class="mt-6 text-center text-xs text-slate-500">
            <a href="index.php" class="text-indigo-600 underline hover:text-indigo-800">Ir al panel</a>
            (solo si ya tienes sesión en esta pestaña)
        </p>
    </div>

    <script>
        window.__CALIFICACIONES_API_BASE__ = <?= json_encode($apiBase, JSON_THROW_ON_ERROR | JSON_HEX_TAG | JSON_HEX_AMP) ?>;
    </script>
    <script src="js/login.js" defer></script>
</body>
</html>
