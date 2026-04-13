<?php

declare(strict_types=1);

return [
    'api_base_url' => rtrim(
        getenv('CALIFICACIONES_API_URL') ?: 'http://127.0.0.1:5049',
        '/'
    ),
];
