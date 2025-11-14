<?php

namespace Tests\Feature\Logs;

use App\Models\Log;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class LogsTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'central']);
        $this->admin = User::factory()->create();
        $permission = Permission::create([
            'name' => 'users.view',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);
    }

    #[Test]
    public function authorized_users_can_view_logs()
    {
        $role = Role::factory()->create(['name' => 'Operador', 'unit_id' => $this->unit->id]);
        $user = User::factory()->create();
        $user->roles()->attach($role->id);

        Log::factory()->create([
            'user_id' => $user->id,
            'action' => 'Creó una denuncia',
            'description' => 'Registró la denuncia con código 12345'
        ]);

        $response = $this->actingAs($this->admin)->get(route('logs.index', $user));

        $response->assertStatus(200);
    }

    #[Test]
    public function guests_cannot_view_logs()
    {
        $user = User::factory()->create();

        $response = $this->get(route('logs.index', $user));

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function unauthorized_users_cannot_view_logs()
    {
        /** @var User */
        $unauthorizedUser = User::factory()->create();

        $role = Role::factory()->create(['name' => 'Operador', 'unit_id' => $this->unit->id]);
        $targetUser = User::factory()->create();
        $targetUser->roles()->attach($role->id);

        $response = $this->actingAs($unauthorizedUser)->get(route('logs.index', $targetUser));

        $response->assertStatus(403);
    }

    #[Test]
    public function logs_page_displays_user_activities()
    {
        $role = Role::factory()->create(['name' => 'Operador', 'unit_id' => $this->unit->id]);
        $user = User::factory()->create();
        $user->roles()->attach($role->id);

        Log::factory()->count(5)->create([
            'user_id' => $user->id
        ]);

        $response = $this->actingAs($this->admin)->get(route('logs.index', $user));

        $response->assertStatus(200);
    }
}
