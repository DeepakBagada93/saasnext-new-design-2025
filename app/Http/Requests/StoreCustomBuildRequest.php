<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCustomBuildRequest extends FormRequest
{
    /**
     * Project types offered by the dashboard store.
     */
    public const PROJECT_TYPES = [
        'agentic_website' => 'Agentic Website',
        'prebuilt_agent' => 'Prebuilt AI Agent',
        'ai_automation' => 'AI Automation',
        'plugin' => 'Plugin / Extension',
        'ai_skill' => 'AI Skill Pack',
        'mcp_server' => 'MCP Server',
        'enterprise_ai_os' => 'Enterprise AI OS',
        'other' => 'Something Else',
    ];

    public const BUDGETS = [
        'Under ₹25,000',
        '₹25,000 – ₹50,000',
        '₹50,000 – ₹1,00,000',
        '₹1,00,000 – ₹2,50,000',
        '₹2,50,000+',
    ];

    public const TIMELINES = [
        'rush' => '3–5 days (rush)',
        'standard' => '2–3 weeks',
        'extended' => '4–6 weeks',
    ];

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
            'email' => ['required', 'string', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'project_type' => ['required', Rule::in(array_keys(self::PROJECT_TYPES))],
            'budget_range' => ['required', Rule::in(self::BUDGETS)],
            'timeline' => ['required', Rule::in(array_keys(self::TIMELINES))],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'description.min' => 'Describe the build goal in at least 20 characters so we can scope it properly.',
            'email.email' => 'Enter a valid email address so we can send the proposal.',
        ];
    }
}
