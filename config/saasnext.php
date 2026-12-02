<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Business details used on printable invoices and legal documents
    |--------------------------------------------------------------------------
    */
    'legal_name' => env('SAASNEXT_LEGAL_NAME', 'SaaSNext'),
    'address' => env('SAASNEXT_ADDRESS', 'SaaSNext HQ, Ahmedabad, Gujarat, India'),
    'gstin' => env('SAASNEXT_GSTIN', '24XXXXXXXXXXXZX'),
    'upi_id' => env('SAASNEXT_UPI_ID', 'saasnext@upi'),
];
