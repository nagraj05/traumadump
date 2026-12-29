import type { Metadata } from "next";
import { OPERATOR, PRIVACY_VERSION } from "../_legal/details";
import { Contact, LegalPage } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy · traumadump",
  description: "What traumadump stores, who can see it, and how to delete it.",
};

// Every line here is a promise about what the app does. If you change how something is
// stored, logged, shared or deleted, change it here too, and bump PRIVACY_VERSION.
export default function Privacy() {
  return (
    <LegalPage title="Privacy" version={PRIVACY_VERSION}>
      <p>
        traumadump is an online diary operated by {OPERATOR}, an independent developer based in India.
        This page says what is stored about you, who could see it, and how to get rid of it. For
        questions or requests about your data, write to <Contact />.
      </p>

      <h2>What is stored</h2>
      <ul>
        <li>
          <b>Your pages.</b> Each one is encrypted before it goes into the database.
        </li>
        <li>
          <b>The dates you wrote on</b>, and when each page was first and last saved. These are not
          encrypted, because the calendar needs them.
        </li>
        <li>
          <b>Your account.</b> Your email address, your name if you give one, the badge you pick, and
          sign-in details such as devices and times.
        </li>
        <li>
          <b>Your agreement.</b> Which versions of the terms and this page you accepted, when, and that
          you said you are 18 or older.
        </li>
        <li>
          <b>A count of recent saves</b>, used to stop automated abuse.
        </li>
        <li>
          <b>Your theme and how you like your pages shown</b>, kept only in your own browser.
        </li>
      </ul>
      <p>
        We use this to run your diary, keep it secure and answer you when you write to us. Cookies keep
        you signed in. There are no adverts. We don’t sell your data, and we don’t use
        your pages to train AI.
      </p>

      <h2>Counting visits</h2>
      <p>
        We use Vercel Web Analytics to see how many people visit and which parts of the site they use,
        including the diary once you are signed in. For each page you open, it may record:
      </p>
      <ul>
        <li>the page and the time</li>
        <li>the site that sent you here, if any</li>
        <li>your rough location, such as your city</li>
        <li>your type of device, system and browser</li>
      </ul>
      <p>
        It never gets what you write, your name or your email address. If you open a diary page, it is
        told that a page was opened but not which date. It doesn’t use cookies. Vercel tells visitors
        apart with a code made from the request, which resets every day, so it can’t follow you from one
        day to the next.
      </p>

      <h2>What you write may be sensitive</h2>
      <p>
        Diary pages can hold very personal things: health, relationships, beliefs, or things that
        happened to you. We use them only to store them and show them back to you. Please think about
        what you record, especially about other people, and leave out details about them that you have
        no good reason to keep here.
      </p>

      <h2>How your diary is protected</h2>
      <p>
        Pages are encrypted before they are stored, and the key is kept outside the database. Someone
        who got hold of the database alone couldn’t read them, and other users can’t open your diary.
      </p>
      <p>
        We hold that key, not you. So traumadump is <b>not</b> end-to-end encrypted, and the operator is
        technically able to decrypt a page. We don’t read pages as part of running the site. We would
        open one only if you ask us to in order to help you, or if a valid legal order requires it.
      </p>

      <h2>Who else is involved</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">What it does here</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <a href="https://clerk.com/legal/privacy" rel="noreferrer">
                Clerk
              </a>
            </th>
            <td>Handles sign-in and stores your account.</td>
          </tr>
          <tr>
            <th scope="row">
              <a href="https://neon.com/privacy-policy" rel="noreferrer">
                Neon
              </a>
            </th>
            <td>Stores the encrypted pages, their dates, your agreement and the save count.</td>
          </tr>
          <tr>
            <th scope="row">
              <a href="https://vercel.com/legal/privacy-notice" rel="noreferrer">
                Vercel
              </a>
            </th>
            <td>
              Hosts the site and runs its code. Like any host, it sees technical details such as your IP
              address. It also counts visits, as described above.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        traumadump is operated from India, and the database is in the United States. These companies may
        also handle data in other countries. Where the law asks for safeguards when data moves between
        countries, we will put them in place.
      </p>

      <h2>How long it is kept</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">What</th>
            <th scope="col">How long</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Pages and their dates</th>
            <td>Until you delete the page or your account.</td>
          </tr>
          <tr>
            <th scope="row">Account, agreement and save count</th>
            <td>Until you delete your account.</td>
          </tr>
          <tr>
            <th scope="row">Database history</th>
            <td>
              Neon keeps recent changes so the database can be restored. Deleted data drops out of that
              history within 30 days.
            </td>
          </tr>
          <tr>
            <th scope="row">Sign-in and hosting logs</th>
            <td>For as long as Clerk and Vercel keep them, as their policies explain.</td>
          </tr>
          <tr>
            <th scope="row">Visit counts</th>
            <td>
              For as long as Vercel keeps them. They aren’t linked to your account, so deleting it
              doesn’t remove them.
            </td>
          </tr>
          <tr>
            <th scope="row">Emails you send us</th>
            <td>Until your question is dealt with, unless the law needs us to keep them longer.</td>
          </tr>
        </tbody>
      </table>

      <h2>Deleting your diary</h2>
      <p>
        “Delete everything” on your own page removes your pages and account from our live systems. It
        can’t be undone. Leftover copies, still encrypted, stay in the database history described above
        until they expire. We may keep something longer only where the law requires it.
      </p>

      <h2>Your rights</h2>
      <p>Depending on where you live, you may have the right to:</p>
      <ul>
        <li>see the personal data we hold about you, and get a copy</li>
        <li>correct anything that is wrong</li>
        <li>have it deleted</li>
        <li>withdraw your consent</li>
        <li>complain to us, and then to your data protection authority</li>
      </ul>
      <p>
        You can do most of this yourself: your own page lets you change your name, download your diary
        and delete everything. To withdraw consent, delete your account. We can’t keep a diary for you
        without storing it, so the diary goes too. For anything else, or to make a complaint, write to{" "}
        <Contact />.
      </p>

      <h2>If something goes wrong</h2>
      <p>
        If we learn of a breach that affects your data, we will look into it and act to contain it. We
        will tell you and the authorities where the law requires it.
      </p>

      <h2>Legal requests</h2>
      <p>
        We may have to hand over data when the law or a valid legal order requires it. Where we are
        allowed to, we will try to tell you first, and we will share no more than is required.
      </p>

      <h2>Under 18s</h2>
      <p>
        traumadump is for people aged 18 and older, and we ask everyone to confirm that before they
        start. We don’t knowingly keep data about anyone younger. If you think someone under 18 has an
        account, write to <Contact /> and we will look into it.
      </p>

      <h2>Changes</h2>
      <p>
        If this page changes in a way that matters, the date at the top changes and you will be asked to
        read and accept it before you carry on writing. You can still download or delete your diary if
        you’d rather not.
      </p>
    </LegalPage>
  );
}
