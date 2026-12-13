"use client";

import { createContext, useContext } from "react";
import { COPY } from "./copy";

export type CrmMode = "live" | "demo";
export type CrmBasePath = "/admin" | "/demo";

type Value = {
  mode: CrmMode;
  basePath: CrmBasePath;
  email: string;
};

const Ctx = createContext<Value>({ mode: "live", basePath: "/admin", email: "" });

export function CrmProvider({
  mode,
  basePath,
  email,
  children,
}: Value & { children: React.ReactNode }) {
  return <Ctx.Provider value={{ mode, basePath, email }}>{children}</Ctx.Provider>;
}

export function useCrm() {
  return useContext(Ctx);
}

export function demoBlockedMessage() {
  return COPY.demo.blocked;
}
