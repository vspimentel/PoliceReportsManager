<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function login_page_can_be_rendered()
    {
        $response = $this->get(route('login'));

        $response->assertStatus(200);
    }

    #[Test]
    public function users_can_authenticate_with_valid_credentials()
    {
        User::factory()->create([
            'email' => 'test@example.com',
            'password' => bcrypt('password123'),
        ]);

        $response = $this->post(route('auth'), [
            'email' => 'test@example.com',
            'password' => 'password123',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('reports.index'));
    }

    #[Test]
    public function users_cannot_authenticate_with_invalid_password()
    {
        User::factory()->create([
            'email' => 'test@example.com',
            'password' => bcrypt('password123'),
        ]);

        $this->post(route('auth'), [
            'email' => 'test@example.com',
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    #[Test]
    public function users_cannot_authenticate_with_invalid_email()
    {
        $this->post(route('auth'), [
            'email' => 'nonexistent@example.com',
            'password' => 'password123',
        ]);

        $this->assertGuest();
    }

    #[Test]
    public function authenticated_users_can_logout()
    {
        /** @var User */
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $this->assertGuest();
        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function profile_page_can_be_rendered_for_authenticated_users()
    {
        /** @var User */
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('profile'));

        $response->assertStatus(200);
    }

    #[Test]
    public function profile_page_redirects_guests_to_login()
    {
        $response = $this->get(route('profile'));

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function authenticated_users_can_update_password()
    {
        /** @var User */
        $user = User::factory()->create([
            'password' => bcrypt('old-password'),
        ]);

        $response = $this->actingAs($user)->put(route('password'), [
            'password' => 'new-password123',
            'password_confirmation' => 'new-password123',
        ]);

        $response->assertRedirect(route('profile'));
        $response->assertSessionHas('success');
    }

    #[Test]
    public function password_update_requires_confirmation()
    {
        /** @var User */
        $user = User::factory()->create([
            'password' => bcrypt('old-password'),
        ]);

        $response = $this->actingAs($user)->put(route('password'), [
            'password' => 'new-password123',
            'password_confirmation' => 'new-password12',
        ]);

        $response->assertSessionHasErrors();
    }

    #[Test]
    public function root_redirects_to_login_for_guests()
    {
        $response = $this->get('/');

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function root_redirects_to_reports_for_authenticated_users()
    {
        /** @var User */
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/');

        $response->assertRedirect(route('reports.index'));
    }
}
