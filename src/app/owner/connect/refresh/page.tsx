import { redirect } from "next/navigation";

export default function ConnectRefreshPage() {
  // Redirect back to dashboard to try again
  redirect("/owner?connect=retry");
}
