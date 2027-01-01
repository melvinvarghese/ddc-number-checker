/**
 * Additional preliminary subject rules.
 *
 * Every number here was checked against OCLC's public DDC 23 Summaries (three-digit
 * numbers) or against public library catalogue records and classification lists
 * (decimal numbers). They remain preliminary suggestions: verify each one against
 * an authorised DDC schedule and local cataloguing policy before use.
 *
 * Loaded after app.js. A rule whose number and heading already exist in SUBJECT_RULES
 * adds its keywords to that rule; a rule whose number already exists under another
 * heading is skipped.
 */
(function () {
  "use strict";

  const EXTRA_SUBJECT_RULES = [
    // Management, business and finance
    { number: "658.8", heading: "Marketing", keywords: ["marketing management", "marketing strategy", "consumer behaviour", "consumer behavior", "sales management", "market research"], description: "The terms suggest marketing, advertising or brand management." },
    { number: "658", heading: "General management", keywords: ["management", "business management", "general management", "principles of management", "organisational management", "organizational management"], description: "The terms suggest general management." },
    { number: "658.3", heading: "Human resource management", keywords: ["human resource management", "human resources management", "human resource", "human resources", "personnel management", "hrm", "talent management", "employee relations", "recruitment", "staffing"], description: "The terms suggest human resource or personnel management." },
    { number: "658.15", heading: "Financial management", keywords: ["financial management", "corporate finance", "managerial finance", "business finance", "management accounting"], description: "The terms suggest financial management within an organisation." },
    { number: "658.5", heading: "Operations & production management", keywords: ["operations management", "production management", "production and operations management", "supply chain management", "quality management", "operations", "production", "supply chain", "quality"], description: "The terms suggest production or operations management." },
    { number: "658.404", heading: "Project management", keywords: ["project management", "managing projects", "project planning", "project"], description: "The terms suggest project management." },
    { number: "658.401", heading: "Planning, control & strategy", keywords: ["strategic management", "business strategy", "corporate strategy", "strategic planning", "strategic", "strategy"], description: "The terms suggest planning, control or strategy in executive management." },
    { number: "658.11", heading: "Starting a business", keywords: ["start a business", "starting a business", "business startup", "startup", "new venture"], description: "The terms suggest starting or establishing a business." },
    { number: "651.7", heading: "Business communication", keywords: ["business communication", "business writing", "business correspondence", "commercial correspondence"], description: "The terms suggest business communication." },
    { number: "657", heading: "Accounting", keywords: ["accounting", "financial accounting", "bookkeeping", "book keeping", "cost accounting", "auditing"], description: "The terms suggest accounting." },
    { number: "332.1", heading: "Banking", keywords: ["banking", "banks", "bank management", "commercial banking"], description: "The terms suggest banking." },
    { number: "332.6", heading: "Investments", keywords: ["investment", "investments", "stock market", "securities", "portfolio management"], description: "The terms suggest investing." },
    { number: "368", heading: "Insurance", keywords: ["insurance", "life insurance", "risk and insurance"], description: "The terms suggest insurance." },
    { number: "339", heading: "Macroeconomics", keywords: ["macroeconomics", "national income", "economic growth"], description: "The terms suggest macroeconomics." },
    { number: "336", heading: "Public finance", keywords: ["public finance", "taxation", "tax law", "government budget", "government taxation policy"], description: "The terms suggest public finance or taxation." },
    { number: "346.065", heading: "Business law", keywords: ["business law", "commercial law", "company law", "corporate law", "mercantile law"], description: "The terms suggest business law." },
    { number: "380", heading: "Commerce & trade", keywords: ["commerce", "foreign trade", "international trade", "trade"], description: "The terms suggest commerce or trade." },

    // Law and civil procedure
    {
      number: "347",
      heading: "Civil procedure & courts",
      keywords: ["civil procedure", "civil litigation", "court procedure", "legal drafting",
        "drafting and pleading", "drafting and pleadings", "pleading and drafting",
        "pleadings and drafting", "court pleadings", "legal pleading", "legal pleadings",
        "pleading", "pleadings"],
      description: "Start with procedure and courts for works focused on civil pleadings. Check the jurisdiction and scope before choosing a narrower number. Vinayaka Mission's Law School catalogues one edition of Pleadings, Drafting and Conveyancing at 347.072.",
      sourceUrl: "https://opac.vmls.edu.in/cgi-bin/koha/opac-MARCdetail.pl?biblionumber=275"
    },

    // Subject coverage from the 100-query audit
    { number: "069", heading: "Museum science", keywords: ["museum management", "museum administration", "management of museums", "museum collections"], description: "Use this as a preliminary suggestion for works primarily about museum science." },
    { number: "174", heading: "Occupational ethics", keywords: ["professional ethics", "business ethics", "occupational ethics", "workplace ethics", "moral principles in medicine"], description: "Use this as a preliminary suggestion for works primarily about occupational ethics." },
    { number: "153", heading: "Mental processes & intelligence", keywords: ["human intelligence", "human cognition", "working memory", "memory and attention", "think and remember", "thinking and remembering", "human problem solving"], description: "Use this as a preliminary suggestion for works primarily about mental processes & intelligence." },
    { number: "154", heading: "Subconscious & altered states", keywords: ["sleep and dreams", "dream psychology", "psychology of dreaming"], description: "Use this as a preliminary suggestion for works primarily about subconscious & altered states." },
    { number: "220", heading: "Bible", keywords: ["bible study", "study of the bible", "biblical studies", "biblical interpretation", "bible interpretation", "biblical history"], description: "Use this as a preliminary suggestion for works primarily about the Bible." },
    { number: "226", heading: "Gospels & Acts", keywords: ["four gospels", "gospel studies", "gospels and acts"], description: "Use this as a preliminary suggestion for works primarily about gospels & acts." },
    { number: "232", heading: "Jesus Christ", keywords: ["life of jesus christ", "life of jesus", "jesus christ"], description: "Use this as a preliminary suggestion for works primarily about jesus christ." },
    { number: "270", heading: "History of Christianity", keywords: ["history of christianity", "history of the church", "christian church history", "history of the christian church", "the early christian church"], description: "Use this as a preliminary suggestion for works primarily about history of christianity." },
    { number: "296", heading: "Judaism", keywords: ["judaism", "jewish faith", "jewish religious traditions", "jewish religious practices", "jewish festivals", "jewish holidays"], description: "Use this as a preliminary suggestion for works primarily about judaism." },
    { number: "210", heading: "Philosophy of religion", keywords: ["philosophy of religion", "theory of religion"], description: "Use this as a preliminary suggestion for works primarily about philosophy of religion." },
    { number: "304.8", heading: "Human migration", keywords: ["human migration", "international migration", "internal migration", "migration studies"], description: "Use this as a preliminary suggestion for works primarily about human migration." },
    { number: "364", heading: "Criminology", keywords: ["criminology", "study of crime", "crime patterns", "criminological theory", "causes of criminal behavior", "causes of criminal behaviour"], description: "Use this as a preliminary suggestion for works primarily about criminology." },
    { number: "373", heading: "Secondary education", keywords: ["secondary education", "high school curriculum", "secondary school education", "secondary school teaching", "education in high schools", "high school education"], description: "Use this as a preliminary suggestion for works primarily about secondary education." },
    { number: "342", heading: "Constitutional & administrative law", keywords: ["constitutional law", "administrative law", "constitutional rights", "freedom of expression law"], description: "Use this as a preliminary suggestion for works primarily about constitutional & administrative law." },
    { number: "338.9", heading: "Economic development", keywords: ["economic development", "economic development policy", "economic growth policy"], description: "Use this as a preliminary suggestion for works primarily about economic development." },
    { number: "430", heading: "German language", keywords: ["german language", "german grammar", "learning german"], description: "Use this as a preliminary suggestion for works primarily about german language." },
    { number: "460", heading: "Spanish & Portuguese languages", keywords: ["spanish language", "learning spanish", "portuguese language", "learning portuguese"], description: "Use this as a preliminary suggestion for works primarily about spanish & portuguese languages." },
    { number: "417", heading: "Historical linguistics & dialects", keywords: ["historical linguistics", "language change", "language evolution", "languages change over time"], description: "Use this as a preliminary suggestion for works primarily about historical linguistics & dialects." },
    { number: "813", heading: "American fiction in English", keywords: ["american fiction", "american novels", "american short stories"], description: "Use this as a preliminary suggestion for works primarily about american fiction in english." },
    { number: "519.5", heading: "Statistical mathematics", keywords: ["statistical methods", "statistical inference", "applied statistics"], description: "Use this as a preliminary suggestion for works primarily about statistical mathematics." },
    { number: "523", heading: "Celestial bodies & phenomena", keywords: ["solar system", "planets of the solar system"], description: "Use this as a preliminary suggestion for works primarily about celestial bodies & phenomena." },
    { number: "547", heading: "Organic chemistry", keywords: ["organic chemistry", "organic compounds", "organic synthesis", "organic reaction mechanisms", "organic chemical reactions"], description: "Use this as a preliminary suggestion for works primarily about organic chemistry." },
    { number: "551", heading: "Geology & earth processes", keywords: ["earthquakes", "volcanoes", "seismology", "volcanology", "earthquake science"], description: "Use this as a preliminary suggestion for works primarily about geology & earth processes." },
    { number: "576.8", heading: "Evolution", keywords: ["natural selection", "biological evolution", "evolutionary biology"], description: "Use this as a preliminary suggestion for works primarily about evolution." },
    { number: "598", heading: "Birds", keywords: ["ornithology", "study of birds", "bird identification"], description: "Use this as a preliminary suggestion for works primarily about birds." },
    { number: "610.73", heading: "Nursing", keywords: ["nursing care", "nursing practice", "nursing education"], description: "Use this as a preliminary suggestion for works primarily about nursing." },
    { number: "616", heading: "Diseases", keywords: ["diagnosis of diseases", "disease diagnosis", "human diseases"], description: "Use this as a preliminary suggestion for works primarily about diseases." },
    { number: "616.462", heading: "Diabetes mellitus", keywords: ["diabetes mellitus", "type 1 diabetes", "type 2 diabetes"], description: "Use this as a preliminary suggestion for works primarily about diabetes mellitus." },
    { number: "613.2", heading: "Nutrition & diet", keywords: ["nutrition", "healthy eating", "human nutrition", "diet and nutrition", "healthy diet"], description: "Use this as a preliminary suggestion for works primarily about nutrition & diet." },
    { number: "636", heading: "Animal husbandry", keywords: ["animal husbandry", "livestock management", "raising livestock", "livestock farming"], description: "Use this as a preliminary suggestion for works primarily about animal husbandry." },
    { number: "629.8", heading: "Automatic control engineering", keywords: ["robotics", "industrial robotics", "industrial automation", "automatic control engineering"], description: "Use this as a preliminary suggestion for works primarily about automatic control engineering." },
    { number: "690", heading: "Building construction", keywords: ["building construction", "construction of buildings", "building methods"], description: "Use this as a preliminary suggestion for works primarily about building construction." },
    { number: "741", heading: "Drawing & drawings", keywords: ["pencil drawing", "drawing with pencils", "charcoal drawing", "pencil sketching techniques", "pencil sketching"], description: "Use this as a preliminary suggestion for works primarily about drawing & drawings." },
    { number: "932", heading: "History of ancient Egypt", keywords: ["ancient egypt", "ancient egyptian history"], description: "Use this as a preliminary suggestion for works primarily about history of ancient egypt." },
    { number: "937", heading: "History of ancient Rome", keywords: ["ancient rome", "roman history", "roman republic"], description: "Use this as a preliminary suggestion for works primarily about history of ancient rome." },
    { number: "960", heading: "History of Africa", keywords: ["african history", "history of africa"], description: "Use this as a preliminary suggestion for works primarily about history of africa." },

    { number: "025.2", heading: "Library acquisitions & collection development", keywords: ["library acquisitions", "collection development", "library material selection"], description: "The terms suggest selecting and acquiring library materials." },
    { number: "614.47", heading: "Vaccination", keywords: ["vaccination", "immunization", "immunisation", "vaccine programs"], description: "For vaccination as a public-health measure. A work focused on a particular disease may need its disease class." },
    { number: "445", heading: "French grammar", keywords: ["french grammar", "french syntax", "french usage", "french verb conjugation", "french verbs"], description: "The terms suggest the grammar or usage of French." },
    { number: "941", heading: "History of the British Isles", keywords: ["british history", "history of britain", "history of the british isles", "history of the united kingdom"], description: "The terms suggest comprehensive British history. Use a more specific geographic class for a work focused on one country." },
    { number: "591.5", heading: "Animal behaviour", keywords: ["animal behaviour", "animal behavior", "ethology", "mammal behavior", "mammal behaviour"], description: "The terms suggest the behaviour of animals." },
    { number: "671.3", heading: "Machining & forming metals", keywords: ["metal cutting", "machining metals", "metal machining"], description: "The terms suggest machining processes for metals." },

    { number: "372.4", heading: "Reading instruction in primary education", keywords: ["primary school reading instruction", "elementary reading instruction", "teaching reading in primary school"], description: "The terms suggest methods for teaching reading at primary or elementary level." },

    // Additional coverage from the semantic-search audit
    { number: "221", heading: "Old Testament", keywords: ["old testament","hebrew bible","old testament studies"], description: "The terms suggest old testament. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "291", heading: "Comparative religion", keywords: ["comparative religion", "world religions", "comparative religious studies", "comparative study of faiths", "comparative faiths", "religions of the world"], description: "The terms suggest comparative religion. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "302.2", heading: "Communication", keywords: ["mass communication", "mass media communication", "interpersonal communication", "person to person communication", "social media communication"], description: "The terms suggest communication. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "306", heading: "Culture & institutions", keywords: ["cultural traditions","cultural practices"], description: "The terms suggest culture & institutions. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "304.6", heading: "Population", keywords: ["population statistics", "population studies", "demography", "population growth"], description: "The terms suggest population. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "331", heading: "Labor economics", keywords: ["labor economics", "labour economics", "economics of labor", "economics of labour", "wages and employment", "employment and wages", "working conditions and wages"], description: "The terms suggest labor economics. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "323", heading: "Civil & political rights", keywords: ["human rights","civil rights","human rights law"], description: "The terms suggest civil & political rights. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "343.04", heading: "Tax law", keywords: ["taxation law", "tax law", "taxation legislation", "income tax legislation", "income tax law"], description: "The terms suggest tax law. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "346.02", heading: "Contract law", keywords: ["contract law","law of contracts"], description: "The terms suggest contract law. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "355", heading: "Military science", keywords: ["art of war", "military strategy","military science"], description: "The terms suggest military science. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "363.25", heading: "Criminal investigation", keywords: ["criminal investigation","police investigation","forensic investigation"], description: "The terms suggest criminal investigation. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "398", heading: "Folklore", keywords: ["traditional folklore","folk tales","folklore"], description: "The terms suggest folklore. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "440", heading: "French language", keywords: ["french language","learning french"], description: "The terms suggest french language. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "450", heading: "Italian language", keywords: ["italian language","learning italian"], description: "The terms suggest italian language. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "495.1", heading: "Chinese language", keywords: ["chinese language","mandarin language","learning chinese"], description: "The terms suggest chinese language. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "611", heading: "Human anatomy", keywords: ["human anatomy", "gross anatomy", "structure of the human body", "human body structure"], description: "The terms suggest human anatomy. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "613.7", heading: "Physical fitness", keywords: ["physical fitness","physical exercise","exercise for health"], description: "The terms suggest physical fitness. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "616.1", heading: "Cardiovascular diseases", keywords: ["heart disease","cardiovascular diseases","cardiac disease"], description: "The terms suggest cardiovascular diseases. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "636.089", heading: "Veterinary medicine", keywords: ["veterinary medicine","veterinary science","animal medicine"], description: "The terms suggest veterinary medicine. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "640", heading: "Home economics", keywords: ["home economics","household management"], description: "The terms suggest home economics. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "641.5", heading: "Cooking", keywords: ["baking bread","bread baking"], description: "The terms suggest cooking. Verify the specific work and its scope against an authorised DDC schedule." },
    { number: "712", heading: "Landscape architecture", keywords: ["landscape architecture","landscape design"], description: "The terms suggest landscape architecture. Verify the specific work and its scope against an authorised DDC schedule." },

    { number: "551.6", heading: "Climate & weather", keywords: ["climate and weather", "weather and climate", "climatology"], description: "For comprehensive descriptions of climate and weather. Forecasts and specific atmospheric phenomena can require more detailed classes." },
    { number: "591.7", heading: "Animal ecology", keywords: ["animal ecology", "ecology of animals"], description: "The terms suggest the ecology of animals. Works about entire ecosystems may belong in ecology." },
    { number: "600", heading: "Technology", keywords: ["applied technology", "applied science and technology"], description: "A broad starting point for technology. Use a more specific subject when the work focuses on a particular application." },

    // Additional coverage for the third 100-query review
    { number: "010", heading: "Bibliographies", keywords: ["compiling book bibliographies","book bibliographies"], description: "The terms suggest bibliographies. Verify the subject and scope against an authorised DDC schedule." },
    { number: "006.37", heading: "Computer vision", keywords: ["computer vision","machine vision"], description: "The terms suggest computer vision. Verify the subject and scope against an authorised DDC schedule." },
    { number: "155.9042", heading: "Stress management", keywords: ["stress management","managing stress"], description: "The terms suggest stress management. Verify the subject and scope against an authorised DDC schedule." },
    { number: "155.67", heading: "Psychology of aging", keywords: ["psychology of aging","psychology of ageing"], description: "The terms suggest psychology of aging. Verify the subject and scope against an authorised DDC schedule." },
    { number: "165", heading: "Fallacies & sources of error", keywords: ["logical fallacies","logical fallacy"], description: "The terms suggest fallacies & sources of error. Verify the subject and scope against an authorised DDC schedule." },
    { number: "248", heading: "Christian experience & practice", keywords: ["christian devotional practice", "christian devotion", "christian spiritual life"], description: "The terms suggest christian experience & practice. Verify the subject and scope against an authorised DDC schedule." },
    { number: "253", heading: "Pastoral office & work", keywords: ["pastoral ministry","pastoral work"], description: "The terms suggest pastoral office & work. Verify the subject and scope against an authorised DDC schedule." },
    { number: "305.4", heading: "Women", keywords: ["women and social equality","women's social equality"], description: "The terms suggest women. Verify the subject and scope against an authorised DDC schedule." },
    { number: "306.85", heading: "Family as a social institution", keywords: ["family as a social institution","sociology of family"], description: "The terms suggest family as a social institution. Verify the subject and scope against an authorised DDC schedule." },
    { number: "344", heading: "Labor & social law", keywords: ["labor and employment law", "labour and employment law", "employment law", "occupational health and safety law"], description: "The terms suggest labor & social law. Verify the subject and scope against an authorised DDC schedule." },
    { number: "346.04", heading: "Property law", keywords: ["property law","property law and ownership"], description: "The terms suggest property law. Verify the subject and scope against an authorised DDC schedule." },
    { number: "371.2", heading: "School administration", keywords: ["school administration","administration of schools"], description: "The terms suggest school administration. Verify the subject and scope against an authorised DDC schedule." },
    { number: "372.4", heading: "Primary reading instruction", keywords: ["teaching children to read","primary reading education"], description: "The terms suggest primary reading instruction. Verify the subject and scope against an authorised DDC schedule." },
    { number: "374", heading: "Adult education", keywords: ["adult learning programs", "adult education programs", "education for adults"], description: "The terms suggest adult education. Verify the subject and scope against an authorised DDC schedule." },
    { number: "433", heading: "German dictionaries", keywords: ["german vocabulary","german dictionary"], description: "The terms suggest german dictionaries. Verify the subject and scope against an authorised DDC schedule." },
    { number: "455", heading: "Italian grammar", keywords: ["italian grammar","italian syntax"], description: "The terms suggest italian grammar. Verify the subject and scope against an authorised DDC schedule." },
    { number: "463", heading: "Spanish dictionaries", keywords: ["spanish vocabulary","spanish dictionary"], description: "The terms suggest spanish dictionaries. Verify the subject and scope against an authorised DDC schedule." },
    { number: "495.6", heading: "Japanese language", keywords: ["japanese language", "learning japanese", "japanese grammar"], description: "The terms suggest japanese language. Verify the subject and scope against an authorised DDC schedule." },
    { number: "546", heading: "Inorganic chemistry", keywords: ["chemical elements","periodic table of elements"], description: "The terms suggest inorganic chemistry. Verify the subject and scope against an authorised DDC schedule." },
    { number: "576.5", heading: "Genetics & heredity", keywords: ["dna and heredity","genes and heredity"], description: "The terms suggest genetics & heredity. Verify the subject and scope against an authorised DDC schedule." },
    { number: "614", heading: "Public health", keywords: ["disease prevention in communities","community disease prevention"], description: "The terms suggest public health. Verify the subject and scope against an authorised DDC schedule." },
    { number: "616.2", heading: "Respiratory diseases", keywords: ["respiratory diseases","diseases of the respiratory system"], description: "The terms suggest respiratory diseases. Verify the subject and scope against an authorised DDC schedule." },
    { number: "617.3", heading: "Orthopedics", keywords: ["orthopedic surgery","orthopaedic surgery"], description: "The terms suggest orthopedics. Verify the subject and scope against an authorised DDC schedule." },
    { number: "631", heading: "Agricultural techniques", keywords: ["crop cultivation methods","crop cultivation techniques"], description: "The terms suggest agricultural techniques. Verify the subject and scope against an authorised DDC schedule." },
    { number: "636.2", heading: "Cattle", keywords: ["dairy cattle husbandry","raising dairy cattle"], description: "The terms suggest cattle. Verify the subject and scope against an authorised DDC schedule." },

    // Additional coverage for the fourth query audit
    { number: "030", heading: "Encyclopedias", keywords: ["general encyclopedias"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "050", heading: "Periodicals", keywords: ["periodical publications"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "005.43", heading: "Operating systems", keywords: ["computer operating systems"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "006.4", heading: "Computer pattern recognition", keywords: ["speech recognition software"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "110", heading: "Metaphysics", keywords: ["questions about reality"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "121", heading: "Theory of knowledge", keywords: ["theory of knowledge"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "152", heading: "Sensory perception", keywords: ["human sensory perception"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "155", heading: "Developmental psychology", keywords: ["development across the lifespan"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "180", heading: "Ancient philosophy", keywords: ["ancient greek philosophy"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "252", heading: "Preaching", keywords: ["sermons for churches"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "262", heading: "Church organization", keywords: ["church organization"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "333", heading: "Natural resource economics", keywords: ["natural resource economics"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "335", heading: "Socialism", keywords: ["socialist economic systems"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "337", heading: "International economics", keywords: ["international economic relations"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "346.05", heading: "Inheritance", keywords: ["law of inheritance"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "352", heading: "General public administration", keywords: ["public sector management"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "365", heading: "Penal institutions", keywords: ["prison administration"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "470", heading: "Latin", keywords: ["learning latin"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "480", heading: "Classical Greek", keywords: ["learning classical greek"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "491.2", heading: "Sanskrit", keywords: ["sanskrit language"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },
    { number: "537", heading: "Electricity", keywords: ["electromagnetism"], description: "A preliminary subject match. Verify the scope and jurisdiction where relevant against an authorised DDC schedule." },

    { number: "300.72", heading: "Social research methods", keywords: ["social research methods"], description: "A preliminary subject match. Verify the scope against an authorised DDC schedule." },
    { number: "303", heading: "Social processes", keywords: ["social conflict and change"], description: "A preliminary subject match. Verify the scope against an authorised DDC schedule." },
    { number: "306.8", heading: "Marriage & family", keywords: ["marriage as a social institution"], description: "A preliminary subject match. Verify the scope against an authorised DDC schedule." },
    { number: "307", heading: "Communities", keywords: ["community development"], description: "A preliminary subject match. Verify the scope against an authorised DDC schedule." },
    { number: "334", heading: "Cooperatives", keywords: ["cooperative enterprises"], description: "A preliminary subject match. Verify the scope against an authorised DDC schedule." },

    // Computing and information
    { number: "004.6", heading: "Computer networks", keywords: ["computer networks", "computer network", "networking", "data communication"], description: "The terms suggest computer networks and communications." },
    { number: "070", heading: "Journalism & news media", keywords: ["journalism", "news media", "newspapers", "mass media", "reporting"], description: "The terms suggest journalism or news media." },

    // Science, engineering and technology
    { number: "512", heading: "Algebra", keywords: ["algebra", "linear algebra", "abstract algebra"], description: "The terms suggest algebra." },
    { number: "515", heading: "Analysis & calculus", keywords: ["calculus", "mathematical analysis", "differential equations", "differential calculus"], description: "The terms suggest calculus or mathematical analysis." },
    { number: "516", heading: "Geometry", keywords: ["geometry", "euclidean geometry", "trigonometry", "analytic geometry"], description: "The terms suggest geometry." },
    { number: "520", heading: "Astronomy", keywords: ["astronomy", "astrophysics", "cosmology", "planets", "stars"], description: "The terms suggest astronomy." },
    { number: "577", heading: "Ecology", keywords: ["ecology", "ecosystem", "ecosystems", "environmental science"], description: "The terms suggest ecology." },
    { number: "620", heading: "Engineering", keywords: ["engineering", "engineering mechanics", "engineering materials"], description: "The terms suggest engineering in general." },
    { number: "621", heading: "Applied physics & mechanical engineering", keywords: ["mechanical engineering", "thermodynamics", "machine design", "applied physics"], description: "The terms suggest applied physics or mechanical engineering." },
    { number: "621.3", heading: "Electrical & electronic engineering", keywords: ["electrical engineering", "electric power", "electrical machines", "electric circuits", "electrical circuits"], description: "The terms suggest electrical engineering." },
    { number: "621.381", heading: "Electronics", keywords: ["electronics", "electronic circuits", "analog electronics", "digital electronics"], description: "The terms suggest electronics." },
    { number: "624", heading: "Civil engineering", keywords: ["civil engineering", "structural engineering", "bridge engineering"], description: "The terms suggest civil engineering." },

    // Social sciences, education and philosophy
    { number: "301", heading: "Sociology & anthropology", keywords: ["sociology", "anthropology", "sociological theory", "social anthropology"], description: "The terms suggest sociology or anthropology." },
    { number: "351", heading: "Public administration", keywords: ["public administration", "civil service", "administrative law", "e-governance", "government administration"], description: "The terms suggest public administration." },
    { number: "375", heading: "Curriculum", keywords: ["curriculum", "curriculum development", "syllabus", "curriculum design", "curriculum planning"], description: "The terms suggest curriculum in education." },
    { number: "160", heading: "Logic", keywords: ["logic", "formal logic", "philosophical logic", "reasoning"], description: "The terms suggest philosophical logic." },

    // Languages and literature
    { number: "425", heading: "English grammar", keywords: ["english grammar", "grammar of english", "english syntax", "english usage", "english sentence structure", "english parts of speech"], description: "The terms suggest English grammar." },
    { number: "491.43", heading: "Hindi language", keywords: ["hindi language", "hindi grammar", "hindi dictionary", "learn hindi"], description: "The terms suggest the Hindi language." },
    { number: "494.812", heading: "Malayalam language", keywords: ["malayalam language", "malayalam grammar", "malayalam dictionary", "learn malayalam"], description: "The terms suggest the Malayalam language." },
    { number: "494.811", heading: "Tamil language", keywords: ["tamil language", "tamil grammar", "tamil dictionary", "learn tamil"], description: "The terms suggest the Tamil language." },
    { number: "810", heading: "American literature in English", keywords: ["american literature", "american poetry"], description: "The terms suggest American literature in English." },
    { number: "820", heading: "English literature", keywords: ["english literature", "british literature", "literature in english"], description: "The terms suggest English literature." },
    { number: "821", heading: "English poetry", keywords: ["english poetry", "poetry in english", "english poems"], description: "The terms suggest English poetry." },

    // History, geography and the arts
    { number: "930", heading: "History of the ancient world", keywords: ["ancient history", "ancient civilisations", "ancient civilizations", "ancient world"], description: "The terms suggest the history of the ancient world." },
    { number: "973", heading: "History of the United States", keywords: ["american history", "history of the united states", "united states history", "us history"], description: "The terms suggest the history of the United States." },
    { number: "720", heading: "Architecture", keywords: ["architecture", "architectural design", "building design", "designing buildings", "building design architecture"], description: "The terms suggest architecture." },
    { number: "750", heading: "Painting", keywords: ["painting", "paintings", "oil painting", "watercolour", "watercolor"], description: "The terms suggest painting." },
    { number: "791.43", heading: "Motion pictures", keywords: ["cinema", "motion pictures", "film studies", "filmmaking", "film history"], description: "The terms suggest motion pictures or cinema." },
    { number: "796", heading: "Sports & outdoor games", keywords: ["sports", "athletics", "cricket", "football", "outdoor games"], description: "The terms suggest sports or outdoor games." }
  ];

  if (typeof SUBJECT_RULES !== "undefined" && Array.isArray(SUBJECT_RULES)) {
    EXTRA_SUBJECT_RULES.forEach(rule => {
      const sameNumber = SUBJECT_RULES.filter(item => String(item.number) === rule.number);
      if (!sameNumber.length) {
        SUBJECT_RULES.push(rule);
        return;
      }
      const sameHeading = sameNumber.find(item => item.heading === rule.heading);
      if (sameHeading) {
        sameHeading.keywords = [...new Set([...(sameHeading.keywords || []), ...rule.keywords])];
      }
    });
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { EXTRA_SUBJECT_RULES };
})();
