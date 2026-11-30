import { cache } from "react";
import { headers } from "next/headers";
import { auth as betterAuthInstance } from "./server";

export const auth = cache(async () => {
  return betterAuthInstance.api.getSession({ headers: headers() });
});
