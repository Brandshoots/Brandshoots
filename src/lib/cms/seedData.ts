import { CMSProject, CMSClientLogo, CMSHero, CMSHeroReel, CMSService, CMSTestimonial, CMSLeadership, CMSSiteSettings, CMSAnnouncement, CMSContactPage, CMSResult, CMSMetricsSection, CMSAboutPage, CMSAboutReel } from '../../types/cms';
import { CLIENT_PROJECTS, ALL_CLIENT_LOGOS } from '../../data/clientsData';
import { HERO_REEL_VIDEOS } from '../../config/heroReels';

export const INITIAL_HERO_REELS: CMSHeroReel[] = HERO_REEL_VIDEOS.map((item, index) => ({
  id: item.id,
  title: item.title,
  client: item.client,
  description: item.description,
  src: item.src,
  lightSrc: item.lightSrc,
  poster: item.poster,
  order: index,
  visible: true,
  updatedAt: Date.now(),
}));

export const INITIAL_PROJECTS: Record<string, CMSProject> = CLIENT_PROJECTS.reduce((acc, project, index) => {
  acc[project.id] = {
    ...project,
    order: index,
    visible: true,
    updatedAt: Date.now(),
  };
  return acc;
}, {} as Record<string, CMSProject>);

export const INITIAL_CLIENTS: Record<string, CMSClientLogo> = ALL_CLIENT_LOGOS.reduce((acc, client, index) => {
  const proj = CLIENT_PROJECTS.find(
    (p) =>
      p.id === client.id ||
      p.slug === client.slug ||
      p.name.toLowerCase().trim() === client.name.toLowerCase().trim()
  );
  const viewsVal = proj?.metrics?.find((m) => m.label.toLowerCase() === 'views')?.value;
  const likesVal = proj?.metrics?.find((m) => m.label.toLowerCase() === 'likes')?.value;

  acc[client.id] = {
    ...client,
    ...(proj?.instagramUrl ? { instagramUrl: proj.instagramUrl } : {}),
    views: viewsVal || undefined,
    likes: likesVal || undefined,
    order: index,
    visible: true,
    updatedAt: Date.now(),
  };
  return acc;
}, {} as Record<string, CMSClientLogo>);

export const INITIAL_HERO: CMSHero = {
  brandTitle: 'BRAND',
  shootsTitle: 'SHOOTS',
  taglinePrefix: 'CREATE. ',
  taglineAccent: 'SHOOT.',
  taglineSuffix: ' GROW.',
  desktopVideoUrl: INITIAL_HERO_REELS[2]?.src || INITIAL_HERO_REELS[0]?.src || '',
  mobileVideoUrl: INITIAL_HERO_REELS[2]?.src || INITIAL_HERO_REELS[0]?.src || '',
  mobilePosterUrl: INITIAL_HERO_REELS[2]?.poster || INITIAL_HERO_REELS[0]?.poster || '',
  mobileDisplayMode: 'single-reel-carousel',
  mobileFeaturedTitle: INITIAL_HERO_REELS[2]?.title || 'BrandShoots Studio Reel',
  mobileFeaturedClient: INITIAL_HERO_REELS[2]?.client || 'BrandShoots',
  reels: INITIAL_HERO_REELS,
  updatedAt: Date.now(),
};

export const INITIAL_SERVICES: Record<string, CMSService> = {
  'creative-content': {
    id: 'creative-content',
    number: '01',
    titleLines: ['CREATIVE', 'CONTENT'],
    category: 'CREATIVE CONTENT',
    description: 'High-impact social films, vertical storytelling, viral hooks, and creative campaign direction engineered to captivate algorithmic feeds.',
    imageUrl: '/what-we-do/creative-content.jpg',
    aspectRatio: 'portrait',
    tag: 'CREATIVE DIRECTION & HOOKS',
    order: 0,
    visible: true,
    updatedAt: Date.now(),
  },
  'digital-growth': {
    id: 'digital-growth',
    number: '02',
    titleLines: ['DIGITAL', 'GROWTH'],
    category: 'DIGITAL GROWTH',
    description: 'Full-funnel digital creative systems, visual campaigns, and scalable brand momentum engineered to convert viewers into lifelong advocates.',
    imageUrl: '/what-we-do/digital-growth.jpg',
    aspectRatio: 'portrait',
    tag: 'CATEGORY LEADERSHIP & SCALE',
    order: 1,
    visible: true,
    updatedAt: Date.now(),
  },
  'editing-posting': {
    id: 'editing-posting',
    number: '03',
    titleLines: ['EDITING &', 'POSTING'],
    category: 'EDITING & POSTING',
    description: 'Precision cinematic editing, luxury Hollywood color grading, immersive spatial sound design, and scheduled high-impact posting across platforms.',
    imageUrl: '/what-we-do/editing-posting.jpg',
    aspectRatio: 'portrait',
    tag: 'PRECISION FINISHING & DISTRIBUTION',
    order: 2,
    visible: true,
    updatedAt: Date.now(),
  },
};

