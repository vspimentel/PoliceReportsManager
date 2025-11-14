<?php

namespace Tests\Unit\Models;

use App\Models\FELCVComplementPerson;
use App\Models\PersonSnapshot;
use App\Models\Person;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PersonSnapshotTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_can_create_snapshot_of_person()
    {
        $person = Person::factory()->create([
            'name' => 'Juan Pérez',
            'ci' => '12345678',
            'sex' => 'HOMBRE'
        ]);

        $snapshot = PersonSnapshot::factory()->create([
            'name' => $person->name,
            'ci' => $person->ci,
            'sex' => $person->sex,
            'birthday' => $person->birthday,
        ]);

        $this->assertDatabaseHas('person_snapshots', [
            'name' => 'Juan Pérez',
            'ci' => '12345678',
            'sex' => 'HOMBRE',
            'birthday' => $person->birthday,
        ]);
    }

    #[Test]
    public function it_stores_person_data_at_point_in_time()
    {
        $person = Person::factory()->create(['name' => 'Original Name']);

        $snapshot = PersonSnapshot::factory()->create([
            'name' => 'Original Name',
            'ci' => $person->ci,
        ]);

        $person->update(['name' => 'Updated Name']);

        $this->assertEquals('Original Name', $snapshot->name);
        $this->assertEquals('Updated Name', $person->fresh()->name);
    }

    #[Test]
    public function it_can_store_all_person_fields()
    {
        $person = Person::factory()->create([
            'name' => 'Juan Pérez',
            'ci' => '12345678',
            'sex' => 'HOMBRE',
            'birthday' => '1990-01-15',
            'nationality' => 'Boliviana',
            'civil_status' => 'SOLTERO',
            'education' => 'Universitario',
            'occupation' => 'Ingeniero',
        ]);

        $snapshot = PersonSnapshot::factory()->create([
            'name' => $person->name,
            'ci' => $person->ci,
            'sex' => $person->sex,
            'birthday' => $person->birthday,
            'nationality' => $person->nationality,
            'civil_status' => $person->civil_status,
            'education' => $person->education,
            'occupation' => $person->occupation,
        ]);

        $this->assertEquals('Boliviana', $snapshot->nationality);
        $this->assertEquals('Universitario', $snapshot->education);
        $this->assertEquals('Ingeniero', $snapshot->occupation);
    }
}
