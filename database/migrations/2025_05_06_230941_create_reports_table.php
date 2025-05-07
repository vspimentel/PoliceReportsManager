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
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->string("report_code", 50)->unique();
            $table->string("report_class", 50);
            $table->date("register_date");
            $table->dateTime("report_datetime");
            $table->dateTime("event_datetime")->nullable();
            $table->decimal("lng", 12, 8)->nullable();
            $table->decimal("lat", 12, 8)->nullable();
            $table->string("department", 70);
            $table->string("province", 70);
            $table->string("municipality", 70);
            $table->string("zone", 70)->nullable();
            $table->string("street", 70)->nullable();
            $table->enum("area", ['Urbana', 'Rural'])->nullable();
            $table->string("place", 70)->nullable();
            $table->string("complainant_name", 150)->nullable();
            $table->string("unit", 100)->nullable();
            $table->string("report_type", 100);
            $table->string("investigator", 150)->nullable();
            $table->string("referral", 50)->nullable();
            $table->string("prosecutor", 150)->nullable();
            $table->string("observation", 300)->nullable();
            $table->boolean("deleted")->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