export const INITIAL_TESTIMONIALS: Record<string, CMSTestimonial> = {
  'bags-world': {
    id: 'bags-world',
    client: 'Bags World',
    quote: 'The energy, pacing, and visual command they brought to our commercial films was electric. They gave our retail presence a nationwide luxury aura that drove unprecedented organic engagement.',
    author: 'Rajesh Jain',
    role: 'Founder & CEO',
    order: 0,
    visible: true,
    updatedAt: Date.now(),
  },
  'viswatuff': {
    id: 'viswatuff',
    client: 'Viswatuff Glass',
    quote: 'BrandShoots completely elevated how our industrial architectural products are perceived in the market. The film didn’t just showcase glass — it felt like an international luxury architectural showcase.',
    author: 'Visweswara Rao',
    role: 'Managing Director',
    order: 1,
    visible: true,
    updatedAt: Date.now(),
  },
  'aabharan': {
    id: 'aabharan',
    client: 'Aabharan Jewellers',
    quote: 'Their visual direction captured the heritage and intricate craftsmanship of our temple jewelry with breathtaking nuance. Every cut, macro shot, and transition reflected pure luxury.',
    author: 'Kiran Kumar',
    role: 'Creative Director',
    order: 2,
    visible: true,
    updatedAt: Date.now(),
  },
  'shanti-pipes': {
    id: 'shanti-pipes',
    client: 'Shanti Pipes',
    quote: 'A masterclass in industrial visual storytelling. They managed to make heavy infrastructure manufacturing look dynamic, futuristic, and commanding. Our corporate identity leveled up overnight.',
    author: 'Santhi Ramudu',
    role: 'Executive Director',
    order: 3,
    visible: true,
    updatedAt: Date.now(),
  },
  'jain-beauty': {
    id: 'jain-beauty',
    client: 'Jain Beauty Studio',
    quote: 'Every single frame was high-fashion editorial art. BrandShoots doesn’t just shoot footage; they architect an entire visual culture for your brand that resonates deeply with audiences.',
    author: 'Pooja Jain',
    role: 'Brand Lead',
    order: 4,
    visible: true,
    updatedAt: Date.now(),
  },
};

export const INITIAL_LEADERSHIP: CMSLeadership = {
  founderName: 'Durgarao Vallepu',
  founderRole: 'Founder & Creative Director',
  founderBio: `While building my own business, I realised that the same creativity, digital strategies, and branding could help other businesses grow too. That idea led to the birth of BrandShoots — built to help brands strengthen their digital presence and reach new heights.\n\nWe offer affordable digital marketing and high-impact visual production built for real brand growth — helping businesses scale their presence, reach the right audience, and turn attention into measurable revenue.`,
  founderImage: '/founder.webp',
  updatedAt: Date.now(),
};

export const INITIAL_SITE_SETTINGS: CMSSiteSettings = {
  contactPhone: '+91 70759 60672',
  contactEmail: 'brandshoots.in@gmail.com',
  whatsappPhone: '917075960672',
  instagramUrl: 'https://www.instagram.com/wearebrandshoots',
  youtubeUrl: 'https://www.youtube.com/@brandshoots',
  cloudinaryCloudName: '',
  updatedAt: Date.now(),
};

