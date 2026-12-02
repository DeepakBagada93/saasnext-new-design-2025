<?php

namespace App\Mail;

use App\Models\MeetingRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BookingConfirmed extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public MeetingRequest $booking)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Consultation confirmed — '.$this->booking->date->format('D, d M Y').' at '.$this->booking->time_slot,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.booking-confirmed',
        );
    }
}
