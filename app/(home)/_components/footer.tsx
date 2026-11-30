import React from "react";
import Logo from "@/components/logo";
function Footer() {
  return (
    <footer className="flex w-full justify-between h-16 items-center">
      <Logo className="text-xl sm:text-2xl" />
      <p className="text-center text-xs sm:text-sm text-primary-foreground">
        Copyright &copy; {new Date().getFullYear()}. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
