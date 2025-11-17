<?php

namespace Tests\Unit\Services;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\Person;
use App\Models\PersonUnit;
use App\Models\Report;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PersonServiceTest extends TestCase
{
    use RefreshDatabase;

    protected Unit $unit;

    protected Report $report;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->report = Report::factory()->create(['report_unit' => $this->unit->id]);
        $this->report->complement()->associate(FELCCComplement::factory()->create());
        $this->report->save();
    }

    #[Test]
    public function it_creates_person_successfully()
    {
        $data = collect([
            'ci' => '12345678-LP',
            'name' => 'Juan Pérez',
            'sex' => 'HOMBRE',
            'birthday' => '1990-01-15',
            'nationality' => 'Boliviana',
            'civil_status' => 'SOLTERO',
            'is_disabled' => false,
            'is_anonymous' => false,
            'is_military' => false,
        ]);

        PersonService::createPerson($data);

        $this->assertDatabaseHas('people', [
            'ci' => '12345678-LP',
            'name' => 'Juan Pérez'
        ]);
    }

    #[Test]
    public function it_creates_person_with_photo()
    {
        $file = UploadedFile::fake()->image('person.jpg');
        $photo = [
            'type' => 'new',
            'file' => $file
        ];

        $data = collect([
            'ci' => '12345678',
            'name' => 'Juan Pérez',
            'sex' => 'HOMBRE',
            'photo' => $photo,
            'is_disabled' => false,
            'is_anonymous' => false,
            'is_military' => false,
        ]);

        $person = PersonService::createPerson($data);

        $this->assertNotNull($person->photo);
    }

    #[Test]
    public function it_adds_index_to_validation_errors()
    {
        $data = collect([
            'ci' => 'invalid-ci',
            'name' => 'Test Person',
            'is_disabled' => false,
            'is_anonymous' => false,
        ]);

        try {
            PersonService::createPerson($data, 5);
            $this->fail('Expected ValidationException was not thrown');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            $this->assertArrayHasKey('ci_5', $errors);
        }
    }

    #[Test]
    public function it_updates_person_successfully()
    {
        $person = Person::factory()->create([
            'name' => 'Old Name',
            'sex' => 'HOMBRE'
        ]);

        $data = collect([
            'id' => $person->id,
            'ci' => $person->ci,
            'name' => 'Updated Name',
            'sex' => 'MUJER',
        ]);

        $updatedPerson = PersonService::updatePerson($person, $data);

        $this->assertEquals('Updated Name', $updatedPerson->name);
        $this->assertEquals('MUJER', $updatedPerson->sex);
    }

    #[Test]
    public function it_updates_person_photo()
    {
        $person = Person::factory()->create(['photo' => null]);

        $file = UploadedFile::fake()->image('new.jpg');
        $photo = [
            'type' => 'new',
            'file' => $file
        ];

        $data = collect([
            'id' => $person->id,
            'ci' => $person->ci,
            'photo' => $photo,
        ]);

        $updatedPerson = PersonService::updatePerson($person, $data);

        $this->assertNotNull($updatedPerson->photo);
    }

    #[Test]
    public function it_gets_person_by_ci()
    {
        Person::factory()->create([
            'ci' => '12345678',
        ]);

        $found = PersonService::getPersonByCI('12345678');

        $this->assertNotNull($found);
        $this->assertEquals('12345678', $found->ci);
    }

    #[Test]
    public function it_returns_null_for_non_existent_ci()
    {
        $foundPerson = PersonService::getPersonByCI('99999999');

        $this->assertNull($foundPerson);
    }

    #[Test]
    public function it_gets_person_with_units()
    {
        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $loaded = PersonService::getPerson($person);

        $this->assertTrue($loaded->relationLoaded('units'));
    }

    #[Test]
    public function it_searches_people_by_prompt()
    {
        $person1 = Person::factory()->create(['name' => 'Juan Pérez', 'ci' => '12345678', 'sex' => 'HOMBRE']);
        $person2 = Person::factory()->create(['name' => 'María García', 'ci' => '87654321', 'sex' => 'MUJER']);

        $this->report->complement->people()->attach($person1->id, ['role' => 'SINDICADO']);
        $this->report->complement->people()->attach($person2->id, ['role' => 'SINDICADO']);

        PersonUnit::create(['person_id' => $person1->id, 'unit' => $this->unit->name]);
        PersonUnit::create(['person_id' => $person2->id, 'unit' => $this->unit->name]);

        $request = new Request([
            'prompt' => 'juan',
            'fields' => ['id', 'name', 'ci'],
            'search' => ['name', 'ci'],
            'unit' => 'all'
        ]);

        $results = PersonService::searchPeople($request);

        $this->assertEquals(1, $results->count());
    }


    #[Test]
    public function it_validates_sex_enum_on_create()
    {
        $data = collect([
            'sex' => 'INVALID',
        ]);

        $this->expectException(ValidationException::class);
        PersonService::createPerson($data);
    }

    #[Test]
    public function it_validates_ci_format_on_create()
    {
        $data = collect([
            'ci' => 'invalid-format',
            'name' => 'Test Person',
        ]);

        $this->expectException(ValidationException::class);
        PersonService::createPerson($data);
    }
}
