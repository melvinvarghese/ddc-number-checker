const SUBJECT_RULES = [
  { number: "020", heading: "Library & information sciences", keywords: ["library science", "librarianship", "cataloguing", "cataloging", "classification", "dewey", "ddc", "library automation", "bibliography", "information science"], description: "The supplied terms point towards library and information science." },
  { number: "005.1", heading: "Programming", keywords: ["programming", "software engineering", "software testing", "software tests", "computer algorithms", "computer algorithm", "computer programming", "software development", "coding", "javascript", "python programming"], description: "The terms suggest computer programming or software development." },
  { number: "006.3", heading: "Artificial intelligence", keywords: ["artificial intelligence", "machine learning", "machines learn", "computers learn", "deep learning", "neural network", "generative ai"], description: "The terms suggest artificial intelligence and related computational methods." },
  { number: "004", heading: "Computer science", keywords: ["computer science", "computers", "computing", "computer technology"], description: "The terms suggest general computer science or computing." },
  { number: "150", heading: "Psychology", keywords: ["psychology", "psychological", "cognitive psychology", "social psychology"], description: "The terms suggest the study of psychology." },
  { number: "158.1", heading: "Applied psychology & personal development", keywords: ["self help", "self-help", "personal development", "personal growth", "habits", "habit formation", "motivation", "self improvement", "self-improvement"], description: "The terms suggest applied psychology, self-improvement or personal development." },
  { number: "100", heading: "Philosophy", keywords: ["philosophy", "philosophical", "metaphysics", "epistemology"], description: "The terms suggest general philosophical questions or thought." },
  { number: "170", heading: "Ethics", keywords: ["ethics", "morality", "moral philosophy"], description: "The terms suggest ethical questions and moral philosophy." },
  { number: "200", heading: "Religion", keywords: ["religion", "religious studies", "theology"], description: "The terms suggest religion or religious studies." },
  { number: "230", heading: "Christianity", keywords: ["christianity", "christian theology", "christian faith", "christian beliefs", "christian doctrines", "christian religious doctrine"], description: "The terms suggest Christianity or Christian theology." },
  { number: "294.5", heading: "Hinduism", keywords: ["hinduism", "hindu religious practices", "hindu philosophy", "vedanta", "bhagavad gita", "hindu scriptures", "hindu sacred texts"], description: "The terms suggest Hinduism or a related tradition." },
  { number: "297", heading: "Islam", keywords: ["islam", "islamic faith", "islamic studies", "quran", "muslim", "islamic prayer", "muslim prayer", "islamic religious law"], description: "The terms suggest Islam or Islamic studies." },
  { number: "294.3", heading: "Buddhism", keywords: ["buddhism", "buddhist", "buddhist philosophy", "zen buddhism"], description: "The terms suggest Buddhism or Buddhist traditions." },
  { number: "300", heading: "Social sciences", keywords: ["social science", "society", "social issues"], description: "The terms suggest a broad social-science subject." },
  { number: "320", heading: "Political science", keywords: ["politics", "political science", "government", "democracy"], description: "The terms suggest politics, government or political systems." },
  { number: "330", heading: "Economics", keywords: ["economics", "economy", "economic theory", "macroeconomics", "microeconomics"], description: "The terms suggest economics or economic systems." },
  { number: "340", heading: "Law", keywords: ["law", "legal studies", "jurisprudence", "constitution", "legal systems", "introduction to legal systems"], description: "The terms suggest law or legal studies." },
  { number: "370", heading: "Education", keywords: ["education", "teaching", "pedagogy", "educational psychology", "curriculum"], description: "The terms suggest education, teaching or educational practice." },
  { number: "400", heading: "Language", keywords: ["language study", "grammar", "phonetics"], description: "The terms suggest language or linguistics." },
  { number: "500", heading: "Natural sciences", keywords: ["science", "natural science"], description: "The terms suggest a broad natural-science subject. More detail is needed to narrow it down." },
  { number: "510", heading: "Mathematics", keywords: ["mathematics", "maths", "algebra", "geometry", "calculus"], description: "The terms suggest mathematics or a mathematical discipline." },
  { number: "530", heading: "Physics", keywords: ["physics", "mechanics", "thermodynamics", "quantum physics", "electricity"], description: "The terms suggest physics or a branch of physics." },
  { number: "540", heading: "Chemistry", keywords: ["chemistry", "chemical science", "inorganic chemistry"], description: "The terms suggest chemistry." },
  { number: "570", heading: "Biology", keywords: ["biology", "life science", "genetics", "microbiology", "ecology"], description: "The terms suggest biology or life sciences." },
  { number: "590", heading: "Animals", keywords: ["animals", "zoology", "wildlife"], description: "The terms suggest zoology or the study of animals." },
  { number: "610", heading: "Medicine & health", keywords: ["medicine", "medical", "health", "healthcare", "disease"], description: "The terms suggest medicine, health or healthcare." },
  { number: "630", heading: "Agriculture", keywords: ["agriculture", "farming", "agronomy", "crop science"], description: "The terms suggest agriculture or farming." },
  { number: "635", heading: "Garden crops", keywords: ["gardening", "horticulture", "vegetable gardening", "growing vegetables"], description: "The terms suggest gardening or horticulture." },
  { number: "664", heading: "Food technology", keywords: ["food processing", "food preservation technology", "food manufacturing"], description: "The terms suggest industrial food processing or preservation." },
  { number: "641.5", heading: "Cooking", keywords: ["cooking", "cookbook", "recipes", "culinary"], description: "The terms suggest cooking and food preparation." },
  { number: "650", heading: "Management & public relations", keywords: ["management", "business management", "leadership", "administration"], description: "The terms suggest management or business administration." },
  { number: "658.8", heading: "Marketing", keywords: ["marketing", "advertising", "brand management", "digital marketing"], description: "The terms suggest marketing, advertising or brand management." },
  { number: "700", heading: "Arts", keywords: ["art", "arts", "visual arts", "art history"], description: "The terms suggest visual arts or a broad arts subject." },
  { number: "780", heading: "Music", keywords: ["music", "music theory", "musician", "musical composition"], description: "The terms suggest music or music theory." },
  { number: "790", heading: "Recreation & performing arts", keywords: ["recreation", "games", "sports", "sport", "athletics"], description: "The terms suggest recreation, games or sport." },
  { number: "800", heading: "Literature", keywords: ["literature", "literary criticism", "literary studies"], description: "The terms suggest literature or literary study. The language and literary form may affect the final number." },
  { number: "808.1", heading: "Poetry", keywords: ["poetry", "poems", "writing poetry"], description: "The terms suggest poetry or writing poetry." },
  { number: "900", heading: "History & geography", keywords: ["history", "historical studies", "civilization"], description: "The terms suggest history or a broad historical subject." },
  { number: "910", heading: "Geography & travel", keywords: ["geography", "travel", "tourism", "travel guide"], description: "The terms suggest geography, travel or tourism." },
  { number: "920", heading: "Biography & genealogy", keywords: ["biography", "autobiography", "memoir", "life of"], description: "The terms suggest biography, autobiography or memoir." },
  { number: "954", heading: "History of India", keywords: ["indian history", "history of india", "india history"], description: "The terms suggest the history of India." },
  { number: "023", heading: "Library operations", keywords: ["library operations", "library administration", "library planning", "library finance"], description: "The terms suggest the administration and operation of libraries." },
  { number: "025.1", heading: "Library administration", keywords: ["library administration", "library management", "library policy", "library planning"], description: "The terms suggest management and administration of library services." },
  { number: "025.3", heading: "Cataloguing & classification", keywords: ["descriptive cataloguing", "descriptive cataloging", "subject cataloguing", "bibliographic description", "library cataloguing", "library cataloging", "authority control", "cataloguing rules", "cataloging rules"], description: "The terms suggest the organisation and description of library materials." },
  { number: "025.4", heading: "Subject analysis & classification", keywords: ["subject classification", "classify books", "book classification", "knowledge organization", "knowledge organisation", "subject indexing", "indexing languages", "indexing library materials", "subject indexing library materials"], description: "The terms suggest subject analysis, indexing or classification systems." },
  { number: "025.5", heading: "Library reference services", keywords: ["reference services", "reference work", "information services", "reader advisory"], description: "The terms suggest reference and information services in libraries." },
  { number: "025.6", heading: "Circulation & access services", keywords: ["library circulation", "library lending", "interlibrary loan", "document delivery"], description: "The terms suggest lending, circulation or access services." },
  { number: "025.8", heading: "Library materials preservation", keywords: ["library preservation", "book preservation", "book conservation", "document preservation", "archival preservation"], description: "The terms suggest preservation and conservation of library materials." },
  { number: "027", heading: "General libraries", keywords: ["public libraries", "academic libraries", "college libraries", "school libraries", "special libraries", "university libraries"], description: "The terms suggest a type of library or library service setting." },
  { number: "028", heading: "Reading & use of information", keywords: ["reading habits", "reading promotion", "reading skills", "information literacy", "media literacy"], description: "The terms suggest reading, information use or information literacy." },
  { number: "005.74", heading: "Databases", keywords: ["database", "databases", "database management", "sql", "relational database"], description: "The terms suggest database design or management." },
  { number: "005.8", heading: "Computer security", keywords: ["cybersecurity", "cyber security", "database security", "computer security", "information security", "network security", "data privacy"], description: "The terms suggest computer, network or information security." },
  { number: "006.7", heading: "Web design & development", keywords: ["web development", "web design", "html", "css", "website development"], description: "The terms suggest creating and developing websites." },
  { number: "150.19", heading: "Psychological schools & systems", keywords: ["psychoanalysis", "behaviourism", "behaviorism", "cognitive science"], description: "The terms suggest a school or theoretical system in psychology." },
  { number: "155.2", heading: "Individual psychology", keywords: ["personality", "personality psychology", "individual differences"], description: "The terms suggest personality and individual psychological differences." },
  { number: "155.4", heading: "Child psychology", keywords: ["child psychology", "child development", "developmental psychology", "early childhood development"], description: "The terms suggest psychological development during childhood." },
  { number: "155.5", heading: "Adolescent psychology", keywords: ["adolescent psychology", "teenage psychology", "adolescent development"], description: "The terms suggest psychological development during adolescence." },
  { number: "158.2", heading: "Interpersonal relations", keywords: ["interpersonal relationships", "communication skills", "conflict resolution", "friendship"], description: "The terms suggest personal relationships and interpersonal skills." },
  { number: "616.8914", heading: "Psychotherapy", keywords: ["psychotherapy", "psychotherapies"], description: "The terms suggest psychotherapy as a treatment for mental disorders. General counselling is usually classed elsewhere." },
  { number: "158.3", heading: "Counselling", keywords: ["counselling", "counseling", "guidance"], description: "The terms suggest counselling or guidance. Clinical works may require a more specific class." },
  { number: "158.7", heading: "Industrial & organisational psychology", keywords: ["industrial psychology", "organizational psychology", "organisational psychology", "workplace psychology"], description: "The terms suggest psychological aspects of work and organisations." },
  { number: "305", heading: "Social groups", keywords: ["social groups", "gender and society", "gender studies", "men's studies", "women's studies", "identity studies", "ethnic groups and society"], description: "The terms suggest the study of social groups and identity." },
  { number: "306", heading: "Culture & institutions", keywords: ["culture", "cultural studies", "customs", "popular culture", "social institutions"], description: "The terms suggest culture, customs or social institutions." },
  { number: "324", heading: "Political processes", keywords: ["elections", "voting", "political campaigns", "political parties", "election campaigns"], description: "The terms suggest elections and political processes." },
  { number: "327", heading: "International relations", keywords: ["foreign policy", "diplomacy", "international diplomatic relations", "international security", "international politics"], description: "The terms suggest relations between states and international affairs." },
  { number: "338", heading: "Production & economics", keywords: ["economic development", "industrial economics", "economic growth", "development economics"], description: "The terms suggest economic development or production." },
  { number: "341", heading: "International law", keywords: ["international law", "humanitarian law", "law of nations"], description: "The terms suggest international law." },
  { number: "345", heading: "Criminal law", keywords: ["criminal law", "criminal justice", "penal law", "criminal procedure", "criminal court procedure"], description: "The terms suggest criminal law and justice." },
  { number: "362", heading: "Social problems & services", keywords: ["social work", "social welfare", "child welfare", "community services", "social services for older people", "elderly social services", "older adults social welfare", "disability support services"], description: "The terms suggest social welfare, social work or community services." },
  { number: "363", heading: "Other social problems", keywords: ["environmental policy", "pollution", "public safety", "disaster management"], description: "The terms suggest public social problems, safety or environmental policy." },
  { number: "371", heading: "Schools & teaching", keywords: ["school education", "classroom teaching", "classroom management", "inclusive education", "special education", "teacher training"], description: "The terms suggest school education, teaching or special education." },
  { number: "372", heading: "Primary education", keywords: ["primary education", "elementary education", "primary school teaching", "elementary mathematics teaching", "elementary school science instruction"], description: "The terms suggest primary or elementary education." },
  { number: "378", heading: "Higher education", keywords: ["higher education", "university administration", "university education", "college education", "higher educational institutions", "management of universities", "university management", "college student services"], description: "The terms suggest colleges, universities or higher education." },
  { number: "410", heading: "Linguistics", keywords: ["linguistics", "linguistic theory", "human language", "historical linguistics", "sociolinguistics", "applied linguistics", "origins of spoken language", "origin of human language", "the scientific study of languages", "comparative linguistics"], description: "The terms suggest the scientific study of language." },
  { number: "420", heading: "English language", keywords: ["english language", "learning english", "english vocabulary", "english linguistics"], description: "The terms suggest the English language. Literature in English belongs to a different area." },
  { number: "519.5", heading: "Statistical mathematics", keywords: ["statistics", "statistical analysis", "probability theory", "regression analysis", "statistical hypothesis testing", "hypothesis testing in statistics", "mathematical statistics"], description: "The terms suggest statistical methods or probability." },
  { number: "550", heading: "Earth sciences", keywords: ["geology", "earth science", "geophysics", "mineralogy"], description: "The terms suggest geology or the study of the Earth." },
  { number: "560", heading: "Paleontology", keywords: ["paleontology", "palaeontology", "fossils", "prehistoric life"], description: "The terms suggest fossils and prehistoric life." },
  { number: "580", heading: "Plants", keywords: ["botany", "plant science", "plant biology", "plants", "plant classification", "classification of plants"], description: "The terms suggest botany or the study of plants." },
  { number: "612", heading: "Human physiology", keywords: ["human physiology", "anatomy and physiology", "functioning of the human body", "how the human body functions"], description: "The terms suggest the structure or functioning of the human body." },
  { number: "615", heading: "Pharmacology & therapeutics", keywords: ["pharmacology", "pharmacy", "pharmaceutical chemistry", "drug therapy", "medicinal drugs", "how medicines work", "drug action", "medical pharmacology"], description: "The terms suggest medicines, pharmacology or therapeutic use of drugs." },
  { number: "641", heading: "Food & drink", keywords: ["food science", "food studies"], description: "The terms suggest food, nutrition or food science." },
  { number: "658.4", heading: "Executive management", keywords: ["strategic management", "project management", "operations management", "quality management"], description: "The terms suggest organisational strategy, operations or executive management." },
  { number: "741.5", heading: "Comics & graphic novels", keywords: ["comics", "comic books", "graphic novels", "manga"], description: "The terms suggest comics or graphic storytelling; fiction and national-literature treatment may vary." },
  { number: "746", heading: "Textile arts & crafts", keywords: ["embroidery", "weaving", "knitting", "textile crafts", "sewing"], description: "The terms suggest textile-based arts and crafts." },
  { number: "791.4", heading: "Motion pictures & television", keywords: ["cinema", "film studies", "movie history", "television studies", "filmmaking"], description: "The terms suggest film, cinema or television." },
  { number: "808", heading: "Rhetoric & writing", keywords: ["creative writing", "writing skills", "essay writing", "rhetoric"], description: "The terms suggest writing, composition or rhetoric." },
  { number: "823", heading: "English fiction", keywords: ["english fiction", "british fiction", "english novels"], description: "The terms may suggest English-language fiction; use the appropriate literary period and local practice." },
  { number: "894.812", heading: "Malayalam literature", keywords: ["malayalam literature", "literature in malayalam", "malayalam literary works", "malayala sahithyam", "മലയാള സാഹിത്യം"], description: "The terms suggest Malayalam literature. For translated works or when the literary form is unclear, a broader number may be used in local catalogues; verify the edition and local policy." },
  { number: "894.8123", heading: "Malayalam fiction", keywords: ["malayalam fiction", "malayalam novel", "malayalam novels", "malayalam short stories", "malayalam short story", "malayala novel", "മലയാള നോവൽ", "മലയാള നോവലുകൾ", "മലയാള കഥകൾ", "മലയാള ചെറുകഥകൾ"], description: "The terms suggest Malayalam fiction. A Kerala University catalogue uses 894.8123 for Aadujeevitham; verify the edition and local practice." },
  { number: "894.812092", heading: "Malayalam autobiography & biography", keywords: ["malayalam autobiography", "malayalam biography", "autobiography in malayalam", "biography in malayalam", "malayala jeevacharithram", "മലയാള ആത്മകഥ", "മലയാള ജീവചരിത്രം"], description: "The terms suggest biography or autobiography treated with Malayalam literature. A Sree Sankaracharya University catalogue uses 894.812 092 for Ente Katha; local cataloguing practice can differ." },
  { number: "894.8121", heading: "Malayalam poetry", keywords: ["malayalam poetry", "malayalam poems", "poems in malayalam", "മലയാള കവിത", "മലയാള കവിതകൾ"], description: "The terms suggest Malayalam poetry. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "894.8122", heading: "Malayalam drama", keywords: ["malayalam drama", "malayalam plays", "plays in malayalam", "മലയാള നാടകം", "മലയാള നാടകങ്ങൾ"], description: "The terms suggest Malayalam drama. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "894.8124", heading: "Malayalam essays", keywords: ["malayalam essays", "malayalam essay", "essay in malayalam", "essays in malayalam", "മലയാളം essay", "മലയാളം essays", "മലയാള essay", "മലയാള essays", "മലയാളം എസ്സേ", "മലയാളം എസ്സേകൾ", "മലയാളം ലേഖനം", "മലയാളം ലേഖനങ്ങൾ", "മലയാള ലേഖനം", "മലയാള ലേഖനങ്ങൾ"], description: "The terms suggest essays in Malayalam. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "894.811", heading: "Tamil literature", keywords: ["tamil literature", "literature in tamil", "tamil literary works", "தமிழ் இலக்கியம்"], description: "The terms suggest Tamil literature. Central University of Tamil Nadu catalogue records use 894.811 for Tamil literary works; verify the specific form and local policy." },
  { number: "894.8113", heading: "Tamil fiction", keywords: ["tamil fiction", "fiction in tamil", "tamil novel", "novel in tamil", "tamil novels", "novels in tamil", "tamil short stories", "short stories in tamil"], description: "The terms suggest Tamil fiction. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "894.8111", heading: "Tamil poetry", keywords: ["tamil poetry", "poetry in tamil", "tamil poems", "poems in tamil"], description: "The terms suggest Tamil poetry. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "891.43", heading: "Hindi literature", keywords: ["hindi literature", "literature in hindi", "hindi literary works", "हिंदी साहित्य"], description: "The terms suggest Hindi literature. Central University of Tamil Nadu catalogue records use 891.43 for Hindi literary works; verify the specific form and local policy." },
  { number: "891.433", heading: "Hindi fiction", keywords: ["hindi fiction", "fiction in hindi", "hindi novel", "novel in hindi", "hindi novels", "novels in hindi", "hindi short stories", "short stories in hindi"], description: "The terms suggest Hindi fiction. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "891.431", heading: "Hindi poetry", keywords: ["hindi poetry", "poetry in hindi", "hindi poems", "poems in hindi"], description: "The terms suggest Hindi poetry. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "891.434", heading: "Hindi essays", keywords: ["hindi essays", "hindi essay", "essays in hindi", "essay in hindi"], description: "The terms suggest essays in Hindi. LibraryThing MDS and library catalogue references list 891.434 for Hindi essays; verify against your authorised DDC edition and local policy." },
  { number: "891.44", heading: "Bengali literature", keywords: ["bengali literature", "literature in bengali", "bengali literary works", "বাংলা সাহিত্য"], description: "The terms suggest Bengali literature. University library catalogues use 891.44 for Bengali literary works; verify the specific form and local policy." },
  { number: "891.443", heading: "Bengali fiction", keywords: ["bengali fiction", "fiction in bengali", "bengali novel", "novel in bengali", "bengali novels", "novels in bengali", "bengali short stories", "short stories in bengali"], description: "The terms suggest Bengali fiction. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "891.441", heading: "Bengali poetry", keywords: ["bengali poetry", "poetry in bengali", "bengali poems", "poems in bengali"], description: "The terms suggest Bengali poetry. Confirm the detailed subdivision against your authorised DDC edition." },
  { number: "940", heading: "History of Europe", keywords: ["european history", "history of europe", "world war one", "world war two", "second world war"], description: "The terms suggest European history or major events in European history." },
  { number: "950", heading: "History of Asia", keywords: ["asian history", "history of asia", "east asian history"], description: "The terms suggest the history of Asia; use a more specific regional class when possible." },
  { number: "954.83", heading: "History of Kerala", keywords: ["kerala history", "history of kerala", "travancore history", "cochin history"], description: "The terms suggest the history of Kerala or its historical regions; verify the subdivision used by your library." }
];

const form = document.querySelector("#search-form");
const results = document.querySelector("#results");
const titleInput = document.querySelector("#book-title");
const authorInput = document.querySelector("#book-author");
const subjectInput = document.querySelector("#book-subject");
const isbnInput = document.querySelector("#book-isbn");
const languageInput = document.querySelector("#book-language");
const workTypeInput = document.querySelector("#work-type");
const audienceInput = document.querySelector("#book-audience");
const approachInput = document.querySelector("#book-approach");
const DECISION_STORAGE_KEY = "ddcFinderDecisionsV1";


function normalise(value) {
  return value.toLocaleLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{M}\p{N}\s.-]/gu, " ").replace(/\s+/g, " ").trim();
}


