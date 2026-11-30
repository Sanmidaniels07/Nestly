import Link from "next/link";

import { PERISHABLE_REPORT_HOURS, RETURN_WINDOW_DAYS } from "@/src/lib/legal";

// Articles at /blog/{slug}: honest answers to what people in Nigeria search
// for before buying from (or selling to) strangers online. Everything said
// about Nestly must match what the app does today - no invented numbers,
// no testimonials.

export interface ArticleSection {
  heading: string;
  body: React.ReactNode;
}

export interface Article {
  slug: string;
  title: string;
  /** Search result / link preview text (keep under ~160 characters). */
  description: string;
  audience: "Buyers" | "Sellers";
  published: string; // YYYY-MM-DD
  updated?: string;
  minutes: number;
  intro: React.ReactNode;
  sections: ArticleSection[];
  /** Also published as FAQ structured data, so answers are plain text. */
  faqs: { q: string; a: string }[];
  cta: { label: string; href: string; text: string };
}

const P = ({ children }: { children: React.ReactNode }) => <p>{children}</p>;
const List = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="list-disc space-y-2 pl-5 marker:text-violet-500">
    {items.map((item, i) => (
      <li key={i}>{item}</li>
    ))}
  </ul>
);
const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="font-semibold text-violet-700 underline-offset-2 hover:underline dark:text-violet-300">
    {children}
  </Link>
);

