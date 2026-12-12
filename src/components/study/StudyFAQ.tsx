"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { FAQ } from "@/types";
import styles from "./StudyPage.module.css";

export function StudyFAQ({ items }: { items: FAQ[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <section className={styles.contentSection} aria-labelledby="study-faq-title">
      <div className={styles.shell}>
        <header className={styles.sectionHeading}>
          <h2 id="study-faq-title">Questions fréquentes</h2>
        </header>
        <div className={styles.faqList}>
          {items.map((faq, index) => {
            const isOpen = index === activeIndex;
            const answerId = "study-faq-answer-" + index;
            return (
              <div className={styles.faqItem} key={faq.question}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setActiveIndex(isOpen ? null : index)}
                  >
                    {faq.question}
                    {isOpen ? <Minus size={19} aria-hidden="true" /> : <Plus size={19} aria-hidden="true" />}
                  </button>
                </h3>
                <p className={styles.faqAnswer} id={answerId} hidden={!isOpen}>
                  {faq.answer}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
