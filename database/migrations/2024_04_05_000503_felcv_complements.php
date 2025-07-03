<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('felcv_complements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->string('nature', 200);
            $table->string('division', 100);
            $table->string('felcv_unit', 100);
            $table->string('aggression_type', 50)->nullable();
            $table->string('violence_type', 50)->nullable();
            $table->string('minors_situation', 100)->nullable();
            $table->boolean('teenage_pregnancy')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('felcv_complements');
    }
};
