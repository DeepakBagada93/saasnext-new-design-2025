<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * Accepts an email address or a username, so accounts created directly in
     * phpMyAdmin work alongside accounts registered through the application.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $identifier = (string) $this->string('email');
        $password = (string) $this->string('password');

        $user = $this->findUser($identifier);

        if ($user === null || ! $this->passwordMatches($user, $password)) {
            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        if ($user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        Auth::login($user, $this->boolean('remember'));

        RateLimiter::clear($this->throttleKey());
    }

    /**
     * Resolve the user by email address or username.
     */
    private function findUser(string $identifier): ?User
    {
        $field = filter_var($identifier, FILTER_VALIDATE_EMAIL) !== false
            ? 'email'
            : 'username';

        $user = User::query()->where($field, $identifier)->first();

        if ($user !== null) {
            return $user;
        }

        return User::query()
            ->where($field === 'email' ? 'username' : 'email', $identifier)
            ->first();
    }

    /**
     * Verify the password and transparently upgrade plain-text passwords that
     * were inserted directly into the database through phpMyAdmin.
     */
    private function passwordMatches(User $user, string $password): bool
    {
        $info = Hash::info($user->password);
        $isHashed = ($info['algoName'] ?? 'unknown') !== 'unknown';

        if ($isHashed) {
            return Hash::check($password, $user->password);
        }

        if (! hash_equals((string) $user->password, $password)) {
            return false;
        }

        $user->forceFill(['password' => Hash::make($password)])->save();

        return true;
    }

    /**
     * Ensure the login request is not rate limited.
     *
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    /**
     * Get the rate limiting throttle key for the request.
     */
    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
