import Cta from "../components/landing/Cta";
import Faq from "../components/landing/Faq";
import Features from "../components/landing/Features";
import Footer from "../components/landing/Footer";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import Navbar from "../components/landing/Navbar";
import Roles from "../components/landing/Roles";
import Security from "../components/landing/Security";

export default function Landing() {
  return (
    <>
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <Navbar />
      <main id="contenu">
        <Hero />
        <Features />
        <HowItWorks />
        <Roles />
        <Security />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  );
}