function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

// Quote a CSV cell. A leading apostrophe stops spreadsheets running it as a formula.
function csvCell(value) {
  return '"' + String(value ?? "").replace(/^(\s*[=+@-])/, "'$1").replace(/"/g, '""') + '"';
}

function renderEmpty(message, detail, shouldScroll = true) {
  results.hidden = false;
  results.innerHTML = '<div class="empty-state"><h2>' + escapeHtml(message) + '</h2><p>' + escapeHtml(detail) + '</p></div>';
  window.DDCSubjectCatalogueUI?.refreshStatusLink();
  if (shouldScroll && !window.ddcBatchMode) results.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "nearest" });
}

function renderResults(book, ranked, sourceNote = "", options = {}) {
  const best = ranked[0];
  const alternatives = ranked.slice(1, 4);
  const titleCandidates = (options.titleCandidates || []).filter(item => !ranked.slice(0, 4).some(other => other.number === item.number));
  const choices = [...ranked.slice(0, 4), ...titleCandidates];
  const title = book.title ? '<span class="meta-chip">Book: ' + escapeHtml(book.title) + '</span>' : "";
  const author = book.author ? '<span class="meta-chip">Author: ' + escapeHtml(book.author) + '</span>' : "";
  const subject = book.subject ? '<span class="meta-chip">Subject details supplied</span>' : '<span class="meta-chip">' + (book.isbn ? "ISBN-based match" : "Title-based match") + '</span>';
  const isbn = book.isbn ? '<span class="meta-chip">ISBN: ' + escapeHtml(book.isbn) + '</span>' : "";
  const language = book.language ? '<span class="meta-chip">Language: ' + escapeHtml(book.language) + '</span>' : "";
  const contextMeta = [book.workTypeLabel, book.audienceLabel, book.approachLabel].filter(Boolean).map(value => '<span class="meta-chip">' + escapeHtml(value) + '</span>').join("");
  const confidenceLabel = best.oclcReference ? "OCLC Abridged 15 · 2012 reference" : best.libraryReference ? "Library subject list · verify before use" : best.catalogueRecord ? "Catalogue record · verify edition" : best.constructed ? "Built from author facts · verify" : best.catalogueAnalogy ? "Catalogue analogy · review required" : best.historical ? "Historical reference · DDC 19" : best.literaryForm ? "From language and work type" : best.exact === 2 ? "Exact heading match" : best.exact === 1 ? "Exact keyword match" : options.selectedTopic ? "Selected topic" : sourceNote ? "Third-party metadata" : best.score >= 5 ? "Several keyword matches" : best.score >= 3 ? "Some keyword matches" : "Limited keyword match";
  const alternativeHtml = alternatives.length
    ? '<div class="result-divider"></div><h3 class="result-subtitle">Other possible subject areas</h3><ul class="alternatives">' +
      alternatives.map(item => '<li><span>' + escapeHtml(item.heading) + '</span><strong>' + escapeHtml(item.number) + '</strong></li>').join("") + '</ul>'
    : "";
  const summaryMatches = options.summaryMatches || [];
  const summaryHtml = summaryMatches.length
    ? '<div class="result-divider"></div><h3 class="result-subtitle">OCLC Dewey Summaries (DDC 22)</h3><ul class="alternatives">' +
      summaryMatches.map(item => '<li><span>' + escapeHtml(item.heading) + '</span><strong>' + escapeHtml(item.number) + '</strong></li>').join("") + '</ul>'
    : "";
  const historicalHtml = options.historicalMatches?.length
    ? '<div class="result-divider"></div><h3 class="result-subtitle">Historical references · DDC 19 (1979)</h3><p class="result-reason">These older-edition matches may differ from current DDC. Check the cited schedule before use.</p><ul class="alternatives">' +
      options.historicalMatches.slice(0, 6).map(item => '<li><span>' + escapeHtml(item.heading) + '<br><small>' + escapeHtml(item.sources.map(source => 'Vol. ' + source.volume + ', PDF p. ' + source.page).join('; ')) + '</small></span><strong>' + escapeHtml(item.number) + '</strong></li>').join('') + '</ul>'
    : '';
  const titleHtml = titleCandidates.length
    ? '<div class="result-divider"></div><h3 class="result-subtitle">Recorded for a matching title</h3><ul class="alternatives">' +
      titleCandidates.map(item => '<li><span>' + escapeHtml(item.heading) + '<br><small>' + escapeHtml([...new Set(item.catalogueEvidence.map(record => record.source + ": " + record.title))].join("; ")) + '</small></span><strong>' + escapeHtml(item.number) + '</strong></li>').join("") + '</ul>'
    : "";
  results.innerHTML = '<article class="result-card">' +
    '<div class="result-top"><span class="result-label">Preliminary DDC suggestion</span><span class="confidence">' + confidenceLabel + '</span></div>' +
    '<div class="result-number-row"><div class="ddc-number' + (best.number.length > 10 ? ' ddc-number-long' : '') + '">' + escapeHtml(best.number) + '</div><button class="copy-button" type="button" id="copy-number">Copy DDC number</button></div>' +
    '<h2 class="ddc-heading">' + escapeHtml(best.heading) + '</h2>' +
    '<p class="result-description">' + escapeHtml(best.description) + '</p>' +
    (best.sourceUrl ? '<p class="result-reason"><a href="' + escapeHtml(best.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + (best.oclcReference ? 'View the OCLC schedule PDF at this page' : best.libraryReference ? 'View the library subject list' : best.constructed ? 'View the author facts on Wikidata' : 'View the library catalogue record') + '</a></p>' : "") + (sourceNote ? '<p class="result-reason">' + escapeHtml(sourceNote) + '</p>' : "") + (options.notice ? '<p class="result-reason">' + escapeHtml(options.notice) + '</p>' : "") +
    '<div class="result-meta">' + title + author + language + subject + isbn + contextMeta + '</div>' +
    '<details class="result-evidence"><summary>Why this was suggested</summary>' +
    '<p class="result-reason">Matched terms: <strong>' + escapeHtml(best.matched.join(", ")) + '</strong>. ' + (best.oclcReference ? 'Your complete subject phrase matched an explicit caption or reviewed alias in the OCLC abridged schedule. This is a schedule reference, not a catalogue record for your book.' : best.libraryReference ? 'Your complete subject phrase matched an attributed library subject list. The source does not identify the DDC edition or classify your particular book.' : best.catalogueAnalogy ? 'The linked catalogue records contain these subjects or title terms. Their assigned numbers are evidence from related works, not an exact identification of your book.' : best.catalogueRecord ? 'The linked catalogue record carries this number. It describes that record, which may be another edition.' : best.constructed ? 'No catalogue checked has a number for this book. Dewey classes fiction, poetry and drama by the author’s language, country and period, so this number was built from those facts.' : best.literaryForm ? 'The language and work type you selected identify the literature and form. Your subject is kept under the other possible areas.' : best.historical ? 'Your complete subject phrase matched the historical DDC 19 reference index. The edition and source PDF pages are cited above.' : 'The local guide matched these terms in the ' + (sourceNote ? 'catalogue record' : 'title or subject you supplied') + '. This is a keyword match, not a full analysis of the book.') + '</p>' +
    '<p class="result-reason"><strong>Classification context:</strong> DDC classification depends on the work’s subject, disciplinary focus and, where relevant, its approach or form. A title alone is not enough to settle the number.</p>' +
    '</details>' + titleHtml + alternativeHtml + summaryHtml + historicalHtml +
    '<div class="decision-box"><h3 class="result-subtitle">Record your cataloguing decision</h3><p class="result-reason">Choose the number you decide to use after checking the book and your authorised DDC source.</p><label class="decision-label" for="decision-number">Final number selected</label><select id="decision-number">' + choices.map(item => '<option value="' + escapeHtml(item.number) + '">' + escapeHtml(item.number + ' — ' + item.heading) + '</option>').join("") + '</select><label class="decision-label" for="decision-note">Cataloguer’s note <span>(optional)</span></label><textarea id="decision-note" rows="2" maxlength="500" placeholder="Why did you choose this number? Note local policy or edition details…"></textarea><button class="copy-button decision-save" type="button" id="save-decision">Save decision on this device</button><p class="field-hint">Saved locally in this browser only. No account or cloud storage.</p></div>' +
    '<div class="result-actions"><button class="copy-button" type="button" id="new-search">New search</button><button class="copy-button" type="button" id="copy-summary">Copy result summary</button></div>' +
    '<p class="result-caveat">Please verify this suggestion using an authorised DDC schedule and the actual content of the book. The tool may miss context, genre, audience and special classification instructions.</p>' +
    '</article>';

  document.querySelector("#new-search").addEventListener("click", () => {
    form.reset();
    form.querySelectorAll("details").forEach(details => { details.open = false; });
    results.hidden = true;
    window.DDCSubjectCatalogueUI?.cancel();
    titleInput.focus();
  });
  document.querySelector("#copy-number").addEventListener("click", event => copyText(best.number, event.currentTarget, "DDC number copied"));
  document.querySelector("#save-decision").addEventListener("click", () => saveDecision(book, choices));
  const oclcMatches = window.DDCOCLCReference?.search(window.DDCOCLCReference.entries, book.subject) || [];
  if(oclcMatches.length && !best.oclcReference){
    const section=document.createElement('section');section.className='oclc-reference-evidence';
    const title=document.createElement('h3');title.className='result-subtitle';title.textContent='OCLC schedule references · Abridged Edition 15 (2012)';section.append(title);
    const detail=document.createElement('p');detail.className='result-reason';detail.textContent='Explicit abridged schedule captions; verify hierarchy and current instructions. These are not live WebDewey updates.';section.append(detail);
    for(const item of oclcMatches.slice(0,8)){
      const line=document.createElement('p');line.textContent=item.number+' — '+item.heading+' · '+item.source.file+', PDF p. '+item.source.pdfPage+(item.source.printedPage?' (printed p. '+item.source.printedPage+')':'')+' ';
      const link=document.createElement('a');link.href=item.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View OCLC PDF';line.append(link);
      const review=document.createElement('button');review.type='button';review.className='copy-button';review.textContent='Review '+item.number;review.addEventListener('click',()=>{const note=document.querySelector('#decision-note')?.value || '';renderResults(book,[item]);if(note)document.querySelector('#decision-note').value=note;});line.append(document.createTextNode(' '),review);section.append(line);
    }
    document.querySelector('.decision-box')?.before(section);
  }
  const libraryMatches = window.DDCLibraryReference?.search(window.DDCLibraryReference.entries, book.subject) || [];
  if (libraryMatches.length && !best.libraryReference) {
    const reference = document.createElement('section'); reference.className='library-reference-evidence';
    const heading=document.createElement('h3');heading.className='result-subtitle';heading.textContent='GNLU Library subject-list references';reference.append(heading);
    const context=document.createElement('p');context.className='result-reason';context.textContent='Source-list evidence, not a book record. DDC edition not supplied; check the legal, disciplinary and jurisdictional context.';reference.append(context);
    for(const item of libraryMatches){
      const line=document.createElement('p');line.textContent=item.heading+' — recorded '+item.raw+' ';
      const link=document.createElement('a');link.href=item.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View source';line.append(link);
      const review=document.createElement('button');review.type='button';review.className='copy-button';review.textContent='Review '+item.number;
      review.addEventListener('click',()=>{const note=document.querySelector('#decision-note')?.value || '';renderResults(book,[item]);if(note)document.querySelector('#decision-note').value=note;});line.append(document.createTextNode(' '),review);reference.append(line);
    }
    document.querySelector('.decision-box')?.before(reference);
  }
  document.querySelector("#copy-summary").addEventListener("click", event => {
    const evidence = (best.catalogueEvidence || []).map(item => item.source + ': ' + item.title + ' · DDC ' + (item.number || item.raw) + ' (recorded ' + item.raw + ')' + (item.edition ? ' · edition ' + item.edition : '') + (item.field ? ' · ' + item.field : '') + ' · ' + item.recordUrl).join('\n');
    const summary = (book.title || book.subject) + (book.author ? " — " + book.author : "") + (book.isbn ? "\nISBN: " + book.isbn : "") + (book.language ? "\nLanguage: " + book.language : "") + (book.workTypeLabel ? "\nWork type: " + book.workTypeLabel : "") + (book.audienceLabel ? "\nAudience: " + book.audienceLabel : "") + (book.approachLabel ? "\nApproach: " + book.approachLabel : "") + "\nSuggested DDC: " + best.number + " — " + best.heading + "\nPreliminary suggestion; verify before cataloguing." + (evidence ? '\nSource evidence:\n' + evidence : '');
    copyText(summary, event.currentTarget, "Summary copied");
  });
  results.hidden = false;
  window.DDCSubjectCatalogueUI?.refreshStatusLink();
  if (options.scroll !== false && !window.ddcBatchMode) results.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "nearest" });
}