export const ARTICLES: Article[] = [
  {
    slug: "avoid-online-vendor-scams-nigeria",
    title: "How to avoid online vendor scams in Nigeria",
    description:
      "The warning signs of a fake online vendor, the questions to ask before you pay, and what to do if something goes wrong - a practical guide for Nigerian shoppers.",
    audience: "Buyers",
    published: "2026-11-30",
    minutes: 6,
    intro: (
      <P>
        Buying from Instagram, WhatsApp and TikTok vendors is how a lot of Nigerians shop - and most vendors are honest people running real small
        businesses. But &quot;what I ordered vs what I got&quot; and &quot;vendor has blocked me&quot; stories are common enough that it pays to
        check before you send money. Here&apos;s what to look for.
      </P>
    ),
    sections: [
      {
        heading: "Warning signs of a fake vendor",
        body: (
          <List
            items={[
              <>
                <strong>Prices far below everyone else&apos;s.</strong> A new iPhone or designer bag at half the market price is the oldest bait there
                is.
              </>,
              <>
                <strong>Pressure to pay now.</strong> &quot;Only 2 left&quot;, &quot;price goes up tonight&quot;, &quot;send before 6pm to
                secure it&quot; - urgency stops you from checking.
              </>,
              <>
                <strong>Payment to a personal account with a different name.</strong> If the business is &quot;Tola&apos;s Fabrics&quot; but the
                account name is someone else entirely, ask why.
              </>,
              <>
                <strong>Comments turned off, or only praise.</strong> Real businesses get the occasional complaint and answer it. A page where nobody
                can ask a question is hiding something.
              </>,
              <>
                <strong>Photos that aren&apos;t theirs.</strong> Do a reverse image search (Google Lens) on a product photo. If it shows up on a
                foreign shop or a dozen other pages, the vendor may never have held the item.
              </>,
              <>
                <strong>No way to reach them except one chat.</strong> No address, no pickup option, no phone that anyone answers.
              </>,
            ]}
          />
        ),
      },
      {
        heading: "Questions to ask before you pay",
        body: (
          <>
            <P>A genuine vendor won&apos;t mind any of these:</P>
            <List
              items={[
                "Can you send a short video of the exact item, today, with today's date written on paper beside it?",
                "Where are you based, and can I pick it up instead of delivery?",
                "How long does delivery take to my area, and who delivers it?",
                "What happens if it arrives damaged or isn't what I ordered?",
                "Can I pay through a platform checkout instead of a direct transfer?",
              ]}
            />
            <P>Vague answers, anger, or the price suddenly &quot;expiring&quot; are your answer.</P>
          </>
        ),
      },
      {
        heading: "Pay in a way you can trace",
        body: (
          <>
            <P>
              A bank transfer to a stranger is the hardest payment to get back - once it lands, it&apos;s gone. Card payments and payments made
              through a proper checkout leave a record tied to the order, and give you somewhere to complain.
            </P>
            <P>
              Never pay &quot;delivery fee first&quot; to a vendor you haven&apos;t bought from before, and never share your card PIN, OTP or
              bank login with anyone - no real seller or delivery company needs them.
            </P>
          </>
        ),
      },
      {
        heading: "When it arrives: check before you confirm",
        body: (
          <P>
            Open the package in front of the rider if you can. Check the item, the size, the colour and that it works. Take photos of anything wrong
            straight away - they&apos;re your evidence if you need a refund or replacement.
          </P>
        ),
      },
      {
        heading: "If you've already been scammed",
        body: (
          <List
            items={[
              "Call your bank immediately with the transfer details and ask them to flag the receiving account. The sooner, the better.",
              "Screenshot everything: the chat, the vendor's page, the account details and your receipt.",
              "Report the account on the platform where you found them (Instagram, TikTok, Facebook) so others are warned.",
              "You can also report to the police or the Nigeria Police Force cybercrime unit with your evidence.",
            ]}
          />
        ),
      },
      {
        heading: "How Nestly helps",
        body: (
          <>
            <P>
              On <A href="/marketplace">Nestly</A>, you pay through Paystack checkout (card, bank transfer or USSD) - never to a seller&apos;s
              personal account, and Nestly never sees your card number. Every order gets a 6-digit <strong>delivery code</strong>: you give it to the
              rider or seller only once you have your items, and that&apos;s what confirms the order was received.
            </P>
            <P>
              If something&apos;s wrong, you have {RETURN_WINDOW_DAYS} days after delivery ({PERISHABLE_REPORT_HOURS} hours for food and other
              perishables) to report it from your order page. The seller has 48 hours to refund you or send a replacement, and if you can&apos;t
              agree, Nestly decides. Reviews come only from buyers who actually ordered. The <A href="/guides/buyers">buyer guide</A> walks through
              it step by step.
            </P>
          </>
        ),
      },
    ],
    faqs: [
      {
        q: "How can I tell if an online vendor in Nigeria is real?",
        a: "Check that their prices are realistic, that the account name matches the business, that customers can comment and ask questions, and that their photos aren't copied from elsewhere (use a reverse image search). Ask for a dated video of the item and whether you can pick it up.",
      },
      {
        q: "What should I do if a vendor has blocked me after I paid?",
        a: "Call your bank right away with the transfer details and ask them to flag the receiving account, keep screenshots of the chat and receipt, report the vendor's account on the platform, and report to the police cybercrime unit.",
      },
      {
        q: "Is it safe to pay a delivery fee before the item is sent?",
        a: "Not with a vendor you haven't bought from before. Pay through a checkout that ties the payment to the order, and never share your card PIN or OTP.",
      },
    ],
    cta: { label: "Shop on Nestly", href: "/marketplace", text: "Pay through Paystack checkout and confirm with your delivery code." },
  },

  {
    slug: "pay-instagram-whatsapp-vendors-safely",
    title: "How to pay Instagram and WhatsApp vendors safely",
    description:
      "Transfer, card, pay on delivery or a payment link? The safest ways to pay a small online business in Nigeria, and the mistakes that cost buyers money.",
    audience: "Buyers",
    published: "2026-11-30",
    minutes: 5,
    intro: (
      <P>
        You&apos;ve found the perfect dress, cake or pair of sneakers on Instagram or a WhatsApp status. The vendor says &quot;send to this
        account&quot;. Before you do, it&apos;s worth knowing which ways of paying protect you - and which leave you with nothing but a screenshot.
      </P>
    ),
    sections: [
      {
        heading: "The ways to pay, from riskiest to safest",
        body: (
          <List
            items={[
              <>
                <strong>Bank transfer to a personal account.</strong> Fast and common, but once the money lands you depend entirely on the
                vendor&apos;s honesty. Reversals are rare and slow.
              </>,
              <>
                <strong>Part payment / &quot;deposit first&quot;.</strong> Better than paying everything up front, but you can still lose the
                deposit.
              </>,
              <>
                <strong>Pay on delivery.</strong> Safe for you, but many vendors refuse it after too many fake orders - so it&apos;s often not on
                offer, especially for custom items like cakes or tailoring.
              </>,
              <>
                <strong>A checkout or payment link from a payment company.</strong> Your payment is recorded against the order, you get a receipt
                from the payment company, and card payments can be disputed with your bank. This is what you want.
              </>,
            ]}
          />
        ),
      },
      {
        heading: "Before you pay, check these five things",
        body: (
          <List
            items={[
              "The name on the account or payment page matches the business you're buying from.",
              "You have the price, delivery fee and delivery date in writing (the chat counts).",
              "You know the exact item: size, colour, quantity - ask for a photo of the actual one.",
              "You know what happens if it's wrong or damaged.",
              "The payment page address is a real payment company or marketplace, not a look-alike link.",
            ]}
          />
        ),
      },
      {
        heading: "Never share these",
        body: (
          <P>
            Your card PIN, the OTP your bank sends, your internet banking password, or a screenshot of your card. No vendor, rider or
            &quot;customer care&quot; needs them. Anyone who asks is trying to empty your account.
          </P>
        ),
      },
      {
        heading: "Keep your receipts",
        body: (
          <P>
            Save the payment receipt, the chat where the price was agreed, and photos of what arrived. If you need a refund, a replacement or to
            dispute a card payment, that&apos;s what you&apos;ll be asked for.
          </P>
        ),
      },
      {
        heading: "Paying a vendor through Nestly",
        body: (
          <>
            <P>
              Many vendors now share a Nestly link instead of an account number - a store link, a collection of their products, or a{" "}
              <strong>payment link</strong> for one item. You pay through Paystack checkout by card, bank transfer or USSD, with or without a Nestly
              account, and get a receipt and a 6-digit delivery code by email.
            </P>
            <P>
              Give the code only when you have your items. If something is wrong, report it from your order page within {RETURN_WINDOW_DAYS} days of
              delivery ({PERISHABLE_REPORT_HOURS} hours for perishables). Refunds go back to the way you paid. Chats with sellers stay in the app,
              and phone numbers and social handles are hidden there, so nobody can pull you off to pay somewhere else.
            </P>
            <P>
              If a vendor you like doesn&apos;t use Nestly yet, you can send them the <A href="/guides/sellers">seller guide</A>.
            </P>
          </>
        ),
      },
    ],
    faqs: [
      {
        q: "What is the safest way to pay an Instagram vendor in Nigeria?",
        a: "Pay through a checkout or payment link from a payment company or marketplace, so the payment is recorded against your order and you get a receipt. A direct bank transfer to a personal account is the hardest to recover if something goes wrong.",
      },
      {
        q: "Should I share my OTP with a vendor or rider?",
        a: "Never. No vendor, rider or customer care agent needs your card PIN, OTP or banking password.",
      },
      {
        q: "Can I pay a Nestly vendor without creating an account?",
        a: "Yes. Nestly has guest checkout: you enter your name, email and phone, pay through Paystack, and your receipt and delivery code are emailed to you.",
      },
    ],
    cta: { label: "Browse Nestly", href: "/marketplace", text: "Buy from sellers across Nigeria with Paystack checkout." },
  },

  {
    slug: "order-birthday-cake-online-lagos",
    title: "Ordering a birthday cake online in Lagos: what to check first",
    description:
      "Size, flavour, the message on top, delivery time and what happens if it arrives damaged - a checklist for ordering a cake online in Lagos without surprises.",
    audience: "Buyers",
    published: "2026-11-30",
    minutes: 5,
    intro: (
      <P>
        A cake is the one order that can&apos;t be late and can&apos;t be wrong. Whether it&apos;s a 6-inch for a friend or a three-tier for a
        party, these are the things to settle with the baker before you pay - so the cake that arrives is the cake you pictured.
      </P>
    ),
    sections: [
      {
        heading: "1. Size: inches and servings",
        body: (
          <P>
            Bakers in Lagos usually price by diameter (6&quot;, 8&quot;, 10&quot;...) and number of layers. Tell the baker how many people
            you&apos;re feeding and ask what size they recommend - a photo of a cake on Instagram can look much bigger than it is.
          </P>
        ),
      },
      {
        heading: "2. Flavour, filling and frosting",
        body: (
          <P>
            Vanilla, chocolate, red velvet, fruit cake? Buttercream, whipped cream or fondant? Whipped cream is light but doesn&apos;t love Lagos
            heat; fondant travels better. If anyone has allergies (nuts, eggs, dairy), say so clearly.
          </P>
        ),
      },
      {
        heading: "3. The message and design - in writing",
        body: (
          <P>
            Write the exact words for the top of the cake (&quot;Happy 30th Tolu&quot; - check the spelling of the name), the colours, and send
            a reference photo. Put it in writing, not just a voice note, so there&apos;s no &quot;I thought you said&quot;.
          </P>
        ),
      },
      {
        heading: "4. Order early enough",
        body: (
          <P>
            Simple cakes can sometimes be done in a day; custom designs often need several days&apos; notice. Ask the baker their lead time
            before you set your heart on a design, and avoid leaving a weekend party cake to Friday night.
          </P>
        ),
      },
      {
        heading: "5. Delivery or pickup - and the time window",
        body: (
          <P>
            Lagos traffic is real. Agree the delivery area, the fee and a time window (not just &quot;Saturday&quot;), and who to call when the
            rider is close. If the venue is far, picking it up yourself the same morning can be the safer choice. Cakes should travel flat, in a box,
            out of the sun.
          </P>
        ),
      },
      {
        heading: "6. What if it arrives damaged?",
        body: (
          <P>
            Open the box as soon as it arrives - ideally while the rider is there - and photograph any damage immediately. Ask the baker up front
            what they do if a cake is damaged on the way: remake, partial refund or full refund.
          </P>
        ),
      },
      {
        heading: "Ordering a cake on Nestly",
        body: (
          <>
            <P>
              Cake sellers on Nestly list their sizes, flavours and prices, and their delivery zones show which parts of Lagos they deliver to and
              for how much - or whether you can pick up. At checkout there&apos;s a <strong>note for the seller</strong> with a ready-made
              &quot;Gift message&quot; line, so the words for the top of the cake go straight to the baker with your order.
            </P>
            <P>
              You pay through Paystack checkout and get a 6-digit delivery code, which you give only when the cake is in your hands. Food counts as
              perishable, so if something is wrong you have {PERISHABLE_REPORT_HOURS} hours from delivery to report it from your order page, with
              photos. Browse <A href="/marketplace/categories">categories</A> or <A href="/marketplace/locations">sellers by area</A> to find a baker
              near you.
            </P>
          </>
        ),
      },
    ],
    faqs: [
      {
        q: "How early should I order a birthday cake in Lagos?",
        a: "Ask the baker for their lead time before choosing a design. Simple cakes can sometimes be made in a day, while custom designs often need several days' notice.",
      },
      {
        q: "What size cake do I need?",
        a: "Tell the baker how many people you are feeding and ask what diameter and number of layers they recommend; Lagos bakers usually price by inches and layers.",
      },
      {
        q: "What should I do if my cake arrives damaged?",
        a: "Open the box as soon as it arrives, photograph the damage straight away, and contact the baker. On Nestly, report it from your order page within 24 hours of delivery, since food is perishable.",
      },
    ],
    cta: { label: "Find a cake seller", href: "/marketplace/categories", text: "See what's on offer near you, and pay with Paystack checkout." },
  },

  {
    slug: "sell-online-nigeria-buyers-trust",
    title: "Selling on Instagram or WhatsApp? How to get buyers to trust you and pay",
    description:
      "Buyers who've been scammed before won't send money to a stranger. How small businesses in Nigeria can earn trust, take payment properly and cut down the back-and-forth.",
    audience: "Sellers",
    published: "2026-11-30",
    minutes: 6,
    intro: (
      <P>
        If you sell online in Nigeria, you&apos;ve had this conversation: a buyer loves the product, asks the price, then goes quiet when you send
        your account number. It isn&apos;t personal - plenty of them have been burned by fake vendors. Here&apos;s how honest sellers can make
        paying them feel safe.
      </P>
    ),
    sections: [
      {
        heading: "Show you're a real business",
        body: (
          <List
            items={[
              "Use your own photos and short videos of the actual products - and a few of you packing orders. Stock photos make buyers suspicious.",
              "Show where you're based and offer pickup if you can. A real address or area answers half the trust question.",
              "Let customers comment and answer questions in public, including the awkward ones.",
              "Register your business name if you haven't. An account name that matches your business name removes a lot of doubt.",
            ]}
          />
        ),
      },
      {
        heading: "Make your prices and policies easy to find",
        body: (
          <P>
            &quot;DM for price&quot; loses buyers who don&apos;t want to start a conversation. Put prices, sizes, delivery areas and fees, and
            delivery times where people can see them. Say clearly what you do if an item arrives damaged or wrong - a clear policy reassures
            buyers more than &quot;no refunds&quot; ever will.
          </P>
        ),
      },
      {
        heading: "Take payment through a proper checkout",
        body: (
          <P>
            The biggest trust jump is not asking people to transfer to you directly. A checkout from a payment company gives the buyer a receipt and
            the feeling that someone other than you is in the middle. It also saves you checking alerts and matching transfers to orders by hand.
          </P>
        ),
      },
      {
        heading: "Reviews only count if they're real",
        body: (
          <P>
            Screenshots of nice messages are easy to fake, and buyers know it. Reviews tied to real orders - where only someone who bought can leave
            one - carry far more weight. Ask happy customers to leave one.
          </P>
        ),
      },
      {
        heading: "Cut the back-and-forth",
        body: (
          <P>
            Every extra message (&quot;what sizes?&quot;, &quot;how much to Lekki?&quot;, &quot;account number pls&quot;) is a chance for the buyer
            to drift off. One link where they can see everything, choose, and pay is where most of the sales you&apos;re losing are hiding.
          </P>
        ),
      },
      {
        heading: "How Nestly does this for you",
        body: (
          <>
            <P>
              On <A href="/guides/sellers">Nestly</A> there&apos;s no fee to open a store or list products - Nestly takes a commission when you
              sell. You get a store page with your own short link (nestlyapp.site/your-store) to put in your
              Instagram bio and WhatsApp status. Buyers see your products, prices, delivery zones and fees, and pay through Paystack checkout - with or
              without an account - and the money goes to your bank account. You can also share a <strong>collection</strong> (just the items you
              pick, which buyers can add all at once) or a <strong>payment link</strong> for a single item in a DM.
            </P>
            <P>
              Every order gets a delivery code, which protects you too: the buyer gives it to your rider when they receive the items, and that
              confirms delivery. Reviews come only from buyers who ordered, and verified businesses get a badge. Read the{" "}
              <A href="/guides/sellers">seller guide</A> to see how to set up, or <A href="/seller-terms">the seller agreement</A> for the details.
            </P>
          </>
        ),
      },
    ],
    faqs: [
      {
        q: "How do I get customers to trust my online business in Nigeria?",
        a: "Use your own product photos and videos, show where you're based and offer pickup, make prices and delivery fees easy to find, have a clear policy for damaged or wrong items, take payment through a proper checkout, and collect reviews tied to real orders.",
      },
      {
        q: "Why do buyers stop replying when I send my account number?",
        a: "Many buyers have lost money to fake vendors and don't want to transfer to a stranger's personal account. A checkout from a payment company, with a receipt, feels much safer to them.",
      },
      {
        q: "Can I use Nestly alongside Instagram and WhatsApp?",
        a: "Yes. Put your Nestly store link in your Instagram bio and WhatsApp status, and share collection or payment links in chats; buyers pay through Paystack checkout without needing an account.",
      },
    ],
    cta: { label: "Read the seller guide", href: "/guides/sellers", text: "Open a free store and share your link." },
  },
];

export const findArticle = (slug: string) => ARTICLES.find((article) => article.slug === slug);

export const formatArticleDate = (date: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
