import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { WebsiteBlock } from "@/lib/site-editor/model";
import styles from "./SiteBlocks.module.css";

export function SiteBlocks({ blocks }: { blocks: WebsiteBlock[] }) {
  return blocks.map((block) => (
    <section key={block.id} className={styles.section} aria-labelledby={`site-block-${block.id}`}>
      <div className={styles.inner} data-image={Boolean(block.image)}>
        <div className={styles.copy}>
          <h2 id={`site-block-${block.id}`}>{block.title}</h2>
          {block.text && <p>{block.text}</p>}
          {block.action.href && <Link className={styles.action} href={block.action.href}>{block.action.label}<ArrowUpRight size={17} aria-hidden="true" /></Link>}
        </div>
        {block.image && <div className={styles.image}><Image unoptimized src={block.image} fill sizes="(max-width: 700px) 100vw, 42vw" alt="" /></div>}
      </div>
    </section>
  ));
}