function appendTopicButtons(panel, book, topics) {
  const choices = document.createElement("div");
  choices.className = "related-topics";
  for (const rule of topics) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-button";
    button.textContent = rule.heading;
    button.addEventListener("click", () => {
      subjectInput.value = rule.heading;
      const selectedBook = { ...book, subject: rule.heading };
      const choice = { ...rule, matched: [rule.heading] };
      renderResults(selectedBook, [choice], "", { selectedTopic: true });
      results.querySelector("#copy-number").focus({ preventScroll: true });
    });
    choices.append(button);
  }
  panel.append(choices);
}

let semanticRequest;
async function suggestByMeaning(text, book, rules, excluded) {
  const endpoint = window.DDC_SEMANTIC_API;
  if (!endpoint || !navigator.onLine) return;
  semanticRequest?.abort();
  const request = new AbortController();
  semanticRequest = request;
  const timeout = setTimeout(() => request.abort(), 8000);
  const panel = results.querySelector(".empty-state, .result-card");
  const status = document.createElement("p");
  status.className = "field-hint semantic-status";
  status.textContent = "Finding related topics by meaning…";
  panel.append(status);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: text }),
      signal: request.signal
    });
    if (!response.ok) throw new Error("Semantic search unavailable");
    const data = await response.json();
    if (semanticRequest !== request || !panel.isConnected) return;
    const headings = new Set(excluded.map(rule => DDCClassification.normalize(rule.heading)));
    const topics = [];
    for (const match of data.matches) {
      const key = DDCClassification.normalize(match.heading);
      if (headings.has(key)) continue;
      const rule = rules.find(item => item.number === match.number && item.heading === match.heading);
      if (!rule) continue;
      headings.add(key);
      topics.push(rule);
      if (topics.length === 4) break;
    }
    if (!topics.length) {
      status.remove();
      return;
    }
    if (panel.matches(".empty-state") && !panel.querySelector(".related-topics")) {
      panel.querySelector("p").textContent = "Choose a related topic to see its suggested DDC number.";
    }
    status.textContent = "Related topics by meaning";
    appendTopicButtons(panel, book, topics);
  } catch {
    if (semanticRequest === request && panel.isConnected) {
      status.textContent = "Semantic search unavailable. Keyword search still works.";
    }
  } finally {
    clearTimeout(timeout);
  }
}

function renderRelatedTopics(book, topics, batch = false) {
  const detail = topics.length
    ? "Choose a related topic to see its suggested DDC number."
    : "The local guide has limited coverage. Try a broader subject, or add the exact book title and an ISBN if you have one.";
  renderEmpty("No direct match for “" + (book.subject || book.title || "ISBN " + book.isbn) + "”", detail, false);
  const panel = results.querySelector(".empty-state");
  if (batch) {
    // The batch table lists these as other candidates; nobody can click a topic there.
    panel.insertAdjacentHTML("beforeend", '<ul class="alternatives">' + topics.map(rule => '<li><span>' + escapeHtml(rule.heading) + '</span><strong>' + escapeHtml(rule.number) + '</strong></li>').join("") + '</ul>');
    return;
  }
  if (topics.length) appendTopicButtons(panel, book, topics);
  const catalogue = document.createElement("a");
  const search = new URL("https://openlibrary.org/search");
  search.searchParams.set("q", book.isbn || [book.title, book.author].filter(Boolean).join(" ") || book.subject);
  catalogue.href = search.href;
  catalogue.target = "_blank";
  catalogue.rel = "noopener noreferrer";
  catalogue.textContent = "Look up this book or topic in Open Library";
  const catalogueOption = document.createElement("p");
  catalogueOption.append(catalogue);
  panel.append(catalogueOption);
  results.scrollIntoView({ block: "nearest" });
}

let deweySummariesPromise;
let deweySummaryRules = [];
let historicalIndexPromise;
let historicalIndexEntries = [];
function loadHistoricalIndex() {
  if (!historicalIndexPromise) {
    historicalIndexPromise = fetch('./docs/ddc19-subject-index.json')
      .then(response => {
        if (!response.ok) throw new Error('Historical reference index unavailable');
        return response.json();
      })
      .then(data => historicalIndexEntries = Array.isArray(data.entries) ? data.entries : [])
      .catch(() => { historicalIndexPromise = undefined; return []; });
  }
  return historicalIndexPromise;
}

