import Link from "next/link";
import {
  Mail,
  Phone,
} from "lucide-react";
import { socialItems } from "./social-items";

const BRAND_NAME = "Ramailo Pokhara.com";

const infoLinks = [
  { label: "हाम्रो बारेमा", href: "/about-us" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "हाम्रो टिम", href: "/our-team" },
  { label: "सम्पर्क", href: "/contact" },
  { label: "युनिकोड", href: "/unicode" },
] as const;

const masthead = [
  { label: "संयोजक", value: "संजय अधिकारी" },
  { label: "निर्देशक प्रकाशन", value: "रामकृष्ण अधिकारी" },
  { label: "संवाददाता", value: "कुशल अधिकारी, कुसुम अधिकारी" },
] as const;

const contactDetails = [
  {
    label: "ईमेल",
    value: "ramilopokhara66@gmail.com",
    href: "mailto:ramilopokhara66@gmail.com",
    icon: Mail,
  },
  {
    label: "फोन",
    value: "९८०६६७०७०६ / 9806670706",
    href: "tel:9806670706",
    icon: Phone,
  },
  {
    label: "फोन",
    value: "९८४६०३०२०१ / 9846030201",
    href: "tel:9846030201",
    icon: Phone,
  },
] as const;

function FooterColumnTitle({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <p className="font-devanagari text-base font-bold text-white">
      {children}
    </p>
  );
}
export async function SiteFooter() {

  return (
    <footer className="mt-auto border-t-4 border-[var(--public-accent)] bg-[var(--public-accent)] text-[var(--public-background)]">
      <div className="public-container py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-2 md:gap-10 md:text-left xl:grid-cols-4">
          <section className="col-span-2 flex flex-col items-center gap-5 md:col-span-1 md:items-start xl:pr-6 xl:border-r xl:border-white/10">
            <div>
              <p className="font-devanagari text-2xl font-black tracking-[-0.03em] text-white sm:text-3xl">
                रमाइलो पोखरा<span className="text-white">.com</span>
              </p>
              <p className="mt-3 max-w-xs text-[15px] md:text-base leading-6 text-white/80">
                पोखराबाट विश्वसनीय समाचार, समुदायका आवाज र ताजा अपडेट।
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
              {socialItems.map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/5 text-white transition hover:border-[var(--public-accent)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>


          <nav
            aria-label="फुटर जानकारी लिङ्क"
            className="xl:px-6 xl:border-r xl:border-white/10"
          >
            <FooterColumnTitle>लिङ्कहरु</FooterColumnTitle>
            <ul className="mt-5 grid gap-3 text-[15px] md:text-base">
              {infoLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/80 no-underline transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className="xl:px-6 xl:border-r xl:border-white/10">
            <FooterColumnTitle>सम्पादकीय टोली</FooterColumnTitle>
            <dl className="mt-5 space-y-4 text-[15px] md:text-base">
              {masthead.map((item) => (
                <div key={item.label}>
                  <dt className="text-[15px] md:text-base font-semibold tracking-[0.08em] text-white/80 uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 leading-6 text-white/90">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="xl:pl-6">
            <FooterColumnTitle>सम्पर्क</FooterColumnTitle>
            <div className="mt-5 text-[15px] md:text-base">
              <p className="text-[15px] md:text-base font-semibold tracking-[0.08em] text-white/80 uppercase">
                 जिल्ला प्रशासन कार्यालय कास्की
              </p>
              <p className="mt-1 leading-6 text-white/90">
                दर्ता नं. २४४/०६५/०६६
              </p>
            </div>
            <ul className="mt-4 space-y-4 text-[15px] md:text-base">
              {contactDetails.map(({ label, value, href, icon: Icon }) => (
                <li key={value}>
                  <a
                    href={href}
                    className="flex items-start justify-center gap-3 text-white/80 no-underline transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:justify-start"
                  >
                    <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span>
                      <span className="block text-[15px] md:text-base font-semibold tracking-[0.08em] text-white/80 uppercase">
                        {label}
                      </span>
                      <span className="mt-1 block break-all leading-6 text-white/90">
                        {value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-[15px] md:text-base text-white/80 sm:flex-row sm:text-left">
          <p>© 2026 {BRAND_NAME} — सर्वाधिकार सुरक्षित</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-end">
            <Link
              href="/privacy-policy"
              className="text-white/80 no-underline transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-white/80 no-underline transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
