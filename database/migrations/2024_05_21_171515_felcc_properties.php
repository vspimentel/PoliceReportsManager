<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('felcc_properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('felcc_complement_id')->constrained('felcc_complements')->onDelete("cascade");
            $table->enum('type', ['VEHÍCULOS', 'INMUEBLES', 'DIVISAS', 'OTROS']);
            $table->decimal('value', 10, 2);
            $table->decimal('amount', 10, 2)->nullable();
            $table->string('description', 100)->nullable();
            $table->string('plate', 20)->nullable();
            $table->string('car_type', 50)->nullable();
            $table->string('currency', 50)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('felcc_properties');
    }
};
