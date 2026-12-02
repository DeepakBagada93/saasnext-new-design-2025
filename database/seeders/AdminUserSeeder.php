<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'ceo@saasnext.in'],
            [
                'full_name' => 'Deepak Bagada',
                'username' => 'admin',
                'password' => Hash::make('password-saasnext@3093'),
                'company_name' => 'SaaSNext',
                'phone' => '+91 7016179234',
                'role' => 'admin',
                'onboarding_status' => 'completed',
                'email_verified_at' => now(),
            ],
        );
    }
}
