


export const techStack = {
  frontend: [
    { name: "Next.js", description: "The foundation for our performant, server-rendered React applications, crucial for SEO." },
    { name: "React", description: "Building dynamic, interactive user interfaces for custom website development in Junagadh." },
    { name: "TypeScript", description: "Ensuring robust, scalable, and maintainable code for all projects." },
    { name: "Tailwind CSS", description: "Our go-to for rapid, utility-first styling, perfect for affordable web design in Junagadh." },
    { name: "Framer Motion", description: "Creating beautiful and complex animations to enhance user experience." },
    { name: "Shadcn UI", description: "A set of accessible and composable components for modern UIs." },
  ],

  backend: [
    { name: "Django", description: "A high-level Python web framework for scalable and secure backends." },
    { name: "Node.js", description: "Event-driven JavaScript runtime for fast server-side apps." },
    { name: "Express.js", description: "Minimal and flexible Node.js framework for APIs and backends." },
    { name: "PostgreSQL", description: "A powerful open-source relational database system." },
    { name: "MongoDB", description: "A NoSQL database for flexible and scalable data storage." },
    { name: "n8n", description: "Workflow automation tool to connect APIs and services seamlessly." },
  ],

  aiAndDeployment: [
    { name: "LangChain", description: "For building AI-driven applications with LLM orchestration." },
    { name: "OpenAI API", description: "For integrating GPT-based natural language capabilities." },
    { name: "TensorFlow", description: "An open-source library for machine learning and deep learning." },
    { name: "Docker", description: "For containerization and portable deployments." },
    { name: "Kubernetes", description: "For orchestration of containers at scale." },
    { name: "CI/CD Pipelines", description: "Automating integration, testing, and deployment workflows." },
    { name: "Vercel", description: "Optimized hosting and serverless deployment for frontend apps." }
  ]

};

