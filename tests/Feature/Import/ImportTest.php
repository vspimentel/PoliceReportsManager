<?php

namespace Tests\Feature\Import;

use App\Models\Permission;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ImportTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'imports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        Storage::fake('local');
    }

    #[Test]
    public function guests_cannot_import_reports()
    {
        $file = UploadedFile::fake()->create('reports.xlsx', 100);

        $response = $this->post(route('reports.import'), [
            'file' => $file,
            'unit' => 'felcc'
        ]);

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function unauthorized_users_cannot_import_reports()
    {
        /** @var User */
        $unauthorizedUser = User::factory()->create();
        $file = UploadedFile::fake()->create('reports.xlsx', 100);

        $response = $this->actingAs($unauthorizedUser)->post(route('reports.import'), [
            'file' => $file,
            'unit' => 'felcc'
        ]);

        $response->assertStatus(403);
    }

    #[Test]
    public function import_requires_file()
    {
        $response = $this->actingAs($this->user)->post(route('reports.import'), [
            'unit' => 'felcc'
        ]);

        $response->assertSessionHasErrors(['file']);
    }

    #[Test]
    public function import_requires_unit()
    {
        $file = UploadedFile::fake()->create('reports.xlsx', 100);

        $response = $this->actingAs($this->user)->post(route('reports.import'), [
            'file' => $file
        ]);

        $response->assertSessionHasErrors(['unit']);
    }

    #[Test]
    public function import_validates_file_type()
    {
        $file = UploadedFile::fake()->create('reports.txt', 100);

        $response = $this->actingAs($this->user)->post(route('reports.import'), [
            'file' => $file,
            'unit' => 'felcc'
        ]);

        $response->assertSessionHasErrors();
    }
}
