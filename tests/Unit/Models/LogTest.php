<?php

namespace Tests\Unit\Models;

use App\Models\Log;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class LogTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_belongs_to_user()
    {
        $user = User::factory()->create();
        $log = Log::factory()->create(['user_id' => $user->id]);

        $this->assertInstanceOf(User::class, $log->user);
        $this->assertEquals($user->id, $log->user->id);
    }

    #[Test]
    public function it_can_be_created_with_action_and_description()
    {
        $user = User::factory()->create();

        Log::create([
            'user_id' => $user->id,
            'action' => 'Usuario creó un nuevo reporte',
            'description' => 'Creó al usuario con CI 12345678',
        ]);

        $this->assertDatabaseHas('logs', [
            'user_id' => $user->id,
            'action' => 'Usuario creó un nuevo reporte',
            'description' => 'Creó al usuario con CI 12345678',
        ]);
    }

    #[Test]
    public function it_orders_by_created_at_desc_by_default()
    {
        $user = User::factory()->create();

        $log1 = Log::factory()->create(['user_id' => $user->id, 'created_at' => now()->subDays(2)]);
        $log2 = Log::factory()->create(['user_id' => $user->id, 'created_at' => now()->subDays(1)]);
        $log3 = Log::factory()->create(['user_id' => $user->id, 'created_at' => now()]);

        $logs = $user->logs;

        $this->assertEquals($log3->id, $logs->first()->id);
        $this->assertEquals($log1->id, $logs->last()->id);
    }
}
