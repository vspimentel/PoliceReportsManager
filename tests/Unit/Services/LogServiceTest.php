<?php

namespace Tests\Unit\Services;

use App\Http\Services\LogService;
use App\Models\User;
use App\Models\Role;
use App\Models\Unit;
use App\Models\Log;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class LogServiceTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_generates_user_logs_txt()
    {
        $unit = Unit::factory()->create(['name' => 'felcc']);

        $role = Role::factory()->create([
            'name' => 'Administrador',
            'unit_id' => $unit->id
        ]);

        $user = User::factory()->create([
            'name' => 'Juan Pérez',
            'email' => 'juan@example.com',
            'ci' => '12345678',
        ]);

        $user->roles()->attach($role->id);

        Log::create([
            'user_id' => $user->id,
            'action' => 'Creó un nuevo reporte',
            'description' => 'Creó el reporte con código 5561616',
        ]);

        Log::create([
            'user_id' => $user->id,
            'action' => 'Actualizó un reporte',
            'description' => 'Actualizó el reporte con código 5561616',
        ]);

        $content = LogService::generateUserLogsTxt($user);

        $this->assertStringContainsString('REGISTRO DE ACCIONES DEL USUARIO', $content);
        $this->assertStringContainsString('Juan Pérez', $content);
        $this->assertStringContainsString('12345678', $content);
        $this->assertStringContainsString('Creó un nuevo reporte', $content);
        $this->assertStringContainsString('Actualizó un reporte', $content);
        $this->assertStringContainsString('Total de acciones registradas: 2', $content);
    }

    #[Test]
    public function it_generates_txt_for_user_without_logs()
    {
        $unit = Unit::factory()->create(['name' => 'felcc']);
        $role = Role::factory()->create([
            'name' => 'Administrador',
            'unit_id' => $unit->id
        ]);

        $user = User::factory()->create();
        $user->roles()->attach($role->id);

        $content = LogService::generateUserLogsTxt($user);

        $this->assertStringContainsString('No se encontraron registros de acciones', $content);
        $this->assertStringContainsString('Total de acciones registradas: 0', $content);
    }

    #[Test]
    public function it_generates_correct_filename()
    {
        $user = User::factory()->create([
            'ci' => '12345678',
        ]);

        $filename = LogService::generateFilename($user);

        $this->assertStringContainsString('Registros 12345678', $filename);
        $this->assertStringContainsString('.txt', $filename);
    }

    #[Test]
    public function it_includes_user_details_in_report()
    {
        $unit = Unit::factory()->create(['name' => 'felcv']);
        $role = Role::factory()->create([
            'name' => 'Operador',
            'unit_id' => $unit->id
        ]);

        $user = User::create([
            'name' => 'Carlos López',
            'email' => 'carlos@example.com',
            'password' => bcrypt('password'),
            'ci' => '11111111',
            'phone' => '78945612',
            'rank' => 'Cap.'
        ]);
        $user->roles()->attach($role->id);

        $content = LogService::generateUserLogsTxt($user);

        $this->assertStringContainsString('Cap. Carlos López', $content);
        $this->assertStringContainsString('11111111', $content);
        $this->assertStringContainsString('carlos@example.com', $content);
        $this->assertStringContainsString('Operador', $content);
        $this->assertStringContainsString('felcv', $content);
    }

    #[Test]
    public function it_formats_dates_correctly()
    {
        $unit = Unit::factory()->create(['name' => 'felcc']);
        $role = Role::factory()->create(['unit_id' => $unit->id]);

        $user = User::factory()->create();
        $user->roles()->attach($role->id);

        $content = LogService::generateUserLogsTxt($user);

        // Check that date format is dd/mm/yyyy HH:ii:ss
        $this->assertMatchesRegularExpression('/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}/', $content);
    }
}
