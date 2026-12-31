import Image from "next/image"
import Link from "next/link"
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google"
import styles from "./home.module.css"

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" })
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text" })

// The four jobs, laid out as the lines of a sales slip. Each whole line is a link.
const jobs = [
  { href: "/sales", name: "Sales", detail: "Record and track every sale" },
  { href: "/clients", name: "Clients", detail: "Keep client details in one place" },
  { href: "/payments", name: "Payments", detail: "Log what has been paid" },
  { href: "/documents", name: "Documents", detail: "Store invoices and receipts" },
]

export default function LandingPage() {
  return (
    <div className={`${display.variable} ${text.variable} ${styles.page}`}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>

      <header className={styles.header}>
        <p className={styles.brand}>Camp&apos;s Inputs</p>
        <Link className={styles.signIn} href="/login">
          Sign In
        </Link>
      </header>

      <main id="main" className={styles.main}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Manage Your Input Solutions</h1>
          <p className={styles.lead}>
            Track sales, manage clients, handle payments, and store documentation for your input supply business.
          </p>
          <Link className={styles.start} href="/login">
            Get Started
          </Link>
        </div>

        <div className={styles.scene}>
          <Image
            className={styles.photo}
            src="/images/hero-image.jpeg"
            alt="A woman in a black top and blue jeans, smiling outdoors and holding a green case and a white cloth"
            width={960}
            height={1280}
            priority
          />
          <nav className={styles.book} aria-labelledby="book-title">
            <div className={styles.slip}>
              <h2 id="book-title" className={styles.slipTitle}>
                Your sales book
              </h2>
              <ul>
                {jobs.map((job) => (
                  <li key={job.href}>
                    <Link className={styles.line} href={job.href} prefetch={false}>
                      <span className={styles.lineName}>{job.name}</span>
                      <span className={styles.lineDetail}>{job.detail}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </main>

      <footer className={styles.footer}>
        Developed by:{" "}
        <a href="https://www.ecstasytechnologies.com" target="_blank" rel="noopener noreferrer">
          Ecstasy Technologies
        </a>
      </footer>
    </div>
  )
}
