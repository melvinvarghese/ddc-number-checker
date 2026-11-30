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
    { number: "336", heading: "Public finance", keywords: ["public finance", "taxation", "tax law", "government budget"], description: "The terms suggest public finance or taxation." },
    { number: "346.065", heading: "Business law", keywords: ["business law", "commercial law", "company law", "corporate law", "mercantile law"], description: "The terms suggest business law." },
    { number: "380", heading: "Commerce & trade", keywords: ["commerce", "foreign trade", "international trade", "trade"], description: "The terms suggest commerce or trade." },

    // Computing and information
    { number: "004.6", heading: "Computer networks", keywords: ["computer networks", "computer network", "networking", "data communication"], description: "The terms suggest computer networks and communications." },
    { number: "070", heading: "Journalism & news media", keywords: ["journalism", "news media", "newspapers", "mass media", "reporting"], description: "The terms suggest journalism or news media." },

    // Science, engineering and technology
    { number: "512", heading: "Algebra", keywords: ["algebra", "linear algebra", "abstract algebra"], description: "The terms suggest algebra." },
    { number: "515", heading: "Analysis & calculus", keywords: ["calculus", "mathematical analysis", "differential equations"], description: "The terms suggest calculus or mathematical analysis." },
    { number: "516", heading: "Geometry", keywords: ["geometry", "trigonometry", "analytic geometry"], description: "The terms suggest geometry." },
    { number: "520", heading: "Astronomy", keywords: ["astronomy", "astrophysics", "cosmology", "planets", "stars"], description: "The terms suggest astronomy." },
    { number: "577", heading: "Ecology", keywords: ["ecology", "ecosystem", "ecosystems", "environmental science"], description: "The terms suggest ecology." },
    { number: "620", heading: "Engineering", keywords: ["engineering", "engineering mechanics", "engineering materials"], description: "The terms suggest engineering in general." },
    { number: "621", heading: "Applied physics & mechanical engineering", keywords: ["mechanical engineering", "thermodynamics", "machine design", "applied physics"], description: "The terms suggest applied physics or mechanical engineering." },
    { number: "621.3", heading: "Electrical & electronic engineering", keywords: ["electrical engineering", "electric power", "electrical machines"], description: "The terms suggest electrical engineering." },
    { number: "621.381", heading: "Electronics", keywords: ["electronics", "electronic circuits", "analog electronics", "digital electronics"], description: "The terms suggest electronics." },
    { number: "624", heading: "Civil engineering", keywords: ["civil engineering", "structural engineering", "building construction", "bridge engineering"], description: "The terms suggest civil engineering." },

    // Social sciences, education and philosophy
    { number: "301", heading: "Sociology & anthropology", keywords: ["sociology", "anthropology", "sociological theory", "social anthropology"], description: "The terms suggest sociology or anthropology." },
    { number: "351", heading: "Public administration", keywords: ["public administration", "civil service", "administrative law", "e-governance"], description: "The terms suggest public administration." },
    { number: "375", heading: "Curriculum", keywords: ["curriculum", "curriculum development", "syllabus", "curriculum design"], description: "The terms suggest curriculum in education." },
    { number: "160", heading: "Logic", keywords: ["logic", "formal logic", "philosophical logic", "reasoning"], description: "The terms suggest philosophical logic." },

    // Languages and literature
    { number: "425", heading: "English grammar", keywords: ["english grammar", "grammar of english", "english syntax", "english usage"], description: "The terms suggest English grammar." },
    { number: "491.43", heading: "Hindi language", keywords: ["hindi language", "hindi grammar", "hindi dictionary", "learn hindi"], description: "The terms suggest the Hindi language." },
    { number: "494.812", heading: "Malayalam language", keywords: ["malayalam language", "malayalam grammar", "malayalam dictionary", "learn malayalam"], description: "The terms suggest the Malayalam language." },
    { number: "494.811", heading: "Tamil language", keywords: ["tamil language", "tamil grammar", "tamil dictionary", "learn tamil"], description: "The terms suggest the Tamil language." },
    { number: "810", heading: "American literature in English", keywords: ["american literature", "american fiction", "american poetry"], description: "The terms suggest American literature in English." },
    { number: "820", heading: "English literature", keywords: ["english literature", "british literature", "literature in english"], description: "The terms suggest English literature." },
    { number: "821", heading: "English poetry", keywords: ["english poetry", "poetry in english", "english poems"], description: "The terms suggest English poetry." },

    // History, geography and the arts
    { number: "930", heading: "History of the ancient world", keywords: ["ancient history", "ancient civilisations", "ancient civilizations", "ancient world"], description: "The terms suggest the history of the ancient world." },
    { number: "973", heading: "History of the United States", keywords: ["american history", "history of the united states", "united states history", "us history"], description: "The terms suggest the history of the United States." },
    { number: "720", heading: "Architecture", keywords: ["architecture", "architectural design", "building design"], description: "The terms suggest architecture." },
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
