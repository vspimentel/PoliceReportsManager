<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('person_units', function (Blueprint $table) {
            $table->foreignId('person_id')->constrained('people')->onDelete('cascade');
            $table->string('unit');
            $table->unique(['person_id', 'unit']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('person_units');
    }
};
