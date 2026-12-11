export type Faq = { q: string; a: string; link?: { label: string; href: string } };

export const FAQ: Faq[] = [
  {
    q: "What is Founders Hub?",
    a: "A startup hub and workspace on the top floor of Mesh Youngstorget in Oslo, with 25 fixed seats. The founders who work here are called residents. It is a non-profit foundation, not an accelerator or a fund. Anders Mjåset and Trond Haugå started it together with Erik Nymo Bohne and Mikael Steenbuch from Astar, and the doors opened in January 2026.",
  },
  {
    q: "Why does it exist?",
    a: "In Norway, the founders who aim highest tend to work alone. Elite athletes have Olympiatoppen, where the best train together and get better from it. Founders Hub is meant to be the same thing for people building companies.",
    link: { label: "Hear Anders and Trond on why they started it (podcast, in Norwegian)", href: "https://open.spotify.com/episode/7EjPjdmNLCJydl0gH4rB0d" },
  },
  {
    q: "How is Founders Hub different?",
    a: "It is small on purpose: 25 seats on one floor, so everyone knows what everyone else is building. We take no equity, and a desk costs 1,500 kr a month. Most of all it is the culture: the bar is high, and the founders here push each other every day.",
  },
  {
    q: "Who is it for?",
    a: "Founders building very ambitious companies, in any industry. AI is opening up new ground in all of them, so many of the founders here build with it, but it is not a requirement.",
  },
  {
    q: "What does it cost?",
    a: "1,500 kr per desk per month, the same for everyone. We take no equity.",
  },
  {
    q: "How do I apply?",
    a: "Choose resident or talent, then fill in your email, your LinkedIn and a few lines about what you are building.",
    link: { label: "Apply", href: "/apply" },
  },
  {
    q: "How are residents selected?",
    a: "There are 25 fixed seats, so most applicants do not get one. We look for wildly ambitious founders who want to redefine an industry. We look at what you have built so far and what you are trying to build.",
  },
  {
    q: "Can I apply if I do not need a desk?",
    a: "Yes. Apply the same way and tell us that you build somewhere else. We decide together what fits after we have read it.",
    link: { label: "Apply", href: "/apply" },
  },
  {
    q: "What if I am not building yet?",
    a: "Tell us who you are anyway. Choose talent on the apply page and say what you are best at, what you have done and what you want to build. We use the profiles to invite people to events and to put the right ones together.",
    link: { label: "Apply", href: "/apply" },
  },
  {
    q: "Where is it?",
    a: "On the top floor of Mesh Youngstorget, in central Oslo.",
  },
  {
    q: "Who backs Founders Hub?",
    a: "DNB, Verdane, Knowit, Amesto and Mesh Community are partners. We build with Google, AWS, Microsoft, Anthropic and Aiven.",
  },
  {
    q: "What have residents achieved?",
    a: "In the first year, three companies got into Y Combinator: Ara, Audun and Native. Benford raised €5M and Mimir raised $600k.",
    link: { label: "Read the news", href: "/news" },
  },
  {
    q: "How can my company become a partner?",
    a: "Send us an email and we will find a time to talk.",
    link: { label: "Contact", href: "mailto:andreas@founder-hub.com" },
  },
];
