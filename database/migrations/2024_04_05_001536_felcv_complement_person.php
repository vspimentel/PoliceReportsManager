<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('felcv_complement_person', function (Blueprint $table) {
            $table->id();
            $table->foreignId('felcv_complement_id')->constrained('felcv_complements')->cascadeOnDelete();
            $table->foreignId('person_id')->constrained('people');
            $table->enum('role', ['Víctima', 'Sindicado']);
            $table->string('temperance', 15)->default('Sobrio');
            $table->string('days_off', 30)->nullable();
            $table->string('victim_relation')->nullable();
            $table->string('legal_status', 50)->nullable();
            $table->boolean('protection_given')->default(false);
            $table->string('cause', 50)->nullable();
            $table->string('instrument', 50)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("felcv_complement_person");
    }
};
