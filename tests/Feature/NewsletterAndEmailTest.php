<?php

namespace Tests\Feature;

use App\Mail\ContactConfirmation;
use App\Mail\NewsletterSubscribed;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NewsletterAndEmailTest extends TestCase
{
    use RefreshDatabase;

    public function test_newsletter_subscribe_persists_subscriber_and_sends_welcome_email(): void
    {
        Mail::fake();

        $response = $this->postJson('/newsletter/subscribe', [
            'email' => 'Subscriber@Example.com',
            'name' => 'Aarav',
            'source' => 'footer',
        ]);

        $response->assertOk()->assertJson(['status' => 'subscribed']);

        $this->assertDatabaseHas('newsletter_subscribers', [
            'email' => 'subscriber@example.com',
            'status' => 'subscribed',
            'source' => 'footer',
        ]);

        Mail::assertSent(NewsletterSubscribed::class, function (NewsletterSubscribed $mail) {
            return $mail->hasTo('subscriber@example.com');
        });
    }

    public function test_contact_form_sends_admin_and_user_confirmation_emails(): void
    {
        Mail::fake();

        $response = $this->post('/contact', [
            'name' => 'Priya Sharma',
            'email' => 'priya@example.com',
            'company' => 'Acme AI',
            'service' => 'AI Automation',
            'budget' => '₹1L - ₹3L',
            'timeline' => '2-4 weeks',
            'message' => 'We want to automate our CRM and WhatsApp follow-ups.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        Mail::assertSent(ContactConfirmation::class, function (ContactConfirmation $mail) {
            return $mail->hasTo('priya@example.com');
        });
    }
}
