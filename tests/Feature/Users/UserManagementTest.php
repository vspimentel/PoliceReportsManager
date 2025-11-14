<?php

namespace Tests\Feature\Users;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected Unit $unit;
    protected Role $role;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'central']);
        $this->admin = User::factory()->create();
        $this->role = Role::factory()->create([
            'name' => 'Operador',
            'unit_id' => $this->unit->id
        ]);

        $permission = Permission::create([
            'name' => 'users.view',
            'unit_id' => $this->unit->id
        ]);
        $role = Role::factory()->create([
            'name' => 'Administrador',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);
        $this->admin->roles()->attach($role->id);
    }

    #[Test]
    public function authenticated_users_can_view_users_index()
    {
        $response = $this->actingAs($this->admin)->get(route('users.index'));

        $response->assertStatus(200);
    }

    #[Test]
    public function authenticated_users_can_filter_users_list()
    {
        User::factory()->create(['name' => 'Alice']);
        $user = User::factory()->create(['name' => 'Bob']);
        Role::factory()->create([
            'name' => 'Oficial',
            'unit_id' => $this->unit->id
        ]);
        $user->roles()->attach($this->role->id);

        $response = $this->actingAs($this->admin)->get(route('users.index', [
            'prompt' => 'Bob',
            'roles' => [
                'Oficial'
            ],
            'status' => true,
            'units' => [
                'central'
            ]
        ]));

        $response->assertStatus(200);
        $response->assertSee('Bob');
        $response->assertDontSee('Alice');
    }

    #[Test]
    public function guests_cannot_view_users_index()
    {
        $response = $this->get(route('users.index'));

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function authorized_users_can_view_user_details()
    {

        $user = User::factory()->create();
        $user->roles()->attach($this->role->id);

        $response = $this->actingAs($this->admin)->get(route('users.show', $user));

        $response->assertStatus(200);
    }

    #[Test]
    public function authorized_users_can_create_user()
    {
        $permission = Permission::create([
            'name' => 'users.create',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);

        $file = UploadedFile::fake()->image('new.jpg');

        $data = [
            'name' => 'New User',
            'email' => 'newuser@example.com',
            'ci' => '12345678',
            'phone' => '78945612',
            'rank' => 'Cabo',
            'role' => 'Operador',
            'photo' => [
                'type' => 'new',
                'file' => $file
            ],
            'unit' => $this->unit->name,
            'permissions' => [
                ['unit' => 'central', 'module' => 'reports', 'action' => 'view']
            ]
        ];

        $response = $this->actingAs($this->admin)->post(route('users.store'), $data);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'email' => 'newuser@example.com',
            'ci' => '12345678'
        ]);
    }

    #[Test]
    public function authorized_users_can_update_user()
    {
        $permission = Permission::create([
            'name' => 'users.update',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);

        $user = User::factory()->create([
            'name' => 'Old Name',
            'email' => 'old@example.com',
        ]);
        $user->roles()->attach($this->role->id);

        $file = UploadedFile::fake()->image('new.jpg');

        $data = [
            'id' => $user->id,
            'name' => 'Updated Name',
            'email' => $user->email,
            'ci' => $user->ci,
            'phone' => $user->phone,
            'rank' => $user->rank,
            'photo' => [
                'type' => 'new',
                'file' => $file
            ],
            'role' => $this->role->name,
            'unit' => $this->unit->name,
            'permissions' => [
                ['unit' => 'central', 'module' => 'reports', 'action' => 'view']
            ]
        ];

        $response = $this->actingAs($this->admin)->put(route('users.update', $user), $data);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Name'
        ]);
    }

    #[Test]
    public function authorized_users_can_delete_user()
    {
        $permission = Permission::create([
            'name' => 'users.update',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);

        $user = User::factory()->create(['status' => true]);
        $user->roles()->attach($this->role->id);

        $response = $this->actingAs($this->admin)->delete(route('users.destroy', $user));

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'status' => false
        ]);
    }

    #[Test]
    public function authorized_users_can_restore_user()
    {
        $permission = Permission::create([
            'name' => 'users.update',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);

        $user = User::factory()->create(['status' => false]);
        $user->roles()->attach($this->role->id);

        $response = $this->actingAs($this->admin)->patch(route('users.restore', $user));

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'status' => true
        ]);
    }

    #[Test]
    public function user_creation_validates_required_fields()
    {
        $createPermission = Permission::create([
            'name' => 'users.create',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($createPermission->id);

        $response = $this->actingAs($this->admin)->post(route('users.store'), []);

        $response->assertSessionHasErrors();
    }

    #[Test]
    public function user_email_must_be_unique()
    {
        $createPermission = Permission::create([
            'name' => 'users.create',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($createPermission->id);

        $user = User::factory()->create(['email' => 'existing@example.com']);
        $user->roles()->attach($this->role->id);

        $data = [
            'id' => $user->id,
            'name' => 'New User',
            'email' => 'existing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'ci' => '99999999',
            'phone' => '78945612',
            'rank' => 'Cabo',
            'role' => $this->role->name,
            'unit' => $this->unit->name
        ];

        $response = $this->actingAs($this->admin)->post(route('users.store'), $data);

        $response->assertSessionHasErrors(['email']);
    }

    #[Test]
    public function user_ci_must_be_unique()
    {
        $createPermission = Permission::create([
            'name' => 'users.create',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($createPermission->id);

        $user = User::factory()->create(['ci' => '88888888']);
        $user->roles()->attach($this->role->id);

        $data = [
            'id' => $user->id,
            'name' => 'New User',
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'ci' => '88888888',
            'phone' => '78945612',
            'rank' => 'Cabo',
            'role' => $this->role->name,
            'unit' => $this->unit->name
        ];

        $response = $this->actingAs($this->admin)->post(route('users.store'), $data);

        $response->assertSessionHasErrors(['ci']);
    }
}
