const axios = require('axios');
const xml2js = require('xml2js');

// In-memory cache
let cache = {
    data: null,
    timestamp: null,
    TTL: 60 * 60 * 1000 // 1 hour
};

// PIB RSS Feed URL (main feed - all ministries)
const PIB_RSS_URL = 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3';

// Sector keyword mapping
const SECTOR_KEYWORDS = {
    farming: [
        'agriculture', 'farmer', 'kisan', 'crop', 'farming', 'pm-kisan', 'fasal',
        'irrigation', 'soil', 'fertilizer', 'fisheries', 'animal husbandry', 'dairy',
        'horticulture', 'agri', 'कृषि', 'किसान', 'फसल', 'सिंचाई', 'पशुपालन',
        'मत्स्यपालन', 'उर्वरक', 'बागवानी', 'कृषक'
    ],
    education: [
        'education', 'scholarship', 'school', 'college', 'university', 'students',
        'skill development', 'apprenticeship', 'midday meal', 'diksha', 'nyps',
        'शिक्षा', 'छात्र', 'विद्यालय', 'विश्वविद्यालय', 'कौशल', 'छात्रवृत्ति',
        'महाविद्यालय', 'शैक्षणिक', 'प्रशिक्षण', 'युवा', 'खेल', 'एनवाईपीएस'
    ],
    financial: [
        'jan dhan', 'mudra', 'finance', 'bank', 'loan', 'insurance', 'msme',
        'startup', 'credit', 'subsidy', 'tax', 'gst', 'budget', 'rupee',
        'वित्त', 'बैंक', 'ऋण', 'बीमा', 'सब्सिडी', 'जन धन', 'मुद्रा', 'कर',
        'रुपये', 'आर्थिक', 'वित्तीय', 'बजट', 'निवेश', 'व्यापार', 'उद्योग'
    ],
    development: [
        'development', 'rural', 'infrastructure', 'housing', 'smart city', 'urban',
        'road', 'highway', 'railway', 'construction', 'swachh', 'jal jeevan',
        'विकास', 'ग्रामीण', 'बुनियादी', 'आवास', 'सड़क', 'रेलवे', 'रेल',
        'राजमार्ग', 'निर्माण', 'स्वच्छ', 'जल', 'शक्ति', 'ऊर्जा', 'परिवहन',
        'हाईवे', 'पोर्टल', 'डिजिटल', 'प्रिज्म', 'आरओबी'
    ],
    health: [
        'health', 'ayushman', 'hospital', 'medical', 'vaccine', 'nutrition',
        'sanitation', 'medicine', 'wellness', 'nhm', 'doctor', 'drug', 'pharma',
        'स्वास्थ्य', 'अस्पताल', 'चिकित्सा', 'दवा', 'टीका', 'पोषण', 'आयुष',
        'आयुर्वेद', 'स्टेंट', 'औषधि', 'रोगी', 'उपचार', 'रसायन', 'चिकित्सक'
    ],
    women: [
        'women', 'mahila', 'beti', 'maternity', 'self help group', 'shg',
        'gender', 'girl child', 'ujjwala', 'empowerment',
        'महिला', 'बेटी', 'मातृत्व', 'लिंग', 'स्वयं सहायता', 'सशक्तिकरण',
        'महिलाओं', 'बालिका', 'नारी', 'बाल', 'आंगनवाड़ी'
    ]
};

// Fetch and parse PIB RSS
async function fetchPIBFeed() {
    const response = await axios.get(PIB_RSS_URL, {
        timeout: 10000,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; IndiaSchemes/1.0)' }
    });

    const parser = new xml2js.Parser({ explicitArray: false });
    const result = await parser.parseStringPromise(response.data);
    const items = result.rss.channel.item;

    if (!items) return [];
    const itemList = Array.isArray(items) ? items : [items];

    return itemList.map(item => ({
        title: item.title || '',
        link: item.link || '',
        description: item.description || item.title || '',
        pubDate: item.pubDate || new Date().toISOString()
    }));
}

// Get all feed items (with cache)
async function getAllSchemes() {
    const now = Date.now();
    if (cache.data && cache.timestamp && (now - cache.timestamp) < cache.TTL) {
        return cache.data;
    }

    const items = await fetchPIBFeed();
    cache.data = items;
    cache.timestamp = now;
    return items;
}

// Filter schemes by sector using keywords
async function getSchemesBySector(sector) {
    const allItems = await getAllSchemes();
    const keywords = SECTOR_KEYWORDS[sector] || [];

    if (!keywords.length) return allItems;

    return allItems.filter(item => {
        const text = (item.title + ' ' + item.description).toLowerCase();
        return keywords.some(kw => text.includes(kw.toLowerCase()));
    });
}

// Get all schemes organized by sector
async function getAllSectorSchemes() {
    const allItems = await getAllSchemes();
    const result = {};

    for (const [sector, keywords] of Object.entries(SECTOR_KEYWORDS)) {
        result[sector] = allItems.filter(item => {
            const text = (item.title + ' ' + item.description).toLowerCase();
            return keywords.some(kw => text.includes(kw.toLowerCase()));
        });

        // FALLBACK: If strict keyword matching yields 0 results today,
        // provide the latest 6 general news items so the UI card isn't empty.
        if (result[sector].length === 0) {
            result[sector] = allItems.slice(0, 6);
        }
    }

    // Also include "all" bucket — recent 20 items
    result['all'] = allItems.slice(0, 20);

    return result;
}

module.exports = { getSchemesBySector, getAllSectorSchemes, getAllSchemes };
