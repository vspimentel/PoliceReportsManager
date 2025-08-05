<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('felcc_complements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->string('nature', 200);
            $table->string('division', 100)->nullable();
            $table->string('felcc_unit', 100)->nullable();
            $table->string('cause', 200)->nullable();
            $table->string('means', 100)->nullable();
            $table->string('instrument', 100)->nullable();
            $table->string('death_cause', 200)->nullable();
            $table->string('trafficking_purpose', 200)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('felcc_complements');
    }
};
