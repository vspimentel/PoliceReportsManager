<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('action');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::unprepared("CREATE RULE logs_upd_protect AS ON UPDATE TO logs DO INSTEAD NOTHING;");
            DB::unprepared("CREATE RULE logs_del_protect AS ON DELETE TO logs DO INSTEAD NOTHING;");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::unprepared("DROP RULE IF EXISTS logs_upd_protect ON logs");
            DB::unprepared("DROP RULE IF EXISTS logs_del_protect ON logs");
        }
        Schema::dropIfExists('logs');
    }
};
