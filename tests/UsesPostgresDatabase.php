<?php

namespace Tests;

use Exception;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;

trait UsesPostgresDatabase
{
    protected function setUpUsesPostgresDatabase(): void
    {
        Config::set('database.connections.pgsql.driver', 'pgsql');
        Config::set('database.connections.pgsql.host', env('DB_HOST', '127.0.0.1'));
        Config::set('database.connections.pgsql.port', env('DB_PORT', '5432'));
        Config::set('database.connections.pgsql.database', env('TEST_POSTGRES_DATABASE', 'policia-app'));
        Config::set('database.connections.pgsql.username', env('DB_USERNAME', 'postgres'));
        Config::set('database.connections.pgsql.password', env('DB_PASSWORD', '1234'));

        Config::set('database.default', 'pgsql');

        DB::purge('sqlite');
        DB::purge('pgsql');

        try {
            DB::connection('pgsql')->getPdo();
        } catch (Exception $e) {
            $this->markTestSkipped('PostgreSQL connection not available: ' . $e->getMessage());
        }

        if (DB::connection()->getDriverName() !== 'pgsql') {
            $this->markTestSkipped('PostgreSQL connection not available');
        }
    }

    protected function tearDownUsesPostgresDatabase(): void
    {
        Config::set('database.default', 'sqlite');
        DB::reconnect('sqlite');
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpUsesPostgresDatabase();
    }

    protected function ensureMinimumData(string $table, int $minimum = 1): void
    {
        $count = DB::table($table)->count();

        if ($count < $minimum) {
            $this->markTestSkipped(
                "Not enough data in {$table}. Found {$count}, need at least {$minimum}."
            );
        }
    }
}
