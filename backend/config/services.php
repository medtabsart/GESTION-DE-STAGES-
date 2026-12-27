<?php

return [

    // Envoi des SMS par un téléphone Android avec l'application httpSMS
    'httpsms' => [
        'key' => env('HTTPSMS_API_KEY'),
        'from' => env('HTTPSMS_FROM'),
        // facultatif : liste de numéros autorisés pendant les essais
        'only_to' => env('HTTPSMS_ONLY_TO'),
    ],

];
