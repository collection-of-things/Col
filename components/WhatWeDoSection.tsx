import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/components/Link";
import { repo } from "@/lib/repo";
import styles from "./HomePage.module.css";

const steps = [
  {
    title: "Catalogue the source",
    text: "Each library gets one canonical page: website, repository, docs, and stacks.",
  },
  {
    title: "Check the components",
    text: "Component names and links are verified against the library's own documentation.",
  },
  {
    title: "Keep it current",
    text: "Releases, additions, and contributor requests move through the public roadmap.",
  },
] as const;

/** "What we do": the three jobs behind the catalogue, and the way to join in. */
export function WhatWeDoSection() {
  return (
    <section id="what-we-do" className={styles.section} aria-labelledby="what-we-do-title">
      <div className={styles.sectionInner}>
        <div className={styles.workLayout}>
          <div className={`${styles.sectionHead} ${styles.workHead} ${styles.reveal}`}>
            <h2 id="what-we-do-title">What we do</h2>
            <p>Col is a source index, not a package. Every page sends you to the library that owns the code.</p>
          </div>

          <ol className={`${styles.workGrid} ${styles.reveal}`}>
            {steps.map((step, index) => (
              <li key={step.title} className={styles.workStep}>
                <span className={styles.stepIndex}>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.workFoot}>
          <p>Read how entries are added, checked, and kept current.</p>
          <div>
            <Link to="/docs" className={styles.primaryButton}>
              Read the docs
              <ArrowRight aria-hidden />
            </Link>
            <a href={repo.newIssue} target="_blank" rel="noopener noreferrer" className={styles.secondaryButton}>
              <span className={styles.secondaryLabel}>Request a library</span>
              <ArrowUpRight aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
