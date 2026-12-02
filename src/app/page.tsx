import { redirect } from "next/navigation";

// The dashboard itself sends logged-out admins to /login.
export default function Home() {
  redirect("/dashboard");
}
