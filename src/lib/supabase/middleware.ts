import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isOwnerEmail, supabasePublicConfig } from "./env";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, anonKey, configured } = supabasePublicConfig();
  const path = request.nextUrl.pathname;
  const isAdmin = path.startsWith("/admin");
  const isLogin = path === "/admin/login";
  const isAdminApi = path.startsWith("/api/admin");

  if (!isAdmin && !isAdminApi) return response;

  if (!configured) {
    if (isAdminApi) {
      return NextResponse.json({ error: "CRM is not configured." }, { status: 503 });
    }
    if (!isLogin) {
      const login = request.nextUrl.clone();
      login.pathname = "/admin/login";
      login.searchParams.set("setup", "1");
      return NextResponse.redirect(login);
    }
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const owner = Boolean(user && isOwnerEmail(user.email));

  if (isAdminApi && !owner) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (isAdmin && !isLogin && !owner) {
    const login = request.nextUrl.clone();
    login.pathname = "/admin/login";
    login.searchParams.set("next", path);
    return NextResponse.redirect(login);
  }

  if (isLogin && owner) {
    const home = request.nextUrl.clone();
    home.pathname = "/admin";
    home.search = "";
    return NextResponse.redirect(home);
  }

  return response;
}
