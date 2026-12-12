import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { routes } from "@/constants/routes";
import styles from "../legal-pages.module.css";

const defaultMetadata = {
  title: "Questions fréquentes | Land Travel",
  description: "Trouvez des réponses sur les études à l’étranger, le tourisme, l’Omra et la prise de contact.",
};

export const generateMetadata = () => websiteMetadata("faq", defaultMetadata);

export default async function FaqPage() {
  const { pages, faqs: groups } = await readWebsite();
  const copy = pages.faq;
  const topics = [
    { id: "agence", title: "L’agence", items: groups.home },
    { id: "etudes", title: "Études à l’étranger", items: groups.study },
    { id: "tourisme", title: "Tourisme", items: groups.tourism },
    { id: "omra", title: "Omra", items: groups.omra },
    { id: "contact", title: "Contact et rendez-vous", items: groups.contact },
  ].filter(({ items }) => items.length > 0);

  return (
    <main className={styles.page}>
      <div className={styles.reading}>
        <h1 className={styles.title}>{copy.title || "Questions fréquentes"}</h1>
        <p className={styles.intro}>{copy.description || "Choisissez un sujet pour trouver les réponses sur les services et les démarches."}</p>
        <nav className={styles.topicNav} aria-label="Sujets de la FAQ">
          {topics.map((topic) => <a key={topic.id} href={"#" + topic.id}>{topic.title}</a>)}
        </nav>
        {topics.map((topic) => (
          <section className={styles.faqGroup} key={topic.id} id={topic.id} aria-labelledby={topic.id + "-heading"}>
            <h2 id={topic.id + "-heading"}>{topic.title}</h2>
            {topic.items.map((faq) => (
              <details key={faq.question} className={styles.question}>
                <summary>{faq.question}<ChevronDown size={18} aria-hidden="true" /></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </section>
        ))}
        <Link className={styles.action} href={routes.contact}>Poser une autre question <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <SiteBlocks blocks={copy.blocks} />
    </main>
  );
}