export const testimonials = [
  {
    quote: "SaaSNext transformed our online presence. Their team is professional, responsive, and delivered a product that exceeded our expectations.",
    name: "Jane Doe",
    title: "CEO, TechCorp",
    image: {
      imageUrl: "https://images.unsplash.com/photo-1484863137850-59afcfe05386?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbWlsaW5nfGVufDB8fHx8MTc1ODc5NDM2OXww&ixlib=rb-4.1.0&q=80&w=1080",
      imageHint: "person smiling"
    },
  },
  {
    quote: "The lead generation campaign they ran for us was a game-changer. We've never had such a full pipeline of qualified leads.",
    name: "John Smith",
    title: "Marketing Director, Innovate Ltd.",
    image: { imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwwfHx8fDE3NTg3OTgwOTZ8MA&ixlib=rb-4.1.0&q=80&w=1080", imageHint: "professional portrait" },
  },
  {
    quote: "Working with SaaSNext on our AI integration was seamless. They are true experts in their field.",
    name: "Emily White",
    title: "COO, Future Solutions",
    image: {
      imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHBlcnNvbnxlbnwwfHx8fDE3NTg3OTc5ODd8MA&ixlib=rb-4.1.0&q=80&w=1080",
      imageHint: "business person"
    },
  },
];

export const portfolioItems = [
  {
    id: 'proj-23',
    title: 'Modern E-commerce Website Demo',
    problem: 'Many growing brands struggle to visualize how a fast, scalable e-commerce website should look and perform before investing in full development.',
    solution: 'We designed and developed a high-performance e-commerce demo using Next.js, showcasing a clean UI, optimized product pages, and a headless CMS structure for future scalability.',
    results: 'Demonstrates lightning-fast load times, smooth navigation, and a conversion-focused shopping experience suitable for real-world e-commerce businesses.',
    image: {
      imageUrl: "/saasnextecom1.webp",
      imageHint: "modern e-commerce website demo"
    },
    service: 'E-commerce Web Development',
    niche: 'Online Store / Retail',
    url: 'https://saasnext-ecom.vercel.app/'
  },
  {
    id: 'proj-24',
    title: 'Interactive 3D Tile Visualizer for Royal Tiles',
    problem: 'Royal Tiles, a leading tile manufacturer, struggled to help customers visualize how different tiles would look in their homes, leading to decision fatigue and lost sales.',
    solution: 'We developed an AI-powered 3D web application that allows users to upload a photo of their room and instantly see any of Royal Tiles\' products on their floors or walls.',
    results: 'Increased online customer engagement by 200%, shortened the sales cycle by 40%, and received industry awards for innovation.',
    image: { imageUrl: "/saasnexttile1.webp", imageHint: "app interface" },
    service: 'Web Development & AI Solutions',
    niche: 'AI',
    url: 'https://styleonart1.vercel.app/'
  },
  {
    id: 'proj-26',
    title: 'Web Development Project for HealthCare',
    problem: 'The healthcare client needed a modern, secure, and user-friendly website to improve patient engagement and streamline online appointment bookings.',
    solution: 'We designed and developed a responsive healthcare website with secure patient data handling, integrated appointment scheduling, and easy navigation for both patients and staff.',
    results: 'Increased patient inquiries by 70% within the first three months and improved overall user experience, boosting trust and credibility.',
    image: { imageUrl: "/saasnextmedi.webp", imageHint: "healthcare website" },
    service: 'Web Development',
    niche: 'Healthcare',
    url: 'https://saasnext-medical.vercel.app/'
  }
  ,
  {
    id: 'proj-4',
    title: 'Luxury Resort Website Development',
    problem: 'A premium resort needed a visually appealing and user-friendly website to showcase their amenities and attract more online bookings.',
    solution: 'We built a modern, responsive website with immersive visuals, virtual tour features, and an integrated booking system to enhance the guest experience.',
    results: 'Boosted online reservations by 60% within the first quarter and significantly improved brand visibility in the travel market.',
    image: { imageUrl: "/saasnextresort.webp", imageHint: "resort website" },
    service: 'Web Development',
    niche: 'Hospitality',
    url: 'https://resort-pied.vercel.app/'
  },
  {
    id: 'proj-5',
    title: 'Tiles Industry Website Development',
    problem: 'A tiles manufacturer lacked an online presence to showcase their product range and reach architects, builders, and homeowners.',
    solution: 'We developed a modern, catalog-style website featuring detailed product displays, search and filter options, and inquiry forms for bulk orders.',
    results: 'Improved customer engagement, generated consistent B2B inquiries, and expanded brand visibility across new markets.',
    image: { imageUrl: "/saasnexttile2.webp", imageHint: "tiles website" },
    service: 'Web Development',
    niche: 'Manufacturing',
    url: 'https://styleonart.vercel.app/'
  },
  {
    id: 'proj-7',
    title: 'Personal Portfolio Website Development',
    problem: 'A creative professional needed a modern online portfolio to showcase their work and attract potential clients.',
    solution: 'We designed and developed a sleek, responsive portfolio website with project showcases, interactive galleries, and a contact form for easy inquiries.',
    results: 'Enhanced personal branding, improved client outreach, and increased project inquiries by 50% within the first quarter.',
    image: { imageUrl: "/saasnextfolio.webp", imageHint: "portfolio website" },
    service: 'Web Development',
    niche: 'Creative',
    url: 'https://fintech-three-sigma.vercel.app/'
  },
  {
    id: 'proj-9',
    title: 'Construction Company Website Development',
    problem: 'A growing construction firm needed a strong online presence to showcase their projects and attract new clients.',
    solution: 'We built a professional, responsive website highlighting their services, portfolio of completed projects, and easy contact options for inquiries.',
    results: 'Improved brand credibility, generated steady client leads, and boosted local market visibility by 45% within six months.',
    image: { imageUrl: "/saasnextcont.webp", imageHint: "construction website" },
    service: 'Web Development',
    niche: 'Construction',
    url: 'https://construction-flax.vercel.app/'
  },
  {
    id: 'proj-12',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/ads1.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-13',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/p1.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-14',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/p2.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-15',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/p3.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-16',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/p4.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-17',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/p5.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-18',
    title: 'Ad Creatives for Fashion Brand',
    problem: 'An online fashion brand needed compelling ad creatives for their new collection launch.',
    solution: 'We produced a series of dynamic and stylish ad graphics and short videos for Facebook and Instagram.',
    results: 'The ad campaign achieved a 4x return on ad spend (ROAS) and sold out the new collection.',
    image: { imageUrl: "/social/p6.png", imageHint: "ad creative" },
    service: 'Web Development',
    niche: 'Social Media',
    url: '#'
  },
  {
    id: 'proj-19',
    title: 'MOdular Furniture Website- Pinnacle Modular Kitchen',
    problem: 'A growing construction firm needed a strong online presence to showcase their projects and attract new clients.',
    solution: 'We built a professional, responsive website highlighting their services, portfolio of completed projects, and easy contact options for inquiries.',
    results: 'Improved brand credibility, generated steady client leads, and boosted local market visibility by 45% within six months.',
    image: { imageUrl: "/pinnacle-website.jpg", imageHint: "construction website" },
    service: 'Web Development',
    niche: 'Furniture',
    url: 'https://wooden-eta.vercel.app/'
  },
  {
    id: 'proj-20',
    title: 'Ecommerce Marketplace- Tooldocker',
    problem: 'A growing construction firm needed a strong online presence to showcase their projects and attract new clients.',
    solution: 'We built a professional, responsive website highlighting their services, portfolio of completed projects, and easy contact options for inquiries.',
    results: 'Improved brand credibility, generated steady client leads, and boosted local market visibility by 45% within six months.',
    image: { imageUrl: "/tooldocker-website.jpg", imageHint: "construction website" },
    service: 'Web Development',
    niche: 'E-commerce',
    url: 'https://studio-taupe-delta.vercel.app/'
  },
  {
    id: 'proj-21',
    title: 'Velvet- interior design',
    problem: 'A growing construction firm needed a strong online presence to showcase their projects and attract new clients.',
    solution: 'We built a professional, responsive website highlighting their services, portfolio of completed projects, and easy contact options for inquiries.',
    results: 'Improved brand credibility, generated steady client leads, and boosted local market visibility by 45% within six months.',
    image: { imageUrl: "/velvelspace.png", imageHint: "construction website" },
    service: 'Web Development',
    niche: 'E-commerce',
    url: 'https://saasnext-interior.vercel.app/'
  },
  {
    id: 'proj-22',
    title: 'Dentist- healthcare',
    problem: 'A growing construction firm needed a strong online presence to showcase their projects and attract new clients.',
    solution: 'We built a professional, responsive website highlighting their services, portfolio of completed projects, and easy contact options for inquiries.',
    results: 'Improved brand credibility, generated steady client leads, and boosted local market visibility by 45% within six months.',
    image: { imageUrl: "/lumia-dentist.png", imageHint: "construction website" },
    service: 'Web Development',
    niche: 'Healthcare',
    url: 'https://saasnext-dentist.vercel.app/'
  },
  {
    id: 'proj-1',
    title: '3D Dental Clinic – Modern Dental Care Website',

    problem:
      'A dental clinic needed a professional online presence to showcase their dental services, build patient trust, and allow easy appointment booking.',

    solution:
      'We developed a modern, responsive dental website with clear service pages, doctor profiles, treatment details, and online appointment booking. The site focuses on patient comfort, trust, and easy navigation.',

    results:
      'Increased appointment inquiries, improved patient engagement, and strengthened the clinic’s online credibility within the local healthcare market.',

    image: {
      imageUrl: "/saasnext-3ddental.png",
      imageHint: "dental clinic website"
    },

    service: 'Web Development',
    niche: 'Dental & Healthcare',

    url: 'https://saasnext-3ddental.vercel.app/'
  },
  {
    id: 'proj-2',
    title: 'SaasNext Video – Creative Video Editing Portfolio',

    problem:
      'Brands and content creators needed high-quality video editing to stand out on social media, websites, and marketing campaigns, but lacked a strong visual portfolio to showcase editing capabilities.',

    solution:
      'We created a visually engaging video editing portfolio showcasing cinematic edits, social media reels, promotional videos, motion graphics, and storytelling-focused content. The website highlights editing styles, workflows, and creative expertise.',

    results:
      'Strengthened brand credibility, attracted new creative collaborations, and increased client inquiries for professional video editing services.',

    image: {
      imageUrl: "/sasnext-inferno.png",
      imageHint: "video editing portfolio"
    },

    service: 'Video Editing & Creative Media',
    niche: 'Video Production & Editing',

    url: 'https://saasenxt-video.vercel.app/'
  },
  {
    id: 'proj-3',
    title: 'SaasNext Cosmos – Scientist & Research Showcase Website',

    problem:
      'Researchers and scientists needed a clean, credible online platform to present their work, publications, discoveries, and ongoing research to a global audience.',

    solution:
      'We designed and developed a modern scientist-focused website featuring research highlights, publications, project timelines, visual data sections, and an academic-friendly layout. The platform emphasizes clarity, credibility, and knowledge sharing.',

    results:
      'Enhanced professional visibility, improved research accessibility, and created a strong digital identity suitable for academic and scientific communities.',

    image: {
      imageUrl: "/saasnext-cosmos.png",
      imageHint: "scientist research website"
    },

    service: 'Web Development',
    niche: 'Science & Research',

    url: 'https://saasnext-cosmos.vercel.app/'
  },
  {
    id: 'proj-27',
    title: 'SaasNext Universe – Scroll-Triggered Interactive Landing Page',

    problem:
      'Modern brands needed an immersive landing page experience to capture user attention, communicate storytelling visually, and keep visitors engaged while scrolling.',

    solution:
      'We created an interactive landing page using advanced scroll-trigger animations, smooth transitions, and universe-inspired visuals. The experience guides users through content as they scroll, creating a cinematic and engaging storytelling flow.',

    results:
      'Increased user engagement, longer session durations, and a visually memorable brand experience that stands out from traditional static landing pages.',

    image: {
      imageUrl: "/saasnext-universe-lpov.png",
      imageHint: "scroll trigger animated landing page"
    },

    service: 'Landing Page Development',
    niche: 'Interactive Web & Motion UI',

    url: 'https://saasnext-universe-lpov.vercel.app/'
  },
  {
    id: 'proj-28',
    title: 'SaasNext Motivate – Professional Music Studio Website',

    problem:
      'Independent artists, bands, and music producers needed a strong online presence to showcase their work, studio services, and attract new recording projects.',

    solution:
      'We developed a modern music studio website featuring artist showcases, studio services, audio samples, project galleries, and easy booking inquiries. The design focuses on creativity, sound, and a strong visual identity.',

    results:
      'Improved brand visibility, increased booking inquiries, and created a professional digital presence for artists and music creators.',

    image: {
      imageUrl: "/saasnext-motivate.png",
      imageHint: "music studio website"
    },

    service: 'Web Development',
    niche: 'Music & Creative Studio',

    url: 'https://saasnext-motivate.vercel.app/'
  },
  {
    id: 'proj-29',
    title: 'SaasNext Terresact – Digital Marketing Company Website',

    problem:
      'Businesses needed a results-driven digital marketing company to help them increase online visibility, generate quality leads, and scale revenue through digital channels.',

    solution:
      'We built a modern digital marketing company website highlighting performance-focused services such as SEO, paid advertising, social media marketing, content strategy, and conversion optimization. The site is designed to build trust and drive inquiries.',

    results:
      'Strengthened brand authority, increased inbound leads, and positioned the company as a reliable digital marketing partner for growth-focused brands.',

    image: {
      imageUrl: "/saasnext-terresact.png",
      imageHint: "digital marketing company website"
    },

    service: 'Digital Marketing',
    niche: 'Marketing & Growth',

    url: 'https://saasnext-terresact.vercel.app/'
  },
  {
    id: 'proj-30',
    title: 'SaasNext CarRental – Online Car Booking Website',

    problem:
      'Customers needed a convenient and reliable way to rent cars online for local travel, business trips, and vacations without complicated booking processes.',

    solution:
      'We developed a modern car rental website featuring vehicle listings, rental packages, pricing details, availability information, and quick booking inquiries. The platform focuses on ease of use, trust, and fast reservations.',

    results:
      'Improved customer engagement, increased rental inquiries, and created a seamless online booking experience for car rental services.',

    image: {
      imageUrl: "/saasnext-carrental.png",
      imageHint: "car rental website"
    },

    service: 'Web Development',
    niche: 'Travel & Transportation',

    url: 'https://saasnext-carrental.vercel.app/'
  },
  {
    id: 'proj-31',
    title: 'SaasNext Minimal – Minimal Text-Based Website',

    problem:
      'Some brands and creators needed a distraction-free website that focuses purely on content, clarity, and readability without heavy visuals or complex layouts.',

    solution:
      'We designed a minimal, text-first website using clean typography, simple layouts, and clear content hierarchy. The site emphasizes readability, fast loading, and a calm user experience.',

    results:
      'Created a strong content-focused digital presence, improved user focus on messaging, and delivered a fast, lightweight browsing experience.',

    image: {
      imageUrl: "/saasnext-minimal.png",
      imageHint: "minimal text based website"
    },

    service: 'Web Development',
    niche: 'Minimal & Typography Design',

    url: 'https://saasnext-minimal.vercel.app/'
  },
  {
    id: 'proj-32',
    title: 'SaasNext Fitness – Fitness & Gym Website',

    problem:
      'Fitness centers and personal trainers needed a high-energy online presence to motivate users, showcase programs, and convert visitors into members or clients.',

    solution:
      'We developed a modern fitness website featuring workout programs, trainer profiles, class schedules, membership plans, and transformation highlights. The design emphasizes motivation, performance, and user engagement.',

    results:
      'Increased membership inquiries, improved user engagement, and created a strong digital identity for fitness and wellness brands.',

    image: {
      imageUrl: "/saasnext-fitness.png",
      imageHint: "fitness gym website"
    },

    service: 'Web Development',
    niche: 'Fitness & Wellness',

    url: 'https://saasnext-fitness.vercel.app/'
  },
  {
    id: 'proj-33',
    title: 'SaasNext Tera – Tiles Industry Website',

    problem:
      'Tiles manufacturers and suppliers needed a professional digital platform to showcase their tile collections, designs, and applications for architects, builders, and homeowners.',

    solution:
      'We developed a modern tiles industry website featuring product catalogs, tile categories, finish and size filters, application galleries, and inquiry forms for bulk and project-based orders. The website focuses on visual presentation and ease of exploration.',

    results:
      'Improved product visibility, increased B2B inquiries, and strengthened the brand’s presence in the construction and interior design market.',

    image: {
      imageUrl: "/saasnext-tera.png",
      imageHint: "tiles industry website"
    },

    service: 'Web Development',
    niche: 'Tiles & Manufacturing',

    url: 'https://saasnext-tera.vercel.app/'
  }






];

export const teamMembers = [
  { name: 'Alex Johnson', role: 'Founder & CEO', image: { imageUrl: 'https://picsum.photos/seed/team1/400/400', imageHint: 'team member' } },
  { name: 'Maria Garcia', role: 'Head of Development', image: { imageUrl: 'https://picsum.photos/seed/team2/400/400', imageHint: 'team member' } },
  { name: 'Sam Chen', role: 'Lead AI Engineer', image: { imageUrl: 'https://picsum.photos/seed/team3/400/400', imageHint: 'team member' } },
];

export const faqs = [
  {
    question: 'How much does an agentic website cost?',
    answer: 'Launch starts at ₹79,000 ($1,299), Growth at ₹1,49,000 ($2,499), and Commerce at ₹2,49,000 ($4,199). Each price is fixed for the scope listed. Third-party model, API and platform fees are billed at cost.'
  },
  {
    question: 'How much does a custom AI agent cost?',
    answer: 'A Single Agent build starts at ₹1,29,000 ($2,199). An Agent Team is ₹2,49,000 ($4,199), and Enterprise work starts at ₹4,99,000 ($8,499). The difference is the number of workflows, integrations, and the level of security and support.'
  },
  {
    question: 'How long does a build take?',
    answer: 'Websites take 2–8 weeks. Agents take 3–12 weeks. Automation sprints ship in 2 weeks. You get a fixed timeline before work starts and a working demo every week.'
  },
  {
    question: 'Do we own the code and the data?',
    answer: 'Yes. You get the source code, prompts, schemas, infrastructure files, and a written runbook at handover. We do not lock you into our hosting or our team.'
  },
  {
    question: 'What happens after launch?',
    answer: 'Every build includes 30–90 days of support. After that, the Care & Hosting plan covers monitoring, patches, backups, and four hours of changes a month.'
  },
  {
    question: 'What is the difference between the store and a service build?',
    answer: 'The store sells self-serve templates, plugins, and skill packs with source code included. Implementation, integration, and support are separate service engagements. If you want the system running inside your business, start with a service tier or the AI Opportunity Audit.'
  }
];











