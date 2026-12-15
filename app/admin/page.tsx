import { getBookings } from "@/lib/bookings";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Bookings | Clyde Spoke Glasgow",
  description: "View and manage mobile bike repair bookings across Glasgow.",
};

export default async function AdminPage() {
  const bookings = await getBookings();
  return <AdminDashboard initialBookings={bookings} />;
}
