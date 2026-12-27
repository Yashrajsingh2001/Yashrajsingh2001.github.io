/*
 * Central wedding configuration. Edit this file only; no component changes needed.
 * All values below are PLACEHOLDERS. Dates, times and venues are not final.
 */
window.WEDDING = {
  groom: { first: "Yashraj", full: "Yashraj Singh Boparai", initial: "Y" },
  bride: { first: "Vaishnavi", full: "Vaishnavi Lal", initial: "V" },

  // Main ceremony. ISO string with offset => countdown + calendar use this timezone.
  timezone: "Asia/Kolkata",
  dateTime: "2027-10-20T10:00:00+05:30",
  endDateTime: "2027-10-20T14:00:00+05:30",
  isTentative: true,

  families: {
    groom: "The Boparai Family",
    bride: "The Lal Family",
  },

  venue: {
    name: "Gurudwara, to be announced",
    address: "Venue address to be announced",
    city: "Ahmedabad",
    state: "Gujarat",
    country: "India",
    // Used for Maps. Replace with the exact place name / address once fixed.
    mapsQuery: "Gurudwara, Ahmedabad, Gujarat",
    // Optional photo of the venue (put file in photos/). Leave "" to use the illustration.
    photo: "",
  },

  // Order = display order.
  events: [
    {
      id: "sagan",
      name: "Sagan",
      subtitle: "Blessings & Ring Ceremony",
      dateTime: "2027-10-18T18:00:00+05:30",
      venue: "To be announced, Ahmedabad",
      description:
        "A warm evening of family blessings, shagun and sweet beginnings as two families become one.",
      art: "sagan",
    },
    {
      id: "haldi",
      name: "Haldi",
      subtitle: "Colours, Blessings & Joy",
      dateTime: "2027-10-19T11:00:00+05:30",
      venue: "To be announced, Ahmedabad",
      description:
        "Celebrating love with colours, blessings, and joyful traditions.",
      art: "haldi",
    },
    {
      id: "mehndi",
      name: "Mehndi",
      subtitle: "Henna, Music & Laughter",
      dateTime: "2027-10-19T16:00:00+05:30",
      venue: "To be announced, Ahmedabad",
      description:
        "An afternoon of beautiful traditions, intricate henna, laughter, and love.",
      art: "mehndi",
    },
    {
      id: "anandkaraj",
      name: "Shubh Vivah",
      subtitle: "Anand Karaj",
      dateTime: "2027-10-20T10:00:00+05:30",
      venue: "Gurudwara, Ahmedabad",
      description:
        "With the blessings of Waheguru and our families, join us as we begin our forever with the Anand Karaj.",
      art: "anandkaraj",
      featured: true,
    },
  ],

  // Pre-wedding photographs. Drop files into photos/ and set src. Missing files show a placeholder.
  preWeddingPhotos: [
    {
      src: "photos/pre-wedding-1.jpg",
      alt: "Yashraj and Vaishnavi, pre-wedding portrait",
      caption: "Where it all began",
    },
    {
      src: "photos/pre-wedding-2.jpg",
      alt: "Yashraj and Vaishnavi walking together",
      caption: "Walking together",
    },
    {
      src: "photos/pre-wedding-3.jpg",
      alt: "Yashraj and Vaishnavi laughing",
      caption: "Our favourite kind of days",
    },
    {
      src: "photos/pre-wedding-4.jpg",
      alt: "Yashraj and Vaishnavi, golden hour",
      caption: "Golden hour",
    },
  ],
  // Closing-page couple photo
  closingPhoto: { src: "photos/closing.jpg", alt: "Yashraj and Vaishnavi" },

  contact: {
    // Placeholders: replace before sharing widely.
    name: "",
    phone: "",
    email: "",
  },

  /*
   * Guest wishes backend. Static hosting has no server, so use a form endpoint:
   *   Formspree: https://formspree.io/f/XXXXXXXX
   *   Web3Forms: https://api.web3forms.com/submit (add accessKey)
   * Leave "" and the form shows "requires configuration".
   */
  wishes: {
    endpoint: "",
    web3formsAccessKey: "",
  },

  /*
   * Guest photo album backend: Cloudinary unsigned upload.
   *  1. Create preset (Settings > Upload > unsigned) restricted to images, with tag "wedding-album".
   *  2. Enable "Resource list" under Settings > Security to allow the public tag list JSON.
   */
  upload: {
    cloudName: "",
    uploadPreset: "",
    tag: "wedding-album",
    maxFileSizeMB: 8,
    allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  },
};
