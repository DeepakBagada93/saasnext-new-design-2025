<?php

namespace App\Http\Requests;

use App\Models\ServiceRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ServiceCommissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'service_type' => ['required', Rule::in(array_keys(ServiceRequest::SERVICE_TYPES))],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'integrations' => ['nullable', 'array'],
            'integrations.*' => ['string', 'max:60'],
            'timeline' => ['required', Rule::in(['rush', 'standard', 'extended'])],
            'budget_range' => ['nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'description.min' => 'Describe the operational goal in at least 20 characters so we can scope it properly.',
            'service_type.required' => 'Choose the type of AI system you want to commission.',
        ];
    }
}