export const INITIAL_ANNOUNCEMENTS: Record<string, CMSAnnouncement> = {
  'ann_1': {
    id: 'ann_1',
    imageUrl: '/announcements/hiring-editor-colorist.jpg',
    title: 'We Are Hiring: Senior Video Editor & Colorist',
    description: 'Join the BrandShoots studio core. We are scouting ambitious video editors & DaVinci colorists skilled in high-retention commercial cuts.',
    buttonText: 'APPLY NOW',
    buttonUrl: '/contact',
    isActive: true,
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  'ann_2': {
    id: 'ann_2',
    imageUrl: '/announcements/usa-enterprise-client.jpg',
    title: 'Welcoming Our New USA Enterprise Client',
    description: 'BrandShoots goes international! Thrilled to partner with a leading tech & architectural firm in California to craft their global commercial film series.',
    buttonText: 'EXPLORE CASE STUDY',
    buttonUrl: '/portfolio',
    isActive: true,
    order: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  'ann_3': {
    id: 'ann_3',
    imageUrl: '/announcements/q4-brand-campaigns.jpg',
    title: 'Now Booking Q4 Brand Campaigns & Studio Shoots',
    description: 'Direct collaboration with our creative directors for high-retention social-first video campaigns, luxury brand films, and multi-platform launches.',
    buttonText: 'BOOK A SHOOT',
    buttonUrl: '/contact',
    isActive: true,
    order: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  'ann_4': {
    id: 'ann_4',
    imageUrl: '/announcements/studio-cine-expansion.jpg',
    title: 'BrandShoots Expands Studio & Commercial Cine Production',
    description: 'Elevating commercial filmmaking, high-velocity vertical reels, custom anamorphic cine lenses, and full-spectrum visual direction across South India.',
    buttonText: 'VIEW PORTFOLIO',
    buttonUrl: '/portfolio',
    isActive: true,
    order: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

export const INITIAL_CONTACT_PAGE: CMSContactPage = {
  heroTitle: "LET'S MAKE SOMETHING",
  heroHighlight: 'WORTH WATCHING.',
  heroSubtitle: "Tell us what you're building, what you need, and where you want to take it.",
  heroCtaText: 'START A CONVERSATION',

  displayPhone: '+91 70759 60672',
  whatsappPhone: '917075960672',
  email: 'brandshoots.in@gmail.com',
  cityState: 'Rajamahendravaram, Andhra Pradesh, India',
  fullAddress: '26-2-7/2, Jayakrishnapuram, near Kambala Cheruvu, Rajamahendravaram, Andhra Pradesh, India',

  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=17.0142274,81.7796371+(BrandShoots+Studio)&t=&z=17&ie=UTF8&iwloc=B&output=embed',
  googleMapsSearchUrl:
    'https://www.google.com/maps/place/Brand+Shoots+Social+Media+Agency,+opp.+Kambalacheruvu+Park,+near+Mega+Junior+College,+Jaya+Krishna+Puram,+Ganesh+Nagar,+Rajamahendravaram,+Andhra+Pradesh+533105/@17.0142274,81.7796371,19z/data=!4m6!3m5!1s0x3a37a35ef14b1595:0xa08ad66326ee2bcf!8m2!3d17.0142274!4d81.7796371!16s%2Fg%2F11zb59nyj7',

  siteVisitTag: 'ON-LOCATION RECCE',
  siteVisitTitle: 'SITE VISIT.',
  siteVisitDescription:
    'Need our team to inspect your factory, showroom, outdoor estate, or shoot location in person? We conduct comprehensive spatial recces, camera framing tests, and lighting assessments before production begins.',
  siteVisitPrice: '₹999',
  siteVisitPriceUnit: '/ visit',
  siteVisitCtaText: 'BOOK A SITE VISIT',

  instagramHandle: '@wearebrandshoots',
  instagramUrl: 'https://instagram.com/wearebrandshoots',
  youtubeHandle: '@wearebrandshoots',
  youtubeUrl: 'https://youtube.com/@wearebrandshoots',
  facebookHandle: '@wearebrandshoots',
  facebookUrl: 'https://facebook.com/wearebrandshoots',

  projectTypes: [
    'Commercial Production',
    'Brand Film',
    'Social Media Content',
    'Product Video',
    'Event / Corporate',
    'Other',
  ],
  updatedAt: Date.now(),
};

export const INITIAL_RESULTS: CMSResult[] = [
  {
    id: 'sample-santhi-pipes-result',
    clientId: 'santhi-pipes',
    clientName: 'Santhi Pipes',
    clientLogoUrl: '/clients/optimized/Shanti Pipes.webp',
    beforeFollowers: 1800,
    afterFollowers: 24500,
    beforeViews: 12000,
    afterViews: 250000,
    durationMonths: 3,
    beforeScreenshotUrl: '',
    afterScreenshotUrl: '',
    testimonial:
      'BrandShoots transformed how our industrial brand shows up online. Within 90 days, our reels went from quiet local posts to 250K+ organic views and a +142% lift in direct dealer and customer inquiries.',
    videoUrl: 'https://www.instagram.com/reel/C7q8santhi/',
    videoPosterUrl: '/reels/thumbnails-webp/santhi.pipes_rjy_2026-05-31_18-02-19_3909180466433077679_48644092133.webp',
    reelVideoUrl: '/reels/santhi.pipes_rjy/santhi.pipes_rjy_2026-05-31_18-02-19_3909180466433077679_48644092133.mp4',
    featured: true,
    order: 0,
    homepageOrder: 0,
    status: 'published',
    createdAt: 1730000000000,
    updatedAt: 1730000000000,
    publishedAt: 1730000000000,
  },
  {
    id: 'sample-viswatuff-glass-result',
    clientId: 'viswatuff-glass',
    clientName: 'Viswatuff Glass',
    clientLogoUrl: '/clients/optimized/Viswatuff Glass Logo.webp',
    beforeFollowers: 1200,
    afterFollowers: 18400,
    beforeViews: 8500,
    afterViews: 195000,
    durationMonths: 3,
    beforeScreenshotUrl: '',
    afterScreenshotUrl: '',
    testimonial:
      'Capturing architectural and structural glass requires cinematic precision. BrandShoots elevated our commercial prestige, positioning us as the premier architectural glass processor in South India.',
    videoUrl: 'https://www.instagram.com/reel/C7q8viswatuff/',
    videoPosterUrl: '/reels/thumbnails-webp/viswatuff.glass_rjy_2026-05-28_18-00-28_3907005057329571857_78432309239.webp',
    reelVideoUrl: '/reels/viswatuff.glass_rjy/viswatuff.glass_rjy_2026-05-28_18-00-28_3907005057329571857_78432309239.mp4',
    featured: true,
    order: 1,
    homepageOrder: 1,
    status: 'published',
    createdAt: 1730000000000,
    updatedAt: 1730000000000,
    publishedAt: 1730000000000,
  },
  {
    id: 'sample-bags-world-result',
    clientId: 'bags-world',
    clientName: 'Bags World',
    clientLogoUrl: '/clients/optimized/Bags World Logo.webp',
    beforeFollowers: 3400,
    afterFollowers: 38200,
    beforeViews: 24000,
    afterViews: 480000,
    durationMonths: 4,
    beforeScreenshotUrl: '',
    afterScreenshotUrl: '',
    testimonial:
      'Our festive retail collections gained massive viral momentum across Andhra Pradesh. In-store customer footfall surged by over 80% during peak wedding and holiday seasons.',
    videoUrl: 'https://www.instagram.com/reel/C7q8bagsworld/',
    videoPosterUrl: '/reels/thumbnails-webp/bags.world_rjy_2025-09-09_09-40-28_3717579195573459823_54511918250.webp',
    reelVideoUrl: '/reels/bags.world_rjy/bags.world_rjy_2025-09-09_09-40-28_3717579195573459823_54511918250.mp4',
    featured: true,
    order: 2,
    homepageOrder: 2,
    status: 'published',
    createdAt: 1730000000000,
    updatedAt: 1730000000000,
    publishedAt: 1730000000000,
  },
  {
    id: 'sample-aabharan-jewellers-result',
    clientId: 'aabharan',
    clientName: 'Aabharan Jewellers',
    clientLogoUrl: '/clients/optimized/Aabharan Logo.webp',
    beforeFollowers: 2100,
    afterFollowers: 29800,
    beforeViews: 15000,
    afterViews: 320000,
    durationMonths: 3,
    beforeScreenshotUrl: '',
    afterScreenshotUrl: '',
    testimonial:
      'The macro jewelry cinematography illuminating our handcrafted antique and bridal collections was breathtaking. Brides walked in showing the exact reels to book jewelry for their weddings.',
    videoUrl: 'https://www.instagram.com/reel/C7q8aabharan/',
    videoPosterUrl: '/reels/thumbnails-webp/aabharan_womens_accessories_2026-05-30_10-01-21_3908213461611903133_45301478774.webp',
    reelVideoUrl: '/reels/aabharan_womens_accessories/aabharan_womens_accessories_2026-05-30_10-01-21_3908213461611903133_45301478774.mp4',
    featured: false,
    order: 3,
    homepageOrder: 3,
    status: 'published',
    createdAt: 1730000000000,
    updatedAt: 1730000000000,
    publishedAt: 1730000000000,
  },
];

export const INITIAL_METRICS: CMSMetricsSection = {
  titlePrefix: 'DATA &',
  titleHighlight: 'SCALE',
  titleSuffix: 'THAT MATTERS.',
  description:
    'From high-stakes commercial films to algorithmic viral retention systems, our productions translate directly into measurable audience growth and ROI.',
  items: [
    {
      id: 'meta-ads',
      value: 20,
      suffix: 'L+',
      label: 'Meta Ads',
      sublabel: 'Ad Spend & Scale',
      order: 0,
      visible: true,
      updatedAt: Date.now(),
    },
    {
      id: 'brands-experience',
      value: 30,
      suffix: '+',
      label: 'Brands Experience',
      sublabel: 'Industry Leaders Scaled',
      order: 1,
      visible: true,
      updatedAt: Date.now(),
    },
    {
      id: 'views',
      value: 100,
      suffix: 'M+',
      label: 'Organic Views',
      sublabel: 'High-Retention Reach',
      order: 2,
      visible: true,
      updatedAt: Date.now(),
    },
    {
      id: 'followers',
      value: 500,
      suffix: 'K+',
      label: 'Followers',
      sublabel: 'Audience Community Built',
      order: 3,
      visible: true,
      updatedAt: Date.now(),
    },
  ],
  updatedAt: Date.now(),
};

export const INITIAL_ABOUT_REELS: CMSAboutReel[] = [
  {
    id: 'about-reel-1',
    video: '/reels/wearebrandshoots_1777444216_3885805244420742638_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1777444216_3885805244420742638_77785749886.webp',
    label: 'STUDIO ARCHIVE 01',
    title: 'BrandShoots Studio Archive',
    order: 0,
    visible: true,
    updatedAt: Date.now(),
  },
  {
    id: 'about-reel-2',
    video: '/reels/wearebrandshoots_1787252706_3968084628303865353_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1787252706_3968084628303865353_77785749886.webp',
    label: 'BRAND FILM 02',
    title: 'Cinematic Brand Film',
    order: 1,
    visible: true,
    updatedAt: Date.now(),
  },
  {
    id: 'about-reel-3',
    video: '/reels/wearebrandshoots_1786854627_3964745654666992928_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1786854627_3964745654666992928_77785749886.webp',
    label: 'COMMERCIAL 03',
    title: 'Commercial Storytelling',
    order: 2,
    visible: true,
    updatedAt: Date.now(),
  },
  {
    id: 'about-reel-4',
    video: '/reels/wearebrandshoots_1786454245_3961387117295433628_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1786454245_3961387117295433628_77785749886.webp',
    label: '9:16 SOCIAL REEL 04',
    title: 'High-Retention Vertical Reel',
    order: 3,
    visible: true,
    updatedAt: Date.now(),
  },
  {
    id: 'about-reel-5',
    video: '/reels/wearebrandshoots_1788094941_3975150238988110104_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1788094941_3975150238988110104_77785749886.webp',
    label: 'VISUAL CAMPAIGN 05',
    title: 'Multi-Platform Visual Campaign',
    order: 4,
    visible: true,
    updatedAt: Date.now(),
  },
  {
    id: 'about-reel-6',
    video: '/reels/wearebrandshoots_1789541302_3987282906831722378_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1789541302_3987282906831722378_77785749886.webp',
    label: 'CREATIVE PRODUCTION 06',
    title: 'Creative Visual Direction',
    order: 5,
    visible: true,
    updatedAt: Date.now(),
  },
];

export const INITIAL_ABOUT_PAGE: CMSAboutPage = {
  climaxTitle: 'WE CREATE STORIES THAT',
  climaxHighlight: 'MOVE PEOPLE.',
  climaxWords: ['CREATE', 'SHOOT', 'GROW'],
  reels: INITIAL_ABOUT_REELS,
  updatedAt: Date.now(),
};
