<?php

namespace Tests\Unit\Models;

use App\Models\Image;
use App\Models\Report;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ImageTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_belongs_to_report()
    {
        $report = Report::factory()->create();
        $image = Image::factory()->create(['report_id' => $report->id]);

        $this->assertInstanceOf(Report::class, $image->report);
        $this->assertEquals($report->id, $image->report->id);
    }

    #[Test]
    public function it_can_be_created_with_filename()
    {
        $report = Report::factory()->create();

        $image = Image::create([
            'filename' => 'test.jpg',
            'report_id' => $report->id,
            'width' => 800,
            'height' => 600
        ]);

        $this->assertDatabaseHas('images', [
            'filename' => 'test.jpg',
            'report_id' => $report->id
        ]);
    }

    #[Test]
    public function it_can_be_deleted()
    {
        $image = Image::factory()->create();
        $imageId = $image->id;

        $image->delete();

        $this->assertDatabaseMissing('images', ['id' => $imageId]);
    }
}
