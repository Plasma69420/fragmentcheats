// Single source of store data. null (or an empty list) means "not set yet" and is distinct from 0.
// A tier can be added to the cart once it has a price (USD). "Buy now" also needs its checkoutUrl.
// Product copy and prices were supplied by the owner on November 27, 2026.
const tier = (label, price, popular = false) => ({ label, price, checkoutUrl: null, popular });

window.STORE = {
  discordUrl: "https://discord.gg/fragment",
  discordClientId: null, // Application ID from discord.com/developers, as a string of digits
  balanceUrl: null,   // https endpoint returning { "balance": number } for the Bearer token it is sent
  heroImage: "hero.webp", // background art in assets/brand; point it at your own file to replace it
  youtubeId: null,    // 11-character video id
  reviews: [],        // real reviews only: { name, text, stars, product, date }
  products: [
    {
      id: "fortnite-private", name: "Fortnite Private", category: "Fortnite",
      status: "Undetected", // "Undetected", "Updating", "Down" or "Coming soon"
      artPosition: "6% 18%", // which part of the hero image the product card shows
      icon: "fortnite.svg",
      image: "fortnite-private.webp",
      summary: "Take your gameplay to the next level with our undetectable and exclusive Fortnite Private. Holding over 100+ daily users, secure your spot now!",
      perks: ["Tournament ready", "Regular updates", "Windows 10 & 11"],
      highlights: [
        "No system modifications",
        "Lightweight and safe for use",
        "Regular updates keep it undetected",
        "Tournament ready"
      ],
      requirements: ["Windows 10 & 11", "All CPU and GPU hardware", "Tournament ready"],
      features: {
        "Aim": [
          "Enable / disable, smooth and aim speed",
          "Hitbox selection and visible only",
          "Configs for every weapon type",
          "Bullet / hit tracers and FOV control",
          "Custom crosshair, line and circle to target"
        ],
        "Visuals": [
          "Player visuals: box, skeleton, snapline, rank",
          "ESP options: visible, invisible, knocked, reload bar",
          "Radar and FOV arrows: position, distance, size",
          "Full color customization: ESP, FOV, tracers, crosshair"
        ],
        "Extras": ["Streamproof", "Config save / load", "And many more features"]
      },
      tiers: [
        tier("3 Days", 6.99),
        tier("1 Week", 14.99, true),
        tier("1 Month", 27.99)
      ]
    },
    {
      id: "temp-spoofer", name: "Temp Spoofer", category: "Spoofer",
      status: "Undetected", // "Undetected", "Updating", "Down" or "Coming soon"
      artPosition: "70% 20%",
      image: "temp-spoofer.webp", // product graphic in assets/brand, 16:9
      summary: "Fragment Temporary Spoofer. Every plan includes the spoofer and all features.",
      perks: ["Instant delivery", "24/7 support", "Installation video"],
      highlights: [
        "Instant delivery",
        "24/7 customer support",
        "Detailed installation video",
        "One-click unban",
        "TPM bypass",
        "IP ban fix",
        "Customer community chat",
        "AnyDesk support"
      ],
      requirements: ["All Windows versions, including 10 & 11", "Intel and AMD processors", "All motherboards"],
      features: {
        "Advanced spoofing": [
          "Revert spoof option",
          "Persistent spoofing: no HWID reset after a Windows reinstall",
          "GPU spoofing: NVIDIA and AMD",
          "TPM spoofing",
          "Permanent Ethernet spoofing",
          "Hyper-V spoofing",
          "Tournament-safe support"
        ],
        "Features": [
          "SMBIOS / disk / UUID spoofing",
          "Clean and user-friendly layout",
          "Undetected disk spoofing that survives reboot",
          "No RAID required",
          "Supports every motherboard",
          "Custom serial generation",
          "Built-in EFI spoofing",
          "Custom EFI file",
          "Advanced driver loading and seeding",
          "Seeding-based serials"
        ],
        "Tested games": [
          "Fortnite", "Valorant", "Apex Legends", "Siege", "FiveM", "Rust", "Call of Duty", "Overwatch 2",
          "League of Legends", "Dead by Daylight", "DayZ", "Forza Horizon", "Sea of Thieves", "Warframe", "PUBG", "GTA V"
        ]
      },
      tiers: [
        tier("1 Day", 3.99),
        tier("Week", 12.99),
        tier("Month", 24.99, true),
        tier("Lifetime", 69.99)
      ]
    }
  ]
};