function loadDeweySummaries() {
  if (!deweySummariesPromise) {
    deweySummariesPromise = fetch("./docs/deweysummaries.md")
      .then(response => {
        if (!response.ok) throw new Error("Could not load Dewey Summaries");
        return response.text();
      })
      .then(markdown => deweySummaryRules = DDCClassification.parseSummaryRules(markdown))
      .catch(() => {
        deweySummariesPromise = undefined;
        return [];
      });
  }
  return deweySummariesPromise;
}

function readDecisions() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DECISION_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDecision(book, ranked) {
  const selector = document.querySelector("#decision-number");
  const selected = ranked.find(item => item.number === selector.value) || ranked[0];
  const records = readDecisions();
  records.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    savedAt: new Date().toISOString(),
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    language: book.language,
    subject: book.subject,
    workType: book.workTypeLabel,
    audience: book.audienceLabel,
    approach: book.approachLabel,
    suggestedNumber: ranked[0].number,
    selectedNumber: selected.number,
    selectedHeading: selected.heading,
    catalogueEvidence: selected.catalogueEvidence || [],
    note: document.querySelector("#decision-note").value.trim()
  });
  try {
    localStorage.setItem(DECISION_STORAGE_KEY, JSON.stringify(records.slice(0, 500)));
    renderDecisionHistory();
    const button = document.querySelector("#save-decision");
    button.textContent = "Decision saved";
    button.disabled = true;
  } catch {
    window.alert("The browser could not save this decision. Check available site storage and try again.");
  }
}

function renderDecisionHistory() {
  const section = document.querySelector("#decision-history");
  const list = document.querySelector("#decision-list");
  const records = readDecisions();
  if (!records.length) {
    list.textContent = "No saved classifications yet. Save a decision from a search result.";
    section.querySelectorAll("button").forEach(button => { button.disabled = true; });
    return;
  }
  section.querySelectorAll("button").forEach(button => { button.disabled = false; });
  list.innerHTML = records.slice(0, 30).map(record => {
    const date = new Date(record.savedAt);
    const dateText = Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
    const evidence = Array.isArray(record.catalogueEvidence) ? record.catalogueEvidence : [];
    const sources = evidence.length ? '<details class="decision-catalogue-sources"><summary>' + evidence.length + ' source reference(s)</summary><ul>' + evidence.map(item => {
      let url = '';
      try { const value = new URL(item.recordUrl); if (value.protocol === 'https:' && ['openlibrary.org', 'id.lib.harvard.edu', 'd-nb.info', 'lccn.loc.gov', 'catalog.loc.gov', 'catalog.hathitrust.org', 'opac.k10plus.de', 'gnlu.ac.in', 'www.oclc.org', 'archive.org', 'libris.kb.se'].includes(value.hostname)) url = value.href; } catch {}
      return '<li>' + escapeHtml(item.source + ': ' + item.title + ' · DDC ' + (item.number || item.raw) + ' (recorded '+item.raw+')' + (item.edition ? ' · edition ' + item.edition : '') + (item.field ? ' · '+item.field : '')) + (url ? ' <a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">View source</a>' : '') + '</li>';
    }).join('') + '</ul></details>' : '';
    return '<article class="decision-entry"><div><strong>' + escapeHtml(record.title || record.subject || 'Cataloguing decision') + '</strong><span>' + escapeHtml([record.author, record.language, dateText].filter(Boolean).join(" · ")) + '</span></div><div class="decision-number"><strong>' + escapeHtml(record.selectedNumber) + '</strong><span>' + escapeHtml(record.selectedHeading || "") + '</span></div>' +
      (record.note ? '<p>' + escapeHtml(record.note) + '</p>' : "") + sources + '</article>';
  }).join("");
}

function exportDecisions() {
  const records = readDecisions();
  if (!records.length) return;
  const columns = ["savedAt","title","author","isbn","language","subject","workType","audience","approach","suggestedNumber","selectedNumber","selectedHeading","note","catalogueEvidence"];
  const csv = [columns.join(","), ...records.map(record => columns.map(key => csvCell(key === "catalogueEvidence" ? JSON.stringify(record.catalogueEvidence || []) : record[key])).join(","))].join("\r\n");
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ddc-finder-decisions.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

document.querySelector("#export-decisions").addEventListener("click", exportDecisions);
document.querySelector("#clear-decisions").addEventListener("click", () => {
  if (!readDecisions().length) return;
  if (!window.confirm("Clear all cataloguing decisions saved in this browser? This cannot be undone.")) return;
  localStorage.removeItem(DECISION_STORAGE_KEY);
  renderDecisionHistory();
});

async function copyText(text, button, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    const original = button.textContent;
    button.textContent = successMessage;
    window.setTimeout(() => { button.textContent = original; }, 1600);
  } catch {
    window.prompt("Copy this text:", text);
  }
}

// Public catalogue requests must not hold up the local result.
function fetchJson(url) {
  return fetch(url, { headers: { "Accept": "application/json" }, signal: AbortSignal.timeout(8000) });
}

async function lookupIsbn(isbn) {
  const url = "https://openlibrary.org/search.json?isbn=" + encodeURIComponent(isbn) + "&fields=key,title,author_name,author_key,language,subject,dewey_decimal_class,ddc,isbn&limit=1";
  const response = await fetchJson(url);
  if (!response.ok) throw new Error("ISBN lookup unavailable");
  const data = await response.json();
  return data.docs && data.docs.length ? data.docs[0] : null;
}

