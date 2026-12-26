import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR, TERMS_VERSION } from "../_legal/details";
import { Contact, LegalPage } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Terms · traumadump",
  description: "The terms for using traumadump.",
};

export default function Terms() {
  return (
    <LegalPage title="Terms" version={TERMS_VERSION}>
      <p>
        These are the terms for using traumadump, an online diary operated by {OPERATOR}, an independent
        developer based in India. You agree to them when you accept them after signing in.
      </p>

      <h2>Not a crisis or healthcare service</h2>
      <p>
        traumadump is a private diary. It is not a medical, mental health, counselling or emergency
        service, and nothing here is medical or mental health advice.
      </p>
      <p>
        <b>Nobody is watching what you write.</b> Writing about an emergency will not alert anyone or
        bring help. If you or someone else is in danger, contact your local emergency number. You can
        find a free helpline near you at{" "}
        <a href="https://findahelpline.com" rel="noreferrer">
          findahelpline.com
        </a>
        .
      </p>

      <h2>Who can use it</h2>
      <p>You must be 18 or older. We ask you to confirm this before you start.</p>

      <h2>What’s yours and what’s ours</h2>
      <p>
        Everything you write stays yours. You give us permission to store, encrypt, decrypt and show
        your pages only as needed to run the diary for you. That permission ends when you delete them,
        apart from leftover copies waiting to expire. We don’t use your pages for advertising or to
        train AI.
      </p>
      <p>
        The traumadump name, design and software belong to their owners. Using the site doesn’t pass
        them to you.
      </p>

      <h2>Using it fairly</h2>
      <ul>
        <li>Keep your sign-in details to yourself. Anyone who signs in as you can read your diary.</li>
        <li>Don’t use the site to break the law.</li>
        <li>
          Don’t try to get into other people’s diaries, or overload the site with automated requests.
        </li>
      </ul>

      <h2>Suspending an account</h2>
      <p>
        We may suspend or close an account that breaks these terms or puts the site or its users at
        risk. Where we reasonably can and the law allows, we will tell you first and give you a chance
        to put it right. If you think we got it wrong, write to <Contact />.
      </p>

      <h2>When it isn’t available</h2>
      <p>
        We try to keep traumadump running and your pages safe, but we can’t promise it will never fail
        or be offline. Download your diary now and then, so you always have your own copy.
      </p>
      <p>
        As far as the law allows, the site comes without a guarantee, and we aren’t liable for lost pages
        or for the site being unavailable. Nothing here limits rights the law gives you.
      </p>

      <h2>Ending it</h2>
      <p>
        You can delete your diary and account at any time from your own page. If the site ever closes, we
        will do our best to give you notice and time to download your pages.
      </p>

      <h2>Changes</h2>
      <p>
        If these terms change in a way that matters, you will be asked to accept the new ones before you
        carry on writing.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of India, and disputes go to the competent courts in India.
        This doesn’t take away consumer or other rights that the law where you live gives you.
      </p>

      <h2>Questions</h2>
      <p>
        How your data is handled is on the <Link href="/privacy">privacy page</Link>. For anything else,
        write to <Contact />.
      </p>
    </LegalPage>
  );
}
