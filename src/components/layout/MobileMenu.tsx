"use client";
import type { SiteIdentity, WebsiteContent } from "@/lib/site-editor/model";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import styles from "./MobileMenu.module.css";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  brand: SiteIdentity;
  navigation: WebsiteContent["navigation"];
}

export function MobileMenu({ isOpen, onClose, brand, navigation }: MobileMenuProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className={styles.backdrop}
          />

          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ type: "spring", damping: 24, stiffness: 180 }}
            className={styles.shell}
          >
            <div className={styles.topbar}>
              <Link href="/" onClick={onClose} className={styles.brand}>
                <Logo compact name={brand.name} src={brand.logo} />
                <span>{brand.name}</span>
              </Link>
              <button
                onClick={onClose}
                className={styles.closeButton}
                aria-label="Fermer le menu"
              >
                <X size={30} strokeWidth={2.4} />
              </button>
            </div>

            <nav className={styles.card}>
              {navigation.mobile.flatMap((item) => [item, ...(item.children ?? [])]).map((item) => (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  onClick={onClose}
                  className={`${styles.navLink} ${
                    isActive(item.href)
                      ? styles.navLinkActive
                      : ""
                  }`}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}

              <Link
                href="/signup"
                onClick={onClose}
                className={styles.applyButton}
              >
                Postuler
              </Link>
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
