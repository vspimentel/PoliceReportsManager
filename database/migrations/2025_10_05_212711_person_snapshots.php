<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('person_snapshots', function (Blueprint $table) {
            $table->id();
            $table->morphs('complement_person');
            $table->integer("number");
            $table->string("ci", 20)->nullable();
            $table->string("photo", 255)->nullable();
            $table->string("name", 150)->nullable();
            $table->enum("sex", ['HOMBRE', 'MUJER'])->default('HOMBRE')->nullable();
            $table->date("birthday")->nullable();
            $table->string("nationality", 50)->nullable();
            $table->enum("civil_status", ['SOLTERO', 'CASADO', 'VIUDO', 'DIVORCIADO'])->default('SOLTERO')->nullable();
            $table->string("education", 50)->nullable();
            $table->string("occupation", 50)->nullable();
            $table->boolean("is_disabled")->default(false);
            $table->string("disability", 50)->default('NINGUNA');
            $table->boolean("is_anonymous")->default(false);
            $table->boolean("is_military")->default(false);
            $table->string("grade", 100)->nullable();
            $table->enum("military_branch", ['EJÉRCITO', 'FUERZA AÉREA', 'ARMADA BOLIVIANA', 'POLICÍA BOLIVIANA'])->nullable();
            $table->string("military_unit", 100)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('person_snapshots');
    }
};
