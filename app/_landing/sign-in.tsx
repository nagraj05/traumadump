"use client";

import { SignInButton } from "@clerk/nextjs";
import type { ComponentProps } from "react";

/** Opens Clerk's sign-in modal, then carries on to the diary. */
export function SignIn(props: ComponentProps<"button">) {
  return (
    <SignInButton
      mode="modal"
      forceRedirectUrl="/deardiary"
      signUpForceRedirectUrl="/deardiary"
    >
      <button type="button" {...props} />
    </SignInButton>
  );
}
