import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    name: 'Plumbing',
    slug: 'plumbing',
    description:
      'Leak repairs, pipe fittings, bathroom fixtures, tank cleaning, and emergency water line fixes by skilled demo technicians.',
    icon: 'Droplets',
    startingPrice: 199,
    sortOrder: 1,
    services: [
      {
        name: 'Tap & Faucet Repair',
        slug: 'tap-faucet-repair',
        description: 'Fixing leaking taps, mixer valves, and washer replacements.',
        basePrice: 199,
        durationMins: 45,
        isPopular: true,
      },
      {
        name: 'Pipe Leakage Detection & Fix',
        slug: 'pipe-leakage-fix',
        description: 'Locate concealed or open pipe leaks and seal joints permanently.',
        basePrice: 349,
        durationMins: 90,
        isPopular: true,
      },
      {
        name: 'Drain & Sink Blockage Clearing',
        slug: 'drain-blockage-clearing',
        description: 'Pressure clearing of clogged kitchen sinks, wash basins, and floor drains.',
        basePrice: 299,
        durationMins: 60,
        isPopular: false,
      },
      {
        name: 'Water Tank & Motor Valve Setup',
        slug: 'water-tank-valve-setup',
        description: 'Overhead tank inlet/outlet fittings and automatic float valve installation.',
        basePrice: 499,
        durationMins: 120,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Electrical',
    slug: 'electrical',
    description:
      'Switches, ceiling fans, MCB panels, inverter wiring, lighting installation, and safe electrical fault diagnostics.',
    icon: 'Zap',
    startingPrice: 199,
    sortOrder: 2,
    services: [
      {
        name: 'Switchboard & Socket Repair',
        slug: 'switchboard-socket-repair',
        description: 'Replace faulty modular switches, sockets, or burnt boards safely.',
        basePrice: 199,
        durationMins: 45,
        isPopular: true,
      },
      {
        name: 'Ceiling Fan Installation / Repair',
        slug: 'ceiling-fan-service',
        description: 'Mounting new fans, capacitor replacements, and wobble balancing.',
        basePrice: 249,
        durationMins: 45,
        isPopular: true,
      },
      {
        name: 'MCB / Fuse Box Troubleshooting',
        slug: 'mcb-troubleshooting',
        description: 'Diagnose frequent tripping, short circuits, and distribution board upgrades.',
        basePrice: 399,
        durationMins: 75,
        isPopular: false,
      },
      {
        name: 'Inverter & UPS Wiring Check',
        slug: 'inverter-ups-wiring',
        description: 'Complete single-phase inverter connection and battery health check.',
        basePrice: 449,
        durationMins: 90,
        isPopular: false,
      },
    ],
  },
  {
    name: 'AC Repair',
    slug: 'ac-repair',
    description:
      'Split and window AC foam jet servicing, cooling diagnostics, gas refilling, installation, and uninstallation.',
    icon: 'Wind',
    startingPrice: 399,
    sortOrder: 3,
    services: [
      {
        name: 'Foam Jet AC Deep Cleaning',
        slug: 'ac-foam-jet-cleaning',
        description: 'Indoor coil foam wash, filter scrub, drain tray flush, and outdoor jet clean.',
        basePrice: 499,
        durationMins: 60,
        isPopular: true,
      },
      {
        name: 'AC Not Cooling Inspection',
        slug: 'ac-cooling-inspection',
        description: 'Complete thermostat, compressor, and refrigerant pressure diagnostic.',
        basePrice: 399,
        durationMins: 45,
        isPopular: true,
      },
      {
        name: 'AC Gas Refilling (R32/R410A)',
        slug: 'ac-gas-refilling',
        description: 'Vacuum leak check followed by measured refrigerant top-up.',
        basePrice: 1899,
        durationMins: 90,
        isPopular: false,
      },
      {
        name: 'Split AC Installation',
        slug: 'split-ac-installation',
        description: 'Indoor & outdoor wall mounting, copper flaring, and drainage setup.',
        basePrice: 1299,
        durationMins: 120,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Carpentry',
    slug: 'carpentry',
    description:
      'Door lock repair, wardrobe hinges, custom shelves, furniture assembly, and wooden window adjustments.',
    icon: 'Hammer',
    startingPrice: 249,
    sortOrder: 4,
    services: [
      {
        name: 'Door Lock & Hinge Repair',
        slug: 'door-lock-hinge-repair',
        description: 'Fix squeaking hinges, jammed latches, or install new mortise locks.',
        basePrice: 249,
        durationMins: 45,
        isPopular: true,
      },
      {
        name: 'Furniture Assembly',
        slug: 'furniture-assembly',
        description: 'Precision assembly for flat-pack beds, study tables, and TV consoles.',
        basePrice: 549,
        durationMins: 90,
        isPopular: false,
      },
      {
        name: 'Cupboard & Drawer Alignment',
        slug: 'cupboard-drawer-alignment',
        description: 'Soft-close channel replacement, knob fittings, and shutter leveling.',
        basePrice: 349,
        durationMins: 60,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Painting',
    slug: 'painting',
    description:
      'Interior & exterior wall painting, waterproof dampness treatment, touch-ups, and texture accent walls.',
    icon: 'PaintRoller',
    startingPrice: 499,
    sortOrder: 5,
    services: [
      {
        name: 'Single Wall Touch-Up & Patchwork',
        slug: 'single-wall-touchup',
        description: 'Putty crack filling, sanding, primer, and two coats matching existing shade.',
        basePrice: 699,
        durationMins: 150,
        isPopular: true,
      },
      {
        name: '1 Room Interior Painting Consultation',
        slug: 'room-painting-service',
        description: 'On-site measurement, shade selection, and complete emulsion estimate.',
        basePrice: 499,
        durationMins: 60,
        isPopular: false,
      },
      {
        name: 'Waterproofing & Dampness Check',
        slug: 'waterproofing-dampness-check',
        description: 'Moisture inspection for terrace seepage and interior wall bubbling.',
        basePrice: 599,
        durationMins: 90,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Cleaning',
    slug: 'cleaning',
    description:
      'Deep home cleaning, bathroom sanitization, kitchen degreasing, sofa shampooing, and move-in readiness.',
    icon: 'Sparkles',
    startingPrice: 399,
    sortOrder: 6,
    services: [
      {
        name: 'Bathroom Deep Sanitization',
        slug: 'bathroom-deep-cleaning',
        description: 'Descaling tiles, taps, glass partitions, mirror polish, and steam scrub.',
        basePrice: 399,
        durationMins: 60,
        isPopular: true,
      },
      {
        name: 'Kitchen Chimney & Degreasing',
        slug: 'kitchen-deep-cleaning',
        description: 'Oil stain removal for stovetop, backsplash, cabinets, and chimney mesh.',
        basePrice: 899,
        durationMins: 120,
        isPopular: true,
      },
      {
        name: 'Full 2BHK Home Deep Clean',
        slug: 'full-home-deep-clean',
        description: 'Floor scrubbing, fans, windows, bathrooms, and cobweb removal.',
        basePrice: 2499,
        durationMins: 240,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Appliance Repair',
    slug: 'appliance-repair',
    description:
      'Expert servicing for washing machines, refrigerators, microwaves, geysers, and mixer grinders.',
    icon: 'Wrench',
    startingPrice: 299,
    sortOrder: 7,
    services: [
      {
        name: 'Washing Machine Service & Repair',
        slug: 'washing-machine-repair',
        description: 'Drain pump, belt, drum spin issue, and error code troubleshooting.',
        basePrice: 349,
        durationMins: 60,
        isPopular: true,
      },
      {
        name: 'Refrigerator Cooling Inspection',
        slug: 'refrigerator-repair',
        description: 'Thermostat, relay, defrost heater, and door gasket checks.',
        basePrice: 299,
        durationMins: 60,
        isPopular: true,
      },
      {
        name: 'Geyser / Water Heater Repair',
        slug: 'geyser-repair',
        description: 'Heating element replacement, thermostat check, and safety valve setup.',
        basePrice: 399,
        durationMins: 60,
        isPopular: false,
      },
    ],
  },
  {
    name: 'RO / Water Purifier Service',
    slug: 'ro-water-purifier',
    description:
      'Filter cartridge changes, RO membrane replacements, TDS calibration, and annual purifier maintenance.',
    icon: 'Filter',
    startingPrice: 299,
    sortOrder: 8,
    services: [
      {
        name: 'RO Complete Checkup & TDS Test',
        slug: 'ro-checkup-tds',
        description: 'TDS balancing, pipe flush, leak check, and filter lifespan inspection.',
        basePrice: 299,
        durationMins: 45,
        isPopular: true,
      },
      {
        name: 'Pre-Filter & Sediment Replacement',
        slug: 'ro-filter-replacement',
        description: 'Replace choked pre-filter housing and spun candle cartridge.',
        basePrice: 449,
        durationMins: 45,
        isPopular: false,
      },
      {
        name: 'New RO Purifier Wall Installation',
        slug: 'ro-installation',
        description: 'Drilling mount, inlet diverter valve fitting, and wastewater routing.',
        basePrice: 549,
        durationMins: 75,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Pest Control',
    slug: 'pest-control',
    description:
      'Safe herbal gel & spray treatments for cockroaches, ants, termites, bed bugs, and mosquito control.',
    icon: 'Bug',
    startingPrice: 599,
    sortOrder: 9,
    services: [
      {
        name: 'Cockroach & Ant Gel Treatment',
        slug: 'cockroach-ant-control',
        description: 'Odorless kitchen & bathroom gel treatment safe for homes with kids.',
        basePrice: 699,
        durationMins: 60,
        isPopular: true,
      },
      {
        name: 'General Home Pest Shield',
        slug: 'general-pest-shield',
        description: 'Comprehensive perimeter spray covering lizards, spiders, and crawling pests.',
        basePrice: 899,
        durationMins: 90,
        isPopular: false,
      },
      {
        name: 'Termite Pre-Treatment Inspection',
        slug: 'termite-inspection',
        description: 'Wall skirt, wooden frame, and moisture inspection with treatment quote.',
        basePrice: 599,
        durationMins: 60,
        isPopular: false,
      },
    ],
  },
  {
    name: 'Other Home Services',
    slug: 'other-home-services',
    description:
      'TV wall mounting, CCTV camera setup, curtain rod drilling, mosquito mesh, and general handyman support.',
    icon: 'Settings2',
    startingPrice: 249,
    sortOrder: 10,
    services: [
      {
        name: 'LED / Smart TV Wall Mounting',
        slug: 'tv-wall-mounting',
        description: 'Level laser mounting with neat cable routing for 32" to 65" TVs.',
        basePrice: 399,
        durationMins: 60,
        isPopular: true,
      },
      {
        name: 'Curtain Rod & Shelf Drilling',
        slug: 'curtain-rod-drilling',
        description: 'Precision wall drilling, anchor plugs, and bracket installation.',
        basePrice: 249,
        durationMins: 45,
        isPopular: false,
      },
      {
        name: 'General Handyman Visit (1 Hour)',
        slug: 'general-handyman-visit',
        description: 'Multi-task small repairs, picture hanging, and minor hardware fixes.',
        basePrice: 349,
        durationMins: 60,
        isPopular: false,
      },
    ],
  },
];

const DEMO_TECHNICIANS = [
  {
    name: 'Karthik Raj (Demo)',
    email: 'tech.karthik@demo.fixmate.in',
    phone: '9842100101',
    specialization: 'Senior Plumbing & Pipe Specialist',
    experienceYears: 9,
    bio: 'Demo technician profile showcasing FixMate plumbing services in Karur and Trichy. Experienced with concealed leaks, pressure pumps, and modern bathroom fittings.',
    startingPrice: 199,
    serviceLocations: ['Karur', 'Trichy', 'Namakkal'],
    categorySlugs: ['plumbing', 'ro-water-purifier'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 142,
    ratingAvg: 4.8,
    reviewCount: 2,
  },
  {
    name: 'Suresh Babu (Demo)',
    email: 'tech.suresh@demo.fixmate.in',
    phone: '9842100102',
    specialization: 'Master Electrician & Inverter Expert',
    experienceYears: 11,
    bio: 'Demo technician profile covering residential wiring, MCB safety upgrades, ceiling fans, and home inverter installations across Karur and Erode.',
    startingPrice: 199,
    serviceLocations: ['Karur', 'Erode', 'Namakkal'],
    categorySlugs: ['electrical', 'other-home-services'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 198,
    ratingAvg: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Prakash Mani (Demo)',
    email: 'tech.prakash@demo.fixmate.in',
    phone: '9842100103',
    specialization: 'AC & Refrigeration Technician',
    experienceYears: 7,
    bio: 'Demo AC specialist offering foam-jet cleaning, R32/R410A gas checks, and cooling diagnostics for homes and offices across Karur, Trichy, and Dindigul.',
    startingPrice: 399,
    serviceLocations: ['Karur', 'Trichy', 'Dindigul'],
    categorySlugs: ['ac-repair', 'appliance-repair'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 116,
    ratingAvg: 4.7,
    reviewCount: 1,
  },
  {
    name: 'Murugan K (Demo)',
    email: 'tech.murugan@demo.fixmate.in',
    phone: '9842100104',
    specialization: 'Furniture & Door Carpentry Pro',
    experienceYears: 12,
    bio: 'Demo carpentry profile experienced in lock upgrades, modular cupboard hinges, wooden door alignment, and flat-pack furniture assembly.',
    startingPrice: 249,
    serviceLocations: ['Karur', 'Erode', 'Coimbatore'],
    categorySlugs: ['carpentry', 'other-home-services'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 89,
    ratingAvg: 4.6,
    reviewCount: 0,
  },
  {
    name: 'Divya Shree (Demo)',
    email: 'tech.divya@demo.fixmate.in',
    phone: '9842100105',
    specialization: 'Deep Cleaning & Sanitization Lead',
    experienceYears: 5,
    bio: 'Demo home-care team lead specializing in spotless bathroom descaling, kitchen degreasing, and full move-in sanitization using eco-safe products.',
    startingPrice: 399,
    serviceLocations: ['Karur', 'Chennai', 'Coimbatore'],
    categorySlugs: ['cleaning', 'pest-control'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 164,
    ratingAvg: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Aravind Natarajan (Demo)',
    email: 'tech.aravind@demo.fixmate.in',
    phone: '9842100106',
    specialization: 'Interior Painting & Waterproofing',
    experienceYears: 8,
    bio: 'Demo painting profile providing tidy interior repainting, wall putty crack repairs, terrace seepage checks, and accent textures.',
    startingPrice: 499,
    serviceLocations: ['Karur', 'Madurai', 'Dindigul'],
    categorySlugs: ['painting'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 74,
    ratingAvg: 4.5,
    reviewCount: 0,
  },
  {
    name: 'Vignesh Kumar (Demo)',
    email: 'tech.vignesh@demo.fixmate.in',
    phone: '9842100107',
    specialization: 'RO Purifier & Water Quality Tech',
    experienceYears: 6,
    bio: 'Demo RO specialist handling membrane replacements, TDS calibration, and multi-brand purifier installations across Karur, Salem, and Erode.',
    startingPrice: 299,
    serviceLocations: ['Karur', 'Salem', 'Erode'],
    categorySlugs: ['ro-water-purifier', 'plumbing'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 95,
    ratingAvg: 4.8,
    reviewCount: 0,
  },
  {
    name: 'Senthil Vel (Demo)',
    email: 'tech.senthil@demo.fixmate.in',
    phone: '9842100108',
    specialization: 'Appliance & Geyser Repair Expert',
    experienceYears: 10,
    bio: 'Demo technician profile focused on washing machines, refrigerators, microwaves, and water heaters with transparent spare part estimates.',
    startingPrice: 299,
    serviceLocations: ['Chennai', 'Vellore', 'Thanjavur'],
    categorySlugs: ['appliance-repair', 'electrical'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 210,
    ratingAvg: 4.8,
    reviewCount: 0,
  },
  {
    name: 'Manikandan R (Demo)',
    email: 'tech.manikandan@demo.fixmate.in',
    phone: '9842100109',
    specialization: 'HVAC, AC & Cooling Specialist',
    experienceYears: 8,
    bio: 'Demo cooling technician serving Coimbatore, Tiruppur, and Erode for residential and commercial split AC maintenance and repairs.',
    startingPrice: 399,
    serviceLocations: ['Coimbatore', 'Tiruppur', 'Erode'],
    categorySlugs: ['ac-repair', 'electrical'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 132,
    ratingAvg: 4.7,
    reviewCount: 0,
  },
  {
    name: 'Saravanan P (Demo)',
    email: 'tech.saravanan@demo.fixmate.in',
    phone: '9842100110',
    specialization: 'Pest Control & Hygiene Technician',
    experienceYears: 6,
    bio: 'Demo pest control specialist offering odorless gel treatments, termite barriers, and safe home pest shields across Madurai, Trichy, and Tirunelveli.',
    startingPrice: 599,
    serviceLocations: ['Madurai', 'Trichy', 'Tirunelveli', 'Kanyakumari'],
    categorySlugs: ['pest-control', 'cleaning'],
    isAvailable: false,
    approvalStatus: 'APPROVED',
    completedJobs: 88,
    ratingAvg: 4.6,
    reviewCount: 0,
  },
  {
    name: 'Balaji Subramanian (Demo)',
    email: 'tech.balaji@demo.fixmate.in',
    phone: '9842100111',
    specialization: 'Smart Home & Handyman Installer',
    experienceYears: 7,
    bio: 'Demo multi-skill technician serving Chennai, Salem, and Hosur for TV wall mounting, CCTV wiring, shelving, and general home fixes.',
    startingPrice: 249,
    serviceLocations: ['Chennai', 'Salem', 'Hosur'],
    categorySlugs: ['other-home-services', 'carpentry', 'electrical'],
    isAvailable: true,
    approvalStatus: 'APPROVED',
    completedJobs: 121,
    ratingAvg: 4.7,
    reviewCount: 0,
  },
  {
    name: 'Deepak Selvam (Demo)',
    email: 'tech.deepak@demo.fixmate.in',
    phone: '9842100112',
    specialization: 'Electrical & Plumbing Combo Pro',
    experienceYears: 4,
    bio: 'Demo technician applicant waiting for administrator approval. Covers urgent electrical and tap repairs across Namakkal and Salem.',
    startingPrice: 229,
    serviceLocations: ['Namakkal', 'Salem', 'Karur'],
    categorySlugs: ['electrical', 'plumbing'],
    isAvailable: true,
    approvalStatus: 'PENDING',
    completedJobs: 0,
    ratingAvg: 0,
    reviewCount: 0,
  },
  {
    name: 'Lakshmi Narayanan (Demo)',
    email: 'tech.lakshmi@demo.fixmate.in',
    phone: '9842100113',
    specialization: 'Interior Painting & Wall Care',
    experienceYears: 6,
    bio: 'Demo technician applicant pending review by admin. Offers interior repainting and dampness sealing in Thanjavur and Trichy.',
    startingPrice: 499,
    serviceLocations: ['Thanjavur', 'Trichy'],
    categorySlugs: ['painting', 'cleaning'],
    isAvailable: true,
    approvalStatus: 'PENDING',
    completedJobs: 0,
    ratingAvg: 0,
    reviewCount: 0,
  },
];

async function main() {
  console.log('🌱 Seeding FixMate database...');

  // 1. Platform Settings
  const defaultSettings = [
    { key: 'visit_charge', value: '99', description: 'Standard technician visit/inspection fee (INR)' },
    { key: 'tax_rate_percent', value: '18', description: 'GST / tax percentage applied to subtotal' },
    { key: 'support_phone', value: '+91 98400 00000', description: 'Customer support phone (Demo)' },
    { key: 'support_email', value: 'support@fixmate.in', description: 'Customer support email' },
    { key: 'promo_banner_title', value: 'Flat ₹100 OFF your first service!', description: 'Dashboard promo banner headline' },
    { key: 'promo_banner_subtitle', value: 'Use code FIRST100 during booking across all Tamil Nadu cities.', description: 'Dashboard promo banner subtitle' },
    { key: 'demo_mode_notice', value: 'Demo profiles, cash-on-service, and test checkout are enabled for preview.', description: 'Global demo mode disclosure' },
  ];
  for (const s of defaultSettings) {
    await prisma.platformSetting.upsert({
      where: { key: s.key },
      create: s,
      update: {},
    });
  }

  // 2. Categories & Services
  const categoryMap = new Map<string, string>();
  const serviceMap = new Map<string, { id: string; categoryId: string; basePrice: number }>();

  for (const cat of CATEGORIES) {
    const savedCat = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        startingPrice: cat.startingPrice,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        startingPrice: cat.startingPrice,
        sortOrder: cat.sortOrder,
      },
    });
    categoryMap.set(cat.slug, savedCat.id);

    for (const srv of cat.services) {
      const savedSrv = await prisma.service.upsert({
        where: { slug: srv.slug },
        create: {
          categoryId: savedCat.id,
          name: srv.name,
          slug: srv.slug,
          description: srv.description,
          basePrice: srv.basePrice,
          durationMins: srv.durationMins,
          isPopular: srv.isPopular,
          isActive: true,
        },
        update: {
          name: srv.name,
          description: srv.description,
          basePrice: srv.basePrice,
          durationMins: srv.durationMins,
          isPopular: srv.isPopular,
        },
      });
      serviceMap.set(srv.slug, {
        id: savedSrv.id,
        categoryId: savedCat.id,
        basePrice: savedSrv.basePrice,
      });
    }
  }

  // 3. Users (Admin + Demo Customers)
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const customerHash = await bcrypt.hash('Customer@123', 10);
  const techHash = await bcrypt.hash('Tech@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@fixmate.in' },
    create: {
      name: 'FixMate Administrator',
      email: 'admin@fixmate.in',
      phone: '9840000001',
      passwordHash: adminHash,
      role: 'ADMIN',
      preferredCity: 'Karur',
    },
    update: {},
  });

  const priya = await prisma.user.upsert({
    where: { email: 'customer@fixmate.in' },
    create: {
      name: 'Priya Dharshini',
      email: 'customer@fixmate.in',
      phone: '9842211223',
      passwordHash: customerHash,
      role: 'CUSTOMER',
      preferredCity: 'Karur',
      customerProfile: {
        create: {
          recentlyViewedJson: JSON.stringify(['plumbing', 'ac-repair', 'electrical']),
        },
      },
    },
    update: {},
  });

  // Ensure default address for Priya
  const priyaAddrCount = await prisma.address.count({ where: { userId: priya.id } });
  let priyaAddrId: string | null = null;
  if (priyaAddrCount === 0) {
    const addr = await prisma.address.create({
      data: {
        userId: priya.id,
        label: 'Home',
        line1: '42 Kovai Main Road, Sengunthapuram',
        line2: 'Near Bus Stand Circle',
        landmark: 'Opp. Green Park Bakery',
        city: 'Karur',
        state: 'Tamil Nadu',
        pincode: '639002',
        isDefault: true,
      },
    });
    priyaAddrId = addr.id;
    await prisma.address.create({
      data: {
        userId: priya.id,
        label: 'Work',
        line1: '18 Anna Salai, T. Nagar',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600017',
        isDefault: false,
      },
    });
  } else {
    const first = await prisma.address.findFirst({ where: { userId: priya.id } });
    priyaAddrId = first?.id ?? null;
  }

  const arun = await prisma.user.upsert({
    where: { email: 'arun.demo@fixmate.in' },
    create: {
      name: 'Arun Prakash',
      email: 'arun.demo@fixmate.in',
      phone: '9842299887',
      passwordHash: customerHash,
      role: 'CUSTOMER',
      preferredCity: 'Coimbatore',
      customerProfile: { create: { recentlyViewedJson: JSON.stringify(['cleaning']) } },
    },
    update: {},
  });

  const meena = await prisma.user.upsert({
    where: { email: 'meena.demo@fixmate.in' },
    create: {
      name: 'Meena Sundaram',
      email: 'meena.demo@fixmate.in',
      phone: '9842277665',
      passwordHash: customerHash,
      role: 'CUSTOMER',
      preferredCity: 'Trichy',
      customerProfile: { create: { recentlyViewedJson: JSON.stringify(['electrical']) } },
    },
    update: {},
  });

  // 4. Demo Technicians
  const techIdByEmail = new Map<string, string>();
  for (const t of DEMO_TECHNICIANS) {
    const existing = await prisma.user.findUnique({
      where: { email: t.email },
      include: { technicianProfile: true },
    });

    if (existing?.technicianProfile) {
      techIdByEmail.set(t.email, existing.technicianProfile.id);
      continue;
    }

    const catIds = t.categorySlugs
      .map((s) => categoryMap.get(s))
      .filter((id): id is string => Boolean(id));

    const user = await prisma.user.create({
      data: {
        name: t.name,
        email: t.email,
        phone: t.phone,
        passwordHash: techHash,
        role: 'TECHNICIAN',
        preferredCity: t.serviceLocations[0],
        technicianProfile: {
          create: {
            specialization: t.specialization,
            experienceYears: t.experienceYears,
            bio: t.bio,
            startingPrice: t.startingPrice,
            serviceLocations: JSON.stringify(t.serviceLocations),
            isAvailable: t.isAvailable,
            approvalStatus: t.approvalStatus,
            isDemo: true,
            ratingAvg: t.ratingAvg,
            reviewCount: t.reviewCount,
            completedJobs: t.completedJobs,
            categories: {
              create: catIds.map((categoryId) => ({ categoryId })),
            },
            availability: {
              create: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
                dayOfWeek,
                startTime: '08:00',
                endTime: '20:00',
                isActive: dayOfWeek !== 0,
              })),
            },
          },
        },
      },
      include: { technicianProfile: true },
    });

    if (user.technicianProfile) {
      techIdByEmail.set(t.email, user.technicianProfile.id);
    }
  }

  // 5. Seed sample bookings & reviews (only if none exist yet)
  const existingBookings = await prisma.booking.count();
  if (existingBookings === 0) {
    const tapSrv = serviceMap.get('tap-faucet-repair')!;
    const acCleanSrv = serviceMap.get('ac-foam-jet-cleaning')!;
    const fanSrv = serviceMap.get('ceiling-fan-service')!;
    const bathSrv = serviceMap.get('bathroom-deep-cleaning')!;
    const pipeSrv = serviceMap.get('pipe-leakage-fix')!;

    const karthikId = techIdByEmail.get('tech.karthik@demo.fixmate.in')!;
    const sureshId = techIdByEmail.get('tech.suresh@demo.fixmate.in')!;
    const prakashId = techIdByEmail.get('tech.prakash@demo.fixmate.in')!;
    const divyaId = techIdByEmail.get('tech.divya@demo.fixmate.in')!;

    // Completed Booking 1 (Priya -> Karthik)
    const b1 = await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261215-DEMO1',
        customerId: priya.id,
        technicianId: karthikId,
        categoryId: tapSrv.categoryId,
        serviceId: tapSrv.id,
        addressId: priyaAddrId,
        serviceAddressText: '42 Kovai Main Road, Sengunthapuram, Karur - 639002',
        city: 'Karur',
        scheduledDate: '2026-12-15',
        timeSlot: '10:00 AM - 12:00 PM',
        problemDescription: 'Kitchen mixer tap dripping continuously and needs washer replacement.',
        status: 'Completed',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-14T09:00:00.000Z', note: 'Booking created' },
          { status: 'Confirmed', timestamp: '2026-12-14T09:05:00.000Z', note: 'Cash on Service selected' },
          { status: 'Technician Assigned', timestamp: '2026-12-14T10:00:00.000Z', note: 'Accepted by Karthik Raj (Demo)' },
          { status: 'On The Way', timestamp: '2026-12-15T04:15:00.000Z', note: 'En route to Sengunthapuram' },
          { status: 'Service Started', timestamp: '2026-12-15T04:40:00.000Z', note: 'Replacing ceramic cartridge' },
          { status: 'Completed', timestamp: '2026-12-15T05:15:00.000Z', note: 'Leak fixed and tested' },
        ]),
        serviceCharge: 199,
        visitCharge: 99,
        taxAmount: 54,
        discountAmount: 0,
        totalAmount: 352,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'DEMO_CONFIRMED',
            amount: 352,
            isDemo: true,
            gateway: 'CASH',
            notes: 'Sample demo booking record',
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        bookingId: b1.id,
        customerId: priya.id,
        technicianId: karthikId,
        rating: 5,
        comment: 'Reached right on time in Karur, fixed the leaking mixer tap cleanly within 30 minutes. Super smooth booking experience!',
        isVisible: true,
      },
    });

    // Completed Booking 2 (Arun -> Divya)
    const b2 = await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261218-DEMO2',
        customerId: arun.id,
        technicianId: divyaId,
        categoryId: bathSrv.categoryId,
        serviceId: bathSrv.id,
        serviceAddressText: '14 Avinashi Road, Peelamedu, Coimbatore - 641004',
        city: 'Coimbatore',
        scheduledDate: '2026-12-18',
        timeSlot: '02:00 PM - 04:00 PM',
        problemDescription: 'Two bathrooms need deep tile descaling and glass partition polish.',
        status: 'Completed',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-17T08:00:00.000Z', note: 'Booking created' },
          { status: 'Completed', timestamp: '2026-12-18T10:30:00.000Z', note: 'Completed cleaning' },
        ]),
        serviceCharge: 399,
        visitCharge: 99,
        taxAmount: 90,
        discountAmount: 0,
        totalAmount: 588,
        payment: {
          create: {
            method: 'ONLINE_TEST',
            status: 'PAID_TEST',
            amount: 588,
            isDemo: true,
            gateway: 'DEMO_GATEWAY',
            gatewayPaymentId: 'pay_test_demo2',
            notes: 'Demo test payment record',
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        bookingId: b2.id,
        customerId: arun.id,
        technicianId: divyaId,
        rating: 5,
        comment: 'Tiles and fittings look brand new. Very polite team and transparent pricing breakdown.',
        isVisible: true,
      },
    });

    // Completed Booking 3 (Meena -> Suresh)
    const b3 = await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261220-DEMO3',
        customerId: meena.id,
        technicianId: sureshId,
        categoryId: fanSrv.categoryId,
        serviceId: fanSrv.id,
        serviceAddressText: '29 Thillai Nagar Main Rd, Trichy - 620018',
        city: 'Trichy',
        scheduledDate: '2026-12-20',
        timeSlot: '10:00 AM - 12:00 PM',
        problemDescription: 'Bedroom ceiling fan running slowly, likely capacitor replacement.',
        status: 'Completed',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-19T06:00:00.000Z', note: 'Booking created' },
          { status: 'Completed', timestamp: '2026-12-20T06:10:00.000Z', note: 'Capacitor replaced' },
        ]),
        serviceCharge: 249,
        visitCharge: 99,
        taxAmount: 63,
        discountAmount: 0,
        totalAmount: 411,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'DEMO_CONFIRMED',
            amount: 411,
            isDemo: true,
            gateway: 'CASH',
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        bookingId: b3.id,
        customerId: meena.id,
        technicianId: sureshId,
        rating: 5,
        comment: 'Quick diagnosis and neat wiring work. FixMate makes it effortless to find skilled help.',
        isVisible: true,
      },
    });

    // Completed Booking 4 (Priya -> Prakash)
    const b4 = await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261222-DEMO4',
        customerId: priya.id,
        technicianId: prakashId,
        categoryId: acCleanSrv.categoryId,
        serviceId: acCleanSrv.id,
        addressId: priyaAddrId,
        serviceAddressText: '42 Kovai Main Road, Sengunthapuram, Karur - 639002',
        city: 'Karur',
        scheduledDate: '2026-12-22',
        timeSlot: '12:00 PM - 02:00 PM',
        problemDescription: '1.5 Ton Split AC needs foam jet servicing before summer.',
        status: 'Completed',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-21T07:00:00.000Z', note: 'Booking created' },
          { status: 'Completed', timestamp: '2026-12-22T08:20:00.000Z', note: 'Indoor & outdoor unit cleaned' },
        ]),
        serviceCharge: 499,
        visitCharge: 99,
        taxAmount: 90,
        discountAmount: 100,
        totalAmount: 588,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'DEMO_CONFIRMED',
            amount: 588,
            isDemo: true,
            gateway: 'CASH',
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        bookingId: b4.id,
        customerId: priya.id,
        technicianId: prakashId,
        rating: 5,
        comment: 'Cooling improved immediately after the foam jet wash. Zero mess left behind!',
        isVisible: true,
      },
    });

    // Active / Upcoming Booking (Priya -> Karthik)
    await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261227-DEMO5',
        customerId: priya.id,
        technicianId: karthikId,
        categoryId: pipeSrv.categoryId,
        serviceId: pipeSrv.id,
        addressId: priyaAddrId,
        serviceAddressText: '42 Kovai Main Road, Sengunthapuram, Karur - 639002',
        city: 'Karur',
        scheduledDate: '2026-12-27',
        timeSlot: '10:00 AM - 12:00 PM',
        problemDescription: 'Mild dampness observed under the washbasin outlet pipe joint.',
        status: 'On The Way',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-26T09:00:00.000Z', note: 'Booking created' },
          { status: 'Confirmed', timestamp: '2026-12-26T09:10:00.000Z', note: 'Confirmed with Cash on Service' },
          { status: 'Technician Assigned', timestamp: '2026-12-26T09:30:00.000Z', note: 'Accepted by Karthik Raj (Demo)' },
          { status: 'On The Way', timestamp: '2026-12-26T11:00:00.000Z', note: 'Leaving from Kovai Road' },
        ]),
        serviceCharge: 349,
        visitCharge: 99,
        taxAmount: 81,
        discountAmount: 0,
        totalAmount: 529,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'DEMO_CONFIRMED',
            amount: 529,
            isDemo: true,
            gateway: 'CASH',
          },
        },
      },
    });

    // Pending Booking for Karthik tech dashboard testing
    await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261228-DEMO6',
        customerId: meena.id,
        technicianId: karthikId,
        categoryId: tapSrv.categoryId,
        serviceId: tapSrv.id,
        serviceAddressText: '88 Cauvery Nagar, Karur - 639001',
        city: 'Karur',
        scheduledDate: '2026-12-28',
        timeSlot: '04:00 PM - 06:00 PM',
        problemDescription: 'Bathroom shower knob is loose and needs tightening or replacement.',
        status: 'Pending',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-26T11:30:00.000Z', note: 'Awaiting technician acceptance' },
        ]),
        serviceCharge: 199,
        visitCharge: 99,
        taxAmount: 54,
        discountAmount: 0,
        totalAmount: 352,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'PENDING',
            amount: 352,
            isDemo: true,
            gateway: 'CASH',
          },
        },
      },
    });

    // Cancelled sample booking
    await prisma.booking.create({
      data: {
        bookingCode: 'FM-20261210-DEMO7',
        customerId: priya.id,
        technicianId: sureshId,
        categoryId: fanSrv.categoryId,
        serviceId: fanSrv.id,
        addressId: priyaAddrId,
        serviceAddressText: '42 Kovai Main Road, Sengunthapuram, Karur - 639002',
        city: 'Karur',
        scheduledDate: '2026-12-10',
        timeSlot: '06:00 PM - 08:00 PM',
        problemDescription: 'Needed ceiling fan regulator replaced.',
        status: 'Cancelled',
        cancellationReason: 'Rescheduled due to travel plans',
        statusHistoryJson: JSON.stringify([
          { status: 'Pending', timestamp: '2026-12-09T10:00:00.000Z', note: 'Booking created' },
          { status: 'Cancelled', timestamp: '2026-12-09T14:00:00.000Z', note: 'Rescheduled due to travel plans' },
        ]),
        serviceCharge: 249,
        visitCharge: 99,
        taxAmount: 63,
        discountAmount: 0,
        totalAmount: 411,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'PENDING',
            amount: 411,
            isDemo: true,
            gateway: 'CASH',
          },
        },
      },
    });

    // Sample notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: priya.id,
          title: 'Technician On The Way!',
          message: 'Karthik Raj (Demo) is on the way for booking FM-20261227-DEMO5.',
          type: 'BOOKING',
          link: '/bookings',
        },
        {
          userId: priya.id,
          title: 'Flat ₹100 OFF with FIRST100',
          message: 'Apply promo code FIRST100 at checkout on your next home service booking.',
          type: 'INFO',
          link: '/categories',
        },
      ],
    });
  }

  console.log('✅ Seed complete!');
  console.log('   Admin:    admin@fixmate.in / Admin@123');
  console.log('   Customer: customer@fixmate.in / Customer@123');
  console.log('   Tech:     tech.karthik@demo.fixmate.in / Tech@123 (Approved)');
  console.log('   Tech:     tech.deepak@demo.fixmate.in / Tech@123 (Pending approval)');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

