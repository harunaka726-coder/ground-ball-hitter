import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-[var(--md-on-surface)]">
      <header className="border-b border-[var(--md-outline-variant)] px-4 py-4">
        <Link href="/" className="text-lg font-medium">
          Ground-ball Hitter
        </Link>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-36 pt-8 prose-sm">
        <PrivacyBody />
      </main>
      <SiteFooter showAd />
    </div>
  );
}

function PrivacyBody() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-[var(--md-on-surface)]">
      <h1 className="text-2xl font-medium">Privacy Policy</h1>
      <p className="text-[var(--md-on-surface-variant)]">
        Last updated: December 9, 2026
      </p>
      <p>
        This Privacy Policy describes how Ground-ball Hitter (“the App”, “we”,
        “us”) handles information when you use the App. The App is operated by
        Haru Nakajima.
      </p>

      <section className="space-y-2">
        <h2 className="text-base font-medium">1. Overview</h2>
        <p>
          The current prototype primarily stores content on your device
          (for example via browser local storage). When we introduce accounts
          (e.g. via Supabase) or advertising partners, this Policy will continue
          to govern how personal data is processed.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">2. Information we process</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Content you submit: photos, optional location labels, notes, texture
            tags, and related metadata you choose to provide.
          </li>
          <li>
            Device / usage data: language preference, basic app interactions,
            and technical logs needed to operate or improve the App.
          </li>
          <li>
            Account data (when enabled): email, display name, authentication
            identifiers from our auth provider.
          </li>
          <li>
            Advertising / analytics data (when ads are enabled): cookie or
            advertising IDs, approximate location derived by ad partners, and
            interaction with ad placements, subject to partner policies and
            applicable consent requirements.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">3. How we use information</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>To provide, maintain, and improve the App</li>
          <li>To display your posts and social features (likes, saves, shares)</li>
          <li>To show advertising and measure ad performance</li>
          <li>To prevent abuse, debug issues, and secure the service</li>
          <li>To communicate about the App when you contact us</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">4. Advertising</h2>
        <p>
          The App may display third-party advertisements. Ad networks may use
          cookies, device identifiers, or similar technologies to deliver and
          measure ads, including interest-based advertising where permitted by
          law. You may be able to manage ad personalization through your device
          or browser settings, and through mechanisms offered by ad partners
          (such as industry opt-out pages where available).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">5. Sharing</h2>
        <p>
          We may share information with service providers (hosting, analytics,
          authentication, advertising) who process data on our behalf; when
          required by law; or in connection with a merger, acquisition, or asset
          transfer. We do not sell your personal information as a standalone
          product.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">6. Retention</h2>
        <p>
          Prototype data stored locally remains until you clear site data or
          reset the App. Server-side account and content data (when enabled)
          will be retained as long as needed to provide the service or as
          required by law. You may request deletion of account-associated data
          via the contact form below.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">7. International transfers</h2>
        <p>
          If we or our providers process data in other countries, we will take
          steps designed to protect information in accordance with this Policy
          and applicable law.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">8. Children</h2>
        <p>
          The App is not directed to children under 13 (or the minimum age
          required in your jurisdiction). We do not knowingly collect personal
          information from children.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">9. Your choices</h2>
        <p>
          Depending on your location, you may have rights to access, correct,
          delete, or restrict processing of personal data, or to object to
          certain processing (including personalized ads where applicable).
          Contact us to exercise these rights.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">10. Changes</h2>
        <p>
          We may update this Policy from time to time. The “Last updated” date
          at the top will reflect material changes. Continued use of the App
          after changes means you accept the updated Policy.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-medium">11. Contact</h2>
        <p>
          Questions about this Policy:{" "}
          <a
            className="text-[var(--md-primary)] underline"
            href="https://forms.gle/LWqFmBoFtzxS328KA"
            target="_blank"
            rel="noopener noreferrer"
          >
            Contact form
          </a>
        </p>
      </section>

      <section id="terms" className="space-y-4 border-t border-[var(--md-outline-variant)] pt-8">
        <h1 className="text-2xl font-medium">Terms of Use</h1>
        <p className="text-[var(--md-on-surface-variant)]">
          Last updated: December 9, 2026
        </p>
        <p>
          By using Ground-ball Hitter, you agree to these Terms. If you do not
          agree, do not use the App.
        </p>
        <div className="space-y-2">
          <h2 className="text-base font-medium">1. The service</h2>
          <p>
            The App lets users share nadir photos of ground surfaces. Content
            may be shown publicly worldwide.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-medium">2. Your content</h2>
          <p>
            You keep rights to content you post and grant us a license to
            operate the App. Do not post illegal or harmful material. We may
            remove content or restrict access.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-medium">3. Acceptable use</h2>
          <p>
            Do not spam, impersonate others, or abuse hide/block/report tools.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-medium">4. Advertising</h2>
          <p>
            The App may show third-party ads subject to partner policies.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-medium">5. Disclaimers</h2>
          <p>The App is provided “as is” without warranties.</p>
        </div>
        <p>© 2026 Haru Nakajima</p>
      </section>
    </article>
  );
}
