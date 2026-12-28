import type { Language } from '../i18n';
import type { TechniqueId } from '../math';

export interface LearnEntry {
  techniqueId: TechniqueId;
  rule: Record<Language, string>;
  formula: string;
  whenToUse: Record<Language, string>;
  limitations: Record<Language, string>;
  mistakes: Record<Language, string[]>;
  exampleInput: { a: number; b?: number; base?: number };
  exampleLabel: string;
  exampleWalkthrough: Record<Language, string[]>;
}

export const LEARN_ENTRIES: LearnEntry[] = [
  {
    techniqueId: 'nikhilam',
    formula: '(B + d₁)(B + d₂) = B·(B + d₁ + d₂) + d₁·d₂',
    rule: {
      en: 'Pick a power-of-10 base B close to both numbers. Find signed deviations d₁ = a − B and d₂ = b − B. The left part is a + d₂ (same as b + d₁), and the right part is d₁ × d₂ occupying log₁₀(B) digit places.',
      te: 'రెండు సంఖ్యలకు దగ్గరగా ఉన్న 10 ఘాతం ఆధారం B ఎంచుకోండి. విచలనాలు d₁ = a − B, d₂ = b − B కనుగొనండి. ఎడమ భాగం a + d₂ (b + d₁ తో సమానం), కుడి భాగం d₁ × d₂ (log₁₀(B) అంకెల వెడల్పులో).',
    },
    whenToUse: {
      en: 'Best when both numbers are within roughly 15% of 10, 100, 1,000, or 10,000 (for example, 97 × 96, 104 × 107, or 98 × 103).',
      te: 'రెండు సంఖ్యలు 10, 100, 1,000 లేదా 10,000 కు సుమారు 15% దగ్గరగా ఉన్నప్పుడు అత్యుత్తమం (ఉదా. 97 × 96, 104 × 107, 98 × 103).',
    },
    limitations: {
      en: 'Still algebraically exact for distant numbers, but deviations become large—so multiplying d₁ × d₂ offers no mental shortcut over Urdhva Tiryagbhyam.',
      te: 'దూరపు సంఖ్యలకూ బీజగణితంగా ఖచ్చితమే, కానీ విచలనాలు పెద్దవిగా మారుతాయి—అప్పుడు ఊర్ధ్వ తిర్యగ్భ్యామ్ సులభంగా ఉంటుంది.',
    },
    mistakes: {
      en: [
        'Forgetting to zero-pad the right part (e.g. writing 99 × 98 as 972 instead of 9702).',
        'Ignoring the negative sign when one number is below base and the other is above base (you must borrow from the left part).',
        'Forgetting to carry extra digits when d₁ × d₂ ≥ B (e.g. 88 × 87 has right part 156, carry 1 into 75 → 7656).',
      ],
      te: [
        'కుడి భాగంలో సున్నాలను పూరించడం మర్చిపోవడం (ఉదా. 99 × 98 ని 9702 కు బదులుగా 972 రాయడం).',
        'ఒక సంఖ్య ఆధారం కంటే తక్కువ, మరొకటి ఎక్కువ ఉన్నప్పుడు రుణాత్మక గుర్తును విస్మరించడం (ఎడమ భాగం నుండి అప్పు తీసుకోవాలి).',
        'd₁ × d₂ ≥ B అయినప్పుడు శేషాన్ని ఎడమ వైపు కలపడం మర్చిపోవడం (ఉదా. 88 × 87 → 75 | 156 → 7656).',
      ],
    },
    exampleInput: { a: 98, b: 103, base: 100 },
    exampleLabel: '98 × 103',
    exampleWalkthrough: {
      en: [
        'Base = 100 (2 digits on right). Deviations: −2 and +3.',
        'Left = 98 + 3 = 101. Right = (−2) × (+3) = −6.',
        'Borrow 1 base (100) from 101 → 100 | (100 − 6) = 100 | 94 = 10,094.',
      ],
      te: [
        'ఆధారం = 100 (కుడి వైపు 2 అంకెలు). విచలనాలు: −2 మరియు +3.',
        'ఎడమ = 98 + 3 = 101. కుడి = (−2) × (+3) = −6.',
        '101 నుండి 1 ఆధారం (100) అప్పు తీసుకుంటే 100 | (100 − 6) = 100 | 94 = 10,094.',
      ],
    },
  },
  {
    techniqueId: 'urdhva',
    formula: 'Column k = Σ aᵢ · bₖ₋ᵢ  (with base-10 carry)',
    rule: {
      en: 'Zero-pad both numbers to the same length n. Moving from right to left across 2n − 1 columns, multiply digits vertically and crosswise, sum the products in each column plus any incoming carry, write the units digit, and carry the rest.',
      te: 'రెండు సంఖ్యలను సమాన పొడవు n కు సున్నాలతో అమర్చండి. కుడి నుండి ఎడమకు 2n − 1 కాలమ్‌లలో నిలువు మరియు అడ్డ గుణకారాల మొత్తానికి మునుపటి శేషం కలిపి, ఒకట్ల అంకె రాసి మిగిలినది శేషంగా పంపండి.',
    },
    whenToUse: {
      en: 'Universal multiplication method—works for any pair of integers, especially 2×2 and 3×3 numbers that are not near a power of 10.',
      te: 'సార్వత్రిక గుణకార పద్ధతి—ఆధారాలకు దగ్గర లేని 2×2 మరియు 3×3 సంఖ్యలకు ప్రత్యేకంగా ఉపయోగపడుతుంది.',
    },
    limitations: {
      en: 'For 4+ digit numbers, column sums contain 4+ products; mental working memory grows quickly, so tracking carries on paper helps.',
      te: '4+ అంకెల సంఖ్యలకు ప్రతి కాలమ్‌లో ఎక్కువ లబ్దాలు ఉంటాయి—శేషాలను గుర్తుంచుకోవడానికి రాత సహాయం ఉపయోగకరంగా ఉంటుంది.',
    },
    mistakes: {
      en: [
        'Missing a pair in the middle crosswise column of 3×3 multiplication (there are 3 products: a₂b₀ + a₁b₁ + a₀b₂).',
        'Forgetting to add the incoming carry from the previous column before splitting into digit and next carry.',
        'Not zero-padding unequal lengths (e.g. 123 × 45 must be treated as 123 × 045).',
      ],
      te: [
        '3×3 మధ్య కాలమ్‌లో ఒక జతను మర్చిపోవడం (మూడు లబ్దాలు: a₂b₀ + a₁b₁ + a₀b₂).',
        'మునుపటి కాలమ్ శేషాన్ని కలపడం మర్చిపోవడం.',
        'వేరువేరు పొడవులు ఉన్నప్పుడు సున్నా చేర్చకపోవడం (ఉదా. 123 × 045 గా అమర్చాలి).',
      ],
    },
    exampleInput: { a: 23, b: 47 },
    exampleLabel: '23 × 47',
    exampleWalkthrough: {
      en: [
        'Units: 3 × 7 = 21 → write 1, carry 2.',
        'Crosswise: 2×7 + 3×4 = 14 + 12 = 26; plus carry 2 = 28 → write 8, carry 2.',
        'Tens: 2 × 4 = 8; plus carry 2 = 10 → write 10. Result: 1,081.',
      ],
      te: [
        'ఒకట్లు: 3 × 7 = 21 → 1 రాసి, శేషం 2.',
        'అడ్డ గుణకారం: 2×7 + 3×4 = 26; శేషం 2 తో 28 → 8 రాసి, శేషం 2.',
        'పదులు: 2 × 4 = 8; శేషం 2 తో 10 → ఫలితం: 1,081.',
      ],
    },
  },
  {
    techniqueId: 'square_ending_5',
    formula: '(10p + 5)² = 100 · p(p + 1) + 25',
    rule: {
      en: 'Remove the trailing 5 to get prefix p. Multiply p by (p + 1) and append 25 to the right. Algebraically, (10p + 5)² = 100p² + 100p + 25 = 100p(p + 1) + 25.',
      te: 'చివరి 5 తీసేసి ముందు భాగం p పొందండి. p × (p + 1) లెక్కించి కుడి వైపు 25 చేర్చండి. బీజగణితంగా (10p + 5)² = 100p(p + 1) + 25.',
    },
    whenToUse: {
      en: 'Whenever squaring any integer ending in 5 (like 25², 75², 105², 195²).',
      te: '5 తో ముగిసే ఏ సంఖ్యనైనా వర్గీకరించేటప్పుడు (ఉదా. 25², 75², 105², 195²).',
    },
    limitations: {
      en: 'Only applies to squaring numbers whose last digit is 5. Cannot be used for 25 × 35 without modification.',
      te: '5 తో ముగిసే సంఖ్యల వర్గాలకు మాత్రమే వర్తిస్తుంది. వేరువేరు సంఖ్యల గుణకారానికి (25 × 35) నేరుగా వర్తించదు.',
    },
    mistakes: {
      en: [
        'Multiplying p by p instead of p by (p + 1).',
        'Forgetting that 25 always occupies 2 digits at the end (e.g. 95² = 9025, not 925).',
      ],
      te: [
        'p ని (p + 1) తో కాకుండా p తోనే గుణించడం.',
        'చివర 25 రెండు స్థానాలను ఆక్రమిస్తుందని మర్చిపోవడం (95² = 9025, 925 కాదు).',
      ],
    },
    exampleInput: { a: 95 },
    exampleLabel: '95²',
    exampleWalkthrough: {
      en: ['Prefix p = 9.', '9 × 10 = 90.', 'Append 25 → 9,025.'],
      te: ['ముందు భాగం p = 9.', '9 × 10 = 90.', 'చివర 25 చేర్చితే → 9,025.'],
    },
  },
  {
    techniqueId: 'near_base_square',
    formula: '(B + d)² = B·(n + d) + d²',
    rule: {
      en: 'Choose the nearest power-of-10 base B and compute d = n − B. Left part = n + d; right part = d² padded to log₁₀(B) digits (carry overflow if d² ≥ B).',
      te: 'దగ్గరి 10 ఘాతం ఆధారం B ఎంచుకుని d = n − B కనుగొనండి. ఎడమ భాగం = n + d; కుడి భాగం = d² (log₁₀(B) అంకెలలో; d² ≥ B అయితే శేషం ఎడమ వైపు కలపండి).',
    },
    whenToUse: {
      en: 'Best for squares within ~15% of 10, 100, 1,000, or 10,000 (e.g., 96², 108², 994²).',
      te: '10, 100, 1,000 లేదా 10,000 కు దగ్గర ఉన్న సంఖ్యల వర్గాలకు ఉత్తమం (ఉదా. 96², 108², 994²).',
    },
    limitations: {
      en: 'Since d² is always non-negative, no borrow ever occurs; however large |d| makes d² harder to compute mentally.',
      te: 'd² ఎల్లప్పుడూ ధనాత్మకం కాబట్టి అప్పు రాదు; కానీ |d| పెద్దదైతే d² చేయడం కష్టంగా ఉంటుంది.',
    },
    mistakes: {
      en: [
        'Subtracting d² instead of adding/placing it (squaring a negative deviation always gives a positive number).',
        'Forgetting to pad d² with leading zeros (e.g. 97² → d = −3, d² = 09 → 9,409).',
      ],
      te: [
        'd² ని రుణాత్మకంగా తీసుకోవడం (రుణ విచలనం వర్గం కూడా ధనాత్మకమే).',
        'd² కి ముందు సున్నా పూరించకపోవడం (97² → 94 | 09 = 9,409).',
      ],
    },
    exampleInput: { a: 88, base: 100 },
    exampleLabel: '88²',
    exampleWalkthrough: {
      en: [
        'Base = 100, d = 88 − 100 = −12.',
        'Left = 88 − 12 = 76. Right = (−12)² = 144.',
        'Carry 1 from 144 into 76 → 77 | 44 = 7,744.',
      ],
      te: [
        'ఆధారం = 100, d = 88 − 100 = −12.',
        'ఎడమ = 88 − 12 = 76. కుడి = (−12)² = 144.',
        '144 నుండి 1 శేషాన్ని 76 కు కలిపితే 77 | 44 = 7,744.',
      ],
    },
  },
  {
    techniqueId: 'multiply_5',
    formula: 'n × 5 = (n ÷ 2) × 10',
    rule: {
      en: 'Divide n by 2. If n is even (remainder 0), append 0. If n is odd (remainder 1), append 5 to the integer quotient.',
      te: 'n ను 2 తో భాగించండి. సరి సంఖ్య (శేషం 0) అయితే చివర 0 చేర్చండి; బేసి సంఖ్య (శేషం 1) అయితే భాగఫలం తర్వాత 5 చేర్చండి.',
    },
    whenToUse: {
      en: 'Any multiplication by 5, especially quick mental estimation and even numbers.',
      te: '5 తో ఏ గుణకారంలోనైనా వేగవంతమైన మానసిక లెక్కలకు.',
    },
    limitations: {
      en: 'This rule covers integer operands here; decimal operands follow the same rule by shifting the decimal point right by 1.',
      te: 'ఇక్కడ పూర్ణాంకాలకు మాత్రమే చూపబడింది; దశాంశ సంఖ్యలకు కూడా దశాంశ బిందువును 1 స్థానం కుడికి జరిపి వాడవచ్చు.',
    },
    mistakes: {
      en: ['Forgetting to append 0 for even numbers (writing 48 × 5 = 24 instead of 240).', 'Rounding up instead of truncating before appending 5 for odd numbers.'],
      te: ['సరి సంఖ్యలకు 0 చేర్చడం మర్చిపోవడం (48 × 5 = 240, 24 కాదు).', 'బేసి సంఖ్యలకు భాగఫలాన్ని పైకి రౌండ్ చేయడం.'],
    },
    exampleInput: { a: 47 },
    exampleLabel: '47 × 5',
    exampleWalkthrough: {
      en: ['47 ÷ 2 = 23 remainder 1.', 'Odd remainder → append 5 → 235.'],
      te: ['47 ÷ 2 = 23 శేషం 1.', 'బేసి సంఖ్య కాబట్టి 5 చేర్చండి → 235.'],
    },
  },
  {
    techniqueId: 'multiply_9',
    formula: 'n × 9 = 10n − n',
    rule: {
      en: 'Append one zero to n (multiply by 10), then subtract n once. For single-digit n (1–9), the tens digit is n − 1 and the units digit is 9 − (n − 1).',
      te: 'n చివర ఒక సున్నా చేర్చి (10n), అసలు n ను తీసివేయండి. ఒక-అంకె సంఖ్యలకు (1–9), పదుల అంకె n − 1 మరియు ఒకట్ల అంకె 9 − (n − 1).',
    },
    whenToUse: {
      en: 'Any multiplication by 9 when mental subtraction is faster than carrying inside a table lookup.',
      te: '9 తో గుణకారం చేయాల్సిన ప్రతి సందర్భంలో.',
    },
    limitations: {
      en: 'The single-digit (n − 1 | 10 − n) pattern applies only to 1 ≤ n ≤ 9; multi-digit numbers should always use 10n − n.',
      te: 'ఒక-అంకె నమూనా (n − 1 | 10 − n) కేవలం 1 ≤ n ≤ 9 కి మాత్రమే; పెద్ద సంఖ్యలకు 10n − n వాడండి.',
    },
    mistakes: {
      en: ['Forgetting borrows during subtraction (e.g. 230 − 23 = 207, not 217).', 'Misapplying the single-digit trick to multi-digit inputs.'],
      te: ['తీసివేతలో అప్పు తీసుకోవడం మర్చిపోవడం (230 − 23 = 207).', 'ఒక-అంకె నియమాన్ని పెద్ద సంఖ్యలకు నేరుగా వాడటం.'],
    },
    exampleInput: { a: 23 },
    exampleLabel: '23 × 9',
    exampleWalkthrough: {
      en: ['23 × 10 = 230.', '230 − 23 = 207.'],
      te: ['23 × 10 = 230.', '230 − 23 = 207.'],
    },
  },
  {
    techniqueId: 'multiply_11',
    formula: 'n × 11 = n × (10 + 1)',
    rule: {
      en: 'Flank n with 0 on both ends. Sum each adjacent pair from right to left, carrying any tens digit into the next pair.',
      te: 'n కు ఇరువైపులా 0 చేర్చండి. కుడి నుండి ఎడమకు పక్కపక్క అంకెలను కూడుతూ శేషాన్ని తదుపరి జతకు పంపండి.',
    },
    whenToUse: {
      en: 'Multiplying any integer by 11—instantaneous for 2-digit numbers with sum < 10 and clean with carries for larger numbers.',
      te: 'ఏ పూర్ణాంకాన్నైనా 11 తో గుణించేటప్పుడు.',
    },
    limitations: {
      en: 'Be careful with cascading carries on long runs of 9s (e.g., 999 × 11 = 10,989).',
      te: 'వరుస 9లు ఉన్నప్పుడు శేషాలు ఒకదాని తర్వాత ఒకటి ముందుకు వెళతాయి (999 × 11 = 10,989).',
    },
    mistakes: {
      en: ['Writing a two-digit sum directly in the middle (e.g. 78 × 11 ≠ 7158; carry 1 to 7 → 858).', 'Forgetting to add the final carry into the leftmost digit.'],
      te: ['రెండంకెల మొత్తాన్ని నేరుగా మధ్యలో రాయడం (78 × 11 = 858, 7158 కాదు).', 'చివరి శేషాన్ని ఎడమ అంకెకు కలపడం మర్చిపోవడం.'],
    },
    exampleInput: { a: 78 },
    exampleLabel: '78 × 11',
    exampleWalkthrough: {
      en: ['Flank: 0780.', '8+0 = 8; 7+8 = 15 (write 5, carry 1); 0+7+1 = 8.', 'Result: 858.'],
      te: ['సున్నాలు: 0780.', '8+0 = 8; 7+8 = 15 (5 రాసి శేషం 1); 0+7+1 = 8.', 'ఫలితం: 858.'],
    },
  },
  {
    techniqueId: 'multiply_25',
    formula: 'n × 25 = (n ÷ 4) × 100',
    rule: {
      en: 'Divide n by 4 to get quotient q and remainder r ∈ {0, 1, 2, 3}. Append 00 (r=0), 25 (r=1), 50 (r=2), or 75 (r=3).',
      te: 'n ను 4 తో భాగించి భాగఫలం q మరియు శేషం r కనుగొనండి. శేషం 0→00, 1→25, 2→50, 3→75 చేర్చండి.',
    },
    whenToUse: {
      en: 'Every multiplication by 25—especially multiples of 4 or numbers where dividing by 4 takes a second.',
      te: '25 తో ప్రతి గుణకారానికీ, ముఖ్యంగా 4 గుణిజాలకు.',
    },
    limitations: {
      en: 'Only integer inputs are shown here; for decimals, shift decimal point right by 2 places.',
      te: 'ఇక్కడ పూర్ణాంకాలు మాత్రమే మద్దతు ఇస్తాము.',
    },
    mistakes: {
      en: ['Confusing remainder 2 (50) with 20 or remainder 3 (75) with 30.', 'Dropping the two zeros when r = 0 (36 × 25 = 900, not 9).'],
      te: ['శేషం 2 → 50, శేషం 3 → 75 అనేవి తప్పుగా వేయడం.', 'r = 0 అయినప్పుడు రెండు సున్నాలు మర్చిపోవడం.'],
    },
    exampleInput: { a: 27 },
    exampleLabel: '27 × 25',
    exampleWalkthrough: {
      en: ['27 ÷ 4 = 6 remainder 3.', 'Remainder 3 maps to 75 → 675.'],
      te: ['27 ÷ 4 = 6 శేషం 3.', 'శేషం 3 → 75 చేర్చితే 675.'],
    },
  },
  {
    techniqueId: 'multiply_99',
    formula: 'n × 99 = 100n − n',
    rule: {
      en: 'Append two zeros (100n) and subtract n. For 1 ≤ n ≤ 99, the result also equals (n − 1) followed by the two-digit complement (100 − n).',
      te: 'రెండు సున్నాలు చేర్చి (100n), n తీసివేయండి. 1 ≤ n ≤ 99 కి ఇది (n − 1) | (100 − n) తో కూడా సమానం.',
    },
    whenToUse: {
      en: 'Any multiplication by 99 (prices, mental scaling, percentage complements).',
      te: '99 తో ఏ గుణకారంలోనైనా.',
    },
    limitations: {
      en: 'The shortcut (n − 1 | 100 − n) only holds for 1 ≤ n ≤ 99. For n ≥ 100, always compute 100n − n.',
      te: '(n − 1 | 100 − n) కేవలం 1 ≤ n ≤ 99 కి మాత్రమే. n ≥ 100 అయితే ఎప్పుడూ 100n − n వాడండి.',
    },
    mistakes: {
      en: ['Forgetting to zero-pad 100 − n (e.g. 92 × 99 = 9108, not 918).', 'Forgetting borrows when subtracting across multiple zeros.'],
      te: ['100 − n కి ముందు సున్నా పూరించకపోవడం (92 × 99 = 9108, 918 కాదు).', 'వరుస సున్నాల వద్ద అప్పు తీసుకోవడం తప్పు చేయడం.'],
    },
    exampleInput: { a: 46 },
    exampleLabel: '46 × 99',
    exampleWalkthrough: {
      en: ['46 × 100 = 4,600.', '4,600 − 46 = 4,554 (or 45 | 54).'],
      te: ['46 × 100 = 4,600.', '4,600 − 46 = 4,554 (లేదా 45 | 54).'],
    },
  },
  {
    techniqueId: 'digital_root',
    formula: 'DR(0) = 0;  DR(n) = 1 + ((n − 1) mod 9)',
    rule: {
      en: 'Add all digits of the number. If the sum has more than one digit, repeat until a single digit (0–9) remains. Useful for quick checksum verification of arithmetic answers.',
      te: 'సంఖ్యలోని అన్ని అంకెలను కూడండి. ఒకటి కంటే ఎక్కువ అంకెలు వస్తే ఒకే అంకె (0–9) మిగిలే వరకు పునరావృతం చేయండి.',
    },
    whenToUse: {
      en: 'Checking addition, subtraction, and multiplication calculations quickly via casting out nines.',
      te: 'కూడిక, తీసివేత, గుణకారాల సమాధానాలను త్వరగా తనిఖీ చేయడానికి.',
    },
    limitations: {
      en: 'Matching digital roots is necessary but not sufficient—it cannot catch transposition errors or mistakes off by a multiple of 9.',
      te: 'బీజాంకం సరిపోలడం అవసరమే కానీ పూర్తి హామీ కాదు—అంకెల తారుమారు లేదా 9 గుణిజపు తప్పులను పట్టుకోలేదు.',
    },
    mistakes: {
      en: ['Returning 0 instead of 9 for positive multiples of 9 (DR(18) = 9, only DR(0) = 0).', 'Stopping early at a two-digit sum like 11 instead of reducing to 2.'],
      te: ['9 గుణిజాలకు 9 బదులుగా 0 చెప్పడం (DR(18) = 9).', '11 వంటి రెండంకెల మొత్తాల వద్ద ఆగిపోవడం.'],
    },
    exampleInput: { a: 9875 },
    exampleLabel: 'DR(9875)',
    exampleWalkthrough: {
      en: ['9 + 8 + 7 + 5 = 29.', '2 + 9 = 11.', '1 + 1 = 2 → DR = 2.'],
      te: ['9 + 8 + 7 + 5 = 29.', '2 + 9 = 11.', '1 + 1 = 2 → బీజాంకం = 2.'],
    },
  },
  {
    techniqueId: 'divisibility_3',
    formula: '3 | n  ⟺  3 | Σ dᵢ',
    rule: {
      en: 'Because 10 ≡ 1 (mod 3), every power of 10 leaves remainder 1 when divided by 3. Sum all digits: n is divisible by 3 if and only if the digit sum is divisible by 3.',
      te: '10 ≡ 1 (mod 3) కాబట్టి ప్రతి 10 ఘాతం 3 తో శేషం 1 ఇస్తుంది. అంకెల మొత్తం 3 తో భాగించబడితే ఆ సంఖ్య కూడా 3 తో భాగించబడుతుంది.',
    },
    whenToUse: {
      en: 'Testing any integer of any length for divisibility by 3 in seconds.',
      te: 'ఎంత పెద్ద పూర్ణాంకమైనా 3 తో భాగించబడుతుందో లేదో చూడటానికి.',
    },
    limitations: {
      en: 'This rule finds divisibility and remainder—not the quotient itself.',
      te: 'ఇది భాజనీయత మరియు శేషాన్ని మాత్రమే చెబుతుంది, భాగఫలాన్ని కాదు.',
    },
    mistakes: {
      en: ['Assuming ending in 3, 6, or 9 means divisible by 3 (e.g. 13 is not divisible by 3).'],
      te: ['3, 6 లేదా 9 తో ముగిస్తే 3 తో భాగించబడుతుందని భావించడం (ఉదా. 13 కాదు).'],
    },
    exampleInput: { a: 5472 },
    exampleLabel: '3 | 5472?',
    exampleWalkthrough: {
      en: ['5 + 4 + 7 + 2 = 18.', '18 mod 3 = 0 → Divisible!'],
      te: ['5 + 4 + 7 + 2 = 18.', '18 ÷ 3 శేషం 0 → భాగించబడుతుంది!'],
    },
  },
  {
    techniqueId: 'divisibility_9',
    formula: '9 | n  ⟺  9 | Σ dᵢ',
    rule: {
      en: 'Because 10 ≡ 1 (mod 9), sum the digits (or reduce to the digital root). The number is divisible by 9 if and only if the sum is a multiple of 9.',
      te: '10 ≡ 1 (mod 9) కాబట్టి అంకెల మొత్తం 9 గుణిజమైతే ఆ సంఖ్య 9 తో భాగించబడుతుంది.',
    },
    whenToUse: {
      en: 'Quick divisibility checks, factoring, and verifying arithmetic modulo 9.',
      te: 'త్వరిత భాజనీయత తనిఖీలు మరియు కారణాంక విభజనలో.',
    },
    limitations: {
      en: 'Reports divisibility and remainder modulo 9, not the quotient.',
      te: 'భాగఫలాన్ని కాకుండా భాజనీయత మరియు శేషాన్ని మాత్రమే ఇస్తుంది.',
    },
    mistakes: {
      en: ['Assuming divisibility by 3 implies divisibility by 9 (e.g. 12 is divisible by 3, not 9).'],
      te: ['3 తో భాగించబడితే 9 తో కూడా భాగించబడుతుందని అనుకోవడం (ఉదా. 12 కాదు).'],
    },
    exampleInput: { a: 8352 },
    exampleLabel: '9 | 8352?',
    exampleWalkthrough: {
      en: ['8 + 3 + 5 + 2 = 18.', '18 mod 9 = 0 → Divisible!'],
      te: ['8 + 3 + 5 + 2 = 18.', '18 ÷ 9 శేషం 0 → భాగించబడుతుంది!'],
    },
  },
  {
    techniqueId: 'divisibility_11',
    formula: '11 | n  ⟺  11 | (Σ odd − Σ even)',
    rule: {
      en: 'Because 10 ≡ −1 (mod 11), powers of 10 alternate signs. Group digits from the right into odd positions (1st, 3rd, …) and even positions (2nd, 4th, …). Subtract the sums: divisible iff the difference is divisible by 11 (e.g. 0, ±11, ±22).',
      te: '10 ≡ −1 (mod 11) కాబట్టి కుడి నుండి బేసి స్థానాల మొత్తం నుండి సరి స్థానాల మొత్తాన్ని తీసివేయండి. తేడా 0 లేదా 11 గుణిజమైతే 11 తో భాగించబడుతుంది.',
    },
    whenToUse: {
      en: 'Checking any multi-digit number for divisibility by 11 quickly without long division.',
      te: 'పెద్ద సంఖ్యలను దీర్ఘ భాగహారం లేకుండా 11 తో పరీక్షించడానికి.',
    },
    limitations: {
      en: 'Be careful to compute the true modulo 11 remainder when the difference is negative (e.g., −3 mod 11 = 8).',
      te: 'తేడా రుణాత్మకంగా వచ్చినప్పుడు నిజమైన శేషాన్ని జాగ్రత్తగా లెక్కించాలి (ఉదా. −3 mod 11 = 8).',
    },
    mistakes: {
      en: [
        'Forgetting that a difference of 11 or −11 also means divisible by 11 (not only 0).',
        'Mixing up which group is subtracted when computing the exact remainder.',
      ],
      te: [
        'తేడా 0 మాత్రమే కాకుండా ±11 అయినా భాగించబడుతుందని మర్చిపోవడం.',
        'ఖచ్చితమైన శేషం కోసం ఏ సమూహం నుండి ఏది తీసివేయాలో తప్పు చేయడం.',
      ],
    },
    exampleInput: { a: 918082 },
    exampleLabel: '11 | 918082?',
    exampleWalkthrough: {
      en: [
        'Odd from right: 2 + 0 + 1 = 3. Even from right: 8 + 8 + 9 = 25.',
        'Difference: 3 − 25 = −22.',
        '−22 mod 11 = 0 → Divisible!',
      ],
      te: [
        'కుడి నుండి బేసి స్థానాలు: 2 + 0 + 1 = 3. సరి స్థానాలు: 8 + 8 + 9 = 25.',
        'తేడా: 3 − 25 = −22.',
        '−22 mod 11 = 0 → భాగించబడుతుంది!',
      ],
    },
  },
];

export const LEARN_BY_ID: Record<TechniqueId, LearnEntry> = Object.fromEntries(
  LEARN_ENTRIES.map((e) => [e.techniqueId, e])
) as Record<TechniqueId, LearnEntry>;
