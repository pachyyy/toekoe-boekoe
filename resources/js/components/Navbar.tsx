'use client';

import * as React from "react";
import { Link, usePage } from "@inertiajs/react";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { ShoppingCart, MessageSquare } from "lucide-react";

export function Navbar() {
  const { auth } = usePage().props as any; // Access auth prop

  const handleBookListClick = (e: React.MouseEvent) => {
    if (!auth.user) {
      e.preventDefault(); // Prevent default navigation
      alert("Please log in to view the book list.");
      window.location.href = "/login"; // Redirect to login page
    }
  };

  return (
    <NavigationMenu className="z-50 min-w-full justify-between p-4 border-b">
      <div className="flex items-center text-white">
        <Link href="/" className="text-xl font-bold">
          Toekoe Boekoe
        </Link>
      </div>

      <NavigationMenuList className="flex-grow justify-center text-white">
        <NavigationMenuItem>
          <Link href="/" className={navigationMenuTriggerStyle() + " no-hover"}>
            Home
          </Link>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <Link href="/about" className={navigationMenuTriggerStyle() + " no-hover"}>
            About
          </Link>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <Link
            href="/books"
            onClick={handleBookListClick}
            className={navigationMenuTriggerStyle() + " no-hover"}
          >
            Book List
          </Link>
        </NavigationMenuItem>
      </NavigationMenuList>

      <div className="flex items-center space-x-2">
        {auth.user ? (
          <>
            <Button asChild>
              <Link href="/cart">
                <ShoppingCart />
              </Link>
            </Button>
            <Button asChild>
              <Link href="/chat">
                <MessageSquare />
              </Link>
            </Button>
            <Button asChild>
              <Link href="/logout" method="post" as="button">
                Logout
              </Link>
            </Button>
          </>
        ) : (
          <>
            <Button asChild>
              <Link href="/login">
                Login
              </Link>
            </Button>
            <Button asChild>
              <Link href="/register">
                Register
              </Link>
            </Button>
          </>
        )}
      </div>
    </NavigationMenu>
  );
}
