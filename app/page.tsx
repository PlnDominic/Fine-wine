import Image from "next/image"
import Link from "next/link"
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google"
import styles from "./home.module.css"

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" })
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text" })

export default function LandingPage() {
  return (
    <div className={`${display.variable} ${text.variable} ${styles.page}`}>
      <header className={styles.header}>
        <p className={styles.brand}>Camp&apos;s Inputs</p>
      </header>

      <main className={styles.main}>
        <div>
          <h1 className={styles.title}>Manage Your Input Solutions</h1>
          <Link className={styles.signIn} href="/login">
            Sign In
          </Link>
        </div>

        <Image
          className={styles.photo}
          src="/images/hero-image.jpeg"
          alt="A woman in a black top and blue jeans, smiling outdoors and holding a green case and a white cloth"
          width={960}
          height={1280}
          priority
        />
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
