<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_using_the_login_screen(): void
    {
        $user = User::factory()->create();

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('client.dashboard', absolute: false));
    }

    public function test_users_can_not_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_authenticate_using_a_username(): void
    {
        $user = User::factory()->create(['username' => 'phpmyadmin-user']);

        $response = $this->post('/login', [
            'email' => 'phpmyadmin-user',
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('client.dashboard', absolute: false));
    }

    public function test_plain_text_database_passwords_are_upgraded_to_a_hash_on_login(): void
    {
        $user = User::factory()->create(['username' => 'plain-text-user']);

        User::query()->whereKey($user->id)->update(['password' => 'plain-secret']);

        $this->post('/login', [
            'email' => 'plain-text-user',
            'password' => 'plain-secret',
        ])->assertRedirect(route('client.dashboard', absolute: false));

        $this->assertAuthenticatedAs($user);

        $updated = $user->fresh();

        $this->assertNotSame('plain-secret', $updated->password);
        $this->assertTrue(Hash::check('plain-secret', $updated->password));
    }

    public function test_unverified_database_users_are_verified_when_they_log_in(): void
    {
        $user = User::factory()->unverified()->create(['username' => 'unverified-db-user']);

        $this->assertNull($user->email_verified_at);

        $this->post('/login', [
            'email' => 'unverified-db-user',
            'password' => 'password',
        ])->assertRedirect(route('client.dashboard', absolute: false));

        $this->assertAuthenticatedAs($user);
        $this->assertNotNull($user->fresh()->email_verified_at);

        $this->get('/client/dashboard')->assertOk();
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }
}
