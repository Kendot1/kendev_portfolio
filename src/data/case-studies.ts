import type { Preview } from "@/components/utilities/ProjectPreview";

export const caseStudies: Record<string, {
  title: string;
  label: string;
  summary: string;
  demo: string;
  views: readonly Preview[];
  sections: readonly { title: string; text: string }[];
}> = {
  foodcast: {
    title: "FOODCAST",
    label: "01 / Thesis · Food-price forecasting",
    summary: "Explore historical retail prices and machine-learning forecasts for agri-fishery products in Metro Manila.",
    demo: "https://foodcastt.vercel.app/",
    views: [
      { label: "Forecast chart", src: "/projects/foodcast-forecast.webp", alt: "Daily price chart for local avocado. A solid dark line shows observed prices; a dashed line shows the forecast.", caption: "Local avocado prices fell sharply and later rebounded. The selected observation is ₱178.65 per kg on August 6, 2026; the dashed forecast is separate from the solid line of recorded prices." },
      { label: "Market map", src: "/projects/foodcast-market-map.webp", alt: "FOODCAST’s map shows Metro Manila’s boundary and market locations next to a searchable list.", caption: "The NCR Market Locator pairs map pins with a searchable list of public markets." },
    ],
    sections: [
      { title: "The NCR market data", text: "FOODCAST uses the Philippine Department of Agriculture’s Bantay Presyo retail market bulletins for the National Capital Region. A forecast represents a particular commodity and variant, with its origin and unit kept intact so different price series don’t get mixed." },
      { title: "How I evaluated the forecasts", text: "I used chronological validation to select model checkpoints and blend weights. For retrospective comparisons, I matched predictions to observed prices by commodity, forecast origin, target date, horizon, and lead. I compared LightGBM, LSTM, and hybrid predictions against persistence (carrying the latest observed price forward), using MAE, RMSE, and MAPE for daily, weekly, and monthly forecasts. These archived comparisons are retrospective research, not an independent estimate of live accuracy." },
      { title: "What I built", text: "I led development for the thesis project. I built the Next.js interface for exploring prices and forecasts, the Python workflows for generating and evaluating predictions, and the Supabase integration that connects the market data and saved forecasts to the app." },
    ],
  },
  "supremo-barber": {
    title: "Supremo Barber",
    label: "02 / Appointment booking",
    summary: "A booking system for a barbershop in Novaliches, with separate workspaces for customers, barbers, and admins.",
    demo: "https://supremobarber.vercel.app/",
    views: [
      { label: "Services and pricing", src: "/projects/supremo-barber-services.webp", alt: "Supremo Barber service cards list a price, duration, and Book button for each service.", caption: "Customers can compare service prices and durations before starting a booking." },
      { label: "Booking entry", src: "/projects/supremo-barber-home.webp", alt: "Supremo Barber’s homepage shows a Book an appointment button, the shop’s location, and opening hours.", caption: "Customers can start a booking from the homepage. The live demo asks them to sign in or register before choosing an appointment." },
    ],
    sections: [
      { title: "Customers", text: "Customers browse services and prices, choose a barber and an available time, and review their appointments. The public booking flow shows the service duration and the required deposit before checkout." },
      { title: "Barbers", text: "Barbers use their own workspace to review appointments, manage their schedules and profiles, and view earnings." },
      { title: "Admins", text: "Admins oversee bookings and shop operations, including services, staff, payment verification, and reporting." },
      { title: "What I built", text: "I worked on the React interfaces for the booking flow and role-based workspaces, and on the scheduling rules shared by the browser and the Supabase backend." },
    ],
  },
};
