<?php

namespace Tests\Unit\Services;

use App\Http\Services\UserService;
use App\Models\User;
use App\Models\Unit;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UserServiceTest extends TestCase
{
    use RefreshDatabase;

    protected Unit $unit;
    protected Role $role;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->role = Role::factory()->create([
            'name' => 'Administrador',
            'unit_id' => $this->unit->id
        ]);
    }

    #[Test]
    public function it_creates_user_successfully()
    {
        $data = collect([
            'name' => 'Juan Pérez López',
            'email' => 'juan@example.com',
            'phone' => '78945612',
            'ci' => '12345678',
            'rank' => 'Sargento',
            'role' => 'Administrador',
            'unit' => 'felcc',
        ]);

        $user = UserService::createUser($data);

        $this->assertDatabaseHas('users', [
            'email' => 'juan@example.com',
            'ci' => '12345678'
        ]);

        $this->assertTrue($user->roles->contains('id', $this->role->id));
    }

    #[Test]
    public function it_creates_user_with_default_password()
    {
        $data = collect([
            'name' => 'Juan Pérez López',
            'email' => 'juan@example.com',
            'phone' => '78945612',
            'ci' => '12345678',
            'rank' => 'Sargento',
            'role' => 'Administrador',
            'unit' => 'felcc',
        ]);

        $user = UserService::createUser($data);

        $this->assertTrue(password_verify('JPL-12345678', $user->password));
    }

    #[Test]
    public function it_creates_user_with_photo()
    {
        $file = UploadedFile::fake()->image('user.jpg');
        $photo = [
            'type' => 'new',
            'file' => $file
        ];

        $data = collect([
            'name' => 'Juan Pérez',
            'email' => 'juan@example.com',
            'phone' => '78945612',
            'ci' => '12345678',
            'rank' => 'Sargento',
            'role' => 'Administrador',
            'unit' => 'felcc',
            'photo' => $photo,
        ]);

        $user = UserService::createUser($data);

        $this->assertNotNull($user->photo);
    }

    #[Test]
    public function it_creates_user_with_permissions()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);

        $data = collect([
            'name' => 'Juan Pérez',
            'email' => 'juan@example.com',
            'phone' => '78945612',
            'ci' => '12345678',
            'rank' => 'Sargento',
            'role' => 'Administrador',
            'unit' => 'felcc',
            'permissions' => [
                ['unit' => 'felcc', 'module' => 'reports', 'action' => 'view']
            ]
        ]);

        $user = UserService::createUser($data);

        $this->assertTrue($user->permissions->contains('id', $permission->id));
    }

    #[Test]
    public function it_updates_user_successfully()
    {
        $user = User::factory()->create();
        $user->roles()->attach($this->role->id);

        $data = collect([
            'id' => $user->id,
            'name' => 'Updated Name',
            'email' => 'new@example.com',
            'phone' => '78945612',
            'ci' => $user->ci,
            'rank' => 'Cap.',
            'role' => 'Administrador',
            'unit' => 'felcc',
        ]);

        $updatedUser = UserService::updateUser($user, $data);

        $this->assertEquals('new@example.com', $updatedUser->email);
        $this->assertEquals('Cap.', $updatedUser->rank);
    }

    #[Test]
    public function it_updates_user_password()
    {
        $user = User::factory()->create([
            'password' => bcrypt('oldpassword'),
        ]);

        $data = collect([
            'password' => 'NewSecure123!',
            'password_confirmation' => 'NewSecure123!'
        ]);

        $updatedUser = UserService::updatePassword($user, $data);

        $this->assertTrue(password_verify('NewSecure123!', $updatedUser->password));
    }

    #[Test]
    public function it_soft_deletes_user()
    {
        $user = User::factory()->create([
            'status' => true
        ]);

        $deletedUser = UserService::deleteUser($user);

        $this->assertFalse($deletedUser->status);
    }

    #[Test]
    public function it_restores_user()
    {
        $user = User::factory()->create([
            'status' => false
        ]);

        $restoredUser = UserService::restoreUser($user);

        $this->assertTrue($restoredUser->status);
    }

    #[Test]
    public function it_searches_users_by_prompt()
    {
        User::factory()->create([
            'name' => 'Juan Pérez',
        ]);
        User::factory()->create([
            'name' => 'María García',
        ]);

        $request = new Request([
            'prompt' => 'juan',
            'fields' => ['id', 'name', 'ci'],
            'search' => ['name', 'ci'],
            'unit' => 'all'
        ]);

        $results = UserService::searchUser($request);

        $this->assertCount(1, $results);
        $this->assertEquals('Juan Pérez', $results->first()->name);
    }

    #[Test]
    public function it_gets_user_with_relations()
    {
        $user = User::factory()->create();
        $user->roles()->attach($this->role->id);

        $loadedUser = UserService::getUser($user);

        $this->assertTrue($loadedUser->relationLoaded('roles'));
        $this->assertTrue($loadedUser->relationLoaded('permissions'));
        $this->assertTrue($loadedUser->relationLoaded('logs'));
    }
}
