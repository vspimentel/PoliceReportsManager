<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("report_report", function (Blueprint $table) {
            $table->id();
            $table->foreignId("report1_id")->constrained("reports")->cascadeOnDelete();
            $table->foreignId("report2_id")->constrained("reports")->cascadeOnDelete();
            $table->unique(["report1_id", "report2_id"]);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("report_report");
    }
};