// Catalogues differ on middle names, initials, word order and accents, so "Thomas Cormen"
// is the same author as "Cormen, Thomas H.". Every word of one name must fit the other.
function sameAuthor(first, second) {
  const words = name => normalise(name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")).split(/[\s.-]+/).filter(Boolean);
  const a = words(first), b = words(second);
  if (!a.length || !b.length) return false;
  if (a.join("") === b.join("")) return true;
  const fits = (name, other) => {
    const rest = [...other];
    let fullWord = false;
    return [...name].sort((x, y) => y.length - x.length).every(word => {
      let index = rest.indexOf(word);
      if (index >= 0) fullWord = fullWord || word.length > 1;
      else index = rest.findIndex(item => (word.length === 1 || item.length === 1) && item[0] === word[0]);
      if (index >= 0) rest.splice(index, 1);
      return index >= 0;
    }) && fullWord;
  };
  return fits(a, b) || fits(b, a);
}

// Books a title could mean, for the user to choose from. Records for the same work
// by the same author are merged, so their numbers and editions are checked together.
async function findBooks(book) {
  const search = async withAuthor => {
    const params = new URLSearchParams({
      title: book.title, limit: "12",
      fields: "key,title,author_name,author_key,first_publish_year,language,subject,ddc,isbn,cover_i,edition_count,editions,editions.title"
    });
    if (withAuthor) params.set("author", book.author);
    const response = await fetchJson("https://openlibrary.org/search.json?" + params);
    if (!response.ok) throw new Error("Title search unavailable");
    const data = await response.json();
    return Array.isArray(data.docs) ? data.docs.filter(doc => doc.title) : [];
  };
  let docs = await search(Boolean(book.author)), authorMissed = false;
  if (!docs.length && book.author) {
    docs = await search(false);
    authorMissed = docs.length > 0;
  }
  const fold = DDCLiterature.fold, wanted = fold(book.title), works = [];
  for (const doc of docs) {
    // A work can be filed under another title, such as the original-language one.
    const edition = (doc.editions?.docs || []).find(item => fold(item.title) === wanted);
    if (edition) doc.title = edition.title;
    else doc.longer = [doc.title, doc.editions?.docs?.[0]?.title].find(title => fold(title).startsWith(wanted + " "));
    const same = works.find(([first]) => fold(first.title) === fold(doc.title) && (
      doc.author_key?.[0] && first.author_key?.[0] === doc.author_key[0] ||
      doc.author_name?.[0] && first.author_name?.[0] && sameAuthor(first.author_name[0], doc.author_name[0])));
    if (same) same.push(doc);
    else works.push([doc]);
  }
  const merge = (group, field) => [...new Set(group.flatMap(doc => doc[field] || []))];
  const choices = works.map(group => ({
    title: group[0].title, authors: group[0].author_name || [], authorKey: group[0].author_key?.[0] || "",
    year: Math.min(...group.map(doc => doc.first_publish_year || Infinity)), cover: group.find(doc => doc.cover_i)?.cover_i || "",
    languages: merge(group, "language"), subjects: merge(group, "subject"), isbns: merge(group, "isbn"),
    evidence: group.flatMap(openLibraryEvidence),
    longer: group.find(doc => doc.longer)?.longer || "",
    editions: Math.max(...group.map(doc => doc.edition_count || 0)),
    // Open Library's author search also knows other spellings of a name, so trust its match.
    exact: fold(group[0].title) === wanted && !authorMissed
  }));
  // A famous book can be filed under a longer title while a minor edition has the short one.
  const best = Math.max(0, ...choices.filter(item => item.exact).map(item => item.evidence.length ? Infinity : item.editions));
  for (const item of choices) {
    item.main = Boolean(book.author) && !authorMissed && !item.exact && item.evidence.length > 0 &&
      item.editions >= 20 && item.editions >= best * 10 && Boolean(item.longer);
  }
  // Exact matches first, and among them the records that already hold a number.
  const rank = choice => choice.main ? 3 : Number(choice.exact) * 2 + Number(choice.evidence.length > 0 && choice.exact) * 2;
  choices.sort((a, b) => rank(b) - rank(a));
  return { choices: choices.slice(0, 6), authorMissed };
}

// Ask the other catalogues about the editions of a chosen book. Runs once per book.
async function checkEditions(choice) {
  if (choice.checked) return;
  const isbns = [...new Set(choice.isbns.map(validIsbn).filter(Boolean))].slice(0, 10);
  if (isbns.length) {
    const found = await bookCatalogues.lookup({ isbns });
    choice.evidence.push(...recordEvidence(found.records.filter(record => record.sourceId !== "openlibrary" || record.assignments.length)));
  }
  choice.checked = true;
}

// Batch rows cannot ask which book is meant. Use a record only when its title and author
// both match; a title without an author is accepted, but flagged when several books share it.
function chooseForBatch(book, { choices, authorMissed }) {
  if (authorMissed) return { choice: null, shared: false };
  const main = title => DDCLiterature.fold(String(title).split(/[:;(]/)[0]);
  const exact = choices.filter(item => item.exact);
  const choice = (choices[0]?.main && choices[0]) || exact[0] || (book.author && choices.find(item =>
    main(item.title) === main(book.title) && item.authors.some(name => sameAuthor(name, book.author)))) || null;
  return { choice, shared: !book.author && exact.length > 1 };
}

function batchStatus(book, number) {
  const notes = [];
  if (book.basis === "record") notes.push("Number from a library record — check the edition");
  else if (book.basis === "built") notes.push(book.assumedForm ? "Built from author facts, assuming this is " + ({ fiction: "a novel or stories", poetry: "poetry", drama: "a play" })[book.assumedForm] + " — check" : "Built from author facts — verify");
  else if (book.basis === "headings" && number) notes.push("Suggested from the book record's subject headings — review required");
  else if (book.basis === "title" && number) notes.push("Guessed from words in the title — check carefully");
  else notes.push(number ? "Preliminary suggestion — review required" : "No number found");
  if (book.sharedTitle) notes.push("Several books have this title; add the author to be sure");
  if (book.needsForm) notes.push("If this is a novel, poetry or a play, add that under workType and process again");
  if (book.lookupFailed) notes.push("Online lookup failed; process again later");
  return notes.join(". ");
}

function renderBookChoices(book, { choices, authorMissed }) {
  renderEmpty("Which book is it?", authorMissed
    ? "No book with this title lists that author. These share the title."
    : "Choose your book to look up its number in library catalogues.", false);
  const panel = results.querySelector(".empty-state"), list = document.createElement("div");
  list.className = "book-choices";
  for (const choice of choices) {
    const button = document.createElement("button"), number = catalogueCandidates(choice.evidence, "")[0]?.number;
    button.type = "button";
    button.className = "book-choice";
    if (choice.cover) {
      const cover = document.createElement("img");
      cover.src = "https://covers.openlibrary.org/b/id/" + Number(choice.cover) + "-S.jpg";
      cover.alt = "";
      cover.loading = "lazy";
      cover.addEventListener("error", () => cover.remove());
      button.append(cover);
    }
    const text = document.createElement("span"), name = document.createElement("strong"), detail = document.createElement("small");
    name.textContent = choice.title;
    detail.textContent = [choice.authors.slice(0, 3).join(", "), Number.isFinite(choice.year) ? choice.year : ""].filter(Boolean).join(" · ");
    text.append(name, detail);
    const status = document.createElement("span");
    status.className = "book-choice-number";
    status.textContent = number || "Look up";
    button.append(text, status);
    button.addEventListener("click", () => runSearch({ ...book }, { choice, back: { choices, authorMissed } }));
    list.append(button);
  }
  const other = document.createElement("button");
  other.type = "button";
  other.className = "copy-button";
  other.textContent = "None of these";
  other.addEventListener("click", () => runSearch({ ...book }, { skipChoices: true }));
  panel.append(list, other);
  results.scrollIntoView({ block: "nearest" });
}

// Let the user go back to the list, or say that the book is a novel, poetry or a play.
function appendBookActions(book, { choice, back, skipChoices }, askForm) {
  const panel = results.querySelector(".empty-state, .result-card");
  if (!panel) return;
  const actions = document.createElement("div");
  actions.className = "book-actions";
  const add = (label, action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-button";
    button.textContent = label;
    button.addEventListener("click", action);
    actions.append(button);
  };
  if (askForm) {
    const question = document.createElement("p");
    question.textContent = "No library number was found. If this is a novel, poetry or a play, a number can be built from the author:";
    actions.append(question);
    for (const [form, label] of [["fiction", "Novel or stories"], ["poetry", "Poetry"], ["drama", "Play"]]) {
      add(label, () => {
        workTypeInput.value = form;
        runSearch({ ...book, author: book.typedAuthor || book.author, workType: form, workTypeLabel: label }, { choice, back, skipChoices: skipChoices || !choice });
      });
    }
  }
  if (back) add("Choose a different book", () => renderBookChoices(book, back));
  if (actions.childElementCount) panel.prepend(actions);
}

async function lookupTitle(book) {
  const params = new URLSearchParams({
    title: book.title,
    fields: "key,title,author_name,subject,dewey_decimal_class,ddc,isbn",
    limit: "8"
  });
  if (book.author) params.set("author", book.author);
  const response = await fetchJson("https://openlibrary.org/search.json?" + params.toString());
  if (!response.ok) throw new Error("Title search unavailable");
  const data = await response.json();
  const docs = Array.isArray(data.docs) ? data.docs : [];
  const wantedTitle = normalise(book.title);
  const exact = docs.filter(doc => normalise(doc.title || "") === wantedTitle);
  const candidates = exact.length ? exact : docs.filter(doc => {
    const candidateTitle = normalise(doc.title || "");
    return candidateTitle && (candidateTitle.includes(wantedTitle) || wantedTitle.includes(candidateTitle));
  });
  if (!candidates.length) return null;
  const authorMatched = candidates.filter(doc => {
    return !book.author || (doc.author_name || []).some(name => sameAuthor(name, book.author));
  });
  return authorMatched.find(doc => doc.ddc?.length || doc.dewey_decimal_class?.length) || authorMatched[0] || null;
}

async function lookupGoogleBooksByTitle(book) {
  const query = ["intitle:" + book.title, book.author ? "inauthor:" + book.author : ""].filter(Boolean).join(" ");
  const url = "https://www.googleapis.com/books/v1/volumes?q=" + encodeURIComponent(query) + "&maxResults=5";
  const response = await fetchJson(url);
  if (!response.ok) throw new Error("Google Books title lookup unavailable");
  const data = await response.json();
  const items = Array.isArray(data.items) ? data.items : [];
  const wantedTitle = normalise(book.title);
  const matches = items.filter(item => normalise(item.volumeInfo?.title || "") === wantedTitle);
  const match = matches.find(item => {
    return !book.author || (item.volumeInfo?.authors || []).some(name => sameAuthor(name, book.author));
  });
  if (!match) return null;
  return {
    title: match.volumeInfo.title || "",
    author_name: Array.isArray(match.volumeInfo.authors) ? match.volumeInfo.authors : [],
    subject: Array.isArray(match.volumeInfo.categories) ? match.volumeInfo.categories : []
  };
}

async function lookupGoogleBooks(isbn) {
  const url = "https://www.googleapis.com/books/v1/volumes?q=isbn:" + encodeURIComponent(isbn) + "&maxResults=1";
  const response = await fetchJson(url);
  if (!response.ok) throw new Error("Google Books lookup unavailable");
  const data = await response.json();
  const info = data.items && data.items.length ? data.items[0].volumeInfo : null;
  if (!info) return null;
  return {
    title: info.title || "",
    author_name: Array.isArray(info.authors) ? info.authors : [],
    subject: Array.isArray(info.categories) ? info.categories : []
  };
}

// Internet Archive public metadata search. Only explicitly labelled Dewey fields
// are accepted; generic call numbers and other classification schemes are ignored.
async function lookupInternetArchiveDdc(isbn) {
  const searchParams = new URLSearchParams();
  searchParams.set("q", 'isbn:"' + isbn + '"');
  searchParams.append("fl[]", "identifier");
  searchParams.set("rows", "5");
  searchParams.set("output", "json");
  const searchResponse = await fetchJson("https://archive.org/advancedsearch.php?" + searchParams.toString());
  if (!searchResponse.ok) throw new Error("Internet Archive search returned HTTP " + searchResponse.status);
  const searchData = await searchResponse.json();
  const docs = searchData?.response?.docs || [];
  const records = await Promise.all(docs.slice(0, 5).map(async doc => {
    const metadataResponse = await fetchJson("https://archive.org/metadata/" + encodeURIComponent(doc.identifier));
    if (!metadataResponse.ok) return [];
    const metadata = (await metadataResponse.json())?.metadata || {};
    const raw = [
      metadata.ddc, metadata.dewey, metadata.dewey_decimal_class,
      metadata.dewey_decimal_classification
    ].flat();
    return extractValidDdcValues(raw).map(number => ({
      source: "Internet Archive", title: [metadata.title].flat()[0] || "", authors: [metadata.creator].flat().filter(Boolean).join("; "),
      recordUrl: "https://archive.org/details/" + encodeURIComponent(doc.identifier), recordLevel: "Digitised item record",
      number, raw: number, edition: "", field: "Internet Archive Dewey field", broad: false, sourceVariant: false
    }));
  }));
  return records.flat();
}



function parseBatchRows(raw) {
  const delimiter = raw.split(/\r?\n/, 1)[0].includes("\t") ? "\t" : ",";
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i], next = raw[i + 1];
    if (char === '"' && quoted && next === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i++;
      row.push(cell.trim()); cell = "";
      if (row.some(value => value !== "")) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(value => value !== "")) rows.push(row);
  if (rows.length < 2) throw new Error("Add a header row and at least one book record.");
  const key = value => normalise(value).replace(/[^a-z0-9]/g, "");
  const headers = rows.shift().map(key);
  const aliases = {
    title: ["title", "booktitle", "bookname"],
    author: ["author", "authors"],
    subject: ["subject", "description", "about"],
    language: ["language", "booklanguage"],
    workType: ["worktype", "genre", "format"]
  };
  const indexes = {};
  for (const [field, names] of Object.entries(aliases)) indexes[field] = headers.findIndex(header => names.includes(header));
  if (indexes.title < 0) throw new Error("The header row must contain a title column.");
  const parsed = rows.map((values, index) => {
    const get = field => indexes[field] >= 0 ? String(values[indexes[field]] || "").trim() : "";
    return {
      row: index + 2, title: get("title"), author: get("author"), subject: get("subject"),
      language: get("language"), workType: get("workType")
    };
  }).filter(item => item.title);
  if (!parsed.length) throw new Error("No rows with a book title were found.");
  if (parsed.length > 25) throw new Error("Please process no more than 25 books at a time. Split the list into smaller batches.");
  return parsed;
}

function batchBookType(value) {
  const v = normalise(value);
  const map = {
    fiction: "fiction", novel: "fiction", poetry: "poetry", poem: "poetry",
    drama: "drama", plays: "drama", biography: "biography", autobiography: "biography",
    memoir: "biography", translation: "translation", "translated work": "translation",
    textbook: "textbook", academic: "textbook", reference: "reference",
    "reference work": "reference", "practical guide": "practical", "how to": "practical", "how-to": "practical",
    novels: "fiction", "short stories": "fiction", "short story": "fiction", poems: "poetry", play: "drama", memoirs: "biography",
    essays: "essays", essay: "essays"
  };
  return map[v] || "";
}

// Spreadsheets vary in case: accept "malayalam" as well as "Malayalam".
function batchLanguage(value) {
  const wanted = normalise(value);
  return [...languageInput.options].find(option => option.value && normalise(option.value) === wanted)?.value || "";
}

async function processBatch() {
  const input = document.querySelector("#batch-input");
  const status = document.querySelector("#batch-status");
  const output = document.querySelector("#batch-results");
  const button = document.querySelector("#run-batch");
  let books;
  try { books = parseBatchRows(input.value); }
  catch (error) {
    status.textContent = error.message;
    return;
  }
  if (form.querySelector('button[type="submit"]').disabled) {
    status.textContent = "Wait for the current search to finish, then process the batch.";
    return;
  }
  const source = input.value;
  const edited = [...output.querySelectorAll("input, textarea")].some(field => field.value);
  if (edited && source !== batchSource && !window.confirm("Replace this batch and its edits? Export the current batch first if you need a copy.")) return;
  const savedEdits = source === batchSource ? readBatchEdits(output) : [];
  const needsLookup = book => !book.subject && !window.ddcSkipRemoteLookup;
  const progress = document.querySelector("#batch-progress"), stop = document.querySelector("#stop-batch");
  const previousResults = [...results.childNodes];
  const resultsWereHidden = results.hidden;
  button.disabled = true;
  input.readOnly = true;
  form.closest(".search-card").inert = true;
  button.textContent = "Processing…";
  window.ddcBatchMode = true;
  // Each row is rendered in the results panel and read back, so keep it out of sight.
  results.style.display = "none";
  let stopped = false;
  stop.onclick = () => {
    stopped = true;
    stop.disabled = true;
    stop.textContent = "Stopping…";
  };
  stop.disabled = false;
  stop.textContent = "Stop after this book";
  stop.hidden = progress.hidden = !books.some(needsLookup);
  progress.max = books.length;
  progress.value = 0;
  const resultsList = [];
  try {
    await Promise.all([loadDeweySummaries(), loadHistoricalIndex(), window.DDCLibraryReference.load(), window.DDCOCLCReference.load()]);
    for (let index = 0; index < books.length; index++) {
      const row = books[index], lookup = needsLookup(row);
      if (stopped) {
        resultsList.push({ ...row, number: "", heading: "", alternatives: [], skipped: true, status: "Not processed — stopped" });
        continue;
      }
      if (lookup) status.textContent = "Looking up " + (index + 1) + " of " + books.length + ": " + row.title;
      const book = {
        title: row.title, author: row.author, subject: row.subject, language: batchLanguage(row.language),
        workType: batchBookType(row.workType), audience: "", approach: "", isbn: "",
        workTypeLabel: "", audienceLabel: "", approachLabel: ""
      };
      try { await classifyBook(book, { batch: true, lookup }); }
      catch (error) {
        console.error("Batch row failed.", error);
        renderEmpty("The search could not finish", "", false);
      }
      const number = results.querySelector(".ddc-number")?.textContent.trim() || "";
      const confidence = results.querySelector(".confidence")?.textContent || "";
      resultsList.push({
        ...row, number, heading: results.querySelector(".ddc-heading")?.textContent.trim() || "",
        alternatives: [...results.querySelectorAll(".alternatives li strong")].map(node => node.textContent.trim()),
        matched: book.matched || "",
        status: confidence.includes("OCLC Abridged") ? "OCLC Abridged Edition 15 (2012) reference — verify current schedule"
          : confidence.includes("Library subject list") ? "GNLU library subject-list reference — edition not supplied; verify"
          : confidence.includes("Historical reference") ? "Historical DDC 19 reference — verify current schedule"
          : lookup ? batchStatus(book, number)
          : number ? "Preliminary suggestion — review required" : "No local match"
      });
      progress.value = index + 1;
      status.textContent = "Processed " + (index + 1) + " of " + books.length + " books…";
      // Let the page update, and leave the public catalogues a pause between books.
      if (index < books.length - 1) await new Promise(resolve => setTimeout(resolve, lookup ? 300 : 0));
    }
  } finally {
    stop.hidden = progress.hidden = true;
    results.style.display = "";
    button.disabled = false;
    input.readOnly = false;
    form.closest(".search-card").inert = false;
    results.replaceChildren(...previousResults);
    results.hidden = resultsWereHidden;
    button.textContent = "Process book list";
    window.ddcBatchMode = false;
    window.DDCSubjectCatalogueUI?.refreshStatusLink();

  }
  renderBatch(resultsList, source, savedEdits);
}

const batchDraftKey = "ddcFinderBatchDraft";
let batchSource = "";
function readBatchEdits(output) {
  return [...output.querySelectorAll(".batch-table tbody tr")].map(row =>
    [...row.querySelectorAll("input, textarea")].map(field => field.value)
  );
}

function renderBatch(resultsList, source, edits) {
  const output = document.querySelector("#batch-results");
  const status = document.querySelector("#batch-status");
  batchSource = source;
  window.ddcBatchResults = resultsList;
  output.innerHTML = '<div class="batch-summary"><strong>' + resultsList.filter(item => item.number).length + ' of ' + resultsList.length + ' books received preliminary suggestions.</strong><button class="copy-button" type="button" id="export-batch">Export results CSV</button></div>' +
    '<div class="batch-table-wrap"><table class="batch-table"><thead><tr><th>Book</th><th>Suggested DDC</th><th>Other candidates</th><th>Your final number</th><th>Cataloguer note</th><th>Status</th></tr></thead><tbody>' +
    resultsList.map((item, index) => '<tr><td><strong>' + escapeHtml(item.title) + '</strong>' + (item.author ? '<span>' + escapeHtml(item.author) + '</span>' : '') + '</td><td>' + (item.number ? '<strong>' + escapeHtml(item.number) + '</strong><span>' + escapeHtml(item.heading) + '</span>' : '—') + (item.matched ? '<span>Record used: ' + escapeHtml(item.matched) + '</span>' : '') + '</td><td>' + escapeHtml(item.alternatives.join(", ") || "—") + '</td><td><input class="batch-final-number" data-index="' + index + '" type="text" inputmode="decimal" maxlength="24" placeholder="Not decided" aria-label="Final DDC number for ' + escapeHtml(item.title) + '"></td><td><textarea class="batch-cataloguer-note" data-index="' + index + '" rows="2" maxlength="300" placeholder="Optional note" aria-label="Cataloguer note for ' + escapeHtml(item.title) + '"></textarea></td><td>' + escapeHtml(item.status) + '</td></tr>').join("") +
    '</tbody></table></div><p class="field-hint">Use the final-number field only after checking the book and an authorised DDC source. Leaving it blank means no final decision has been recorded.</p>';
  output.hidden = false;
  output.querySelectorAll(".batch-table tbody tr").forEach((row, index) => {
    row.querySelectorAll("td").forEach((cell, column) => {
      cell.dataset.label = output.querySelectorAll("th")[column].textContent;
    });
    row.querySelectorAll("input, textarea").forEach((field, column) => {
      field.value = edits[index]?.[column] || "";
    });
  });
  const skipped = resultsList.filter(item => item.skipped).length;
  const processed = resultsList.length - skipped + (skipped ? " of " + resultsList.length : "") + " books processed.";
  saveBatchDraft();
  function saveBatchDraft() {
    try {
      localStorage.setItem(batchDraftKey, JSON.stringify({ source, resultsList, edits: readBatchEdits(output) }));
      status.textContent = processed + " Draft saved in this browser.";
    } catch (_) {
      status.textContent = processed + " Export CSV to keep your edits.";
    }
  }
  output.oninput = saveBatchDraft;
  document.querySelector("#export-batch").addEventListener("click", exportBatchResults);
}

try {
  const draft = JSON.parse(localStorage.getItem(batchDraftKey));
  if (draft && Array.isArray(draft.resultsList) && Array.isArray(draft.edits)) {
    document.querySelector("#batch-input").value = draft.source;
    renderBatch(draft.resultsList, draft.source, draft.edits);
  }
} catch (_) {
  // Storage may be disabled or the previous draft may be unreadable.
}

function exportBatchResults() {
  const records = window.ddcBatchResults || [];
  if (!records.length) return;
  const columns = ["row", "title", "author", "subject", "language", "workType", "suggestedNumber", "suggestedHeading", "alternatives", "finalNumber", "cataloguerNote", "status", "matched"];
  const output = document.querySelector("#batch-results");
  const csv = [columns.join(","), ...records.map((record, index) => {
    const finalNumber = output.querySelector('.batch-final-number[data-index="' + index + '"]')?.value.trim() || "";
    const cataloguerNote = output.querySelector('.batch-cataloguer-note[data-index="' + index + '"]')?.value.trim() || "";
    const row = { ...record, suggestedNumber: record.number, suggestedHeading: record.heading, finalNumber, cataloguerNote };
    return columns.map(key => csvCell(key === "alternatives" ? record.alternatives.join("; ") : row[key])).join(",");
  })].join("\r\n");
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ddc-finder-batch-results.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

document.querySelector("#run-batch").addEventListener("click", processBatch);

// The Library of Congress does not allow browser requests; only a bridge can reach it.
const catalogueClient = window.DDCBookCatalogues.createClient({ sources: ["dnb", "hathitrust", "libris", "harvard"], timeoutMs: 8000, minIntervalMs: 0 });
const bookCatalogues = { lookup: input => window.DDCBookCatalogues.lookup(catalogueClient, input, window.DDC_CATALOGUE_BOOK_API, 12000) };
const validIsbn = value => window.DDCBookCatalogues.isbn(value);

// Catalogue records give a number without a caption; borrow the nearest known one.
function headingForNumber(number) {
  const known = [...SUBJECT_RULES, ...deweySummaryRules];
  return (known.find(rule => rule.number === number) || known.find(rule => rule.number === number.slice(0, 3)))?.heading || "Number recorded in a catalogue";
}

// Group source evidence by number. Records often disagree, so the class (first three
// digits) most of them share comes first, then the number with the most sources.
function catalogueCandidates(evidence, matchedBy) {
  const groups = new Map();
  for (const item of evidence) {
    if (!groups.has(item.number)) groups.set(item.number, []);
    groups.get(item.number).push(item);
  }
  const sourceNames = items => [...new Set(items.map(item => item.source))];
  // Between equal numbers of records, one a library catalogued beats Open Library's mixed index.
  const library = items => Number(items.some(item => item.source !== "Open Library"));
  const classSupport = number => evidence.filter(item => item.number.slice(0, 3) === number.slice(0, 3)).length;
  return [...groups].map(([number, items]) => ({
    number,
    heading: headingForNumber(number),
    score: 0,
    matched: [matchedBy],
    catalogueRecord: true,
    catalogueEvidence: items,
    sourceUrl: items[0].recordUrl,
    description: "Recorded by " + sourceNames(items).join(", ") + " for “" + items[0].title + "”. Check the record, the edition and your library's policy before using this number."
  })).sort((a, b) => classSupport(b.number) - classSupport(a.number) || sourceNames(b.catalogueEvidence).length - sourceNames(a.catalogueEvidence).length ||
    library(b.catalogueEvidence) - library(a.catalogueEvidence)).slice(0, 4);
}

function openLibraryEvidence(record) {
  return [record?.ddc, record?.dewey_decimal_class].flat()
    .map(value => window.DDCSubjectCatalogues.ddcValue(value))
    .filter((value, index, all) => value && all.findIndex(other => other?.number === value.number) === index)
    .map(value => ({
      source: "Open Library", title: record.title || "", authors: (record.author_name || []).join("; "),
      recordUrl: "https://openlibrary.org" + (record.key || ""), recordLevel: "Work record; editions grouped",
      number: value.number, raw: value.raw, edition: "", field: "Open Library ddc (work index)", broad: false, sourceVariant: false
    }));
}

function recordEvidence(records) {
  return records.flatMap(record => record.assignments
    .filter(value => !value.broad && !value.sourceVariant)
    .map(value => ({
      source: record.sourceName, title: record.title, authors: record.authors.join("; "), recordUrl: record.recordUrl,
      recordLevel: record.recordLevel, number: value.number, raw: value.raw, edition: value.edition, field: value.field,
      broad: false, sourceVariant: false
    })));
}

// A catalogue can spell a name its own way, so also try it as the user typed it.
async function findAuthor(author, typedAuthor) {
  return await DDCLiterature.authorFacts(author, fetchJson) ||
    (typedAuthor && typedAuthor !== author.name ? await DDCLiterature.authorFacts({ name: typedAuthor }, fetchJson) : null);
}

// The number for a literature and form: the local rules first, unless they only know the
// language as a whole and the table of literatures has the form too.
function literaryNumber(language, form) {
  const local = DDCClassification.literaryForm(language, form, [
    SUBJECT_RULES, deweySummaryRules, phrase => window.DDCOCLCReference.search(window.DDCOCLCReference.entries, phrase)
  ]);
  const table = DDCLiterature.formNumber(language, form);
  return table && (!local || (table.number !== local.number && table.number.startsWith(local.number))) ? table : local;
}

const buildNumbers = (facts, form, options) => DDCLiterature.build(facts, form, { ...options, base: literaryNumber });

// Numbers built from the author's language, country and period, when the book is literature.
// The form comes from the user or the record, then from Wikidata's entry for the book, and
// last from what the author usually writes, which is marked as an assumption.
async function literatureNumbers(book, author, subjects, workLanguages, typedAuthor = "") {
  if (!author.name) return [];
  const titles = [...new Set([book.typedTitle, book.title].filter(Boolean))];
  let form = DDCLiterature.detectForm(book, subjects), work = null, assumed = false;
  try {
    let facts = await findAuthor(author, typedAuthor);
    const unsettled = !book.workType && !form && !subjects.length;
    if (unsettled || (form && !facts?.languages.length)) {
      for (const title of titles) work ||= await DDCLiterature.findWork(title, [author.name, typedAuthor], fetchJson);
      if (unsettled) form = work?.form || null;
      // An entry that does not name its author must at least agree on the language.
      if (work && !work.named && !(work.language && (!facts?.languages.length || facts.languages.includes(work.language)))) {
        work = null;
        if (unsettled) form = null;
      }
      if (work?.named && !facts) facts = await DDCLiterature.workAuthor(work, typedAuthor || author.name, fetchJson);
    }
    if (!form && unsettled) {
      form = DDCLiterature.usualForm(facts, titles.join(" "));
      assumed = Boolean(form);
    }
    if (!form) return [];
    if (!facts?.languages.length && work?.language) {
      facts = { countries: [], birth: null, start: null, ...facts, id: facts?.id || work.id, name: author.name, languages: [work.language] };
    }
    const built = buildNumbers(facts, form, { language: book.language || work?.language, workLanguages, assumed });
    if (built.length && assumed) book.assumedForm = form;
    return built;
  } catch (error) {
    console.warn("Author facts unavailable.", error);
    return [];
  }
}

// When libraries recorded different literature numbers, let the author facts decide the order.
async function settleLiterature(candidates, book, author, subjects, workLanguages, typedAuthor) {
  if (candidates.length < 2 || !author.name || !/^8[1-9]/.test(candidates[0].number)) return candidates;
  try {
    const facts = await findAuthor(author, typedAuthor), form = DDCLiterature.detectForm(book, subjects);
    const built = (form ? [form] : ["fiction", "poetry", "drama"]).flatMap(type => buildNumbers(facts, type, { language: book.language, workLanguages }));
    return DDCLiterature.arbitrate(candidates, built);
  } catch (error) {
    console.warn("Author facts unavailable; keeping the catalogue order.", error);
    return candidates;
  }
}

async function findIsbnEvidence(isbn) {
  const lookups = await Promise.allSettled([lookupIsbn(isbn), bookCatalogues.lookup({ isbn }), lookupInternetArchiveDdc(isbn)]);
  const [openLibrary, libraries, archive] = lookups.map(result => result.status === "fulfilled" ? result.value : null);
  const records = libraries?.records || [];
  const evidence = recordEvidence(records);
  evidence.push(...openLibraryEvidence(openLibrary), ...(archive || []));
  return {
    title: openLibrary?.title || records[0]?.title || "",
    author: (openLibrary?.author_name || records[0]?.authors || []).join(", "),
    authorKey: openLibrary?.author_key?.[0] || "",
    languages: openLibrary?.language || [],
    subjects: openLibrary?.subject || [],
    candidates: catalogueCandidates(evidence, "ISBN in catalogue record"),
    reachable: lookups[0].status === "fulfilled" || lookups[2].status === "fulfilled" ||
      Boolean(libraries?.sources.some(source => source.status === "ok"))
  };
}

// Titles with a documented local catalogue practice. Used only when no subject is given.
function documentedTitle(book, isbn) {
  const title = normalise(book.title);
  const byKalam = /\b(kalam|abdul)\b/.test(normalise(book.author));
  if (byKalam && title.includes("agnichirakukal")) {
    return { note: "Catalogue evidence: KILA Headquarters Library. Check the exact edition and your library's policy.", ranked: [{
      number: "894.81296",
      heading: "Malayalam literature — catalogue-specific classification",
      score: 10,
      matched: ["Agnichirakukal", "A. P. J. Abdul Kalam"],
      description: "The KILA Headquarters Library catalogue assigns 894.81296 to its record for this Malayalam edition. Treat this as a documented local catalogue example, not a universal rule for Malayalam biographies or translations."
    }] };
  }
  if (book.language !== "Malayalam" && ((byKalam && title.includes("wings of fire")) || isbn === "9788173711466")) {
    return { note: "", ranked: [{
      number: "509.2",
      heading: "Scientists — biography",
      score: 10,
      matched: ["Wings of Fire", "A. P. J. Abdul Kalam"],
      description: "This book is catalogued by several libraries as a biography of a scientist. The number 509.2 is one documented library practice for this title; other catalogues use different numbers depending on their classification policy."
    }, {
      number: "925",
      heading: "Scientists",
      score: 2,
      matched: ["Alternative catalogue practice"],
      description: "An alternative number found in some library catalogues."
    }, {
      number: "920",
      heading: "Biography",
      score: 1,
      matched: ["Alternative catalogue practice"],
      description: "A broader biography class used by some catalogues."
    }, {
      number: "954.0531092",
      heading: "Indian history — biography",
      score: 1,
      matched: ["Kerala State Central Library catalogue"],
      description: "A more specific number used by the Kerala State Central Library catalogue for its record of this title."
    }] };
  }
  return null;
}

// Language and form hints for records that arrive without a subject.
function languageHints(book) {
  const hints = [];
  const context = normalise([book.title, book.workType].filter(Boolean).join(" "));
  if (book.language === "Malayalam") {
    if (book.workType === "translation" || /\b(translat(?:ion|ed)|translated from)\b|വിവർത്തന/u.test(context)) hints.push("malayalam literature");
    else if (book.workType === "biography" || /\b(autobiography|biography|memoir)\b|ആത്മകഥ|ജീവചരിത്രം/u.test(context)) hints.push("malayalam autobiography");
    else if (book.workType === "fiction" || /\b(novel|fiction|short stor(y|ies))\b|നോവൽ|കഥകൾ/u.test(context)) hints.push("malayalam fiction");
    else if (book.workType === "poetry" || /\b(poetry|poem|poems)\b|കവിത/u.test(context)) hints.push("malayalam poetry");
    else if (book.workType === "drama" || /\b(drama|play|plays)\b|നാടകം/u.test(context)) hints.push("malayalam drama");
    else if (book.workType === "essays" || /\b(essay|essays)\b|ലേഖന/u.test(context)) hints.push("malayalam essays");
    else if (/\bliterature\b|സാഹിത്യം/u.test(context)) hints.push("malayalam literature");
  }
  if (book.language === "English" && book.workType === "biography") hints.push("biography");
  if (book.language === "Tamil" && (book.workType || /\b(literature|fiction|poetry|novel|drama|essays?)\b|தமிழ்/u.test(context))) hints.push("tamil literature");
  if (book.language === "Hindi" && (book.workType === "essays" || /\b(essay|essays)\b/u.test(context))) hints.push("hindi essays");
  else if (book.language === "Hindi" && (book.workType || /\b(literature|fiction|poetry|novel|drama)\b|हिंदी/u.test(context))) hints.push("hindi literature");
  if (book.language === "Bengali" && (book.workType || /\b(literature|fiction|poetry|novel|drama|essays?)\b|বাংলা/u.test(context))) hints.push("bengali literature");
  return hints;
}

// Batch rows with a subject are classified locally (lookup = false); the rest are looked up.
// book.basis, needsForm, sharedTitle and lookupFailed tell the batch table what happened.
async function classifyBook(book, { batch = false, lookup = !batch, setProgress = () => {}, choice = null, back = null, skipChoices = false } = {}) {
  const enteredIsbn = book.isbn.replace(/[\s-]/g, "").toUpperCase();
  const isbn = enteredIsbn ? validIsbn(enteredIsbn) : "";
  book.isbn = isbn ? enteredIsbn : "";
  if (!book.subject && !book.title && !isbn) {
    if (enteredIsbn) {
      renderEmpty("Check the ISBN", "Enter a valid 10- or 13-character ISBN, or search by subject or title.");
      isbnInput.closest("details").open = true;
      isbnInput.focus();
    } else {
      renderEmpty("Enter a subject, title or ISBN", "A title with its author, or an ISBN, finds the book in library catalogues.");
      titleInput.focus();
    }
    return;
  }
  const notice = enteredIsbn && !isbn ? "The ISBN entered is not valid, so it was ignored." : "";

  if (!batch) {
    await Promise.all([loadDeweySummaries(), loadHistoricalIndex(), window.DDCLibraryReference.load(), window.DDCOCLCReference.load()]);
  }

  const documented = !book.subject && !choice && documentedTitle(book, isbn);
  if (documented) {
    renderResults(book, documented.ranked, documented.note, { notice });
    return;
  }

  let isbnCandidates = [], titleCandidates = [], recordSubjects = [], lookupFailed = false;
  const online = lookup && !window.ddcSkipRemoteLookup;
  const author = { name: book.author.split(/;|,(?=.*,)/)[0].trim(), key: "" };
  const typedAuthor = author.name;
  let workLanguages = [], askForm = false;

  // A title alone: find the book first, then ask catalogues about all its editions.
  if (online && !isbn && !book.subject && !choice && !skipChoices) {
    setProgress("Finding the book…");
    try {
      const found = await findBooks(book);
      if (batch) {
        const match = chooseForBatch(book, found);
        choice = match.choice;
        book.sharedTitle = match.shared;
      } else if (found.choices.length === 1 && found.choices[0].exact) choice = found.choices[0];
      else if (found.choices.length) {
        renderBookChoices(book, found);
        return;
      }
    } catch (error) {
      book.lookupFailed = true;
      console.warn("Title search unavailable; trying the other sources.", error);
    }
  }
  if (choice) {
    setProgress("Checking library catalogues…");
    await checkEditions(choice).catch(error => console.warn("Edition lookup unavailable.", error));
    book.matched = [choice.title, choice.authors.slice(0, 3).join(", ")].filter(Boolean).join(" — ") +
      (Number.isFinite(choice.year) ? " (" + choice.year + ")" : "");
    book.typedTitle = book.title;
    book.typedAuthor = book.author;
    book.title = choice.title;
    book.author = choice.authors.join(", ") || book.author;
    author.name = choice.authors[0] || author.name;
    author.key = choice.authorKey;
    workLanguages = choice.languages;
    recordSubjects = choice.subjects;
    titleCandidates = catalogueCandidates(choice.evidence, "Title and author in catalogue record");
  } else if (online) {
    if (isbn) {
      setProgress("Checking ISBN…");
      const found = await findIsbnEvidence(isbn);
      book.title ||= found.title;
      book.author ||= found.author;
      isbnCandidates = found.candidates;
      recordSubjects = found.subjects;
      author.name ||= found.author.split(", ")[0];
      author.key = found.authorKey;
      workLanguages = found.languages;
      lookupFailed = !found.reachable;
    }
    if (book.title && !isbnCandidates.length && !skipChoices) {
      setProgress("Searching catalogue records…");
      try {
        if (!book.subject && !isbn) {
          // Open Library does not have it; try the libraries' own title indexes.
          const found = await bookCatalogues.lookup({ title: book.title.slice(0, 180), author: book.author });
          titleCandidates = catalogueCandidates(recordEvidence(found.records), "Title and author in catalogue record");
        }
        const record = titleCandidates.length ? null : await lookupTitle(book);
        if (!titleCandidates.length) titleCandidates = catalogueCandidates(openLibraryEvidence(record), "Title and author in catalogue record");
        if (!recordSubjects.length) recordSubjects = record?.subject || [];
      } catch (error) {
        console.warn("Title metadata lookup unavailable; using the local subject guide.", error);
      }
    }
    if (!book.subject && !isbnCandidates.length && !titleCandidates.length && !recordSubjects.length) {
      try {
        const record = book.title ? await lookupGoogleBooksByTitle(book) : await lookupGoogleBooks(isbn);
        if (record) {
          book.title ||= record.title;
          book.author ||= record.author_name.join(", ");
          recordSubjects = record.subject;
        }
      } catch (error) {
        console.warn("Google Books metadata lookup unavailable.", error);
      }
    }
  }

  if ((online || choice) && !book.subject && !isbnCandidates.length && !titleCandidates.length) {
    setProgress("Checking the author…");
    const built = await literatureNumbers(book, author, recordSubjects, workLanguages, typedAuthor);
    if (built.length) {
      book.basis = "built";
      renderResults(book, built, "", { notice });
      // An assumed form can be corrected with the same buttons.
      appendBookActions(book, { choice, back, skipChoices }, Boolean(book.assumedForm));
      return;
    }
    askForm = Boolean(author.name) && !book.workType;
    book.needsForm = askForm;
  }
  if ((online || choice) && !book.subject) {
    if (isbnCandidates.length) isbnCandidates = await settleLiterature(isbnCandidates, book, author, recordSubjects, workLanguages, typedAuthor);
    else titleCandidates = await settleLiterature(titleCandidates, book, author, recordSubjects, workLanguages, typedAuthor);
  }

  // A supplied subject always wins over subjects copied from a catalogue record.
  const subject = book.subject || recordSubjects.slice(0, 20).join(" ");
  const { ranked, summaryMatches } = DDCClassification.classify(SUBJECT_RULES, deweySummaryRules, {
    subject,
    fallbackText: subject ? "" : book.title,
    hints: book.subject ? [] : languageHints(book),
    form: literaryNumber(book.language, book.workType)
  });
  const allRules = [...SUBJECT_RULES, ...deweySummaryRules];
  const relateByMeaning = excluded => {
    const text = (book.subject || subject || book.title).slice(0, 300);
    if (!batch && text) suggestByMeaning(text, book, allRules, excluded);
  };

  // An exact ISBN identifies the book itself, so its recorded numbers lead.
  if (isbnCandidates.length) {
    const numbers = new Set(isbnCandidates.map(item => item.number));
    const fromSubject = book.subject ? ranked.filter(item => !numbers.has(item.number)) : [];
    renderResults(book, [...isbnCandidates, ...fromSubject], "Found by ISBN. These numbers come from catalogue records, not from the local subject guide.", { notice });
    return;
  }
  if (!book.subject && titleCandidates.length) {
    book.basis = "record";
    renderResults(book, titleCandidates, choice ? "Numbers that libraries recorded for this book, across its editions." : "Matching title record. Confirm that it is the same work and edition.", { notice });
    appendBookActions(book, { choice, back });
    return;
  }

  book.basis = book.subject ? "subject" : recordSubjects.length ? "headings" : "title";
  const addActions = () => appendBookActions(book, { choice, back, skipChoices }, askForm);
  const options = { notice, titleCandidates };
  const isHeading = rule => DDCClassification.sameConcept(rule.heading, subject);
  const known = ranked.some(isHeading) || summaryMatches.some(isHeading) || ranked[0]?.literaryForm;
  const refines = matches => ranked.length && matches.every(item =>
    item.number.startsWith(ranked[0].number + (ranked[0].number.includes(".") ? "" : ".")) ||
    (ranked[0].number === "340" && item.number.startsWith("34")));

  const oclcMatches = window.DDCOCLCReference.search(window.DDCOCLCReference.entries, subject);
  if (!known && oclcMatches.length && (!ranked.length || refines(oclcMatches))) {
    renderResults(book, oclcMatches, "", options);
    addActions();
    relateByMeaning(oclcMatches);
    return;
  }
  const libraryMatches = window.DDCLibraryReference.search(window.DDCLibraryReference.entries, subject);
  if (!known && libraryMatches.length && (!ranked.length || refines(libraryMatches))) {
    renderResults(book, libraryMatches, "", options);
    addActions();
    return;
  }
  const historicalMatches = DDCHistorical.search(historicalIndexEntries, subject);
  if (!known && !ranked.length && historicalMatches.length) {
    renderResults(book, historicalMatches, "", options);
    addActions();
    return;
  }

  if (!ranked.length) {
    if (titleCandidates.length) {
      renderResults(book, titleCandidates, "The local guide has no match for this subject. These numbers are recorded for a matching title.", { notice });
      return;
    }
    const related = DDCClassification.relatedTopics(allRules, subject || book.title);
    // A heading shared by several classes still lists each of them.
    if (!summaryMatches.length || (related.length > 1 && !summaryMatches.some(isHeading))) {
      if (lookupFailed && !subject && !book.title) {
        renderEmpty("Catalogue lookup unavailable", "Try the ISBN again or enter a subject to search the local guide.");
        return;
      }
      renderRelatedTopics(book, related, batch);
      addActions();
      relateByMeaning(related);
      return;
    }
  }
  const borrowed = !book.subject && recordSubjects.length
    ? "You did not enter a subject, so this uses subject headings from a catalogue record. Add a subject for a better suggestion." : "";
  renderResults(book, ranked.length ? ranked : summaryMatches, borrowed, {
    ...options,
    summaryMatches: ranked.length ? summaryMatches.filter(rule => !ranked.slice(0, 4).some(item => item.number === rule.number)) : [],
    historicalMatches
  });
  addActions();
  relateByMeaning([...ranked, ...summaryMatches]);
}

let searchBusy = false;
async function runSearch(book, options = {}) {
  if (searchBusy || window.ddcBatchMode) return;
  searchBusy = true;
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButton = submitButton.innerHTML;
  submitButton.disabled = true;
  results.setAttribute("aria-busy", "true");
  window.DDCSubjectCatalogueUI?.search(book);
  try {
    await classifyBook(book, { ...options, setProgress: text => { submitButton.textContent = text; } });
  } catch (error) {
    console.error("Search failed.", error);
    renderEmpty("The search could not finish", "Please try again. If it keeps failing, reload the page.");
  } finally {
    results.removeAttribute("aria-busy");
    submitButton.innerHTML = originalButton;
    submitButton.disabled = false;
    searchBusy = false;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const selectedLabel = select => select.value ? select.selectedOptions[0]?.textContent || "" : "";
  const book = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    subject: subjectInput.value.trim(),
    language: languageInput.value,
    workType: workTypeInput.value,
    audience: audienceInput.value,
    approach: approachInput.value,
    workTypeLabel: selectedLabel(workTypeInput),
    audienceLabel: selectedLabel(audienceInput),
    approachLabel: selectedLabel(approachInput),
    isbn: isbnInput.value.trim()
  };
  runSearch(book);
});

document.querySelector('.top-link[href="#about"]').addEventListener("click", () => {
  document.querySelector("#about").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
});

document.querySelectorAll(".sample-pill").forEach(button => {
  button.addEventListener("click", () => {
    if (form.querySelector('button[type="submit"]').disabled) return;
    form.reset();
    isbnInput.setCustomValidity("");
    titleInput.value = button.dataset.title || "";
    authorInput.value = button.dataset.author || "";
    languageInput.value = button.dataset.language || "";
    subjectInput.value = button.dataset.subject || "";
    if (button.dataset.worktype) {
      workTypeInput.value = button.dataset.worktype;
    }
    form.requestSubmit();
  });
});

// -----------------------------------------------------------------------------
// Service Worker Registration (PWA Offline Support)
// -----------------------------------------------------------------------------
const installButton = document.querySelector("#install-app");
const installHelp = document.querySelector("#install-help");
const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const mobileVisitor = appleMobile || /Android|Mobile/i.test(navigator.userAgent) ||
  navigator.userAgentData?.mobile === true;
const standalone = matchMedia("(display-mode: standalone)");

if (installButton && mobileVisitor && !standalone.matches && !navigator.standalone) {
  let installPrompt;
  installButton.hidden = false;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = undefined;
    installButton.hidden = true;
  });
  standalone.addEventListener("change", event => {
    if (event.matches) installButton.hidden = true;
  });

  const showInstallHelp = () => {
    installHelp.querySelector("#install-help-steps").textContent = appleMobile
      ? "In Safari, tap Share, then Add to Home Screen. If you see Open as Web App, leave it on, then tap Add."
      : "Open your browser menu and choose Install app or Add to Home screen.";
    installHelp.showModal();
  };
  installButton.addEventListener("click", async () => {
    if (!installPrompt) {
      showInstallHelp();
      return;
    }
    const prompt = installPrompt;
    installPrompt = undefined;
    installButton.disabled = true;
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") installButton.hidden = true;
    } catch {
      showInstallHelp();
    } finally {
      installButton.disabled = false;
    }
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(err => {
      console.warn("ServiceWorker registration skipped:", err);
    });
  });
}

// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// Three-level decimal subject browser — sourced from the public-domain FDC dataset.
const toggleBrowserBtn = document.querySelector("#toggle-browser-btn");
const browserContent = document.querySelector("#browser-content");
const browserToggleText = document.querySelector("#browser-toggle-text");
const browserToggleArrow = document.querySelector("#browser-toggle-arrow");
const ddcTree = document.querySelector("#ddc-tree");
const ddcBrowserStatus = document.querySelector("#ddc-browser-status");

function parseFdcHierarchy(source) {
  const roots = [];
  const stack = [];
  source.split(/\r?\n/).forEach(line => {
    const match = line.match(/^( *)(\d{3})\s+(.+?)\s*$/);
    if (!match) return;
    const depth = match[1].length;
    if (depth > 2) return;
    const node = { code: match[2], title: match[3], children: [] };
    if (depth === 0) {
      roots.push(node);
      stack[0] = node;
    } else if (depth === 1 && stack[0]) {
      stack[0].children.push(node);
      stack[1] = node;
    } else if (depth === 2 && stack[1]) {
      stack[1].children.push(node);
    }
  });
  return roots;
}

function createFdcNumberButton(node) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ddc-section-number";
  const number = document.createElement("strong");
  number.textContent = node.code;
  const label = document.createElement("small");
  label.textContent = node.title;
  button.append(number, label);
  button.title = node.code + " — " + node.title + ". Click to copy.";
  button.setAttribute("aria-label", node.code + " — " + node.title + ". Copy number.");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(node.code);
      if (ddcBrowserStatus) ddcBrowserStatus.textContent = "Copied " + node.code + " — " + node.title;
    } catch (_) {
      if (ddcBrowserStatus) ddcBrowserStatus.textContent = node.code + " — " + node.title + ". Clipboard unavailable.";
    }
  });
  return button;
}

