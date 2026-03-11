import { redirect } from "next/navigation";

export default function ConnectSuccessPage() {
  // Redirect to dashboard after successful onboarding
  redirect("/owner?connect=success");
}
