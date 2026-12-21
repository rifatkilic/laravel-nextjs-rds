<?php

namespace Tests\Feature;

use App\Models\Student;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class StudentRegistrationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_valid_payload_creates_student_and_returns_201(): void
    {
        $response = $this->postJson('/api/v1/students', [
            'first_name' => 'Ayşe',
            'last_name' => 'Yılmaz',
            'email' => 'ayse@example.com',
            'phone' => '05550000000',
        ]);

        $response->assertCreated()->assertJsonPath('student.email', 'ayse@example.com');
        $this->assertDatabaseHas('students', ['email' => 'ayse@example.com']);
    }

    public function test_duplicate_email_returns_422(): void
    {
        $payload = [
            'first_name' => 'Ayşe',
            'last_name' => 'Yılmaz',
            'email' => 'ayse@example.com',
            'phone' => '05550000000',
        ];

        Student::factory()->create(['email' => 'ayse@example.com']);

        $this->postJson('/api/v1/students', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_missing_required_fields_return_422(): void
    {
        $response = $this->postJson('/api/v1/students', []);

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['first_name', 'last_name', 'email', 'phone']);
        $this->assertDatabaseCount('students', 0);
    }

    public function test_unexpected_payload_key_is_not_persisted(): void
    {
        $response = $this->postJson('/api/v1/students', [
            'first_name' => 'Ayşe',
            'last_name' => 'Yılmaz',
            'email' => 'ayse@example.com',
            'phone' => '05550000000',
            'is_admin' => true,
        ]);

        $response
            ->assertCreated()
            ->assertJsonMissingPath('student.is_admin');
        $this->assertDatabaseHas('students', ['email' => 'ayse@example.com']);
    }
}
