import { redirect } from "next/navigation";

/** Sample dashboard has no password. /demo/login opens it directly. */
export default function DemoLoginPage() {
  redirect("/demo");
}
