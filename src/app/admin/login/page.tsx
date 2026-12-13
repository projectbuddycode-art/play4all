import { supabasePublicConfig } from "@/lib/supabase/env";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  const { configured } = supabasePublicConfig();
  return <LoginForm liveReady={configured} />;
}
