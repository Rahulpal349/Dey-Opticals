import React from 'react';
import Image from 'next/image';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Ban,
  MessageCircle,
  Hospital,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface Specialist {
  id: string;
  name: string;
  qualifications: string;
  designation: string;
  hospital: string;
  day: string;
  timeSlot: string;
  nextLabel: string;
  image: string;
  isOpen: boolean;
  highlights: string[];
  ctaLabel: string;
  footerStatus: string;
  whatsappMessage?: string;
}

const WHATSAPP_NUMBER = '917551808245';

const SPECIALISTS: Specialist[] = [
  {
    id: 'soumen-dandapath',
    name: 'Dr. Soumen Dandapath',
    qualifications: 'MBBS, DOMS',
    designation: 'Phaco Surgeon & Senior Consultant',
    hospital: 'S.N. Bajoria Memorial Eye Hospital, Bankura',
    day: 'Every Sunday',
    timeSlot: '11:30 AM – 1:00 PM',
    nextLabel: 'Next: Upcoming Sunday',
    image: '/specialist-soumen.jpg',
    isOpen: false,
    highlights: [
      'MBBS, DOMS Qualified Eye Surgeon',
      'Advanced Phacoemulsification Cataract Surgery',
      'Senior Consultant at S.N. Bajoria Eye Hospital',
    ],
    ctaLabel: 'Chamber Slots Full',
    footerStatus: 'Booking Closed',
  },
  {
    id: 'apurbo-kumar-patra',
    name: 'Optom. Apurbo Kumar Patra',
    qualifications: 'D.OPT, R.I.O., S.M.F.W.B.',
    designation: 'Consultant Clinical Optometrist',
    hospital: 'Kolkata Medical College & Hospital',
    day: 'Every Thursday',
    timeSlot: '9:30 AM – 11:00 AM',
    nextLabel: 'Next: Upcoming Thursday',
    image: '/specialist-apurbo.jpg',
    isOpen: true,
    highlights: [
      'D.OPT, R.I.O., S.M.F.W.B. Certified',
      'Kolkata Medical College & Hospital',
      'Computerized Refraction & Binocular Vision Check',
    ],
    ctaLabel: 'Book Appointment with Apurbo',
    footerStatus: 'Direct Clinic Confirmation',
    whatsappMessage:
      'Hi, I would like to book an appointment with Optom. Apurbo Kumar Patra (Every Thursday, 9:30 AM - 11:00 AM) at Dey Opticals.',
  },
];

export const SeniorEyeSpecialists: React.FC = () => {
  return (
    <section
      aria-labelledby="specialists-heading"
      className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 sm:mb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
            Clinical Eye Care
          </p>
          <div className="red-accent-bar my-1.5" />
          <h2
            id="specialists-heading"
            className="text-lg sm:text-2xl font-bold font-heading text-primary"
          >
            Consult Our Senior Eye Specialists
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-muted">
          Expert hospital-affiliated doctors &amp; clinical optometrists in chamber
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {SPECIALISTS.map((doc) => {
          const bookingHref = doc.whatsappMessage
            ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                doc.whatsappMessage
              )}`
            : null;

          return (
            <Card
              key={doc.id}
              className="relative overflow-hidden p-4 sm:p-6 flex flex-col h-full border border-gold/30 hover:border-gold/55 transition-shadow"
            >
              {/* Subtle top accent bar matching Dey Opticals luxury clinical palette */}
              <div
                className={`absolute inset-x-0 top-0 h-1 ${
                  doc.isOpen
                    ? 'bg-gradient-to-r from-emerald-500 via-gold to-signature'
                    : 'bg-gradient-to-r from-signature via-signature/80 to-gold'
                }`}
              />

              {/* Top Profile Row */}
              <div className="flex items-start gap-3.5 sm:gap-4 mb-4 pt-1">
                <div className="relative w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] rounded-2xl overflow-hidden bg-white border border-gold/35 shadow-sm shrink-0">
                  <Image
                    src={doc.image}
                    alt={doc.name}
                    fill
                    sizes="(max-width: 640px) 76px, 92px"
                    className="object-cover object-top"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        doc.isOpen
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-signature/10 text-signature border-signature/20'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          doc.isOpen ? 'bg-emerald-500' : 'bg-signature'
                        }`}
                      />
                      {doc.isOpen ? 'Booking Open' : 'Chamber Full'}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-signature/10 text-signature border border-signature/15">
                      {doc.day}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-base sm:text-lg text-primary leading-snug">
                    {doc.name}
                  </h3>
                  <p className="text-xs font-bold text-signature tracking-wide mt-0.5">
                    {doc.qualifications}
                  </p>
                  <p className="text-xs sm:text-sm text-muted font-medium mt-0.5">
                    {doc.designation}
                  </p>
                  <p className="inline-flex items-start gap-1.5 text-xs text-muted mt-1.5 leading-snug">
                    <Hospital className="w-3.5 h-3.5 text-signature shrink-0 mt-0.5" />
                    <span>{doc.hospital}</span>
                  </p>
                </div>
              </div>

              {/* Chamber Schedule Strip */}
              <div className="rounded-2xl bg-ivory/95 border border-gold/25 px-3.5 py-3 mb-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-gold/30 flex items-center justify-center shrink-0 shadow-xs">
                  <Calendar className="w-4 h-4 text-signature" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-primary">
                    <span className="font-bold">{doc.day}</span>{' '}
                    <span className="text-muted font-medium ml-1">
                      {doc.timeSlot}
                    </span>
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-signature mt-0.5">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>{doc.nextLabel}</span>
                  </p>
                </div>
              </div>

              {/* Credential & Service Pills */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {doc.highlights.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded-full bg-soft/90 border border-primary/10 text-[11px] sm:text-xs font-medium text-primary/90"
                  >
                    {item}
                  </span>
                ))}
              </div>

              {/* Action CTA + Footer Status pushed cleanly to card bottom */}
              <div className="mt-auto space-y-3">
                {doc.isOpen && bookingHref ? (
                  <a
                    href={bookingHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-full bg-[#16874A] hover:bg-[#12703d] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{doc.ctaLabel}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full h-11 rounded-full bg-soft text-muted border border-primary/10 font-semibold text-sm flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0 opacity-70" />
                    <span>{doc.ctaLabel}</span>
                  </button>
                )}

                <div className="flex items-center justify-between text-xs pt-2 border-t border-gold/20">
                  <span className="inline-flex items-center gap-1.5 text-muted font-medium">
                    {doc.isOpen ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <Ban className="w-3.5 h-3.5 text-signature shrink-0" />
                    )}
                    <span>{doc.footerStatus}</span>
                  </span>
                  <span className="font-semibold text-signature">
                    Zero Waiting
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
