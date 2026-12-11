<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\DatabaseTestCase;

class AuthenticationTest extends DatabaseTestCase
{
    private function createUser(): User
    {
        return User::create([
            'name' => 'Test Customer',
            'email' => 'customer@example.com',
            'password' => 'TestPassword123'
        ]);
    }

    public function test_user_can_register(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'New Customer',
            'email' => 'new@example.com',
            'password' => 'TestPassword123',
            'password_confirmation' => 'TestPassword123'
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'message',
                'user' => [
                    'id',
                    'name',
                    'email'
                ],
                'token'
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'new@example.com'
        ]);

        $user = User::where(
            'email',
            'new@example.com'
        )->firstOrFail();

        $this->assertTrue(
            Hash::check('TestPassword123', $user->password)
        );

        $this->assertNotEquals(
            'TestPassword123',
            $user->password
        );
    }

    public function test_duplicate_email_is_rejected(): void
    {
        $this->createUser();

        $this->postJson('/api/register', [
            'name' => 'Another Customer',
            'email' => 'customer@example.com',
            'password' => 'TestPassword123',
            'password_confirmation' => 'TestPassword123'
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $this->assertDatabaseCount('users', 1);
    }

    public function test_weak_password_is_rejected(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Test Customer',
            'email' => 'customer@example.com',
            'password' => '123',
            'password_confirmation' => '123'
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_mismatched_passwords_are_rejected(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Test Customer',
            'email' => 'customer@example.com',
            'password' => 'TestPassword123',
            'password_confirmation' => 'DifferentPassword'
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_user_can_login(): void
    {
        $this->createUser();

        $this->postJson('/api/login', [
            'email' => 'customer@example.com',
            'password' => 'TestPassword123'
        ])
            ->assertStatus(200)
            ->assertJsonStructure([
                'message',
                'user',
                'token'
            ])
            ->assertJsonPath(
                'user.email',
                'customer@example.com'
            );
    }

    public function test_incorrect_password_is_rejected(): void
    {
        $this->createUser();

        $this->postJson('/api/login', [
            'email' => 'customer@example.com',
            'password' => 'WrongPassword'
        ])
            ->assertStatus(401);
    }

    public function test_guest_cannot_access_user_endpoint(): void
    {
        $this->getJson('/api/user')
            ->assertStatus(401);
    }

    public function test_authenticated_user_can_access_profile(): void
    {
        $user = $this->createUser();

        $token = $user->createToken(
            'test-token'
        )->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertStatus(200)
            ->assertJsonPath(
                'email',
                'customer@example.com'
            )
            ->assertJsonMissingPath('password')
            ->assertJsonMissingPath('remember_token');
    }

    public function test_user_can_logout(): void
    {
        $user = $this->createUser();

        $token = $user->createToken(
            'test-token'
        )->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertStatus(200);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertStatus(401);
    }

    public function test_invalid_token_is_rejected(): void
    {
        $this->withToken('invalid-token')
            ->getJson('/api/user')
            ->assertStatus(401);
    }
}