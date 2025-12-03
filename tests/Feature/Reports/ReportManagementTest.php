<?php

namespace Tests\Feature\Reports;

use App\Models\FELCCComplement;
use App\Models\FELCCComplementPerson;
use App\Models\FELCVComplement;
use App\Models\FELCVComplementPerson;
use App\Models\Permission;
use App\Models\Person;
use App\Models\Report;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ReportManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);
    }

    #[Test]
    public function authenticated_users_can_view_reports_index()
    {
        $response = $this->actingAs($this->user)->get(route('reports.index'));

        $response->assertStatus(200);
    }

    #[Test]
    public function authenticated_users_can_filter_reports_list()
    {
        $report1 = Report::factory()->create(['report_code' => 'ABC123', 'report_unit' => 'felcc']);
        $report2 = Report::factory()->create(['report_code' => 'DEF456', 'report_unit' => 'felcc']);

        $response = $this->actingAs($this->user)->get(route('reports.index', [
            'prompt' => 'ABC',
            'since' => now()->subYears(5)->format('Y-m-d'),
            'until' => now()->format('Y-m-d'),
            'unit' => [
                'felcc'
            ],
        ]));

        $response->assertStatus(200);
        $response->assertSee($report1->report_code);
        $response->assertDontSee($report2->report_code);
    }

    #[Test]
    public function guests_cannot_view_reports_index()
    {
        $response = $this->get(route('reports.index'));

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function authorized_users_can_view_report_details()
    {
        $report = Report::factory()->create([
            'report_unit' => 'felcc',
        ]);
        $complement = FELCCComplement::factory()->create();
        $report->complement()->associate($complement);
        $report->save();

        $response = $this->actingAs($this->user)->get(route('reports.show', $report));

        $response->assertStatus(200);
    }

    #[Test]
    public function authorized_users_can_view_create_report_page()
    {
        $createPermission = Permission::create([
            'name' => 'reports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($createPermission->id);

        $response = $this->actingAs($this->user)->get(route('reports.create', ['unit' => 'felcc']));

        $response->assertStatus(200);
    }

    #[Test]
    public function authorized_users_can_create_felcc_report()
    {
        $permission = Permission::create([
            'name' => 'reports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $file = UploadedFile::fake()->image('new.jpg');

        $otherReport = Report::factory()->create([
            'report_code' => '99999'
        ]);

        $data = [
            'report_unit' => 'felcc',
            'report_code' => '12345',
            'register_datetime' => now()->format('Y-m-d H:i:s'),
            'report_datetime' => now()->format('Y-m-d H:i:s'),
            'event_datetime' => now()->format('Y-m-d H:i:s'),
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'images' => [
                [
                    'file' => $file,
                    'type' => 'new'
                ]
            ],
            'related_reports' => [
                $otherReport->id
            ],
            'complement' => [
                'nature' => 'ROBO',
                'people' => [
                    [
                        'name' => 'Juan Perez',
                        'ci' => '12345678',
                        'photo' => [
                            'type' => 'new',
                            'file' => $file
                        ],
                        'pivot' => [
                            'role' => 'SINDICADO'
                        ]
                    ]
                ],
                'properties' => [
                    [
                        'type' => 'VEHÍCULOS',
                        'value' => 50000.00,
                        'plate' => 'ABC-1234',
                        'car_type' => 'Sedán',
                    ]
                ]
            ]
        ];

        $response = $this->actingAs($this->user)->post(route('reports.store'), $data);

        $response->assertRedirect();
        $this->assertDatabaseHas('reports', [
            'report_code' => '12345',
            'report_unit' => 'felcc'
        ]);
    }

    #[Test]
    public function authorized_users_can_create_felcv_report()
    {
        $felcv = Unit::factory()->create(['name' => 'felcv']);
        $permission = Permission::create([
            'name' => 'reports.create',
            'unit_id' => $felcv->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $file = UploadedFile::fake()->image('new.jpg');

        $otherReport = Report::factory()->create([
            'report_code' => '99999'
        ]);

        $data = [
            'report_unit' => 'felcv',
            'report_code' => '12345',
            'register_datetime' => now()->format('Y-m-d H:i:s'),
            'report_datetime' => now()->format('Y-m-d H:i:s'),
            'event_datetime' => now()->format('Y-m-d H:i:s'),
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'images' => [
                [
                    'file' => $file,
                    'type' => 'new'
                ]
            ],
            'related_reports' => [
                $otherReport->id
            ],
            'complement' => [
                'nature' => 'VIOLENCIA FAMILIAR',
                'people' => [
                    [
                        'name' => 'Juan Perez',
                        'ci' => '12345678',
                        'photo' => [
                            'type' => 'new',
                            'file' => $file
                        ],
                        'pivot' => [
                            'role' => 'SINDICADO'
                        ]
                    ]
                ]
            ]
        ];

        $response = $this->actingAs($this->user)->post(route('reports.store'), $data);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('reports', [
            'report_code' => '12345',
            'report_unit' => 'felcv'
        ]);
    }

    #[Test]
    public function authorized_users_can_view_edit_report_page()
    {
        $permission = Permission::create([
            'name' => 'reports.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create([
            'report_unit' => 'felcc',
        ]);
        $complement = FELCCComplement::factory()->create();
        $report->complement()->associate($complement);
        $report->save();

        $response = $this->actingAs($this->user)->get(route('reports.edit', $report));

        $response->assertStatus(200);
    }

    #[Test]
    public function authorized_users_can_update_felcc_report()
    {
        $permission = Permission::create([
            'name' => 'reports.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create([
            'report_unit' => 'felcc'
        ]);
        $complement = FELCCComplement::factory()->create();
        $report->complement()->associate($complement);
        $report->save();

        $syndicated = Person::factory()->create([
            'ci' => '12345678',
            'photo' => 'syndicated.jpg'
        ]);
        $victim = Person::factory()->create([
            'ci' => '87654321',
            'photo' => 'victim.jpg'
        ]);
        $complement->people()->attach($syndicated->id, ['role' => 'SINDICADO']);
        $complement->people()->attach($victim->id, ['role' => 'VICTIMA']);

        $pivotSyndicated = FELCCComplementPerson::where('felcc_complement_id', $complement->id)
            ->where('person_id', $syndicated->id)
            ->first();
        $pivotSyndicated->snapshot()->create([...$syndicated->toArray(), 'number' => 1]);
        $pivotVictim = FELCCComplementPerson::where('felcc_complement_id', $complement->id)
            ->where('person_id', $victim->id)
            ->first();
        $pivotVictim->snapshot()->create([...$victim->toArray(), 'number' => 1]);

        $file = UploadedFile::fake()->image('new.jpg');

        $otherReport = Report::factory()->create([
            'report_code' => '99999'
        ]);

        $updateData = [
            'id' => $report->id,
            'report_code' => $report->report_code,
            'report_unit' => 'felcc',
            'register_datetime' => now()->format('Y-m-d H:i:s'),
            'report_datetime' => now()->format('Y-m-d H:i:s'),
            'event_datetime' => now()->format('Y-m-d H:i:s'),
            'lng' => $report->lng,
            'lat' => $report->lat,
            'department' => 'Cochabamba',
            'province' => 'Cercado',
            'municipality' => 'Cochabamba',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'images' => [
                [
                    'file' => $file,
                    'type' => 'new'
                ]
            ],
            'related_reports' => [
                $otherReport->id
            ],
            'complement' => [
                'nature' => 'HURTO',
                'people' => [
                    [
                        'id' => $syndicated->id,
                        'ci' => '12345678',
                        'photo' => null,
                        'pivot' => [
                            'role' => 'SINDICADO'
                        ]
                    ],
                    [
                        'id' => $victim->id,
                        'ci' => '87654321',
                        'photo' => [
                            'type' => 'new',
                            'file' => $file
                        ],
                        'pivot' => [
                            'role' => 'VICTIMA'
                        ]
                    ]
                ],
                'properties' => [
                    [
                        'type' => 'VEHÍCULOS',
                        'value' => 50000.00,
                        'plate' => 'ABC-1234',
                        'car_type' => 'Sedán',
                    ]
                ]
            ]
        ];

        $response = $this->actingAs($this->user)->put(route('reports.update', $report), $updateData);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('reports', [
            'id' => $report->id,
            'department' => 'Cochabamba'
        ]);
    }

    #[Test]
    public function authorized_users_can_update_felcv_report()
    {
        $felcv = Unit::factory()->create(['name' => 'felcv']);
        $permission = Permission::create([
            'name' => 'reports.update',
            'unit_id' => $felcv->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create([
            'report_unit' => 'felcv'
        ]);
        $complement = FELCVComplement::factory()->create();
        $report->complement()->associate($complement);
        $report->save();

        $syndicated = Person::factory()->create([
            'ci' => '12345678',
            'photo' => 'syndicated.jpg'
        ]);
        $victim = Person::factory()->create([
            'ci' => '87654321',
            'photo' => 'victim.jpg'
        ]);
        $complement->people()->attach($syndicated->id, ['role' => 'SINDICADO']);
        $complement->people()->attach($victim->id, ['role' => 'VICTIMA']);

        $pivotSyndicated = FELCVComplementPerson::where('felcv_complement_id', $complement->id)
            ->where('person_id', $syndicated->id)
            ->first();
        $pivotSyndicated->snapshot()->create([
            ...$syndicated->toArray(),
            'number' => 1
        ]);
        $pivotVictim = FELCVComplementPerson::where('felcv_complement_id', $complement->id)
            ->where('person_id', $victim->id)
            ->first();
        $pivotVictim->snapshot()->create([
            ...$victim->toArray(),
            'number' => 1
        ]);
        $file = UploadedFile::fake()->image('new.jpg');

        $otherReport = Report::factory()->create(['report_code' => '99999']);

        $updateData = [
            'id' => $report->id,
            'report_code' => $report->report_code,
            'report_unit' => 'felcv',
            'register_datetime' => now()->format('Y-m-d H:i:s'),
            'report_datetime' => now()->format('Y-m-d H:i:s'),
            'event_datetime' => now()->format('Y-m-d H:i:s'),
            'lng' => $report->lng,
            'lat' => $report->lat,
            'department' => 'Cochabamba',
            'province' => 'Cercado',
            'municipality' => 'Cochabamba',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'images' => [
                [
                    'file' => $file,
                    'type' => 'new'
                ]
            ],
            'related_reports' => [
                $otherReport->id
            ],
            'complement' => [
                'nature' => 'HURTO',
                'people' => [
                    [
                        'id' => $syndicated->id,
                        'ci' => '12345678',
                        'photo' => null,
                        'pivot' => [
                            'role' => 'SINDICADO'
                        ]
                    ],
                    [
                        'id' => $victim->id,
                        'ci' => '87654321',
                        'photo' => [
                            'type' => 'new',
                            'file' => $file
                        ],
                        'pivot' => [
                            'role' => 'VICTIMA'
                        ]
                    ]
                ]
            ]
        ];

        $response = $this->actingAs($this->user)->put(route('reports.update', $report), $updateData);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('reports', [
            'id' => $report->id,
            'department' => 'Cochabamba'
        ]);
    }


    #[Test]
    public function authorized_users_can_delete_report()
    {
        $deletePermission = Permission::create([
            'name' => 'reports.delete',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($deletePermission->id);

        $report = Report::factory()->create([
            'report_unit' => 'felcc',
        ]);

        $response = $this->actingAs($this->user)->delete(route('reports.destroy', $report));

        $response->assertRedirect();
        $this->assertDatabaseHas('reports', [
            'id' => $report->id,
            'deleted' => true
        ]);
    }

    #[Test]
    public function report_creation_validates_required_fields()
    {
        $permission = Permission::create([
            'name' => 'reports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $response = $this->actingAs($this->user)->post(route('reports.store'), ['report_unit' => 'felcc']);

        $response->assertSessionHasErrors();
    }

    #[Test]
    public function report_code_must_be_unique()
    {
        $createPermission = Permission::create([
            'name' => 'reports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($createPermission->id);

        $report = Report::factory()->create([
            'report_code' => '99999',
            'report_unit' => 'felcc'
        ]);

        $reportData = [
            'id' => $report->id,
            'report_unit' => 'felcc',
            'report_code' => '99999',
            'register_datetime' => now()->format('Y-m-d H:i:s'),
            'report_datetime' => now()->format('Y-m-d H:i:s'),
            'event_datetime' => now()->format('Y-m-d H:i:s'),
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'complement' => [
                'nature' => 'ROBO'
            ]
        ];

        $response = $this->actingAs($this->user)->post(route('reports.store'), $reportData);

        $response->assertSessionHasErrors(['report_code']);
    }
}
