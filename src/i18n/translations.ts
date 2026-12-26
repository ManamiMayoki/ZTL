export type Language = 'en' | 'bn';

export interface TranslationDict {
  brandTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  launchWorkspace: string;
  exploreFeatures: string;
  resetDemo: string;
  deleteSession: string;
  aiRecommendsBanner: string;
  nav: {
    home: string;
    overview: string;
    skillsGraph: string;
    gapAnalysis: string;
    planner: string;
    training: string;
    hiring: string;
    pathways: string;
    copilot: string;
    demoUser: string;
    demoAdmin: string;
    admin: string;
    data: string;
    security: string;
    architecture: string;
    audit: string;
    features: string;
    presentation: string;
    pitchdeck: string;
    launch: string;
    docs: string;
    prompt: string;
  };
  metrics: {
    alignmentTitle: string;
    planningTimeTitle: string;
    alignedClassesTitle: string;
    demoBenchmarkLabel: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    brandTagline: 'Right people. Right skills. Right classroom.',
    heroTitle: 'Find every classroom skills gap in a day, not a term.',
    heroSubtitle:
      'Meridian aligns Dhaka-area teachers, credentials, and PD budgets before term start—combining deterministic scoring with a citation-locked 4-agent copilot.',
    launchWorkspace: 'Open Workspace',
    exploreFeatures: 'View 10 Feature Claims',
    resetDemo: 'Reset Demo Data',
    deleteSession: 'Delete Session Data',
    aiRecommendsBanner:
      'AI recommends; people decide. Scores are decision support using synthetic cluster data; verify rules with current NCTB/Ministry circulars.',
    nav: {
      home: 'Home',
      overview: 'Workspace',
      skillsGraph: 'Skills Graph',
      gapAnalysis: 'Gap Analysis',
      planner: 'Action Planner',
      training: 'PD Matcher',
      hiring: 'Hiring Briefs',
      pathways: 'Pathways',
      copilot: 'AI Copilot',
      demoUser: 'School HR',
      demoAdmin: 'District Hub',
      admin: 'Admin Config',
      data: 'Data Store',
      security: 'Security',
      architecture: 'Architecture',
      audit: 'Audit Ledger',
      features: 'Features',
      presentation: 'Slides',
      pitchdeck: 'Pitch Deck',
      launch: 'Launch Plan',
      docs: 'Docs',
      prompt: 'Master Prompt',
    },
    metrics: {
      alignmentTitle: 'Cluster Skills Alignment',
      planningTimeTitle: 'Gap-Planning Cycle',
      alignedClassesTitle: 'Target Aligned Share',
      demoBenchmarkLabel: 'Simulated demo benchmark',
    },
  },
  bn: {
    brandTagline: 'সঠিক শিক্ষক। সঠিক দক্ষতা। সঠিক শ্রেণিকক্ষ।',
    heroTitle: 'এক টার্ম নয়, এক দিনেই প্রতিটি শ্রেণিকক্ষের দক্ষতার ঘাটতি চিহ্নিত করুন।',
    heroSubtitle:
      'মেরিডিয়ান ঢাকার স্কুলগুলোর শিক্ষক, সনদ ও প্রশিক্ষণ বাজেট টার্ম শুরুর আগেই সমন্বয় করে—নির্ভুল গণনা এবং নীতিমালা-উদ্ধৃত ৪-এজেন্ট এআইয়ের মাধ্যমে।',
    launchWorkspace: 'ওয়ার্কস্পেস খুলুন',
    exploreFeatures: '১০টি ফিচার দেখুন',
    resetDemo: 'ডেমো ডেটা রিসেট',
    deleteSession: 'সেশন ডেটা মুছুন',
    aiRecommendsBanner:
      'এআই শুধু সুপারিশ করে; চূড়ান্ত সিদ্ধান্ত মানুষের। সকল তথ্য সিন্থেটিক ডেমো; এনসিটিবি/মন্ত্রণালয়ের বর্তমান পরিপত্রের সাথে নিয়ম যাচাই করুন।',
    nav: {
      home: 'হোম',
      overview: 'ওয়ার্কস্পেস',
      skillsGraph: 'স্কিলস গ্রাফ',
      gapAnalysis: 'ঘাটতি বিশ্লেষণ',
      planner: 'অ্যাকশন প্ল্যানার',
      training: 'প্রশিক্ষণ',
      hiring: 'নিয়োগ বিবরণী',
      pathways: 'ক্যারিয়ার পথ',
      copilot: 'এআই কোপাইলট',
      demoUser: 'প্রধান শিক্ষক',
      demoAdmin: 'জেলা কর্মকর্তা',
      admin: 'অ্যাডমিন কনফিগ',
      data: 'ডেটা স্টোর',
      security: 'নিরাপত্তা',
      architecture: 'আর্কিটেকচার',
      audit: 'অডিট লেজার',
      features: 'ফিচার তালিকা',
      presentation: 'প্রেজেন্টেশন',
      pitchdeck: 'পিচ ডেক',
      launch: 'লঞ্চ প্ল্যান',
      docs: 'ডকুমেন্টেশন',
      prompt: 'মাস্টার প্রম্পট',
    },
    metrics: {
      alignmentTitle: 'ক্লাস্টার দক্ষতা সমন্বয়',
      planningTimeTitle: 'পরিকল্পনা সময়কাল',
      alignedClassesTitle: 'লক্ষ্যমাত্রা সমন্বয়',
      demoBenchmarkLabel: 'সিমুলেটেড ডেমো বেঞ্চমার্ক',
    },
  },
};
