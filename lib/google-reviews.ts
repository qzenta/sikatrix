export const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/search/?api=1&query=Sikatrix%20Business%20Accountants&query_place_id=ChIJzQw72UEFlR4RuOpoHGVID_A";

export interface GoogleReview {
  name: string;
  rating: number;
  date: string;
  text: string;
}

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    name: "Henry Akpai",
    rating: 5,
    date: "May 2026",
    text: "Hands down the most responsive accounting firm we’ve ever worked with. They answer emails and calls within hours, not days, and always explain complex tax or bookkeeping issues in plain English. …",
  },
  {
    name: "Taguma Maruva",
    rating: 5,
    date: "May 2026",
    text: "I would like to sincerely thank Sikatrix Business Accountants for the outstanding service and professional assistance in registering my company, Maruva Metal Solutions. The entire process was handled efficiently, clearly, and with great attention to detail. …",
  },
  {
    name: "Mabel Alexander",
    rating: 5,
    date: "June 2021",
    text: "I'm very pleased with Sikatrix Accountants, they provide specialised accounting, payroll and tax services. I would recommend Sikatrix Accountants to anyone, they are very professional and affordable.",
  },
  {
    name: "TT. K",
    rating: 5,
    date: "June 2020",
    text: "Viem Construction approves. These guys are hands on. As the director of Viem, I must say we are happy clients. They are Quick and efficient to suite your needs. …",
  },
  {
    name: "Trevor Meleki",
    rating: 5,
    date: "May 2026",
    text: "Everytime I asked for the assistance,they are always on time and the work is 100% right and on time, try them you will never be disappointed",
  },
  {
    name: "Evelyn Akosua Nyarko",
    rating: 5,
    date: "May 2026",
    text: "Best accounting firm ever, helped with all my sars complaints.",
  },
  {
    name: "Dolly ILunga",
    rating: 4,
    date: "May 2026",
    text: "Your services are good and efficient. You are patient with clients also Your prices are affordable.",
  },
  {
    name: "Mr Tee",
    rating: 5,
    date: "May 2026",
    text: "Sikatrix Accountants are professional they helped me with my tax services in Pretoria.",
  },
  {
    name: "Albert Johnson",
    rating: 5,
    date: "June 2020",
    text: "Sikatrix delivers to satisfaction. Real professionals you’ll be happy going back to",
  },
];
