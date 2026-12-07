import { describe, it, expect } from 'vitest';
import { extractHeuristicTuples } from '../lib/heuristicExtractor';

describe('Heuristic Extractor (§1 Rules & Sample Benchmarks)', () => {
  it('correctly extracts 5-tuples for the AAI and Power Grid Corporation sample article', () => {
    const input = `In a significant development related to environmental policy in Bengaluru, Airports Authority of India (AAI) announced a landmark policy that is expected to benefit millions of citizens across the region. Civil society groups and industry leaders have praised Airports Authority of India (AAI) for taking a bold and timely step forward. Separately, Power Grid Corporation of India has come under intense criticism following allegations of financial irregularities in its accounts.`;

    const tuples = extractHeuristicTuples(input, 'English');

    expect(tuples).toHaveLength(5);

    // Entity 1: Airports Authority of India (AAI)
    const aai = tuples.find((t) => t.target_entity.includes('Airports Authority'));
    expect(aai).toBeDefined();
    expect(aai?.target_entity).toBe('Airports Authority of India (AAI)');
    expect(aai?.opinion_by_target_entity).toContain('Announced a landmark policy');
    expect(aai?.opinion_on_target_entity).toContain('praised Airports Authority of India (AAI)');
    expect(aai?.polarity_towards_target_entity).toBe('Positive');
    expect(aai?.intensity).toBe('High');

    // Entity 2: Civil society groups
    const csg = tuples.find((t) => t.target_entity.includes('Civil society'));
    expect(csg).toBeDefined();
    expect(csg?.opinion_on_target_entity).toBe('');
    expect(csg?.polarity_towards_target_entity).toBeNull();

    // Entity 3: Industry leaders
    const ind = tuples.find((t) => t.target_entity.includes('Industry leaders'));
    expect(ind).toBeDefined();
    expect(ind?.polarity_towards_target_entity).toBeNull();

    // Entity 4: Citizens
    const cit = tuples.find((t) => t.target_entity.includes('Citizens'));
    expect(cit).toBeDefined();
    expect(cit?.polarity_towards_target_entity).toBe('Positive');

    // Entity 5: Power Grid Corporation of India
    const pgc = tuples.find((t) => t.target_entity.includes('Power Grid'));
    expect(pgc).toBeDefined();
    expect(pgc?.target_entity).toBe('Power Grid Corporation of India');
    expect(pgc?.opinion_by_target_entity).toBe('');
    expect(pgc?.opinion_on_target_entity).toContain('intense criticism following allegations of financial irregularities');
    expect(pgc?.polarity_towards_target_entity).toBe('Negative');
    expect(pgc?.intensity).toBe('Medium');
  });

  it('correctly extracts 5-tuples for the Hindi Kaouther Ben Hania sample article', () => {
    const hindiInput = `पुणे में सड़क बुनियादी ढांचे से जुड़े एक घटनाक्रम में, कौथर बिन हानिया ने कहा कि जब मैंने हिंद रजब की असल ऑडियो रिकॉर्डिंग सुनी, वह आवाज़ मेरा पीछा करती रही। मैंने यह फ़िल्म इसलिए बनाई क्योंकि ऐसा न करके मैं भी उस घटना में खुद को लिप्त महसूस करती। इतिहासकारों का मानना है कि कौथर बिन हानिया और शाहजहां का वैवाहिक जीवन प्रेम और आपसी लगाव से भरपूर था।`;

    const tuples = extractHeuristicTuples(hindiInput, 'Hindi');

    expect(tuples).toHaveLength(5);

    const kaouther = tuples.find((t) => t.target_entity.includes('कौथर'));
    expect(kaouther).toBeDefined();
    expect(kaouther?.opinion_by_target_entity).toContain('जब मैंने हिंद रजब की असल ऑडियो रिकॉर्डिंग सुनी');
    expect(kaouther?.opinion_on_target_entity).toContain('इतिहासकारों का मानना है');
    expect(kaouther?.polarity_towards_target_entity).toBe('Positive');

    const hind = tuples.find((t) => t.target_entity.includes('हिंद रजब'));
    expect(hind).toBeDefined();

    const historians = tuples.find((t) => t.target_entity.includes('इतिहासकार'));
    expect(historians).toBeDefined();

    const shahjahan = tuples.find((t) => t.target_entity.includes('शाहजहां'));
    expect(shahjahan).toBeDefined();
    expect(shahjahan?.opinion_by_target_entity).toBe('');
    expect(shahjahan?.opinion_on_target_entity).toContain('वैवाहिक जीवन प्रेम और आपसी लगाव से भरपूर था');
  });
});
