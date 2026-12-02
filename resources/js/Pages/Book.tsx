import { Head, Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowLeft,
    Calendar,
    CheckCircle,
    Clock,
    Loader2,
    PhoneCall,
    Send,
    Sparkles,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

import { Button } from '@/Components/site/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/site/ui/card';
import { Input } from '@/Components/site/ui/input';
import { Label } from '@/Components/site/ui/label';
import { Textarea } from '@/Components/site/ui/textarea';
import { toast } from '@/hooks/use-toast';

const services = [
    'Agentic website',
    'AI agent',
    'AI automation',
    'MCP server',
];

const timeSlots = ['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

interface BookingConfirmation {
    bookingId: string;
    service: string;
    date: string;
    timeSlot: string;
    name: string;
    whatsapp: string;
}

export default function Book() {
    const [selectedService, setSelectedService] = useState(services[0]);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTimeSlot, setSelectedTimeSlot] = useState('');

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [whatsapp, setWhatsapp] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [description, setDescription] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [bookingConfirmation, setBookingConfirmation] = useState<BookingConfirmation | null>(null);
    const [availableDates, setAvailableDates] = useState<string[]>([]);

    useEffect(() => {
        const dates: string[] = [];
        const today = new Date();
        let count = 0;
        let daysOffset = 1;

        while (count < 5) {
            const nextDate = new Date(today);
            nextDate.setDate(today.getDate() + daysOffset);

            if (nextDate.getDay() !== 0) {
                dates.push(nextDate.toISOString().split('T')[0]);
                count++;
            }
            daysOffset++;
        }

        setAvailableDates(dates);
        setSelectedDate(dates[0]);
        setSelectedTimeSlot(timeSlots[0]);
    }, []);

    const formatDateLabel = (dateStr: string) => {
        if (!dateStr) {
            return '';
        }
        const date = new Date(dateStr);

        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const handleBooking = async (event: FormEvent) => {
        event.preventDefault();

        if (!name || !email || !whatsapp || !selectedService || !selectedDate || !selectedTimeSlot) {
            toast({
                variant: 'destructive',
                title: 'Validation Error',
                description: 'Please fill in all required fields.',
            });
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({
                    client_name: name,
                    client_email: email,
                    whatsapp,
                    service: selectedService,
                    date: selectedDate,
                    time_slot: selectedTimeSlot,
                    company_name: companyName,
                    description,
                }),
            });

            const data = await response.json();

            if (response.ok && data.booking) {
                setBookingConfirmation({
                    bookingId: data.booking.booking_id,
                    service: selectedService,
                    date: data.booking.date,
                    timeSlot: data.booking.time_slot,
                    name,
                    whatsapp,
                });
                toast({
                    title: 'Booking Confirmed!',
                    description: `Your booking ID is ${data.booking.booking_id}`,
                });
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Booking Failed',
                    description: data.message || data.error || 'Something went wrong. Please try again.',
                });
            }
        } catch (error) {
            console.error('Booking Error:', error);
            toast({
                variant: 'destructive',
                title: 'Connection Error',
                description: 'Failed to connect to the booking server.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Head title="Book a fit call">
                <meta
                    name="description"
                    content="Book a 30-minute strategy call with a SaaSNext engineer. Pick a service, a date and a time slot, and get a scoped plan for your agentic website, AI agent or automation."
                />
            </Head>

            <div className="relative min-h-screen overflow-hidden bg-black py-16 text-white selection:bg-accent selection:text-white md:py-24">
                <div className="absolute inset-0 z-0">
                    <div className="absolute left-1/2 top-[10%] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-accent/10 blur-[130px]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#000_90%)]" />
                </div>

                <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Home
                        </Link>
                    </div>

                    <AnimatePresence mode="wait">
                        {!bookingConfirmation ? (
                            <motion.div
                                key="booking-form"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.5 }}
                            >
                                <div className="mb-12 text-center md:text-left">
                                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 font-mono text-xs text-accent backdrop-blur-sm">
                                        <Sparkles className="h-3.5 w-3.5" />
                                        <span>DIRECT SERVICE BOOKING</span>
                                    </div>
                                    <h1 className="mb-4 font-headline text-4xl font-bold tracking-tight text-white md:text-6xl">
                                        Book a fit call.
                                    </h1>
                                    <p className="max-w-2xl text-lg leading-relaxed text-neutral-400">
                                        Choose a service module, pick a date & time slot, and tell us about
                                        your goals. We'll synchronize a strategy call with a lead
                                        automation engineer.
                                    </p>
                                </div>

                                <form onSubmit={handleBooking} className="grid gap-8 md:grid-cols-3">
                                    <div className="space-y-6 md:col-span-2">
                                        <Card className="border-white/5 bg-white/[0.01] backdrop-blur-xl">
                                            <CardHeader className="pb-4">
                                                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/20 bg-accent/10 font-mono text-xs text-accent">
                                                        1
                                                    </span>
                                                    Choose Service
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                {services.map((service) => (
                                                    <div
                                                        key={service}
                                                        onClick={() => setSelectedService(service)}
                                                        className={`cursor-pointer rounded-xl border p-4 transition-all duration-300 ${
                                                            selectedService === service
                                                                ? 'border-accent bg-accent/5 text-white shadow-[0_0_15px_rgba(242,106,46,0.15)]'
                                                                : 'border-white/5 bg-white/[0.01] text-neutral-400 hover:border-white/10 hover:text-white'
                                                        }`}
                                                    >
                                                        <p className="text-sm font-semibold">{service}</p>
                                                    </div>
                                                ))}
                                            </CardContent>
                                        </Card>

                                        <Card className="border-white/5 bg-white/[0.01] backdrop-blur-xl">
                                            <CardHeader className="pb-4">
                                                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/20 bg-accent/10 font-mono text-xs text-accent">
                                                        2
                                                    </span>
                                                    Select Date & Time
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-6">
                                                <div className="space-y-2">
                                                    <Label className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-neutral-500">
                                                        <Calendar className="h-3.5 w-3.5" /> Date
                                                    </Label>
                                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                                        {availableDates.map((date) => (
                                                            <div
                                                                key={date}
                                                                onClick={() => setSelectedDate(date)}
                                                                className={`cursor-pointer rounded-lg border p-2.5 text-center transition-all ${
                                                                    selectedDate === date
                                                                        ? 'border-accent bg-accent/5 font-bold text-white'
                                                                        : 'border-white/5 bg-white/[0.01] text-neutral-400 hover:border-white/15'
                                                                }`}
                                                            >
                                                                <p className="text-xs font-bold uppercase tracking-wider">
                                                                    {formatDateLabel(date).split(',')[0]}
                                                                </p>
                                                                <p className="mt-1 text-sm font-semibold">
                                                                    {formatDateLabel(date).split(',')[1]}
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-neutral-500">
                                                        <Clock className="h-3.5 w-3.5" /> Time (IST)
                                                    </Label>
                                                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                                                        {timeSlots.map((slot) => (
                                                            <div
                                                                key={slot}
                                                                onClick={() => setSelectedTimeSlot(slot)}
                                                                className={`cursor-pointer rounded-lg border p-2.5 text-center transition-all ${
                                                                    selectedTimeSlot === slot
                                                                        ? 'border-accent bg-accent/5 font-bold text-white'
                                                                        : 'border-white/5 bg-white/[0.01] text-neutral-400 hover:border-white/15'
                                                                }`}
                                                            >
                                                                <p className="text-xs font-semibold">{slot}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    <div className="space-y-6 md:col-span-1">
                                        <Card className="flex h-full flex-col border-white/5 bg-white/[0.01] backdrop-blur-xl">
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/20 bg-accent/10 font-mono text-xs text-accent">
                                                        3
                                                    </span>
                                                    Your Info
                                                </CardTitle>
                                                <CardDescription>
                                                    We will send confirmation to this info.
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent className="flex-grow space-y-4">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="name" className="text-xs text-neutral-400">
                                                        Full Name *
                                                    </Label>
                                                    <Input
                                                        id="name"
                                                        value={name}
                                                        onChange={(event) => setName(event.target.value)}
                                                        placeholder="Deepak Bagada"
                                                        required
                                                        className="border-white/10 bg-black/50 focus:border-accent"
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label htmlFor="email" className="text-xs text-neutral-400">
                                                        Email Address *
                                                    </Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={email}
                                                        onChange={(event) => setEmail(event.target.value)}
                                                        placeholder="connect@saasnext.in"
                                                        required
                                                        className="border-white/10 bg-black/50 focus:border-accent"
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label htmlFor="whatsapp" className="text-xs text-neutral-400">
                                                        WhatsApp / Phone *
                                                    </Label>
                                                    <Input
                                                        id="whatsapp"
                                                        value={whatsapp}
                                                        onChange={(event) => setWhatsapp(event.target.value)}
                                                        placeholder="+91 7016179234"
                                                        required
                                                        className="border-white/10 bg-black/50 focus:border-accent"
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label htmlFor="company" className="text-xs text-neutral-400">
                                                        Company Name (Optional)
                                                    </Label>
                                                    <Input
                                                        id="company"
                                                        value={companyName}
                                                        onChange={(event) => setCompanyName(event.target.value)}
                                                        placeholder="SaaSNext Corp"
                                                        className="border-white/10 bg-black/50 focus:border-accent"
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label htmlFor="desc" className="text-xs text-neutral-400">
                                                        Project Brief (Optional)
                                                    </Label>
                                                    <Textarea
                                                        id="desc"
                                                        value={description}
                                                        onChange={(event) => setDescription(event.target.value)}
                                                        placeholder="Tell us about your project or business goals."
                                                        rows={3}
                                                        className="resize-none border-white/10 bg-black/50 focus:border-accent"
                                                    />
                                                </div>

                                                <Button
                                                    type="submit"
                                                    variant="accent"
                                                    disabled={isLoading}
                                                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-6 font-bold uppercase tracking-wider"
                                                >
                                                    {isLoading ? (
                                                        <>
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                            Locking Slot...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Send className="h-4 w-4" />
                                                            Book Service Slot
                                                        </>
                                                    )}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="booking-success"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="mx-auto max-w-xl"
                            >
                                <Card className="space-y-6 border-accent/20 bg-neutral-900/40 p-8 text-center backdrop-blur-2xl">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                                        <CheckCircle className="h-8 w-8" />
                                    </div>

                                    <div className="space-y-2">
                                        <h2 className="font-headline text-3xl font-bold text-white">
                                            Booking Confirmed!
                                        </h2>
                                        <p className="text-neutral-400">
                                            Your slot is officially locked. Here are your booking
                                            details.
                                        </p>
                                    </div>

                                    <div className="space-y-4 rounded-2xl border border-white/5 bg-black/60 p-6 text-left font-mono text-sm">
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-neutral-500">Booking ID:</span>
                                            <span className="font-bold text-accent">
                                                {bookingConfirmation.bookingId}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-neutral-500">Service:</span>
                                            <span className="max-w-[250px] truncate text-right text-white">
                                                {bookingConfirmation.service}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-neutral-500">Scheduled Date:</span>
                                            <span className="text-white">
                                                {formatDateLabel(bookingConfirmation.date)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-neutral-500">Time Slot:</span>
                                            <span className="text-white">
                                                {bookingConfirmation.timeSlot} (IST)
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-neutral-500">Client Name:</span>
                                            <span className="text-white">{bookingConfirmation.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-neutral-500">WhatsApp:</span>
                                            <span className="text-white">{bookingConfirmation.whatsapp}</span>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-accent/15 bg-accent/5 p-4 text-left text-xs leading-relaxed text-neutral-300">
                                        <p className="mb-1 font-bold uppercase tracking-wider text-accent">
                                            💡 What happens next?
                                        </p>
                                        <ul className="list-inside list-disc space-y-1">
                                            <li>A confirmation email is on its way to your inbox.</li>
                                            <li>Our automation engineer will review your project brief.</li>
                                            <li>We'll call you on WhatsApp to confirm the strategy sync.</li>
                                        </ul>
                                    </div>

                                    <div className="flex flex-col gap-3 pt-4 sm:flex-row">
                                        <Button asChild variant="accent" className="flex-1 rounded-xl py-5 font-bold">
                                            <Link href="/">Return to Homepage</Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="flex flex-grow items-center gap-2 rounded-xl border-white/10 py-5 font-bold hover:bg-white/5"
                                        >
                                            <a
                                                href="https://wa.me/917016179234"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <PhoneCall className="h-4 w-4" /> Whatsapp Support
                                            </a>
                                        </Button>
                                    </div>
                                </Card>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </>
    );
}