function renderFdcBrowser(classes) {
  if (!ddcTree) return;
  const fragment = document.createDocumentFragment();
  classes.forEach(mainClass => {
    const mainDetails = document.createElement("details");
    mainDetails.className = "ddc-level ddc-main-level";
    const mainSummary = document.createElement("summary");
    mainSummary.className = "ddc-level-summary ddc-main-summary";
    const mainCode = document.createElement("span");
    mainCode.className = "ddc-code ddc-main-code";
    mainCode.textContent = mainClass.code;
    const mainText = document.createElement("span");
    mainText.className = "ddc-level-text";
    const mainTitle = document.createElement("strong");
    mainTitle.textContent = mainClass.title;
    const mainDescription = document.createElement("small");
    mainDescription.textContent = mainClass.children.length + " listed divisions";
    mainText.append(mainTitle, mainDescription);
    const mainChevron = document.createElement("span");
    mainChevron.className = "ddc-chevron";
    mainChevron.setAttribute("aria-hidden", "true");
    mainChevron.textContent = "＋";
    mainSummary.append(mainCode, mainText, mainChevron);
    mainDetails.append(mainSummary);

    const divisions = document.createElement("div");
    divisions.className = "ddc-division-list";
    mainClass.children.forEach(division => {
      const divisionDetails = document.createElement("details");
      divisionDetails.className = "ddc-level ddc-division-level";
      const divisionSummary = document.createElement("summary");
      divisionSummary.className = "ddc-level-summary ddc-division-summary";
      const divisionCode = document.createElement("span");
      divisionCode.className = "ddc-code";
      divisionCode.textContent = division.code;
      const divisionText = document.createElement("span");
      divisionText.className = "ddc-level-text";
      const divisionTitle = document.createElement("strong");
      divisionTitle.textContent = division.title;
      const divisionNote = document.createElement("small");
      divisionNote.textContent = division.children.length
        ? division.children.length + " listed sections"
        : "No further sections listed in this dataset";
      divisionText.append(divisionTitle, divisionNote);
      const chevron = document.createElement("span");
      chevron.className = "ddc-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "＋";
      divisionSummary.append(divisionCode, divisionText, chevron);
      divisionDetails.append(divisionSummary);

      if (division.children.length) {
        const sections = document.createElement("div");
        sections.className = "ddc-section-grid";
        division.children.forEach(section => sections.appendChild(createFdcNumberButton(section)));
        divisionDetails.appendChild(sections);
      }
      divisions.appendChild(divisionDetails);
    });
    mainDetails.appendChild(divisions);
    fragment.appendChild(mainDetails);
  });
  ddcTree.replaceChildren(fragment);
}

