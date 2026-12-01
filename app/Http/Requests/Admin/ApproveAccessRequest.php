<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ApproveAccessRequest extends FormRequest
{
    public const DATE_FORMAT = 'Y-m-d\TH:i';

    public const TIMEZONE = 'Asia/Jakarta';

    public function authorize(): bool
    {
        return $this->user()->can('review', $this->route('accessRequest'));
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'method' => ['required', 'in:duration,schedule'],
            'duration' => ['exclude_unless:method,duration', 'required', 'integer', 'min:1', 'max:10080'],
            'unit' => ['exclude_unless:method,duration', 'required', 'in:minutes,hours,days'],
            'starts_at' => ['exclude_unless:method,schedule', 'required', 'date_format:'.self::DATE_FORMAT],
            'expires_at' => ['exclude_unless:method,schedule', 'required', 'date_format:'.self::DATE_FORMAT],
        ];
    }
}
