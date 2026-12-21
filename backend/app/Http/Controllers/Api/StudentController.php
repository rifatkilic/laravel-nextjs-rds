<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\StudentResource;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:255', 'unique:students,email'],
            'phone' => ['required', 'string', 'max:30'],
        ]);

        $student = Student::create($validated);

        return response()->json([
            'message' => 'Öğrenci kaydı başarıyla oluşturuldu.',
            'student' => StudentResource::make($student),
        ], 201);
    }
}
