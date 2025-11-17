<?php

namespace Tests\Unit\Models;

use App\Models\Person;
use App\Models\PersonUnit;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PersonTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_validates_person_data_correctly()
    {
        $data = [
            'ci' => '12345678-LP',
            'name' => 'Juan Carlos Pérez',
            'sex' => 'HOMBRE',
            'birthday' => '1990-01-15',
            'nationality' => 'Boliviana',
            'civil_status' => 'SOLTERO',
            'education' => 'Universitario',
            'occupation' => 'Ingeniero',
            'is_disabled' => false,
            'is_anonymous' => false,
            'is_military' => false,
        ];

        $validated = Person::validate($data);

        $this->assertEquals($data['ci'], $validated['ci']);
        $this->assertEquals($data['name'], $validated['name']);
        $this->assertEquals($data['sex'], $validated['sex']);
    }

    #[Test]
    public function it_validates_ci_format()
    {
        $validData = [
            'ci' => '87654321',
            'name' => 'Test Person',
        ];

        $validated = Person::validate($validData);
        $this->assertEquals('87654321', $validated['ci']);

        $invalidData = ['ci' => 'invalid-ci-format'];

        $this->expectException(ValidationException::class);
        Person::validate($invalidData);
    }

    #[Test]
    public function it_normalizes_sex_correctly()
    {
        $this->assertEquals('HOMBRE', Person::normalizeSex('MASCULINO'));
        $this->assertEquals('HOMBRE', Person::normalizeSex('M'));
        $this->assertEquals('HOMBRE', Person::normalizeSex('VARON'));
        $this->assertEquals('HOMBRE', Person::normalizeSex('VARÓN'));

        $this->assertEquals('MUJER', Person::normalizeSex('FEMENINO'));
        $this->assertEquals('MUJER', Person::normalizeSex('F'));

        $this->assertEquals('HOMBRE', Person::normalizeSex(null));
        $this->assertEquals('HOMBRE', Person::normalizeSex(''));
        $this->assertEquals('HOMBRE', Person::normalizeSex('INVALIDO'));
    }

    #[Test]
    public function it_normalizes_civil_status_correctly()
    {
        $this->assertEquals('SOLTERO', Person::normalizeCivilStatus('SOLTERO'));
        $this->assertEquals('SOLTERO', Person::normalizeCivilStatus('SOLTERA'));

        $this->assertEquals('CASADO', Person::normalizeCivilStatus('CASADO'));
        $this->assertEquals('CASADO', Person::normalizeCivilStatus('CASADA'));

        $this->assertEquals('VIUDO', Person::normalizeCivilStatus('VIUDO'));
        $this->assertEquals('VIUDO', Person::normalizeCivilStatus('VIUDA'));

        $this->assertEquals('DIVORCIADO', Person::normalizeCivilStatus('DIVORCIADO'));
        $this->assertEquals('DIVORCIADO', Person::normalizeCivilStatus('DIVORCIADA'));

        $this->assertEquals('SOLTERO', Person::normalizeCivilStatus(null));
        $this->assertEquals('SOLTERO', Person::normalizeCivilStatus(''));
        $this->assertEquals('SOLTERO', Person::normalizeCivilStatus('INVALIDO'));
    }

    #[Test]
    public function it_normalizes_military_branch_correctly()
    {
        $this->assertEquals('EJÉRCITO', Person::normalizeBranch('EJERCITO'));
        $this->assertEquals('EJÉRCITO', Person::normalizeBranch('EJÉRCITO'));

        $this->assertEquals('FUERZA AÉREA', Person::normalizeBranch('FUERZA AEREA'));
        $this->assertEquals('FUERZA AÉREA', Person::normalizeBranch('FUERZA AÉREA'));

        $this->assertEquals('ARMADA BOLIVIANA', Person::normalizeBranch('ARMADA BOLIVIANA'));

        $this->assertEquals('POLICÍA BOLIVIANA', Person::normalizeBranch('POLICIA BOLIVIANA'));
        $this->assertEquals('POLICÍA BOLIVIANA', Person::normalizeBranch('POLICÍA BOLIVIANA'));

        $this->assertEquals('EJÉRCITO', Person::normalizeBranch(null));
        $this->assertEquals('EJÉRCITO', Person::normalizeBranch(''));
        $this->assertEquals('EJÉRCITO', Person::normalizeBranch('INVALIDO'));
    }

    #[Test]
    public function it_validates_sex_enum_values()
    {
        $validData = ['sex' => 'HOMBRE', 'ci' => '12345678'];
        $validated = Person::validate($validData);
        $this->assertEquals('HOMBRE', $validated['sex']);

        $validData = ['sex' => 'MUJER', 'ci' => '12345678'];
        $validated = Person::validate($validData);
        $this->assertEquals('MUJER', $validated['sex']);

        $invalidData = ['sex' => 'INVALIDO', 'ci' => '12345678'];

        $this->expectException(ValidationException::class);
        Person::validate($invalidData);
    }

    #[Test]
    public function it_validates_civil_status_enum_values()
    {
        $validStatuses = ['SOLTERO', 'CASADO', 'VIUDO', 'DIVORCIADO'];

        foreach ($validStatuses as $status) {
            $validated = Person::validate(['civil_status' => $status, 'ci' => '12345678']);
            $this->assertEquals($status, $validated['civil_status']);
        }

        $invalidData = ['civil_status' => 'INVALIDO', 'ci' => '12345678'];

        $this->expectException(ValidationException::class);
        Person::validate($invalidData);
    }

    #[Test]
    public function it_validates_military_branch_enum_values()
    {
        $validBranches = [
            'EJÉRCITO',
            'FUERZA AÉREA',
            'ARMADA BOLIVIANA',
            'POLICÍA BOLIVIANA'
        ];

        foreach ($validBranches as $branch) {
            $validated = Person::validate(['military_branch' => $branch, 'ci' => '12345678']);
            $this->assertEquals($branch, $validated['military_branch']);
        }

        $invalidData = ['military_branch' => 'INVALIDO', 'ci' => '12345678'];
        $this->expectException(ValidationException::class);
        Person::validate($invalidData);
    }

    #[Test]
    public function it_has_many_units()
    {
        $person = Person::factory()->create();
        $unit1 = Unit::factory()->create(['name' => 'felcc']);
        $unit2 = Unit::factory()->create(['name' => 'felcv']);

        PersonUnit::create(['person_id' => $person->id, 'unit' => $unit1->name]);
        PersonUnit::create(['person_id' => $person->id, 'unit' => $unit2->name]);

        $this->assertCount(2, $person->units);
    }

    #[Test]
    public function it_validates_birthday_is_a_date()
    {
        $validData = ['birthday' => '1990-05-15', 'ci' => '12345678'];
        $validated = Person::validate($validData);
        $this->assertEquals('1990-05-15', $validated['birthday']);

        $invalidData = ['birthday' => 'not-a-date', 'ci' => '12345678'];
        $this->expectException(ValidationException::class);
        Person::validate($invalidData);
    }

    #[Test]
    public function it_validates_boolean_fields()
    {
        $data = [
            'ci' => '12345678',
            'is_disabled' => true,
            'is_anonymous' => false,
            'is_military' => true,
        ];

        $validated = Person::validate($data);

        $this->assertTrue($validated['is_disabled']);
        $this->assertFalse($validated['is_anonymous']);
        $this->assertTrue($validated['is_military']);
    }

    #[Test]
    public function it_allows_nullable_fields()
    {
        $data = [
            'ci' => '12345678',
            'photo' => null,
            'name' => null,
            'birthday' => null,
        ];

        $validated = Person::validate($data);

        $this->assertNull($validated['photo'] ?? null);
        $this->assertNull($validated['name'] ?? null);
        $this->assertNull($validated['birthday'] ?? null);
    }

    #[Test]
    public function it_validates_string_max_lengths()
    {
        $longString = str_repeat('a', 151);

        $data = ['name' => $longString];

        $this->expectException(ValidationException::class);
        Person::validate($data);
    }

    #[Test]
    public function it_can_get_units()
    {
        $person = Person::factory()->create();
        $unit1 = Unit::factory()->create(['name' => 'felcc']);
        $unit2 = Unit::factory()->create(['name' => 'felcv']);

        PersonUnit::create(['person_id' => $person->id, 'unit' => $unit1->name]);
        PersonUnit::create(['person_id' => $person->id, 'unit' => $unit2->name]);

        $units = $person->getUnits();

        $this->assertCount(2, $units);
        $this->assertTrue($units->contains('felcc'));
        $this->assertTrue($units->contains('felcv'));
    }
}
