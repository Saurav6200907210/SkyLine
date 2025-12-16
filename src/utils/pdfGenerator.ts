import jsPDF from 'jspdf';
import { BookingWithFlight } from '@/hooks/useBookings';

export const generateTicketPDF = (booking: BookingWithFlight): Blob => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [210, 100],
  });

  // Background gradient effect (simulated with rectangles)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 100, 'F');

  // Accent stripe
  doc.setFillColor(0, 210, 255);
  doc.rect(0, 0, 8, 100, 'F');

  // Header section
  doc.setFillColor(30, 41, 59);
  doc.rect(8, 0, 202, 25, 'F');

  // Airline name
  doc.setTextColor(0, 210, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.flights.airline.toUpperCase(), 20, 15);

  // Boarding Pass label
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('BOARDING PASS', 170, 12);
  doc.setFontSize(8);
  doc.text('E-TICKET', 170, 18);

  // PNR
  doc.setFillColor(0, 210, 255);
  doc.roundedRect(140, 6, 25, 10, 2, 2, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.pnr, 152.5, 12.5, { align: 'center' });

  // Main content area
  // Passenger name
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('PASSENGER', 20, 35);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.passenger_name.toUpperCase(), 20, 43);

  // Flight info
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('FLIGHT', 120, 35);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.flights.flight_id, 120, 43);

  // Route section
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('FROM', 20, 55);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.flights.departure_city.toUpperCase(), 20, 65);

  // Arrow
  doc.setTextColor(0, 210, 255);
  doc.setFontSize(20);
  doc.text('→', 85, 65);

  // To
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('TO', 100, 55);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.flights.arrival_city.toUpperCase(), 100, 65);

  // Footer section
  doc.setFillColor(30, 41, 59);
  doc.rect(8, 78, 202, 22, 'F');

  // Booking date
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('BOOKING DATE', 20, 86);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(
    new Date(booking.booked_at).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).toUpperCase(),
    20,
    93
  );

  // Price
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('AMOUNT PAID', 155, 86);
  doc.setTextColor(0, 210, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`₹${booking.final_price.toLocaleString('en-IN')}`, 155, 94);

  // Surge indicator
  if (booking.surge_applied) {
    doc.setFillColor(239, 68, 68);
    doc.roundedRect(100, 84, 30, 10, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.text('SURGE +10%', 115, 90.5, { align: 'center' });
  }

  // Barcode simulation
  doc.setFillColor(255, 255, 255);
  for (let i = 0; i < 30; i++) {
    const width = Math.random() > 0.5 ? 1 : 2;
    doc.rect(60 + i * 2.5, 84, width, 12, 'F');
  }

  return doc.output('blob');
};

export const downloadTicketPDF = (booking: BookingWithFlight) => {
  const blob = generateTicketPDF(booking);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `SkyLine_Ticket_${booking.pnr}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
};

export const uploadTicketToStorage = async (
  supabase: any,
  userId: string,
  pnr: string,
  booking: BookingWithFlight
): Promise<string | null> => {
  try {
    const blob = generateTicketPDF(booking);
    const filePath = `${userId}/${pnr}.pdf`;

    const { error } = await supabase.storage
      .from('tickets')
      .upload(filePath, blob, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (error) {
      console.error('Error uploading ticket:', error);
      return null;
    }

    const { data } = supabase.storage.from('tickets').getPublicUrl(filePath);
    return data.publicUrl;
  } catch (err) {
    console.error('Error generating/uploading ticket:', err);
    return null;
  }
};
