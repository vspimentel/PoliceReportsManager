<?php

namespace Tests\Feature\Import;

use App\Models\Permission;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ImportControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $felcc;
    protected Unit $felcv;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);
        $this->felcc = Unit::factory()->create(['name' => 'felcc']);
        $this->felcv = Unit::factory()->create(['name' => 'felcv']);

        $this->user = User::factory()->create();

        $felccPermission = Permission::create([
            'name' => 'reports.create',
            'unit_id' => $this->felcc->id
        ]);
        $this->user->permissions()->attach($felccPermission->id);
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
        $unauthorized = User::factory()->create();
        $file = UploadedFile::fake()->create('reports.xlsx', 100);

        $response = $this->actingAs($unauthorized)->post(route('reports.import'), [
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

    #[Test]
    public function it_can_import_valid_felcc_file()
    {
        $filePath = base_path('tests/Fixtures/felcc_valid_report.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $file = new UploadedFile($filePath, 'felcc_valid_report.xlsx', null, null, true);

        $response = $this->actingAs($this->user)->post(route('reports.import'), [
            'file' => $file,
            'unit' => 'felcc'
        ]);

        $response->assertJson(['success' => true]);
        $this->assertDatabaseCount('reports', 1);
    }

    #[Test]
    public function it_returns_errors_for_invalid_file()
    {
        $filePath = base_path('tests/Fixtures/felcc_invalid_coordinates.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $file = new UploadedFile($filePath, 'felcc_invalid_coordinates.xlsx', null, null, true);

        $response = $this->actingAs($this->user)->post(route('reports.import'), [
            'file' => $file,
            'unit' => 'felcc'
        ]);

        $response->assertJson(['success' => true]);
        $data = $response->json();
        $this->assertArrayHasKey('errors', $data);
        $this->assertNotEmpty($data['errors']);
    }
}