async function buildDdcBrowser() {
  if (!ddcTree) return;
  try {
    const response = await fetch("./fdc.txt");
    if (!response.ok) throw new Error("Could not load subject data");
    const source = await response.text();
    const classes = parseFdcHierarchy(source);
    if (!classes.length) throw new Error("No subject records found");
    renderFdcBrowser(classes);
    if (ddcBrowserStatus) ddcBrowserStatus.textContent =
      "Loaded " + classes.length + " main classes from the public-domain Free Decimal Correspondence (FDC). This is DDC-compatible reference data, not an official DDC schedule.";
  } catch (error) {
    if (ddcBrowserStatus) ddcBrowserStatus.textContent = "Subject data could not be loaded. Please refresh while online.";
  }
}

if (toggleBrowserBtn && browserContent) {
  toggleBrowserBtn.addEventListener("click", () => {
    const isOpening = browserContent.hidden;
    browserContent.hidden = !isOpening;
    toggleBrowserBtn.setAttribute("aria-expanded", String(isOpening));
    if (browserToggleText) browserToggleText.textContent = isOpening ? "Collapse browser" : "Explore subjects";
    if (browserToggleArrow) browserToggleArrow.textContent = isOpening ? "↑" : "↓";
  });
}

if (ddcTree) {
  buildDdcBrowser();
  ddcTree.addEventListener("toggle", event => {
    if (!(event.target instanceof HTMLDetailsElement)) return;
    const chevron = event.target.querySelector(":scope > summary .ddc-chevron");
    if (chevron) chevron.textContent = event.target.open ? "−" : "＋";
  }, true);
}

// Live ISBN Barcode Scanner (Webcam / Mobile Camera)
// -----------------------------------------------------------------------------
const scanIsbnBtn = document.querySelector("#scan-isbn-btn");
const scannerModal = document.querySelector("#scanner-modal");
const closeScannerBtn = document.querySelector("#close-scanner-btn");
const scannerVideo = document.querySelector("#scanner-video");
const scannerStatus = document.querySelector("#scanner-status");
let activeScannerStream = null;
let scannerLoopId = null;

function playScanBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch (_) {}
}

let scannerAttempt = 0;
function stopScanner() {
  scannerAttempt++;
  if (scannerLoopId) {
    cancelAnimationFrame(scannerLoopId);
    scannerLoopId = null;
  }
  if (activeScannerStream) {
    activeScannerStream.getTracks().forEach(track => track.stop());
    activeScannerStream = null;
  }
  if (scannerVideo) scannerVideo.srcObject = null;
  if (scannerModal && !scannerModal.hidden) {
    document.querySelector(".page-shell").inert = false;
    scannerModal.hidden = true;
    scannerModal.style.display = "none";
    scanIsbnBtn.focus();
  }
}

if (scannerModal) document.body.append(scannerModal);

async function startScanner() {
  if (!scannerModal || !scannerVideo) return;
  const attempt = ++scannerAttempt;
  scannerModal.hidden = false;
  scannerModal.style.display = "grid";
  document.querySelector(".page-shell").inert = true;
  closeScannerBtn.focus();
  if (scannerStatus) scannerStatus.textContent = "Accessing camera…";

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (scannerStatus) scannerStatus.textContent = "Camera access is not supported by your browser.";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }
    });
    if (attempt !== scannerAttempt) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    activeScannerStream = stream;
    scannerVideo.srcObject = stream;
    await scannerVideo.play();
    if (attempt !== scannerAttempt) return;
    if (scannerStatus) scannerStatus.textContent = "Align ISBN barcode within the frame…";

    if ("BarcodeDetector" in window) {
      const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "code_128"] });
      async function detectFrame() {
        if (!activeScannerStream) return;
        try {
          const barcodes = await detector.detect(scannerVideo);
          if (attempt !== scannerAttempt) return;
          if (barcodes && barcodes.length > 0) {
            const rawVal = barcodes[0].rawValue.replace(/[\s-]/g, "");
            if (!validIsbn(rawVal)) {
              if (scannerStatus) scannerStatus.textContent = "That barcode is not an ISBN. Try the one starting with 978 or 979.";
            } else {
              playScanBeep();
              isbnInput.value = rawVal;
              stopScanner();
              form.requestSubmit();
              return;
            }
          }
        } catch (_) {}
        scannerLoopId = requestAnimationFrame(detectFrame);
      }
      scannerLoopId = requestAnimationFrame(detectFrame);
    } else {
      if (scannerStatus) scannerStatus.textContent = "Camera active. Native BarcodeDetector not available in this browser.";
    }
  } catch (err) {
    if (attempt !== scannerAttempt) return;
    console.warn("Camera access denied or unavailable:", err);
    if (scannerStatus) scannerStatus.textContent = "Camera permission denied or camera not found.";
  }
}

if (scanIsbnBtn) scanIsbnBtn.addEventListener("click", startScanner);
if (closeScannerBtn) closeScannerBtn.addEventListener("click", stopScanner);

window.addEventListener("keydown", event => {
  if (event.key === "Tab" && scannerModal && !scannerModal.hidden) {
    event.preventDefault();
    closeScannerBtn.focus();
    return;
  }
  if (event.key === "Escape" && scannerModal && !scannerModal.hidden) {
    stopScanner();
    return;
  }
  if (event.key === "/" && document.activeElement === document.body) {
    event.preventDefault();
    titleInput.focus();
    titleInput.select();
  } else if (event.key === "Escape") {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      document.activeElement.blur();
    }
  }
});

renderDecisionHistory();

const workspaceMenu = document.querySelector("#menu-toggle");
workspaceMenu.addEventListener("click", () => {
  workspaceMenu.setAttribute("aria-expanded", String(workspaceMenu.getAttribute("aria-expanded") !== "true"));
});
document.querySelector("#workspace-nav").addEventListener("click", event => {
  if (event.target.closest("a")) workspaceMenu.setAttribute("aria-expanded", "false");
});


const connectionStatus = document.querySelector("#connection-status");
function updateConnectionStatus() {
  connectionStatus.hidden = navigator.onLine;
  connectionStatus.textContent = navigator.onLine ? "" : "Offline. Subject search is available. Catalogue lookup needs a connection.";
}
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();
